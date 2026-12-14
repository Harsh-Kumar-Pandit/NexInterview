import { useEffect, useState } from "react";
import {
  ArrowRightIcon,
  CheckCircle2Icon,
  ClockIcon,
  CpuIcon,
  Loader2Icon,
  SendIcon,
  XCircleIcon,
} from "lucide-react";
import toast from "react-hot-toast";
import { Button } from "../ui/Button";
import { StatusBadge } from "../ui/Badge";
import InterviewQuestion from "./InterviewQuestion";
import VoiceAnswerRecorder from "./VoiceAnswerRecorder";
import AnswerEvaluation from "./AnswerEvaluation";

function formatClock(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export default function AIInterviewer({
  interview,
  isSubmitting,
  isCompleting,
  isAbandoning,
  onSubmitAnswer,
  onComplete,
  onAbandon,
}) {
  const [activeIndex, setActiveIndex] = useState(() => {
    const answeredCount = interview?.answers?.length || 0;
    const maxIdx = Math.max(0, (interview?.questions?.length || 1) - 1);
    return Math.min(answeredCount, maxIdx);
  });
  const [answerDraft, setAnswerDraft] = useState("");
  const [usedVoice, setUsedVoice] = useState(false);
  const [voiceEdited, setVoiceEdited] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState(
    (interview?.durationMinutes || 30) * 60
  );

  useEffect(() => {
    if (!interview?.startedAt || interview?.status !== "in_progress") return;
    const totalSec = (interview.durationMinutes || 30) * 60;
    const startMs = new Date(interview.startedAt).getTime();

    const tick = () => {
      const elapsed = Math.max(0, Math.floor((Date.now() - startMs) / 1000));
      setRemainingSeconds(Math.max(0, totalSec - elapsed));
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [interview?.startedAt, interview?.durationMinutes, interview?.status]);

  if (!interview) return null;

  const questions = interview.questions || [];
  const currentQuestion = questions.find((q) => q.index === activeIndex) || questions[0];
  const currentEvaluation = interview.evaluations?.find(
    (e) => e.questionIndex === currentQuestion?.index
  );
  const currentAnswerRecord = interview.answers?.find(
    (a) => a.questionIndex === currentQuestion?.index
  );
  const nextGeneratedQuestion = questions.find(
    (q) => q.index === (currentQuestion?.index ?? 0) + 1
  );

  const answeredCount = interview.answers?.length || 0;
  const progressPct = Math.min(
    100,
    Math.round((answeredCount / Math.max(1, interview.targetQuestionCount)) * 100)
  );

  const aiStatusText = isCompleting
    ? "Compiling Final Interview Report..."
    : isSubmitting
      ? "Evaluating your answer & adapting next question..."
      : currentEvaluation
        ? "Evaluation ready — proceed when ready"
        : "Waiting for your response";

  const handleTranscriptAppend = (chunk) => {
    setUsedVoice(true);
    setAnswerDraft((prev) => (prev.trim() ? `${prev.trim()} ${chunk}` : chunk));
  };

  const handleSubmitCurrent = async () => {
    if (!answerDraft.trim()) {
      toast.error("Please speak or type your answer before submitting.");
      return;
    }
    const res = await onSubmitAnswer({
      questionIndex: currentQuestion.index,
      answerText: answerDraft.trim(),
      inputMode: usedVoice ? "voice" : "text",
      transcriptionEdited: usedVoice && voiceEdited,
    });
    if (res?.latestEvaluation) {
      toast.success("Answer evaluated");
    }
  };

  const handleMoveNext = () => {
    if (!nextGeneratedQuestion) return;
    setActiveIndex(nextGeneratedQuestion.index);
    setAnswerDraft("");
    setUsedVoice(false);
    setVoiceEdited(false);
  };

  return (
    <div className="space-y-5">
      {/* Interview Header & Progress */}
      <div className="bg-[#1B1B18] border border-[#302F29] rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge variant="accent">
              {interview.interviewType.toUpperCase()}
            </StatusBadge>
            <StatusBadge variant="neutral">{interview.difficulty}</StatusBadge>
            <span className="inline-flex items-center gap-1.5 text-xs text-[#A09E95]">
              <CpuIcon className="w-3.5 h-3.5 text-[#9A87E8]" />
              {aiStatusText}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border font-mono text-xs ${
                remainingSeconds <= 120
                  ? "bg-[#D66B6B]/12 border-[#D66B6B]/40 text-[#D66B6B]"
                  : "bg-[#151512] border-[#302F29] text-[#EAE9E3]"
              }`}
            >
              <ClockIcon className="w-3.5 h-3.5 text-[#C49A65]" />
              {formatClock(remainingSeconds)} left
            </span>

            {answeredCount >= 1 && (
              <Button
                type="button"
                variant="success"
                size="sm"
                disabled={isCompleting || isSubmitting}
                onClick={onComplete}
              >
                {isCompleting ? (
                  <>
                    <Loader2Icon className="w-3.5 h-3.5 animate-spin" />
                    Finalizing...
                  </>
                ) : (
                  <>
                    <CheckCircle2Icon className="w-3.5 h-3.5" />
                    Finish & Get Report
                  </>
                )}
              </Button>
            )}

            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={isAbandoning || isCompleting}
              onClick={onAbandon}
            >
              <XCircleIcon className="w-3.5 h-3.5" />
              Exit
            </Button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[11px] text-[#77766F]">
            <span>
              Progress: {answeredCount} / {interview.targetQuestionCount} questions answered
            </span>
            <span className="font-mono">{progressPct}%</span>
          </div>
          <div className="h-1.5 rounded-full bg-[#151512] border border-[#262520] overflow-hidden">
            <div
              className="h-full bg-[#9A87E8] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Introduction */}
      {interview.introduction && activeIndex === 0 && (
        <div className="p-4 rounded-xl bg-[#9A87E8]/10 border border-[#9A87E8]/30 text-xs sm:text-sm text-[#EAE9E3] leading-relaxed">
          <span className="text-[10px] font-mono uppercase tracking-wider text-[#9A87E8] block mb-1">
            AI Interviewer Introduction
          </span>
          {interview.introduction}
        </div>
      )}

      {/* Active Question */}
      <InterviewQuestion
        question={currentQuestion}
        totalTarget={interview.targetQuestionCount}
      />

      {/* Candidate Answer Section */}
      {!currentEvaluation ? (
        <div className="bg-[#1B1B18] border border-[#302F29] rounded-xl p-5 space-y-4">
          <VoiceAnswerRecorder
            disabled={isSubmitting || isCompleting}
            onTranscriptAppend={handleTranscriptAppend}
            onVoiceUsed={() => setUsedVoice(true)}
          />

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="ai-answer-input" className="font-semibold text-[#EAE9E3]">
                Your Answer (Mic Speech + Editable Text)
              </label>
              <div className="flex items-center gap-3">
                {answerDraft.trim() && !isSubmitting && !isCompleting && (
                  <button
                    type="button"
                    onClick={() => {
                      setAnswerDraft("");
                      setUsedVoice(false);
                      setVoiceEdited(false);
                    }}
                    className="text-[11px] text-[#A09E95] hover:text-[#EAE9E3] underline cursor-pointer"
                  >
                    Clear
                  </button>
                )}
                <span className="text-[#9A87E8] font-mono text-[11px]">
                  {usedVoice ? "Voice + Text Active" : "Mic or Keyboard Ready"}
                </span>
              </div>
            </div>

            <textarea
              id="ai-answer-input"
              rows={6}
              value={answerDraft}
              disabled={isSubmitting || isCompleting}
              onChange={(e) => {
                setAnswerDraft(e.target.value);
                if (usedVoice) setVoiceEdited(true);
              }}
              placeholder="Click Speak with Mic above or type directly here — spoken words commit live as you speak and you can edit anytime..."
              className="w-full p-3.5 rounded-xl bg-[#151512] border border-[#302F29] text-sm text-[#EAE9E3] placeholder-[#77766F] leading-relaxed focus:outline-none focus:border-[#9A87E8]"
            />
          </div>

          <div className="flex items-center justify-between gap-3">
            <span className="text-[11px] text-[#77766F]">
              Voice transcriptions never auto-submit — stop recording and click Submit Answer when ready.
            </span>

            <Button
              type="button"
              variant="primary"
              size="md"
              disabled={isSubmitting || !answerDraft.trim()}
              onClick={handleSubmitCurrent}
            >
              {isSubmitting ? (
                <>
                  <Loader2Icon className="w-4 h-4 animate-spin" />
                  Evaluating Answer...
                </>
              ) : (
                <>
                  <SendIcon className="w-4 h-4" />
                  Submit Answer
                </>
              )}
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Submitted Answer Snapshot */}
          <div className="p-4 rounded-xl bg-[#1B1B18] border border-[#302F29] space-y-1.5">
            <div className="flex items-center justify-between text-[11px] text-[#77766F]">
              <span>Your Submitted Answer ({currentAnswerRecord?.inputMode || "text"})</span>
              <span>
                {currentAnswerRecord?.submittedAt
                  ? new Date(currentAnswerRecord.submittedAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })
                  : ""}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#EAE9E3] leading-relaxed whitespace-pre-line">
              {currentAnswerRecord?.answerText}
            </p>
          </div>

          {/* Per-Answer Evaluation */}
          <AnswerEvaluation evaluation={currentEvaluation} />

          {/* Proceed Action */}
          <div className="flex flex-wrap items-center justify-end gap-3">
            {nextGeneratedQuestion ? (
              <Button type="button" variant="success" size="md" onClick={handleMoveNext}>
                Next Question (#{nextGeneratedQuestion.index + 1})
                <ArrowRightIcon className="w-4 h-4" />
              </Button>
            ) : (
              <Button
                type="button"
                variant="primary"
                size="md"
                disabled={isCompleting}
                onClick={onComplete}
              >
                {isCompleting ? (
                  <>
                    <Loader2Icon className="w-4 h-4 animate-spin" />
                    Generating Final Report...
                  </>
                ) : (
                  <>
                    <CheckCircle2Icon className="w-4 h-4" />
                    Complete Interview & View Report
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
