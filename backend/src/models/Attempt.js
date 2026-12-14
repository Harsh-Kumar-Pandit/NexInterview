import mongoose from "mongoose";

const attemptSchema = new mongoose.Schema(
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
    difficulty: {
      type: String,
      default: "Easy",
    },
    topics: {
      type: [String],
      default: [],
    },
    language: {
      type: String,
      enum: ["javascript", "python", "java"],
      required: true,
    },
    code: {
      type: String,
      required: true,
      maxlength: 100000,
    },
    type: {
      type: String,
      enum: ["run", "submit"],
      default: "submit",
    },
    status: {
      type: String,
      enum: ["passed", "failed", "error"],
      required: true,
    },
    output: {
      type: String,
      default: "",
    },
    error: {
      type: String,
      default: "",
    },
    executionTimeMs: {
      type: Number,
      default: null,
    },
  },
  { timestamps: true }
);

attemptSchema.index({ userId: 1, createdAt: -1 });
attemptSchema.index({ userId: 1, problemId: 1, type: 1, status: 1 });

const Attempt = mongoose.model("Attempt", attemptSchema);

export default Attempt;
