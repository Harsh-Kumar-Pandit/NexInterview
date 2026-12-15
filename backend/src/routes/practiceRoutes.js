import express from "express";
import { protectRoute } from "../middleware/protectRoutes.js";
import { createRateLimiter } from "../middleware/rateLimit.js";
import {
  getAllProblems,
  getProblemById,
  runProblemSolution,
  submitProblemSolution,
} from "../controller/problemController.js";
import {
  getAllDrafts,
  getDraft,
  getNote,
  getPrepProgress,
  getProblemHistory,
  getProgressSummary,
  getUserProfile,
  recordAttempt,
  saveDraft,
  saveNote,
  toggleBookmark,
  updateUserPreferences,
  upsertPrepAnswer,
} from "../controller/practiceController.js";

const router = express.Router();
const runLimiter = createRateLimiter({ windowMs: 60_000, max: 30, keyPrefix: "dsa-run" });
const submitLimiter = createRateLimiter({ windowMs: 60_000, max: 20, keyPrefix: "dsa-submit" });

router.get("/problems", getAllProblems);
router.get("/problems/:problemId", getProblemById);
router.post("/problems/:problemId/run", protectRoute, runLimiter, runProblemSolution);
router.post("/problems/:problemId/submit", protectRoute, submitLimiter, submitProblemSolution);

router.get("/drafts", protectRoute, getAllDrafts);
router.get("/drafts/:problemId/:language", protectRoute, getDraft);
router.put("/drafts/:problemId/:language", protectRoute, saveDraft);

router.get("/notes/:problemId", protectRoute, getNote);
router.put("/notes/:problemId", protectRoute, saveNote);

router.get("/prep", protectRoute, getPrepProgress);
router.put("/prep/:categoryType/:questionId", protectRoute, upsertPrepAnswer);

router.post("/attempts", protectRoute, recordAttempt);
router.get("/history/:problemId", protectRoute, getProblemHistory);
router.get("/progress", protectRoute, getProgressSummary);

router.get("/profile", protectRoute, getUserProfile);
router.patch("/preferences", protectRoute, updateUserPreferences);
router.post("/bookmarks/:problemId", protectRoute, toggleBookmark);

export default router;
