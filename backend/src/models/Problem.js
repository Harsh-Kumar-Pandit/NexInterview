import mongoose from "mongoose";

const exampleSchema = new mongoose.Schema(
  {
    input: { type: String, required: true },
    output: { type: String, required: true },
    explanation: { type: String, default: "" },
  },
  { _id: false }
);

const testCaseSchema = new mongoose.Schema(
  {
    input: { type: String, required: true },
    expectedOutput: { type: String, required: true },
    jsCall: { type: String, required: true },
    pyCall: { type: String, required: true },
    javaCall: { type: String, required: true },
    explanation: { type: String, default: "" },
  },
  { _id: false }
);

const problemSchema = new mongoose.Schema(
  {
    problemNumber: {
      type: Number,
      default: null,
      index: true,
    },
    id: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    difficulty: {
      type: String,
      enum: ["Easy", "Medium", "Hard"],
      required: true,
    },
    category: {
      type: String,
      required: true,
      trim: true,
    },
    topics: {
      type: [String],
      default: [],
    },
    subtopics: {
      type: [String],
      default: [],
    },
    companies: {
      type: [String],
      default: [],
    },
    relatedIds: {
      type: [String],
      default: [],
    },
    hints: {
      type: [String],
      default: [],
    },
    description: {
      text: { type: String, required: true },
      notes: { type: [String], default: [] },
    },
    examples: {
      type: [exampleSchema],
      default: [],
    },
    constraints: {
      type: [String],
      default: [],
    },
    starterCode: {
      javascript: { type: String, required: true },
      python: { type: String, required: true },
      java: { type: String, required: true },
    },
    expectedOutput: {
      javascript: { type: String, default: "" },
      python: { type: String, default: "" },
      java: { type: String, default: "" },
    },
    publicTestCases: {
      type: [testCaseSchema],
      default: [],
    },
    // Hidden test cases stay strictly on the backend (excluded from public queries)
    hiddenTestCases: {
      type: [testCaseSchema],
      default: [],
      select: false,
    },
    editorial: {
      approach: { type: String, default: "" },
      timeComplexity: { type: String, default: "" },
      spaceComplexity: { type: String, default: "" },
      keyTakeaway: { type: String, default: "" },
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
    source: {
      type: String,
      enum: ["curated-100", "legacy"],
      default: "curated-100",
    },
  },
  { timestamps: true }
);

problemSchema.index({ isPublished: 1, problemNumber: 1 });
problemSchema.index({ category: 1, difficulty: 1 });

const Problem = mongoose.model("Problem", problemSchema);

export default Problem;
