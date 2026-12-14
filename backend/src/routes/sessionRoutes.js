import express from "express";
import { protectRoute } from "../middleware/protectRoutes.js";
import { createRateLimiter } from "../middleware/rateLimit.js";
import {
  cancelSession,
  createSession,
  endSession,
  getActiveSessions,
  getMyRecentSessions,
  getMySessions,
  getSessionById,
  joinSession,
  startSession,
  updatePrivateNotes,
} from "../controller/sessionControllers.js";
import {
  acceptInvitation,
  getMyInvitations,
  rejectInvitation,
} from "../controller/invitationController.js";
import {
  generateAutomatedEvaluation,
  getMyEvaluations,
  getSessionEvaluation,
  submitHumanEvaluation,
} from "../controller/evaluationController.js";

const router = express.Router();
const sessionCreateLimiter = createRateLimiter({
  windowMs: 60_000,
  max: 12,
  keyPrefix: "sess-create",
});
const evalAiLimiter = createRateLimiter({
  windowMs: 60_000,
  max: 8,
  keyPrefix: "sess-eval",
});

router.post("/", protectRoute, sessionCreateLimiter, createSession);
router.get("/active", protectRoute, getActiveSessions);
router.get("/mine", protectRoute, getMySessions);
router.get("/my-recent", protectRoute, getMyRecentSessions);
router.get("/evaluations/mine", protectRoute, getMyEvaluations);

router.get("/invitations/mine", protectRoute, getMyInvitations);
router.post("/invitations/:invitationId/accept", protectRoute, acceptInvitation);
router.post("/invitations/:invitationId/reject", protectRoute, rejectInvitation);

router.get("/:id", protectRoute, getSessionById);
router.post("/:id/join", protectRoute, joinSession);
router.patch("/:id/start", protectRoute, startSession);
router.patch("/:id/end", protectRoute, endSession);
router.patch("/:id/cancel", protectRoute, cancelSession);
router.patch("/:id/notes", protectRoute, updatePrivateNotes);

router.get("/:id/evaluation", protectRoute, getSessionEvaluation);
router.post("/:id/evaluate/auto", protectRoute, evalAiLimiter, generateAutomatedEvaluation);
router.post("/:id/evaluate/human", protectRoute, submitHumanEvaluation);

export default router;
