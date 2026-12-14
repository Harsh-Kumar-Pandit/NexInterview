import mongoose from "mongoose";

const interviewInvitationSchema = new mongoose.Schema(
  {
    sessionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Session",
      required: true,
    },
    inviterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    inviteeEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    // Internal reference only — never exposed back to inviter to avoid email enumeration
    inviteeUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    token: {
      type: String,
      required: true,
      unique: true,
    },
    status: {
      type: String,
      enum: ["pending", "accepted", "rejected", "cancelled"],
      default: "pending",
    },
    respondedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

interviewInvitationSchema.index({ inviteeEmail: 1, status: 1, createdAt: -1 });
interviewInvitationSchema.index({ inviteeUserId: 1, status: 1, createdAt: -1 });
interviewInvitationSchema.index({ sessionId: 1 });

const InterviewInvitation = mongoose.model(
  "InterviewInvitation",
  interviewInvitationSchema
);

export default InterviewInvitation;
