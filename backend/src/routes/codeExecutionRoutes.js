import express from "express";
import { executeCode } from "../controller/codeExecutionController.js";
import { protectRoute } from "../middleware/protectRoutes.js";
import { createRateLimiter } from "../middleware/rateLimit.js";

const router = express.Router();
const executionLimiter = createRateLimiter({ windowMs: 60_000, max: 25, keyPrefix: "code-exec" });

router.post("/execute", protectRoute, executionLimiter, executeCode);

export default router;
