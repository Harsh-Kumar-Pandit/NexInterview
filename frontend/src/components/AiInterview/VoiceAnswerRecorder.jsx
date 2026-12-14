import { useEffect, useRef, useState } from "react";
import { AlertCircleIcon, Loader2Icon, MicIcon, SquareIcon } from "lucide-react";
import { aiInterviewApi } from "../../api/aiInterview";
import { Button } from "../ui/Button";

function formatRecTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export default function VoiceAnswerRecorder({
  disabled = false,
  onTranscriptAppend,
  onVoiceUsed,
}) {
  const [isRecording, setIsRecording] = useState(false);
  const [pendingSegments, setPendingSegments] = useState(0);
  const [durationSec, setDurationSec] = useState(0);
  const [micLevel, setMicLevel] = useState(0);
  const [errorMsg, setErrorMsg] = useState("");

  const recordingIntentRef = useRef(false);
  const mediaRecorderRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const audioCtxRef = useRef(null);
  const meterFrameRef = useRef(null);
  const segmentTimerRef = useRef(null);
  const durationTimerRef = useRef(null);
  const uploadQueueRef = useRef(Promise.resolve());

  const stopTimersAndMeter = () => {
    if (durationTimerRef.current) {
      clearInterval(durationTimerRef.current);
      durationTimerRef.current = null;
    }
    if (segmentTimerRef.current) {
      clearInterval(segmentTimerRef.current);
      segmentTimerRef.current = null;
    }
    if (meterFrameRef.current) {
      cancelAnimationFrame(meterFrameRef.current);
      meterFrameRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => { });
      audioCtxRef.current = null;
    }
    setMicLevel(0);
  };

  const stopMediaTracks = () => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      recordingIntentRef.current = false;
      stopTimersAndMeter();
      try {
        if (mediaRecorderRef.current?.state === "recording") {
          mediaRecorderRef.current.stop();
        }
      } catch {
        // ignore
      }
      stopMediaTracks();
    };
  }, []);

  const startMicMeter = (stream) => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      audioCtxRef.current = ctx;

      const data = new Uint8Array(analyser.frequencyBinCount);
      const updateLevel = () => {
        if (!recordingIntentRef.current) return;
        analyser.getByteFrequencyData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i++) sum += data[i];
        const avg = sum / data.length;
        setMicLevel(Math.min(100, Math.round((avg / 64) * 100)));
        meterFrameRef.current = requestAnimationFrame(updateLevel);
      };
      updateLevel();
    } catch {
      // meter is visual feedback only
    }
  };

  // Enqueue transcriptions sequentially so chunks always append in exact spoken order
  const enqueueSegmentTranscription = (blob) => {
    if (!blob || blob.size < 400) return;
    setPendingSegments((c) => c + 1);

    uploadQueueRef.current = uploadQueueRef.current
      .then(async () => {
        const res = await aiInterviewApi.transcribeAudio(blob);
        const text = res?.transcript?.trim();
        if (text) {
          onVoiceUsed?.();
          onTranscriptAppend?.(text);
          setErrorMsg("");
        }
      })
      .catch((err) => {
        setErrorMsg(
          err.response?.data?.message ||
          "Voice transcription failed. Check backend SPEECH_TO_TEXT key or type below."
        );
      })
      .finally(() => {
        setPendingSegments((c) => Math.max(0, c - 1));
      });
  };

  const launchMediaSegment = (stream, mimeType) => {
    if (!recordingIntentRef.current || !stream.active) return;

    const chunks = [];
    const recorder = mimeType
      ? new MediaRecorder(stream, { mimeType })
      : new MediaRecorder(stream);

    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) chunks.push(ev.data);
    };

    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: mimeType || "audio/webm" });
      enqueueSegmentTranscription(blob);

      if (!recordingIntentRef.current) {
        stopTimersAndMeter();
        stopMediaTracks();
        setIsRecording(false);
      }
    };

    mediaRecorderRef.current = recorder;
    recorder.start(250);
  };

  const handleStart = async () => {
    setErrorMsg("");
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setErrorMsg("Microphone recording is unavailable in this browser. Type directly below.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      mediaStreamRef.current = stream;

      const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : MediaRecorder.isTypeSupported("audio/webm")
          ? "audio/webm"
          : MediaRecorder.isTypeSupported("audio/mp4")
            ? "audio/mp4"
            : "";

      recordingIntentRef.current = true;
      setDurationSec(0);
      setIsRecording(true);
      startMicMeter(stream);

      durationTimerRef.current = setInterval(() => {
        setDurationSec((prev) => prev + 1);
      }, 1000);

      launchMediaSegment(stream, mimeType);

      // Upload standalone 3-second audio clips to Groq Whisper while speaking for fast live output
      segmentTimerRef.current = setInterval(() => {
        if (!recordingIntentRef.current) return;
        const current = mediaRecorderRef.current;
        if (current && current.state === "recording") {
          current.stop();
          launchMediaSegment(stream, mimeType);
        }
      }, 3000);
    } catch (permErr) {
      stopMediaTracks();
      const denied =
        permErr?.name === "NotAllowedError" || permErr?.name === "PermissionDeniedError";
      setErrorMsg(
        denied
          ? "Microphone permission was denied. Allow mic access in browser settings or type below."
          : "Could not access microphone device. You can type directly below."
      );
    }
  };

  const handleStop = () => {
    recordingIntentRef.current = false;
    stopTimersAndMeter();

    try {
      if (mediaRecorderRef.current?.state === "recording") {
        mediaRecorderRef.current.stop();
      } else {
        stopMediaTracks();
        setIsRecording(false);
      }
    } catch {
      stopMediaTracks();
      setIsRecording(false);
    }
  };

  return (
    <div className="p-3.5 rounded-xl bg-[#151512] border border-[#302F29] space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 text-xs">
          {isRecording ? (
            <>
              <span className="w-2.5 h-2.5 rounded-full bg-[#D66B6B] animate-pulse" />
              <span className="font-medium text-[#EAE9E3]">
                Mic active — transcribing live while you speak
              </span>
              <span className="font-mono text-[#D66B6B]">{formatRecTime(durationSec)}</span>
              <div
                className="flex items-end gap-0.5 h-3.5 ml-1"
                title="Live microphone input level"
              >
                {[12, 28, 46, 66, 85].map((thresh) => (
                  <span
                    key={thresh}
                    className={`w-1 rounded-sm transition-all ${micLevel >= thresh ? "bg-[#49B58A] h-3.5" : "bg-[#302F29] h-1.5"
                      }`}
                  />
                ))}
              </div>
              {pendingSegments > 0 && (
                <Loader2Icon className="w-3.5 h-3.5 animate-spin text-[#9A87E8]" />
              )}
            </>
          ) : pendingSegments > 0 ? (
            <>
              <Loader2Icon className="w-3.5 h-3.5 animate-spin text-[#9A87E8]" />
              <span className="font-medium text-[#EAE9E3]">
                Finalizing transcription...
              </span>
            </>
          ) : (
            <span className="text-[#A09E95]">
              Click <strong className="text-[#EAE9E3]">Speak with Mic</strong> to dictate live or type directly below at the same time.
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {isRecording ? (
            <Button type="button" variant="danger" size="sm" onClick={handleStop}>
              <SquareIcon className="w-3.5 h-3.5" />
              Stop Mic
            </Button>
          ) : (
            <Button
              type="button"
              variant="primary"
              size="sm"
              disabled={disabled || pendingSegments > 0}
              onClick={handleStart}
            >
              <MicIcon className="w-3.5 h-3.5" />
              Speak with Mic
            </Button>
          )}
        </div>
      </div>

      {errorMsg && (
        <div className="flex items-center gap-2 text-xs text-[#D5A64D]">
          <AlertCircleIcon className="w-3.5 h-3.5 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}
    </div>
  );
}
