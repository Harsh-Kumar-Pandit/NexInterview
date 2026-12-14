import mongoose from "mongoose";

const savedAnswerSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    questionId: {
      type: String,
      required: true,
      trim: true,
    },
    categoryType: {
      type: String,
      enum: ["hr", "technical"],
      required: true,
    },
    subject: {
      type: String,
      default: "",
      trim: true,
    },
    questionTitle: {
      type: String,
      default: "",
      trim: true,
    },
    answerText: {
      type: String,
      default: "",
      maxlength: 20000,
    },
    practiced: {
      type: Boolean,
      default: false,
    },
    bookmarked: {
      type: Boolean,
      default: false,
    },
    aiFeedback: {
      clarity: { type: String, default: "" },
      relevance: { type: String, default: "" },
      structure: { type: String, default: "" },
      specificity: { type: String, default: "" },
      starBreakdown: { type: String, default: "" },
      suggestions: { type: String, default: "" },
      reviewedAt: { type: Date, default: null },
    },
  },
  { timestamps: true }
);

savedAnswerSchema.index({ userId: 1, questionId: 1, categoryType: 1 }, { unique: true });
savedAnswerSchema.index({ userId: 1, categoryType: 1, updatedAt: -1 });

const SavedAnswer = mongoose.model("SavedAnswer", savedAnswerSchema);

export default SavedAnswer;
