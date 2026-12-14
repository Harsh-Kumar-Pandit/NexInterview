import { SparklesIcon, ShieldCheckIcon, AlertCircleIcon } from "lucide-react";

export default function FreeTrialIndicator({ wallet }) {
  if (!wallet) return null;

  if (wallet.unlimited) {
    return (
      <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#49B58A]/10 border border-[#49B58A]/30 text-xs text-[#49B58A]">
        <ShieldCheckIcon className="w-3.5 h-3.5" />
        <span>Unlimited AI interview mode active</span>
      </div>
    );
  }

  const remaining = wallet.freeCreditsRemaining ?? 0;
  const total = wallet.freeCreditsTotal ?? 2;

  if (remaining > 0) {
    return (
      <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#9A87E8]/12 border border-[#9A87E8]/35 text-xs text-[#EAE9E3]">
        <SparklesIcon className="w-3.5 h-3.5 text-[#9A87E8]" />
        <span>
          <strong className="font-mono text-[#9A87E8]">
            {remaining} / {total}
          </strong>{" "}
          free AI interview{remaining === 1 ? "" : "s"} remaining
        </span>
      </div>
    );
  }

  return (
    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#D5A64D]/12 border border-[#D5A64D]/35 text-xs text-[#D5A64D]">
      <AlertCircleIcon className="w-3.5 h-3.5" />
      <span>Free trial used ({total}/{total})</span>
    </div>
  );
}
