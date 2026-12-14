import mongoose from "mongoose";

const timelineEventSchema = new mongoose.Schema(
  {
    event: { type: String, required: true },
    actorName: { type: String, default: "System" },
    actorRole: { type: String, default: "system" },
    detail: { type: String, default: "" },
    timestamp: { type: Date, default: Date.now },
  },
  { _id: false }
);

const customTestCaseSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    label: { type: String, default: "Custom Case" },
    input: { type: String, default: "" },
    expectedOutput: { type: String, default: "" },
  },
  { _id: false }
);

const questionItemSchema = new mongoose.Schema(
  {
    questionId: { type: String, default: "" },
    title: { type: String, required: true },
    categoryType: {
      type: String,
      enum: ["dsa", "hr", "technical", "project", "custom"],
      default: "dsa",
    },
    subject: { type: String, default: "" },
    difficulty: { type: String, default: "medium" },
    promptText: { type: String, default: "" },
    expectedFocus: { type: String, default: "" },
  },
  { _id: false }
);

const roundItemSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    title: { type: String, required: true },
    type: {
      type: String,
      enum: ["dsa", "hr", "technical", "project"],
      required: true,
    },
    durationMinutes: { type: Number, default: 15, min: 1, max: 180 },
    questions: { type: [questionItemSchema], default: [] },
  },
  { _id: false }
);

const sessionSchema = new mongoose.Schema(
  {
    problem: {
      type: String,
      required: true,
    },
    problemId: {
      type: String,
      default: "",
    },
    difficulty: {
      type: String,
      enum: ["easy", "medium", "hard"],
      required: true,
    },
    interviewType: {
      type: String,
      enum: ["dsa", "hr", "technical", "mixed"],
      default: "dsa",
    },
    questions: {
      type: [questionItemSchema],
      default: [],
    },
    rounds: {
      type: [roundItemSchema],
      default: [],
    },
    currentRoundIndex: {
      type: Number,
      default: 0,
    },
    currentQuestionIndex: {
      type: Number,
      default: 0,
    },
    roundStartedAt: {
      type: Date,
      default: null,
    },
    totalDurationMinutes: {
      type: Number,
      default: 45,
      min: 5,
      max: 240,
    },
    instructions: {
      type: String,
      default: "",
      maxlength: 2000,
    },
    scheduledFor: {
      type: Date,
      default: null,
    },
    visibility: {
      type: String,
      enum: ["public", "private"],
      default: "public",
    },
    inviteCode: {
      type: String,
      unique: true,
      sparse: true,
    },
    invitedEmail: {
      type: String,
      default: "",
      lowercase: true,
      trim: true,
    },
    invitationStatus: {
      type: String,
      enum: ["none", "pending", "accepted", "rejected"],
      default: "none",
    },
    host: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    participant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    status: {
      type: String,
      enum: ["waiting", "active", "completed", "cancelled"],
      default: "waiting",
    },
    language: {
      type: String,
      enum: ["javascript", "python", "java"],
      default: "javascript",
    },
    yjsState: {
      type: Buffer,
      default: null,
    },
    customTestCases: {
      type: [customTestCaseSchema],
      default: [],
    },
    lastExecution: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    interviewerNotes: {
      type: String,
      default: "",
      maxlength: 20000,
    },
    startedAt: {
      type: Date,
      default: null,
    },
    endedAt: {
      type: Date,
      default: null,
    },
    durationSeconds: {
      type: Number,
      default: 0,
    },
    timeline: {
      type: [timelineEventSchema],
      default: [],
    },
    callId: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

sessionSchema.index({ status: 1, visibility: 1, createdAt: -1 });
sessionSchema.index({ host: 1, createdAt: -1 });
sessionSchema.index({ participant: 1, createdAt: -1 });
sessionSchema.index({ invitedEmail: 1, status: 1 });

const Session = mongoose.model("Session", sessionSchema);

export default Session;
