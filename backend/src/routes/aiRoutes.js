import express from "express";
import {
  explainCode,
  explainTechQuestion,
  interviewerAssist,
  reviewCode,
  reviewHrAnswer,
} from "../controller/aiController.js";
import { protectRoute } from "../middleware/protectRoutes.js";
import { createRateLimiter } from "../middleware/rateLimit.js";

const router = express.Router();
const aiLimiter = createRateLimiter({ windowMs: 60_000, max: 12, keyPrefix: "ai" });

router.post("/review", protectRoute, aiLimiter, reviewCode);
router.post("/explain", protectRoute, aiLimiter, explainCode);
router.post("/interviewer", protectRoute, aiLimiter, interviewerAssist);
router.post("/hr-review", protectRoute, aiLimiter, reviewHrAnswer);
router.post("/tech-explain", protectRoute, aiLimiter, explainTechQuestion);

export default router;
