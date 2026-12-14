import { CoinsIcon } from "lucide-react";
import { Button } from "../ui/Button";

export default function TokenBalance({ wallet, onBuyTokens }) {
  if (!wallet) return null;

  const freeRem = wallet.freeCreditsRemaining ?? 0;
  const tokens = wallet.tokenBalance ?? 0;
  const needsTokens = !wallet.unlimited && freeRem === 0 && tokens < (wallet.tokenCost ?? 1);

  return (
    <div className="inline-flex flex-wrap items-center gap-2.5">
      <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#1B1B18] border border-[#302F29] text-xs">
        <CoinsIcon className="w-3.5 h-3.5 text-[#C49A65]" />
        <span className="text-[#A09E95]">Tokens:</span>
        <span className="font-mono font-semibold text-[#EAE9E3]">{tokens}</span>
      </div>

      {needsTokens && onBuyTokens && (
        <Button type="button" variant="gold" size="sm" onClick={onBuyTokens}>
          Buy Tokens
        </Button>
      )}
    </div>
  );
}
