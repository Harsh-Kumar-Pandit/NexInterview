import mongoose from "mongoose";

const projectItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    summary: { type: String, default: "" },
    technologies: { type: [String], default: [] },
    highlights: { type: [String], default: [] },
  },
  { _id: false }
);

const experienceItemSchema = new mongoose.Schema(
  {
    role: { type: String, default: "" },
    company: { type: String, default: "" },
    duration: { type: String, default: "" },
    highlights: { type: [String], default: [] },
  },
  { _id: false }
);

const educationItemSchema = new mongoose.Schema(
  {
    degree: { type: String, default: "" },
    institution: { type: String, default: "" },
    period: { type: String, default: "" },
    details: { type: String, default: "" },
  },
  { _id: false }
);

const resumeSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    clerkId: {
      type: String,
      required: true,
      index: true,
    },
    fileName: {
      type: String,
      required: true,
      maxlength: 140,
    },
    fileSizeBytes: {
      type: Number,
      required: true,
    },
    mimeType: {
      type: String,
      default: "application/pdf",
    },
    // Private extracted text — excluded by default so resume internals never leak unnecessarily
    extractedText: {
      type: String,
      default: "",
      select: false,
    },
    analysis: {
      candidateSummary: { type: String, default: "" },
      skills: { type: [String], default: [] },
      programmingLanguages: { type: [String], default: [] },
      frameworksAndTech: { type: [String], default: [] },
      projects: { type: [projectItemSchema], default: [] },
      experience: { type: [experienceItemSchema], default: [] },
      education: { type: [educationItemSchema], default: [] },
      certifications: { type: [String], default: [] },
      technicalStrengths: { type: [String], default: [] },
      knowledgeGaps: { type: [String], default: [] },
    },
    analyzedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

const Resume = mongoose.model("Resume", resumeSchema);

export default Resume;
