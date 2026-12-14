import { ENV } from "./env.js";
import UserTokenWallet from "../models/UserTokenWallet.js";
import TokenTransaction from "../models/TokenTransaction.js";
import AIInterview from "../models/AIInterview.js";

/**
 * Ensures every authenticated user has a persistent token wallet initialized once
 * with ENV.AI_INTERVIEW.FREE_TRIALS free credits (default 2).
 */
export async function ensureWallet(user) {
  const freeTrials = ENV.AI_INTERVIEW.FREE_TRIALS;

  const result = await UserTokenWallet.findOneAndUpdate(
    { userId: user._id },
    {
      $setOnInsert: {
        userId: user._id,
        clerkId: user.clerkId,
        freeCreditsTotal: freeTrials,
        freeCreditsUsed: 0,
        freeCreditsReserved: 0,
        tokenBalance: 0,
      },
    },
    { upsert: true, new: true, includeResultMetadata: true }
  );

  const wallet = result.value;
  const createdNow = result.lastErrorObject?.updatedExisting === false;

  if (createdNow && freeTrials > 0) {
    await TokenTransaction.create({
      userId: user._id,
      clerkId: user.clerkId,
      type: "FREE_CREDIT",
      amount: freeTrials,
      balanceAfter: wallet.tokenBalance,
      description: `Welcome free trial: ${freeTrials} AI interview credits`,
    }).catch(() => { });
  }

  return wallet;
}

export function formatWalletSummary(wallet) {
  const freeTotal = wallet?.freeCreditsTotal ?? ENV.AI_INTERVIEW.FREE_TRIALS;
  const freeUsed = wallet?.freeCreditsUsed ?? 0;
  const freeReserved = wallet?.freeCreditsReserved ?? 0;
  const freeRemaining = Math.max(0, freeTotal - freeUsed);
  const availableFreeToStart = Math.max(0, freeTotal - freeUsed - freeReserved);
  const tokenBalance = wallet?.tokenBalance ?? 0;
  const tokenCost = ENV.AI_INTERVIEW.TOKEN_COST;
  const unlimited = ENV.AI_INTERVIEW.UNLIMITED;
  const enabled = ENV.AI_INTERVIEW.ENABLED;

  const eligible =
    enabled && (unlimited || availableFreeToStart > 0 || tokenBalance >= tokenCost);

  let nextUsageSource = null;
  if (enabled) {
    if (unlimited) nextUsageSource = "UNLIMITED";
    else if (availableFreeToStart > 0) nextUsageSource = "FREE_CREDIT";
    else if (tokenBalance >= tokenCost) nextUsageSource = "TOKEN";
  }

  return {
    enabled,
    unlimited,
    tokenCost,
    maxResumeSizeMb: ENV.AI_INTERVIEW.MAX_RESUME_SIZE_MB,
    freeCreditsTotal: freeTotal,
    freeCreditsUsed: freeUsed,
    freeCreditsReserved: freeReserved,
    freeCreditsRemaining: freeRemaining,
    availableFreeToStart,
    tokenBalance,
    eligible,
    nextUsageSource,
  };
}

export async function checkInterviewEligibility(user) {
  const wallet = await ensureWallet(user);
  const inProgress = await AIInterview.findOne({
    userId: user._id,
    status: "in_progress",
  })
    .select("_id interviewType difficulty durationMinutes style startedAt questions")
    .lean();

  const summary = formatWalletSummary(wallet);
  return {
    ...summary,
    inProgressInterview: inProgress || null,
  };
}

/**
 * Atomically reserves either a free-trial slot (does NOT consume freeCreditsUsed until completion)
 * or debits TOKEN_COST tokens up front when free trials are exhausted.
 */
export async function reserveUsageForStart(user, interviewId) {
  await ensureWallet(user);

  if (!ENV.AI_INTERVIEW.ENABLED) {
    return {
      ok: false,
      statusCode: 503,
      code: "FEATURE_DISABLED",
      message: "AI Resume Interviews are currently disabled.",
    };
  }

  if (ENV.AI_INTERVIEW.UNLIMITED) {
    return { ok: true, usageSource: "UNLIMITED", tokenCost: 0 };
  }

  // 1. Try atomic free-trial reservation (freeCreditsUsed + freeCreditsReserved < freeCreditsTotal)
  const reservedFreeWallet = await UserTokenWallet.findOneAndUpdate(
    {
      userId: user._id,
      $expr: {
        $lt: [{ $add: ["$freeCreditsUsed", "$freeCreditsReserved"] }, "$freeCreditsTotal"],
      },
    },
    { $inc: { freeCreditsReserved: 1 } },
    { new: true }
  );

  if (reservedFreeWallet) {
    return {
      ok: true,
      usageSource: "FREE_CREDIT",
      tokenCost: 0,
      wallet: reservedFreeWallet,
    };
  }

  // 2. Otherwise atomically debit configured token cost
  const tokenCost = ENV.AI_INTERVIEW.TOKEN_COST;
  const debitedWallet = await UserTokenWallet.findOneAndUpdate(
    {
      userId: user._id,
      tokenBalance: { $gte: tokenCost },
    },
    { $inc: { tokenBalance: -tokenCost } },
    { new: true }
  );

  if (debitedWallet) {
    try {
      await TokenTransaction.create({
        userId: user._id,
        clerkId: user.clerkId,
        type: "TOKEN_DEBIT",
        amount: -tokenCost,
        balanceAfter: debitedWallet.tokenBalance,
        description: `AI Resume Interview started (${tokenCost} token${tokenCost > 1 ? "s" : ""})`,
        relatedInterviewId: interviewId,
      });
    } catch (txErr) {
      // If duplicate transaction idempotency error somehow occurred, keep debit safe
      if (txErr?.code !== 11000) {
        console.error("Failed to log TOKEN_DEBIT transaction:", txErr.message);
      }
    }

    return {
      ok: true,
      usageSource: "TOKEN",
      tokenCost,
      wallet: debitedWallet,
    };
  }

  return {
    ok: false,
    statusCode: 403,
    code: "NO_CREDITS_OR_TOKENS",
    message:
      "Your free AI interviews are completed. Get more tokens to continue practising with personalized AI interviews.",
  };
}

/**
 * Settles usage atomically when an interview completes and its final report is saved.
 * Guarantees idempotency via AIInterview creditSettled: false -> true guard.
 */
export async function settleUsageOnComplete(interview) {
  if (!interview || interview.creditSettled) return interview;

  if (interview.usageSource === "FREE_CREDIT") {
    // Increment freeCreditsUsed atomically only while within quota, then release reservation
    const updated = await UserTokenWallet.findOneAndUpdate(
      {
        userId: interview.userId,
        $expr: { $lt: ["$freeCreditsUsed", "$freeCreditsTotal"] },
      },
      { $inc: { freeCreditsUsed: 1 } },
      { new: true }
    );

    if (!updated) {
      throw new Error("Free credit quota already exhausted during completion.");
    }

    await UserTokenWallet.findOneAndUpdate(
      { userId: interview.userId, freeCreditsReserved: { $gt: 0 } },
      { $inc: { freeCreditsReserved: -1 } }
    );
  }

  return AIInterview.findByIdAndUpdate(
    interview._id,
    { $set: { creditSettled: true } },
    { new: true }
  );
}

/**
 * Safely releases a free-credit reservation or refunds a debited token when a system/AI error
 * prevents interview completion. Protected against duplicate refunds.
 */
export async function refundUsageOnFailure(
  interview,
  reason = "Automatic refund after interview system failure"
) {
  if (!interview) return null;

  const claimed = await AIInterview.findOneAndUpdate(
    {
      _id: interview._id,
      refunded: false,
      creditSettled: false,
    },
    { $set: { refunded: true, status: "failed" } },
    { new: true }
  );

  if (!claimed) return null;

  if (claimed.usageSource === "FREE_CREDIT") {
    await UserTokenWallet.findOneAndUpdate(
      { userId: claimed.userId, freeCreditsReserved: { $gt: 0 } },
      { $inc: { freeCreditsReserved: -1 } }
    );
  } else if (claimed.usageSource === "TOKEN" && claimed.tokenCost > 0) {
    const refundedWallet = await UserTokenWallet.findOneAndUpdate(
      { userId: claimed.userId },
      { $inc: { tokenBalance: claimed.tokenCost } },
      { new: true }
    );

    try {
      await TokenTransaction.create({
        userId: claimed.userId,
        clerkId: claimed.clerkId,
        type: "REFUND",
        amount: claimed.tokenCost,
        balanceAfter: refundedWallet?.tokenBalance ?? null,
        description: reason,
        relatedInterviewId: claimed._id,
      });
    } catch (txErr) {
      if (txErr?.code !== 11000) {
        console.error("Failed to create REFUND transaction:", txErr.message);
      }
    }
  }

  return claimed;
}

/**
 * Releases reservation cleanly if a user abandons an unfinished interview.
 * Note: For FREE_CREDIT, freeCreditsUsed is untouched (only completed interviews consume free trials).
 * If TOKEN was reserved and 0 answers were submitted before abandoning due to setup/mic failure,
 * we refund only if explicitly requested on system failure; intentional abandon after answering keeps token used.
 */
export async function abandonUnfinishedInterview(interview) {
  if (!interview || interview.status !== "in_progress") return interview;

  const updated = await AIInterview.findOneAndUpdate(
    { _id: interview._id, status: "in_progress" },
    { $set: { status: "abandoned" } },
    { new: true }
  );

  if (!updated) return null;

  if (updated.usageSource === "FREE_CREDIT" && !updated.creditSettled) {
    await UserTokenWallet.findOneAndUpdate(
      { userId: updated.userId, freeCreditsReserved: { $gt: 0 } },
      { $inc: { freeCreditsReserved: -1 } }
    );
  }

  return updated;
}

/**
 * Backend-only helper for CLI/admin token adjustment. Never exposed to normal users.
 */
export async function adminAdjustUserTokens({
  user,
  amount,
  type = "ADMIN_ADJUSTMENT",
  description = "Development/admin token adjustment",
}) {
  if (!user?._id) throw new Error("Target user is required");
  const parsed = Number(amount);
  if (!Number.isInteger(parsed) || parsed === 0) {
    throw new Error("Token adjustment amount must be a non-zero integer");
  }

  await ensureWallet(user);

  const query =
    parsed < 0
      ? { userId: user._id, tokenBalance: { $gte: Math.abs(parsed) } }
      : { userId: user._id };

  const updatedWallet = await UserTokenWallet.findOneAndUpdate(
    query,
    { $inc: { tokenBalance: parsed } },
    { new: true }
  );

  if (!updatedWallet) {
    throw new Error("Insufficient token balance for negative adjustment");
  }

  const transaction = await TokenTransaction.create({
    userId: user._id,
    clerkId: user.clerkId,
    type,
    amount: parsed,
    balanceAfter: updatedWallet.tokenBalance,
    description: String(description).slice(0, 300),
  });

  return { wallet: updatedWallet, transaction };
}
