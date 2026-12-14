import mongoose from "mongoose";

const draftSchema = new mongoose.Schema(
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
    language: {
      type: String,
      enum: ["javascript", "python", "java"],
      required: true,
    },
    code: {
      type: String,
      default: "",
      maxlength: 100000,
    },
    clientUpdatedAt: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

draftSchema.index({ userId: 1, problemId: 1, language: 1 }, { unique: true });
draftSchema.index({ userId: 1, updatedAt: -1 });

const Draft = mongoose.model("Draft", draftSchema);

export default Draft;
