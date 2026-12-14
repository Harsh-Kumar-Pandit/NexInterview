import { connectDB } from "../lib/db.js";
import User from "../models/User.js";
import { adminAdjustUserTokens } from "../lib/tokenWallet.js";

/**
 * Protected development/admin CLI utility to credit or adjust user tokens.
 * Usage:
 *   node src/scripts/creditTokens.js <user-email-or-clerkId> <integer-amount> [description]
 */
async function run() {
  const [, , identifier, rawAmount, ...reasonParts] = process.argv;

  if (!identifier || !rawAmount) {
    console.error(
      "Usage: node src/scripts/creditTokens.js <email-or-clerkId> <amount> [description]"
    );
    process.exit(1);
  }

  const amount = Number.parseInt(rawAmount, 10);
  if (!Number.isInteger(amount) || amount === 0) {
    console.error("Error: <amount> must be a non-zero integer.");
    process.exit(1);
  }

  const description =
    reasonParts.join(" ").trim() ||
    (amount > 0 ? `Admin/Dev token credit (+${amount})` : `Admin/Dev token debit (${amount})`);

  await connectDB();

  const user = await User.findOne({
    $or: [{ email: identifier.toLowerCase().trim() }, { clerkId: identifier.trim() }],
  });

  if (!user) {
    console.error(`User not found for "${identifier}"`);
    process.exit(1);
  }

  const { wallet, transaction } = await adminAdjustUserTokens({
    user,
    amount,
    type: amount > 0 ? "TOKEN_CREDIT" : "ADMIN_ADJUSTMENT",
    description,
  });

  console.log("Token adjustment succeeded:");
  console.log({
    user: { id: user._id.toString(), email: user.email, clerkId: user.clerkId },
    newTokenBalance: wallet.tokenBalance,
    transactionId: transaction._id.toString(),
    amount: transaction.amount,
    description: transaction.description,
  });

  process.exit(0);
}

run().catch((err) => {
  console.error("Failed to adjust tokens:", err.message);
  process.exit(1);
});
