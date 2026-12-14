import mongoose from "mongoose";

const aiReviewSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    problemId: {
      type: String,
      required: true,
      trim: true,
    },
    problemTitle: {
      type: String,
      required: true,
      trim: true,
    },
    language: {
      type: String,
      enum: ["javascript", "python", "java"],
      required: true,
    },
    mode: {
      type: String,
      enum: ["review", "explain"],
      default: "review",
    },
    score: {
      type: Number,
      min: 1,
      max: 10,
      default: null,
    },
    correctness: { type: String, default: "" },
    bugs: { type: String, default: "" },
    timeComplexity: { type: String, default: "" },
    spaceComplexity: { type: String, default: "" },
    codeQuality: { type: String, default: "" },
    betterApproach: { type: String, default: "" },
    edgeCases: { type: String, default: "" },
    suggestions: { type: String, default: "" },
    explanation: { type: String, default: "" },
    provider: { type: String, default: "gemini" },
    model: { type: String, default: "" },
  },
  { timestamps: true }
);

aiReviewSchema.index({ userId: 1, createdAt: -1 });
aiReviewSchema.index({ userId: 1, problemId: 1, createdAt: -1 });

const AiReview = mongoose.model("AiReview", aiReviewSchema);

export default AiReview;
