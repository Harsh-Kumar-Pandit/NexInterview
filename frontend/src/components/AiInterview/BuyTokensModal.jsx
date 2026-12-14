import { CoinsIcon, LockIcon, XIcon } from "lucide-react";
import { Button } from "../ui/Button";

const PREVIEW_PACKS = [
  {
    name: "Starter Pack",
    tokens: "5 Tokens",
    desc: "5 personalized AI resume interviews across any interview type.",
  },
  {
    name: "Practice Pack",
    tokens: "15 Tokens",
    desc: "Consistent weekly preparation across HR, DSA, Technical & Project rounds.",
  },
  {
    name: "Pro Pack",
    tokens: "40 Tokens",
    desc: "Intensive placement sprint preparation with full analytics history.",
  },
];

export default function BuyTokensModal({ isOpen, onClose, wallet }) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="buy-tokens-title"
    >
      <div className="w-full max-w-2xl bg-[#1B1B18] border border-[#302F29] rounded-xl overflow-hidden shadow-2xl">
        <div className="px-5 py-4 border-b border-[#302F29] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CoinsIcon className="w-4 h-4 text-[#C49A65]" />
            <h2 id="buy-tokens-title" className="text-base font-semibold text-[#EAE9E3]">
              AI Interview Tokens
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#77766F] hover:text-[#EAE9E3] hover:bg-[#22221E] cursor-pointer"
            aria-label="Close modal"
          >
            <XIcon className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          <div className="p-4 rounded-xl bg-[#151512] border border-[#C49A65]/35 space-y-1.5">
            <p className="text-sm font-semibold text-[#EAE9E3]">
              Token purchases are coming soon.
            </p>
            <p className="text-xs text-[#A09E95] leading-relaxed">
              Your free AI interviews are completed. Get more tokens to continue practising with
              personalized AI interviews. These preview packages show planned tiers and cannot be
              purchased yet.
            </p>
            {wallet && (
              <p className="text-[11px] font-mono text-[#77766F] pt-1">
                Current Balance: {wallet.tokenBalance ?? 0} tokens · Free credits used:{" "}
                {wallet.freeCreditsUsed ?? 0}/{wallet.freeCreditsTotal ?? 2}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {PREVIEW_PACKS.map((pack) => (
              <div
                key={pack.name}
                className="p-4 rounded-xl bg-[#151512] border border-[#302F29] flex flex-col justify-between gap-4 opacity-85"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-[#EAE9E3]">{pack.name}</span>
                    <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-[#22221E] border border-[#302F29] text-[#77766F]">
                      Preview
                    </span>
                  </div>
                  <p className="text-lg font-mono font-semibold text-[#C49A65]">
                    {pack.tokens}
                  </p>
                  <p className="text-xs text-[#A09E95] leading-relaxed">{pack.desc}</p>
                </div>

                <Button type="button" variant="secondary" size="sm" disabled className="w-full">
                  <LockIcon className="w-3.5 h-3.5" />
                  Coming Soon
                </Button>
              </div>
            ))}
          </div>

          <div className="flex justify-end pt-2 border-t border-[#262520]">
            <Button type="button" variant="primary" size="sm" onClick={onClose}>
              Close
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
