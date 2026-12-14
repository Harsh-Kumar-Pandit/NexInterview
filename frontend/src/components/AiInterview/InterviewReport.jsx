import { useState } from "react";
import {
  AlertTriangleIcon,
  BookOpenIcon,
  CheckCircle2Icon,
  ChevronDownIcon,
  ChevronRightIcon,
  ClockIcon,
  ListChecksIcon,
  RotateCcwIcon,
} from "lucide-react";
import { Button } from "../ui/Button";
import { StatusBadge } from "../ui/Badge";

function formatReportDuration(seconds) {
  if (!seconds) return "—";
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}m ${s}s`;
}

export default function InterviewReport({ interview, onStartNew }) {
  const [openQIdx, setOpenQIdx] = useState(0);

  if (!interview?.report) return null;
  const { report } = interview;
  const score = report.overallScore ?? 0;

  return (
    <div className="space-y-6">
      {/* Header Summary Card */}
      <div className="bg-[#1B1B18] border border-[#302F29] rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge variant="accent">
              {(report.interviewType || interview.interviewType).toUpperCase()}
            </StatusBadge>
            <StatusBadge variant="neutral">{interview.difficulty}</StatusBadge>
            <span className="inline-flex items-center gap-1 text-xs font-mono text-[#A09E95]">
              <ClockIcon className="w-3.5 h-3.5 text-[#C49A65]" />
              {formatReportDuration(report.durationSeconds)}
            </span>
          </div>

          <h2 className="text-xl font-semibold text-[#EAE9E3]">
            AI Resume Interview Report
          </h2>
          <p className="text-sm text-[#A09E95] max-w-2xl leading-relaxed">
            {report.summary}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row md:flex-col items-start sm:items-center md:items-end gap-3 shrink-0">
          <div className="px-5 py-3 rounded-xl bg-[#151512] border border-[#302F29] text-center">
            <span className="text-[11px] uppercase tracking-wider text-[#77766F] block">
              Overall Estimate
            </span>
            <span
              className={`text-3xl font-mono font-bold ${
                score >= 75
                  ? "text-[#49B58A]"
                  : score >= 50
                    ? "text-[#C49A65]"
                    : "text-[#D66B6B]"
              }`}
            >
              {score}
              <span className="text-sm text-[#77766F]">/100</span>
            </span>
          </div>

          {onStartNew && (
            <Button type="button" variant="primary" size="sm" onClick={onStartNew}>
              <RotateCcwIcon className="w-3.5 h-3.5" />
              New AI Interview
            </Button>
          )}
        </div>
      </div>

      {/* Strengths, Weaknesses, Gaps, Areas */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-[#1B1B18] border border-[#302F29] rounded-xl p-5 space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#49B58A] flex items-center gap-1.5">
            <CheckCircle2Icon className="w-4 h-4" />
            Strengths
          </h3>
          <ul className="space-y-1.5 text-xs text-[#EAE9E3]">
            {(report.strengths || []).map((s, i) => (
              <li key={i} className="flex gap-2">
                <span className="text-[#49B58A]">•</span>
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-[#1B1B18] border border-[#302F29] rounded-xl p-5 space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#D5A64D] flex items-center gap-1.5">
            <AlertTriangleIcon className="w-4 h-4" />
            Weaknesses & Knowledge Gaps
          </h3>
          <ul className="space-y-1.5 text-xs text-[#A09E95]">
            {[...(report.weaknesses || []), ...(report.technicalKnowledgeGaps || [])].map(
              (w, i) => (
                <li key={i} className="flex gap-2">
                  <span className="text-[#D5A64D]">•</span>
                  <span>{w}</span>
                </li>
              )
            )}
          </ul>
        </div>

        <div className="bg-[#1B1B18] border border-[#302F29] rounded-xl p-5 space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#9A87E8] flex items-center gap-1.5">
            <BookOpenIcon className="w-4 h-4" />
            Recommended Study Topics
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {(report.recommendedStudyTopics || []).map((topic, i) => (
              <span
                key={i}
                className="px-2.5 py-1 rounded-md bg-[#151512] border border-[#302F29] text-xs text-[#EAE9E3]"
              >
                {topic}
              </span>
            ))}
          </div>
          {report.areasToImprove?.length > 0 && (
            <ul className="space-y-1 text-xs text-[#A09E95] pt-2 border-t border-[#262520]">
              {report.areasToImprove.map((area, i) => (
                <li key={i}>• {area}</li>
              ))}
            </ul>
          )}
        </div>

        <div className="bg-[#1B1B18] border border-[#302F29] rounded-xl p-5 space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#C49A65] flex items-center gap-1.5">
            <ListChecksIcon className="w-4 h-4" />
            Personalized Preparation Plan
          </h3>
          <ol className="space-y-2 text-xs text-[#EAE9E3]">
            {(report.preparationPlan || []).map((step, i) => (
              <li key={i} className="flex gap-2">
                <span className="font-mono text-[#C49A65]">{i + 1}.</span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* Question-by-Question Review */}
      <div className="bg-[#1B1B18] border border-[#302F29] rounded-xl p-5 space-y-3">
        <h3 className="text-sm font-semibold text-[#EAE9E3]">
          Question-by-Question Breakdown ({interview.answers?.length || 0} answered)
        </h3>

        <div className="space-y-2.5">
          {(interview.answers || []).map((ans) => {
            const ev = interview.evaluations?.find(
              (e) => e.questionIndex === ans.questionIndex
            );
            const isOpen = openQIdx === ans.questionIndex;
            return (
              <div
                key={ans.questionIndex}
                className="rounded-xl bg-[#151512] border border-[#302F29] overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenQIdx(isOpen ? null : ans.questionIndex)}
                  className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-[#22221E] cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {isOpen ? (
                      <ChevronDownIcon className="w-4 h-4 text-[#77766F] shrink-0" />
                    ) : (
                      <ChevronRightIcon className="w-4 h-4 text-[#77766F] shrink-0" />
                    )}
                    <span className="text-xs font-medium text-[#EAE9E3] truncate">
                      Q{ans.questionIndex + 1}: {ans.questionText}
                    </span>
                  </div>
                  {ev?.score != null && (
                    <StatusBadge variant={ev.score >= 7 ? "success" : "warning"}>
                      {ev.score}/10
                    </StatusBadge>
                  )}
                </button>

                {isOpen && (
                  <div className="px-4 pb-4 pt-2 border-t border-[#262520] space-y-3 text-xs">
                    <div>
                      <span className="text-[#77766F] font-semibold">Your Answer ({ans.inputMode}):</span>
                      <p className="text-[#EAE9E3] mt-1 whitespace-pre-line leading-relaxed">
                        {ans.answerText}
                      </p>
                    </div>
                    {ev && (
                      <>
                        <div>
                          <span className="text-[#49B58A] font-semibold">Good: </span>
                          <span className="text-[#A09E95]">{ev.whatWasGood}</span>
                        </div>
                        <div>
                          <span className="text-[#D5A64D] font-semibold">Missing: </span>
                          <span className="text-[#A09E95]">{ev.whatWasMissing}</span>
                        </div>
                        {ev.suggestedStrongerAnswer && (
                          <div className="p-2.5 rounded-lg bg-[#1B1B18] border border-[#302F29]">
                            <span className="text-[#9A87E8] font-semibold block mb-1">
                              Stronger Example Answer:
                            </span>
                            <p className="text-[#EAE9E3] leading-relaxed">
                              {ev.suggestedStrongerAnswer}
                            </p>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <p className="text-[11px] text-[#77766F] pt-2">
          Note: AI interview scores and evaluations are practice estimates based solely on written/transcribed responses, not definitive hiring decisions.
        </p>
      </div>
    </div>
  );
}
