import mongoose from "mongoose";

const aiQuestionSchema = new mongoose.Schema(
  {
    index: { type: Number, required: true },
    questionText: { type: String, required: true },
    topic: { type: String, default: "General" },
    category: { type: String, default: "technical" },
    sourceEvidence: { type: String, default: "" },
    isFollowUp: { type: Boolean, default: false },
    followUpForIndex: { type: Number, default: null },
  },
  { _id: false }
);

const aiAnswerSchema = new mongoose.Schema(
  {
    questionIndex: { type: Number, required: true },
    questionText: { type: String, required: true },
    answerText: { type: String, required: true },
    inputMode: {
      type: String,
      enum: ["text", "voice"],
      default: "text",
    },
    transcriptionEdited: {
      type: Boolean,
      default: false,
    },
    submittedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const aiAnswerEvaluationSchema = new mongoose.Schema(
  {
    questionIndex: { type: Number, required: true },
    score: { type: Number, min: 1, max: 10, required: true },
    rubric: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    whatWasGood: { type: String, default: "" },
    whatWasMissing: { type: String, default: "" },
    howToImprove: { type: String, default: "" },
    suggestedStrongerAnswer: { type: String, default: "" },
    followUpTopics: { type: [String], default: [] },
    evaluatedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const aiInterviewReportSchema = new mongoose.Schema(
  {
    overallScore: { type: Number, min: 0, max: 100, default: null },
    interviewType: { type: String, default: "technical" },
    durationSeconds: { type: Number, default: 0 },
    totalQuestions: { type: Number, default: 0 },
    answeredCount: { type: Number, default: 0 },
    strengths: { type: [String], default: [] },
    weaknesses: { type: [String], default: [] },
    technicalKnowledgeGaps: { type: [String], default: [] },
    areasToImprove: { type: [String], default: [] },
    recommendedStudyTopics: { type: [String], default: [] },
    preparationPlan: { type: [String], default: [] },
    summary: { type: String, default: "" },
    generatedAt: { type: Date, default: null },
  },
  { _id: false }
);

const aiInterviewSchema = new mongoose.Schema(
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
    resumeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Resume",
      required: true,
    },
    idempotencyKey: {
      type: String,
      default: null,
    },
    interviewType: {
      type: String,
      enum: ["hr", "technical", "dsa", "project", "mixed"],
      required: true,
    },
    difficulty: {
      type: String,
      enum: ["beginner", "intermediate", "advanced"],
      default: "intermediate",
    },
    durationMinutes: {
      type: Number,
      enum: [15, 30, 45],
      default: 30,
    },
    style: {
      type: String,
      enum: ["friendly", "realistic"],
      default: "realistic",
    },
    targetQuestionCount: {
      type: Number,
      default: 6,
      min: 3,
      max: 12,
    },
    status: {
      type: String,
      enum: ["in_progress", "completed", "failed", "abandoned"],
      default: "in_progress",
    },
    usageSource: {
      type: String,
      enum: ["FREE_CREDIT", "TOKEN", "UNLIMITED"],
      required: true,
    },
    tokenCost: {
      type: Number,
      default: 0,
      min: 0,
    },
    creditSettled: {
      type: Boolean,
      default: false,
    },
    refunded: {
      type: Boolean,
      default: false,
    },
    introduction: {
      type: String,
      default: "",
    },
    questions: {
      type: [aiQuestionSchema],
      default: [],
    },
    answers: {
      type: [aiAnswerSchema],
      default: [],
    },
    evaluations: {
      type: [aiAnswerEvaluationSchema],
      default: [],
    },
    report: {
      type: aiInterviewReportSchema,
      default: null,
    },
    startedAt: {
      type: Date,
      default: Date.now,
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

aiInterviewSchema.index({ userId: 1, createdAt: -1 });
aiInterviewSchema.index(
  { userId: 1, idempotencyKey: 1 },
  {
    unique: true,
    partialFilterExpression: { idempotencyKey: { $type: "string" } },
  }
);

const AIInterview = mongoose.model("AIInterview", aiInterviewSchema);

export default AIInterview;
