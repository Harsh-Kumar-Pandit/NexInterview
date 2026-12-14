import express from "express";
import { protectRoute } from "../middleware/protectRoutes.js";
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
