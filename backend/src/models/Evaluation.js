import mongoose from "mongoose";

const roundScoreSchema = new mongoose.Schema(
  {
    roundId: { type: String, default: "" },
    roundTitle: { type: String, required: true },
    roundType: { type: String, default: "dsa" },
    aiScore: { type: Number, min: 1, max: 10, default: null },
    humanScore: { type: Number, min: 1, max: 5, default: null },
    summary: { type: String, default: "" },
  },
  { _id: false }
);

const evaluationSchema = new mongoose.Schema(
  {
    sessionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Session",
      required: true,
      unique: true,
    },
    problem: { type: String, required: true },
    problemId: { type: String, default: "" },
    interviewType: {
      type: String,
      enum: ["dsa", "hr", "technical", "mixed"],
      default: "dsa",
    },
    difficulty: { type: String, default: "medium" },
    hostId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    candidateId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    // Automated Evaluation (Judge0 + Gemini text/code analysis — strictly separate from human ratings)
    automatedEvaluation: {
      score: { type: Number, min: 1, max: 10, default: null },
      correctness: { type: String, default: "" },
      codeQuality: { type: String, default: "" },
      timeComplexity: { type: String, default: "" },
      spaceComplexity: { type: String, default: "" },
      approach: { type: String, default: "" },
      edgeCases: { type: String, default: "" },
      // HR dimensions (written response only)
      answerStructure: { type: String, default: "" },
      relevance: { type: String, default: "" },
      clarity: { type: String, default: "" },
      specificity: { type: String, default: "" },
      // Technical dimensions
      conceptualUnderstanding: { type: String, default: "" },
      accuracy: { type: String, default: "" },
      explanationQuality: { type: String, default: "" },
      followUpPerformance: { type: String, default: "" },
      // Mixed & summary
      strengths: { type: String, default: "" },
      weaknesses: { type: String, default: "" },
      improvementSuggestions: { type: String, default: "" },
      roundScores: { type: [roundScoreSchema], default: [] },
      testsPassed: { type: Boolean, default: null },
      language: { type: String, default: "javascript" },
      codeSnapshot: { type: String, default: "" },
      provider: { type: String, default: "gemini" },
      model: { type: String, default: "" },
      generatedAt: { type: Date, default: null },
    },

    // Human Interviewer Ratings & Feedback
    humanEvaluation: {
      problemUnderstanding: { type: Number, min: 1, max: 5, default: null },
      approachSelection: { type: Number, min: 1, max: 5, default: null },
      codeQuality: { type: Number, min: 1, max: 5, default: null },
      correctness: { type: Number, min: 1, max: 5, default: null },
      problemSolvingAbility: { type: Number, min: 1, max: 5, default: null },
      communicationClarity: { type: Number, min: 1, max: 5, default: null },
      conceptualDepth: { type: Number, min: 1, max: 5, default: null },
      overallRating: { type: Number, min: 1, max: 5, default: null },
      roundScores: { type: [roundScoreSchema], default: [] },
      strengths: { type: String, default: "" },
      weaknesses: { type: String, default: "" },
      interviewerFeedback: { type: String, default: "" },
      improvementSuggestions: { type: String, default: "" },
      submittedAt: { type: Date, default: null },
    },
  },
  { timestamps: true }
);

evaluationSchema.index({ hostId: 1, createdAt: -1 });
evaluationSchema.index({ candidateId: 1, createdAt: -1 });

const Evaluation = mongoose.model("Evaluation", evaluationSchema);

export default Evaluation;
