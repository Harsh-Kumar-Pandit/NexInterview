import {
  AlertTriangleIcon,
  BugIcon,
  CheckCircle2Icon,
  LayersIcon,
  ShieldCheckIcon,
  SparklesIcon,
  XIcon,
  ZapIcon,
} from "lucide-react";
import { StatusBadge } from "../ui/Badge";

const parseBullets = (val) => {
  if (!val) return [];
  if (Array.isArray(val)) return val.filter(Boolean);
  const lower = val.toLowerCase().trim();
  if (["none found", "no bugs", "no issues", "no edge", "none"].some((k) => lower.startsWith(k))) {
    return [];
  }
  return val
    .split("\n")
    .map((line) => line.replace(/^[\s\-•*\d.]+/, "").trim())
    .filter((line) => line.length > 2);
};

function ReviewSection({ icon: IconComp, title, badge, children }) {
  return (
    <div className="rounded-xl bg-[#1B1B18] border border-[#302F29] overflow-hidden">
      <div className="px-4 py-2.5 border-b border-[#262520] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {IconComp && <IconComp className="w-3.5 h-3.5 text-[#9A87E8]" />}
          <span className="text-xs font-semibold text-[#EAE9E3]">{title}</span>
        </div>
        {badge}
      </div>
      <div className="p-4 text-xs text-[#A09E95] leading-relaxed">{children}</div>
    </div>
  );
}

function BulletList({ text }) {
  const items = parseBullets(text);
  if (!items.length) {
    return <p className="text-xs text-[#77766F]">None found.</p>;
  }
  return (
    <ul className="space-y-1.5">
      {items.map((item, idx) => (
        <li key={idx} className="flex items-start gap-2 text-xs text-[#A09E95]">
          <span className="w-1 h-1 rounded-full bg-[#77766F] mt-2 shrink-0" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export default function CodeAnalyse({ review, onClose }) {
  if (!review) return null;

  const score = Math.min(10, Math.max(0, parseInt(review.score, 10) || 0));
  const scoreColor =
    score >= 7 ? "text-[#49B58A]" : score >= 4 ? "text-[#D5A64D]" : "text-[#D66B6B]";
  const verdict =
    score >= 7 ? "Strong solution" : score >= 4 ? "Solid foundation" : "Needs refinement";

  const bugCount = parseBullets(review.bugs).length;
  const edgeCount = parseBullets(review.edgeCases).length;

  const textLower = (review.correctness || "").toLowerCase();
  const appearsCorrect =
    textLower.includes("correctly") ||
    (textLower.includes("correct") &&
      !textLower.includes("incorrect") &&
      !textLower.includes("not correct") &&
      !textLower.includes("does not"));

  return (
    <div className="h-full flex flex-col bg-[#151512] text-[#EAE9E3] overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3.5 bg-[#1B1B18] border-b border-[#302F29] flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <SparklesIcon className="w-4 h-4 text-[#C49A65]" />
          <div>
            <h2 className="text-sm font-semibold text-[#EAE9E3]">AI Code Review</h2>
            <p className="text-[11px] text-[#77766F]">
              Gemini evaluation · Verify correctness via Judge0 tests
            </p>
          </div>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-[#151512] border border-[#302F29] text-[#A09E95] hover:text-[#EAE9E3] cursor-pointer"
            aria-label="Close AI review"
          >
            <XIcon className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {/* Score */}
        <div className="rounded-xl bg-[#1B1B18] border border-[#302F29] p-4 flex items-center justify-between gap-4">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-[#77766F]">
              Review Score
            </p>
            <p className={`text-base font-semibold mt-0.5 ${scoreColor}`}>{verdict}</p>
          </div>
          <div className={`text-2xl font-mono font-semibold ${scoreColor}`}>
            {score}/10
          </div>
        </div>

        {/* Complexity Grid */}
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-[#1B1B18] border border-[#302F29] p-3.5">
            <p className="text-[10px] uppercase tracking-wider text-[#77766F]">
              Time Complexity
            </p>
            <p className="text-xs font-mono text-[#EAE9E3] mt-1 leading-relaxed">
              {review.timeComplexity || "—"}
            </p>
          </div>
          <div className="rounded-xl bg-[#1B1B18] border border-[#302F29] p-3.5">
            <p className="text-[10px] uppercase tracking-wider text-[#77766F]">
              Space Complexity
            </p>
            <p className="text-xs font-mono text-[#EAE9E3] mt-1 leading-relaxed">
              {review.spaceComplexity || "—"}
            </p>
          </div>
        </div>

        <ReviewSection
          icon={ShieldCheckIcon}
          title="Correctness"
          badge={
            <StatusBadge variant={appearsCorrect ? "success" : "warning"}>
              {appearsCorrect ? "Looks sound" : "Review closely"}
            </StatusBadge>
          }
        >
          {review.correctness || "No correctness notes provided."}
        </ReviewSection>

        {review.codeQuality && (
          <ReviewSection icon={LayersIcon} title="Code Quality">
            {review.codeQuality}
          </ReviewSection>
        )}

        <ReviewSection
          icon={BugIcon}
          title="Bugs"
          badge={
            <StatusBadge variant={bugCount > 0 ? "error" : "success"}>
              {bugCount > 0 ? `${bugCount} found` : "Clean"}
            </StatusBadge>
          }
        >
          <BulletList text={review.bugs} />
        </ReviewSection>

        <ReviewSection icon={ZapIcon} title="Optimization & Better Approach">
          {review.betterApproach || "Current approach looks optimal."}
        </ReviewSection>

        <ReviewSection
          icon={AlertTriangleIcon}
          title="Edge Cases"
          badge={
            edgeCount > 0 ? (
              <StatusBadge variant="warning">{edgeCount} noted</StatusBadge>
            ) : null
          }
        >
          <BulletList text={review.edgeCases} />
        </ReviewSection>

        {review.suggestions && (
          <ReviewSection icon={CheckCircle2Icon} title="Improvement Suggestions">
            <BulletList text={review.suggestions} />
          </ReviewSection>
        )}
      </div>
    </div>
  );
}
