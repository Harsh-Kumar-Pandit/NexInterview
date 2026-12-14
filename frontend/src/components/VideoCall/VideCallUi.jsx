import {
  CallingState,
  hasAudio,
  ParticipantView,
  useCallStateHooks,
} from "@stream-io/video-react-sdk";
import {
  Loader2Icon,
  MicIcon,
  MicOffIcon,
  MonitorUpIcon,
  PhoneOffIcon,
  UsersIcon,
  VideoIcon,
  VideoOffIcon,
  WifiIcon,
} from "lucide-react";
import { StatusBadge } from "../ui/Badge";

import "@stream-io/video-react-sdk/dist/css/styles.css";

function getConnectionMeta(callingState) {
  switch (callingState) {
    case CallingState.JOINED:
      return { label: "Connected", variant: "success" };
    case CallingState.JOINING:
      return { label: "Joining...", variant: "warning" };
    case CallingState.RECONNECTING:
    case CallingState.MIGRATING:
      return { label: "Reconnecting...", variant: "warning" };
    case CallingState.OFFLINE:
      return { label: "Offline", variant: "error" };
    default:
      return { label: String(callingState || "Idle"), variant: "neutral" };
  }
}

export default function VideoCallUI({ onCloseVideo }) {
  const {
    useCallCallingState,
    useParticipantCount,
    useParticipants,
    useMicrophoneState,
    useCameraState,
    useScreenShareState,
  } = useCallStateHooks();

  const callingState = useCallCallingState();
  const participantCount = useParticipantCount();
  const participants = useParticipants();

  const { microphone, isMute: isMicMuted, isTogglePending: micPending } =
    useMicrophoneState();
  const { camera, isMute: isCamMuted, isTogglePending: camPending } =
    useCameraState();
  const { screenShare, isMute: isScreenMuted, isTogglePending: screenPending } =
    useScreenShareState();

  const conn = getConnectionMeta(callingState);

  if (callingState === CallingState.JOINING) {
    return (
      <div className="h-full flex items-center justify-center bg-[#151512] rounded-xl border border-[#302F29]">
        <div className="text-center space-y-2 p-4">
          <Loader2Icon className="w-6 h-6 mx-auto animate-spin text-[#9A87E8]" />
          <p className="text-xs text-[#A09E95]">Joining video call...</p>
        </div>
      </div>
    );
  }

  const gridCols = participants.length >= 2 ? "grid-cols-2" : "grid-cols-1";

  return (
    <div className="h-full flex flex-col gap-2 str-video min-h-0">
      {/* Slim Status Bar */}
      <div className="bg-[#1B1B18] border border-[#302F29] rounded-lg px-3 py-1.5 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-1.5 text-xs text-[#EAE9E3]">
          <UsersIcon className="w-3.5 h-3.5 text-[#9A87E8]" />
          <span className="font-medium">{participantCount} in call</span>
        </div>

        <StatusBadge variant={conn.variant}>
          <WifiIcon className="w-3 h-3" />
          {conn.label}
        </StatusBadge>
      </div>

      {/* Clean 16:9 Participant Grid (no cropped SpeakerLayout bars) */}
      <div className="flex-1 min-h-0 overflow-y-auto flex items-center justify-center bg-[#151512] border border-[#302F29] rounded-xl p-2">
        {participants.length === 0 ? (
          <p className="text-xs text-[#77766F]">Waiting for participants in call...</p>
        ) : (
          <div className={`w-full grid ${gridCols} gap-2`}>
            {participants.map((p) => {
              const micOn = hasAudio(p) || Boolean(p.isSpeaking);
              return (
                <div
                  key={p.sessionId}
                  className="nx-video-tile relative w-full aspect-video rounded-lg overflow-hidden bg-[#1B1B18] border border-[#302F29]"
                >
                  <ParticipantView participant={p} ParticipantViewUI={null} />

                  {/* Minimal non-intrusive bottom-left label */}
                  <div className="absolute bottom-1.5 left-1.5 right-1.5 flex items-center justify-between pointer-events-none">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#11110F]/85 border border-[#302F29] text-[11px] font-medium text-[#EAE9E3] truncate max-w-full">
                      {!micOn && (
                        <MicOffIcon className="w-3 h-3 text-[#D66B6B] shrink-0" />
                      )}
                      <span className="truncate">{p.name || p.userId || "User"}</span>
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Compact Charcoal Call Controls */}
      <div className="bg-[#1B1B18] border border-[#302F29] rounded-lg px-3 py-2 flex items-center justify-center gap-2 shrink-0">
        <button
          type="button"
          onClick={() => microphone.toggle()}
          disabled={micPending}
          title={isMicMuted ? "Unmute microphone" : "Mute microphone"}
          className={`h-8 px-3 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50 ${
            isMicMuted
              ? "bg-[#D66B6B]/15 border-[#D66B6B]/40 text-[#D66B6B]"
              : "bg-[#22221E] border-[#302F29] text-[#EAE9E3] hover:bg-[#2a2a25]"
          }`}
        >
          {isMicMuted ? <MicOffIcon className="w-3.5 h-3.5" /> : <MicIcon className="w-3.5 h-3.5" />}
          <span className="hidden sm:inline">{isMicMuted ? "Muted" : "Mic"}</span>
        </button>

        <button
          type="button"
          onClick={() => camera.toggle()}
          disabled={camPending}
          title={isCamMuted ? "Turn on camera" : "Turn off camera"}
          className={`h-8 px-3 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50 ${
            isCamMuted
              ? "bg-[#D66B6B]/15 border-[#D66B6B]/40 text-[#D66B6B]"
              : "bg-[#22221E] border-[#302F29] text-[#EAE9E3] hover:bg-[#2a2a25]"
          }`}
        >
          {isCamMuted ? (
            <VideoOffIcon className="w-3.5 h-3.5" />
          ) : (
            <VideoIcon className="w-3.5 h-3.5" />
          )}
          <span className="hidden sm:inline">{isCamMuted ? "Cam off" : "Camera"}</span>
        </button>

        <button
          type="button"
          onClick={() => screenShare.toggle()}
          disabled={screenPending}
          title={isScreenMuted ? "Share screen" : "Stop sharing"}
          className={`h-8 px-3 rounded-lg border text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50 ${
            !isScreenMuted
              ? "bg-[#9A87E8]/20 border-[#9A87E8]/50 text-[#9A87E8]"
              : "bg-[#22221E] border-[#302F29] text-[#EAE9E3] hover:bg-[#2a2a25]"
          }`}
        >
          <MonitorUpIcon className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">{!isScreenMuted ? "Sharing" : "Share"}</span>
        </button>

        <button
          type="button"
          onClick={() => onCloseVideo?.()}
          title="Leave video call"
          className="h-8 px-3 rounded-lg bg-[#D66B6B]/15 border border-[#D66B6B]/40 text-[#D66B6B] hover:bg-[#D66B6B]/25 text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <PhoneOffIcon className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Leave</span>
        </button>
      </div>
    </div>
  );
}
