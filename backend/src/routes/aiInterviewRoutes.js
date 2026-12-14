import express from "express";
import { protectRoute } from "../middleware/protectRoutes.js";
import { createRateLimiter } from "../middleware/rateLimit.js";
import {
  abandonAiInterview,
  completeAiInterview,
  deleteMyResume,
  getAiInterviewById,
  getAiInterviewHistoryAndStats,
  getEligibilityStatus,
  getMyResume,
  getWalletStatus,
  startAiInterview,
  submitAiInterviewAnswer,
  transcribeAudioAnswer,
  uploadAndAnalyzeResume,
} from "../controller/aiInterviewController.js";

const router = express.Router();

const uploadLimiter = createRateLimiter({
  windowMs: 60_000,
  max: 6,
  keyPrefix: "ai_resume_upload",
});
const interviewAiLimiter = createRateLimiter({
  windowMs: 60_000,
  max: 20,
  keyPrefix: "ai_interview_ops",
});
const transcribeLimiter = createRateLimiter({
  windowMs: 60_000,
  max: 45,
  keyPrefix: "ai_transcribe",
});

// Resume management (PDF upload handled natively with size/magic-byte guards)
router.get("/resume", protectRoute, getMyResume);
router.post("/resume", protectRoute, uploadLimiter, uploadAndAnalyzeResume);
router.delete("/resume", protectRoute, deleteMyResume);

// Wallet & eligibility
router.get("/wallet", protectRoute, getWalletStatus);
router.get("/eligibility", protectRoute, getEligibilityStatus);

// Interview history & analytics (must be mounted before /:id)
router.get("/history/list", protectRoute, getAiInterviewHistoryAndStats);

// Interview lifecycle
router.post("/start", protectRoute, interviewAiLimiter, startAiInterview);
router.get("/:id", protectRoute, getAiInterviewById);
router.post("/:id/answer", protectRoute, interviewAiLimiter, submitAiInterviewAnswer);
router.post("/:id/complete", protectRoute, interviewAiLimiter, completeAiInterview);
router.post("/:id/abandon", protectRoute, abandonAiInterview);
router.post("/transcribe", protectRoute, transcribeLimiter, transcribeAudioAnswer);

export default router;
