import axios from "axios";
import mongoose from "mongoose";
import Session from "../models/Session.js";
import { emitRoomEvent } from "../lib/collabSocket.js";

const ALLOWED_LANGUAGE_IDS = new Set([62, 63, 71]); // 62: Java, 63: JavaScript, 71: Python
const MAX_SOURCE_LENGTH = 50_000;

export const executeCode = async (req, res) => {
  try {
    const { source_code, language_id, stdin, sessionId, language, actionType } = req.body ?? {};

    if (typeof source_code !== "string" || !source_code.trim()) {
      return res.status(400).json({
        success: false,
        output: "",
        error: "Source code is required",
      });
    }

    if (source_code.length > MAX_SOURCE_LENGTH) {
      return res.status(400).json({
        success: false,
        output: "",
        error: "Source code exceeds maximum allowed length",
      });
    }

    const parsedLangId = Number(language_id);
    if (!ALLOWED_LANGUAGE_IDS.has(parsedLangId)) {
      return res.status(400).json({
        success: false,
        output: "",
        error: "Unsupported language ID",
      });
    }

    // If executing inside a collaborative session, verify user membership first
    let verifiedSession = null;
    if (sessionId) {
      if (!mongoose.Types.ObjectId.isValid(sessionId)) {
        return res.status(400).json({
          success: false,
          output: "",
          error: "Invalid session ID",
        });
      }
      verifiedSession = await Session.findById(sessionId).select("-yjsState");
      if (!verifiedSession) {
        return res.status(404).json({
          success: false,
          output: "",
          error: "Session not found",
        });
      }
      const userId = req.user?._id?.toString();
      const isMember =
        verifiedSession.host?.toString() === userId ||
        verifiedSession.participant?.toString() === userId;
      if (!isMember) {
        return res.status(403).json({
          success: false,
          output: "",
          error: "You are not a member of this session",
        });
      }
    }

    const startTime = Date.now();
    const response = await axios.post(
      "https://ce.judge0.com/submissions?base64_encoded=false&wait=true",
      {
        source_code,
        language_id: parsedLangId,
        stdin: typeof stdin === "string" ? stdin.slice(0, 10_000) : "",
      },
      { timeout: 15_000 }
    );
    const executionTimeMs = Date.now() - startTime;

    const { stdout, stderr, compile_output, status, time, memory } = response.data || {};
    const output = stdout || "";
    const error = stderr || compile_output || "";
    const statusDescription = status?.description || "";
    const success = !error && status?.id !== 6;

    const payload = {
      success,
      output,
      error,
      statusDescription,
      executionTimeMs,
      judgeTime: time ?? null,
      judgeMemory: memory ?? null,
    };

    if (verifiedSession) {
      const execSnapshot = {
        ...payload,
        actionType: actionType === "submit" ? "submit" : "run",
        language: language || verifiedSession.language,
        executedBy: req.user?.name || "Participant",
        updatedAt: new Date().toISOString(),
      };

      await Session.findByIdAndUpdate(verifiedSession._id, {
        $set: { lastExecution: execSnapshot },
        $push: {
          timeline: {
            event: actionType === "submit" ? "code_submitted" : "code_executed",
            actorName: req.user?.name || "Participant",
            actorRole:
              verifiedSession.host?.toString() === req.user?._id?.toString()
                ? "host"
                : "participant",
            detail: success ? "Execution succeeded" : `Execution error (${statusDescription || "error"})`,
            timestamp: new Date(),
          },
        },
      });

      emitRoomEvent(verifiedSession._id.toString(), "room:execution-result", execSnapshot);
    }

    return res.json(payload);
  } catch (error) {
    console.error("Code execution error:", error.response?.status || error.message);

    if (error.code === "ECONNABORTED") {
      return res.status(504).json({
        success: false,
        output: "",
        error: "Execution timed out while waiting for Judge0.",
      });
    }

    if (error.response?.status === 429) {
      return res.status(429).json({
        success: false,
        output: "",
        error: "Code execution rate limit reached. Please wait a moment.",
      });
    }

    return res.status(500).json({
      success: false,
      output: "",
      error: "Execution service failed. Please try again.",
    });
  }
};
