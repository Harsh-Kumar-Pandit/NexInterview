import { FileCheck2Icon, MessageSquareQuoteIcon, SparklesIcon } from "lucide-react";
import { StatusBadge } from "../ui/Badge";

export default function InterviewQuestion({ question, totalTarget }) {
  if (!question) return null;

  return (
    <div className="rounded-xl bg-[#1B1B18] border border-[#302F29] overflow-hidden">
      <div className="h-0.5 w-full bg-gradient-to-r from-[#9A87E8] via-[#C49A65]/70 to-transparent" />

      <div className="p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#9A87E8]/15 border border-[#9A87E8]/35 text-xs font-mono font-semibold text-[#9A87E8]">
              <MessageSquareQuoteIcon className="w-3.5 h-3.5" />
              Question {question.index + 1} / ~{totalTarget}
            </span>

            {question.topic && (
              <StatusBadge variant="neutral">{question.topic}</StatusBadge>
            )}

            {question.isFollowUp && (
              <StatusBadge variant="gold">
                <SparklesIcon className="w-3 h-3" />
                Follow-Up
              </StatusBadge>
            )}
          </div>

          <span className="text-[11px] font-mono uppercase tracking-wider text-[#77766F]">
            AI Interviewer Prompt
          </span>
        </div>

        <p className="text-base sm:text-lg font-semibold text-[#EAE9E3] leading-relaxed tracking-tight">
          {question.questionText}
        </p>

        {question.sourceEvidence && (
          <div className="pt-3 border-t border-[#262520] flex items-start gap-2 text-xs text-[#A09E95]">
            <FileCheck2Icon className="w-3.5 h-3.5 text-[#49B58A] shrink-0 mt-0.5" />
            <span>
              <span className="text-[#77766F]">Resume reference:</span>{" "}
              <span className="text-[#EAE9E3]">{question.sourceEvidence}</span>
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
