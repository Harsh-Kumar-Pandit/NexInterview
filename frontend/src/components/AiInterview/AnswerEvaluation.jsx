import { CheckCircle2Icon, CpuIcon, SparklesIcon } from "lucide-react";
import { StatusBadge } from "../ui/Badge";

export default function AnswerEvaluation({ evaluation }) {
  if (!evaluation) return null;

  const rubricEntries =
    evaluation.rubric && typeof evaluation.rubric === "object"
      ? Object.entries(evaluation.rubric)
      : [];

  return (
    <div className="p-5 rounded-xl bg-[#1B1B18] border border-[#9A87E8]/40 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#262520]">
        <div className="flex items-center gap-2">
          <CpuIcon className="w-4 h-4 text-[#9A87E8]" />
          <h3 className="text-sm font-semibold text-[#EAE9E3]">AI Answer Feedback</h3>
        </div>

        <StatusBadge variant={evaluation.score >= 7 ? "success" : "warning"}>
          Estimated Score: {evaluation.score}/10
        </StatusBadge>
      </div>

      {rubricEntries.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
          {rubricEntries.map(([key, val]) => (
            <div
              key={key}
              className="p-2.5 rounded-lg bg-[#151512] border border-[#302F29]"
            >
              <div className="text-[10px] uppercase tracking-wider text-[#9A87E8]">
                {key.replace(/([A-Z])/g, " $1").trim()}
              </div>
              <p className="text-[#A09E95] mt-1">{String(val || "—")}</p>
            </div>
          ))}
        </div>
      )}

      <div className="space-y-3 text-xs">
        <div className="p-3 rounded-lg bg-[#151512] border border-[#302F29]">
          <div className="font-semibold text-[#49B58A] flex items-center gap-1.5 mb-1">
            <CheckCircle2Icon className="w-3.5 h-3.5" />
            What Was Good
          </div>
          <p className="text-[#EAE9E3] leading-relaxed whitespace-pre-line">
            {evaluation.whatWasGood}
          </p>
        </div>

        <div className="p-3 rounded-lg bg-[#151512] border border-[#302F29]">
          <div className="font-semibold text-[#D5A64D] mb-1">What Was Missing</div>
          <p className="text-[#A09E95] leading-relaxed whitespace-pre-line">
            {evaluation.whatWasMissing}
          </p>
        </div>

        <div className="p-3 rounded-lg bg-[#151512] border border-[#302F29]">
          <div className="font-semibold text-[#EAE9E3] mb-1">How to Improve</div>
          <p className="text-[#A09E95] leading-relaxed whitespace-pre-line">
            {evaluation.howToImprove}
          </p>
        </div>

        {evaluation.suggestedStrongerAnswer && (
          <div className="p-3 rounded-lg bg-[#151512] border border-[#49B58A]/35">
            <div className="font-semibold text-[#49B58A] flex items-center gap-1.5 mb-1">
              <SparklesIcon className="w-3.5 h-3.5" />
              Suggested Stronger Answer
            </div>
            <p className="text-[#EAE9E3] leading-relaxed whitespace-pre-line">
              {evaluation.suggestedStrongerAnswer}
            </p>
          </div>
        )}

        {evaluation.followUpTopics?.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[#77766F]">Follow-up study topics:</span>
            {evaluation.followUpTopics.map((topic, idx) => (
              <span
                key={idx}
                className="px-2 py-0.5 rounded bg-[#151512] border border-[#302F29] text-[#A09E95]"
              >
                {topic}
              </span>
            ))}
          </div>
        )}
      </div>

      <p className="text-[11px] text-[#77766F]">
        AI scores are practice estimates derived solely from your submitted text response, not final hiring decisions.
      </p>
    </div>
  );
}
