import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    profileImage: {
      type: String,
      default: "",
    },
    clerkId: {
      type: String,
      required: true,
      unique: true,
    },
    preferences: {
      preferredLanguage: {
        type: String,
        enum: ["javascript", "python", "java"],
        default: "javascript",
      },
      editorTheme: {
        type: String,
        enum: ["vs-dark", "hc-black", "vs"],
        default: "vs-dark",
      },
      fontSize: {
        type: Number,
        min: 12,
        max: 22,
        default: 14,
      },
    },
    bookmarks: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);

export default User;
