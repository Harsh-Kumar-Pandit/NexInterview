export function DifficultyBadge({ difficulty = "Easy" }) {
  const norm = difficulty.toLowerCase();
  const styles =
    norm === "hard"
      ? "bg-[#D66B6B]/12 text-[#D66B6B] border-[#D66B6B]/30"
      : norm === "medium"
        ? "bg-[#D5A64D]/12 text-[#D5A64D] border-[#D5A64D]/30"
        : "bg-[#49B58A]/12 text-[#49B58A] border-[#49B58A]/30";

  const label = difficulty.charAt(0).toUpperCase() + difficulty.slice(1).toLowerCase();

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${styles}`}
    >
      {label}
    </span>
  );
}

export function StatusBadge({ variant = "neutral", children }) {
  const map = {
    neutral: "bg-[#22221E] text-[#A09E95] border-[#302F29]",
    accent: "bg-[#9A87E8]/12 text-[#9A87E8] border-[#9A87E8]/30",
    gold: "bg-[#C49A65]/12 text-[#C49A65] border-[#C49A65]/30",
    success: "bg-[#49B58A]/12 text-[#49B58A] border-[#49B58A]/30",
    warning: "bg-[#D5A64D]/12 text-[#D5A64D] border-[#D5A64D]/30",
    error: "bg-[#D66B6B]/12 text-[#D66B6B] border-[#D66B6B]/30",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-medium border ${map[variant] || map.neutral}`}
    >
      {children}
    </span>
  );
}

export function TopicTag({ children }) {
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-[#151512] text-[#A09E95] border border-[#302F29]">
      {children}
    </span>
  );
}
