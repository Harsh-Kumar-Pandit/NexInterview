import mongoose from "mongoose";

const noteSchema = new mongoose.Schema(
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
    content: {
      type: String,
      default: "",
      maxlength: 20000,
    },
  },
  { timestamps: true }
);

noteSchema.index({ userId: 1, problemId: 1 }, { unique: true });

const Note = mongoose.model("Note", noteSchema);

export default Note;
