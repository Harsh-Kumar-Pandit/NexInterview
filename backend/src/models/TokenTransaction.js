import mongoose from "mongoose";

const tokenTransactionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    clerkId: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      enum: ["FREE_CREDIT", "TOKEN_CREDIT", "TOKEN_DEBIT", "REFUND", "ADMIN_ADJUSTMENT"],
      required: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    balanceAfter: {
      type: Number,
      default: null,
    },
    description: {
      type: String,
      required: true,
      maxlength: 300,
    },
    relatedInterviewId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AIInterview",
      default: null,
    },
  },
  { timestamps: true }
);

tokenTransactionSchema.index({ userId: 1, createdAt: -1 });
// Guarantees idempotency per interview per transaction type (e.g., max 1 debit & 1 refund per interview)
tokenTransactionSchema.index(
  { relatedInterviewId: 1, type: 1 },
  {
    unique: true,
    partialFilterExpression: { relatedInterviewId: { $ne: null } },
  }
);

const TokenTransaction = mongoose.model("TokenTransaction", tokenTransactionSchema);

export default TokenTransaction;
