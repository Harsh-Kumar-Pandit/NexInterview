import { CoinsIcon, HistoryIcon } from "lucide-react";
import { Card, CardHeader } from "../ui/Card";
import { StatusBadge } from "../ui/Badge";
import { Button } from "../ui/Button";

function getTxVariant(type) {
  if (type === "FREE_CREDIT" || type === "TOKEN_CREDIT" || type === "REFUND") return "success";
  if (type === "TOKEN_DEBIT") return "warning";
  return "neutral";
}

export default function TokenWallet({ wallet, transactions = [], onBuyTokens }) {
  if (!wallet) return null;

  const isExhausted =
    !wallet.unlimited &&
    (wallet.freeCreditsRemaining ?? 0) === 0 &&
    (wallet.tokenBalance ?? 0) < (wallet.tokenCost ?? 1);

  return (
    <Card>
      <CardHeader
        title="Token Wallet & Trial Usage"
        subtitle="Backend-enforced AI interview credits and transaction history"
        action={
          <Button type="button" variant="gold" size="sm" onClick={onBuyTokens}>
            <CoinsIcon className="w-3.5 h-3.5" />
            Buy Tokens
          </Button>
        }
      />

      <div className="p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-3.5 rounded-lg bg-[#151512] border border-[#302F29]">
            <p className="text-[11px] text-[#77766F]">Free Interviews Remaining</p>
            <p className="text-xl font-mono font-semibold text-[#9A87E8] mt-1">
              {wallet.freeCreditsRemaining ?? 0} / {wallet.freeCreditsTotal ?? 2}
            </p>
            <p className="text-[11px] text-[#77766F] mt-0.5">
              {wallet.freeCreditsUsed ?? 0} completed
            </p>
          </div>

          <div className="p-3.5 rounded-lg bg-[#151512] border border-[#302F29]">
            <p className="text-[11px] text-[#77766F]">Token Balance</p>
            <p className="text-xl font-mono font-semibold text-[#C49A65] mt-1">
              {wallet.tokenBalance ?? 0}
            </p>
            <p className="text-[11px] text-[#77766F] mt-0.5">
              {wallet.tokenCost ?? 1} token per interview
            </p>
          </div>

          <div className="p-3.5 rounded-lg bg-[#151512] border border-[#302F29]">
            <p className="text-[11px] text-[#77766F]">Usage Status</p>
            <p className="text-sm font-semibold text-[#EAE9E3] mt-1.5">
              {wallet.unlimited
                ? "Unlimited (Dev Mode)"
                : wallet.eligible
                  ? "Ready to Start"
                  : "Credits Exhausted"}
            </p>
            <p className="text-[11px] text-[#77766F] mt-1">
              {wallet.enabled ? "AI interviews enabled" : "Feature disabled"}
            </p>
          </div>
        </div>

        {isExhausted && (
          <div className="p-3.5 rounded-lg bg-[#C49A65]/10 border border-[#C49A65]/30 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div>
              <p className="font-semibold text-[#EAE9E3]">
                Your free AI interviews are completed.
              </p>
              <p className="text-[#A09E95] mt-0.5">
                Get more tokens to continue practising with personalized AI interviews.
              </p>
            </div>
            <Button type="button" variant="gold" size="sm" onClick={onBuyTokens}>
              Buy Tokens
            </Button>
          </div>
        )}

        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#EAE9E3]">
            <HistoryIcon className="w-3.5 h-3.5 text-[#77766F]" />
            Recent Token Transactions
          </div>

          {transactions.length === 0 ? (
            <p className="text-xs text-[#77766F] py-2">No transactions recorded yet.</p>
          ) : (
            <div className="divide-y divide-[#262520] rounded-lg border border-[#302F29] bg-[#151512]">
              {transactions.slice(0, 8).map((tx) => (
                <div
                  key={tx._id}
                  className="px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <StatusBadge variant={getTxVariant(tx.type)}>{tx.type}</StatusBadge>
                      <span className="text-[#EAE9E3] truncate">{tx.description}</span>
                    </div>
                    <p className="text-[11px] text-[#77766F] mt-0.5">
                      {new Date(tx.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <div className="text-right font-mono shrink-0">
                    <span
                      className={
                        tx.amount >= 0 ? "text-[#49B58A] font-semibold" : "text-[#D5A64D] font-semibold"
                      }
                    >
                      {tx.amount >= 0 ? `+${tx.amount}` : tx.amount}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}
