import { CalendarIcon, ChevronRightIcon, CpuIcon, RotateCcwIcon } from "lucide-react";
import { StatusBadge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { EmptyState } from "../ui/StateViews";

export default function InterviewHistory({
  interviews = [],
  selectedId,
  onSelect,
  onRetryConfig,
}) {
  if (!interviews.length) {
    return (
      <EmptyState
        icon={<CpuIcon className="w-5 h-5" />}
        title="No AI resume interviews yet"
        description="Upload your PDF resume and complete an AI Resume Interview to build your report history."
      />
    );
  }

  return (
    <div className="space-y-2.5">
      {interviews.map((item) => {
        const isSelected = selectedId === item._id;
        const score = item.report?.overallScore;
        return (
          <div
            key={item._id}
            onClick={() => onSelect?.(item)}
            className={`p-4 rounded-xl border transition-colors cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
              isSelected
                ? "bg-[#22221E] border-[#9A87E8]/60"
                : "bg-[#1B1B18] border-[#302F29] hover:border-[#424038]"
            }`}
          >
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge variant="accent">
                  {item.interviewType.toUpperCase()}
                </StatusBadge>
                <StatusBadge
                  variant={
                    item.status === "completed"
                      ? "success"
                      : item.status === "in_progress"
                        ? "gold"
                        : "neutral"
                  }
                >
                  {item.status.replace("_", " ")}
                </StatusBadge>
                <span className="text-xs text-[#A09E95] capitalize">
                  {item.difficulty} · {item.durationMinutes}m · {item.usageSource}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3 text-xs text-[#77766F]">
                <span className="inline-flex items-center gap-1">
                  <CalendarIcon className="w-3.5 h-3.5" />
                  {new Date(item.createdAt).toLocaleString()}
                </span>
                <span>{item.answers?.length || 0} answers</span>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              {typeof score === "number" && (
                <span
                  className={`px-2.5 py-1 rounded-lg bg-[#151512] border border-[#302F29] font-mono text-xs font-semibold ${
                    score >= 75
                      ? "text-[#49B58A]"
                      : score >= 50
                        ? "text-[#C49A65]"
                        : "text-[#D66B6B]"
                  }`}
                >
                  {score}/100
                </span>
              )}

              {onRetryConfig && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    onRetryConfig(item);
                  }}
                >
                  <RotateCcwIcon className="w-3.5 h-3.5" />
                  Retry
                </Button>
              )}

              <ChevronRightIcon className="w-4 h-4 text-[#77766F]" />
            </div>
          </div>
        );
      })}
    </div>
  );
}
