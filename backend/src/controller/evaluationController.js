import mongoose from "mongoose";
import * as Y from "yjs";
import Evaluation from "../models/Evaluation.js";
import Session from "../models/Session.js";
import { getRoomAnswerText, getRoomCodeText } from "../lib/collabSocket.js";
import { AIProviderError, generateStructuredAI } from "../lib/gemini.js";

function extractDocTexts(session, fallbackCode = "", fallbackAnswer = "") {
  let code = getRoomCodeText(session._id.toString()) || "";
  let answer = getRoomAnswerText(session._id.toString()) || "";

  if ((!code.trim() || !answer.trim()) && session.yjsState && session.yjsState.length > 0) {
    try {
      const doc = new Y.Doc();
      Y.applyUpdate(doc, new Uint8Array(session.yjsState));
      if (!code.trim()) code = doc.getText("monaco").toString();
      if (!answer.trim()) answer = doc.getText("answer").toString();
    } catch {
      // ignore fallback decode error
    }
  }

  return {
    code: code.trim() ? code : typeof fallbackCode === "string" ? fallbackCode : "",
    answer: answer.trim() ? answer : typeof fallbackAnswer === "string" ? fallbackAnswer : "",
  };
}

function clamp(val, min, max) {
  const n = Number(val);
  if (!Number.isFinite(n)) return null;
  return Math.min(max, Math.max(min, Math.round(n)));
}

function formatListField(val) {
  if (Array.isArray(val)) return val.map((x) => `- ${String(x).trim()}`).join("\n");
  return typeof val === "string" ? val.trim() : "";
}

export async function getSessionEvaluation(req, res) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid session ID" });
    }

    const session = await Session.findById(id).select("host participant status");
    if (!session) return res.status(404).json({ message: "Session not found" });

    const uid = req.user._id.toString();
    const isHost = session.host.toString() === uid;
    const isParticipant = session.participant?.toString() === uid;
    if (!isHost && !isParticipant) {
      return res.status(403).json({ message: "Access denied" });
    }
    if (!isHost && session.status !== "completed") {
      return res.status(403).json({
        message: "Evaluation report is visible to the candidate after the interview ends.",
      });
    }

    const evaluation = await Evaluation.findOne({ sessionId: id })
      .populate("hostId", "name profileImage")
      .populate("candidateId", "name profileImage")
      .lean();

    res.json({ evaluation: evaluation || null });
  } catch (error) {
    console.error("Error in getSessionEvaluation:", error.message);
    res.status(500).json({ message: "Failed to load evaluation" });
  }
}

export async function generateAutomatedEvaluation(req, res) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid session ID" });
    }

    const session = await Session.findById(id);
    if (!session) return res.status(404).json({ message: "Session not found" });

    const uid = req.user._id.toString();
    if (session.host.toString() !== uid) {
      return res.status(403).json({
        message: "Only the host interviewer can generate automated session evaluations",
      });
    }

    const { code, answer } = extractDocTexts(session, req.body?.code, req.body?.answer);
    const interviewType = session.interviewType || "dsa";

    if (!code.trim() && !answer.trim()) {
      return res.status(400).json({
        message: "No written code or candidate answer notes found in this session to evaluate.",
      });
    }

    const language = session.language || "javascript";
    const verifiedTestsPassed =
      typeof session.lastExecution?.success === "boolean"
        ? session.lastExecution.success
        : null;

    let prompt = "";
    if (interviewType === "hr") {
      prompt = `You are evaluating written HR/behavioral interview notes for "${session.problem}".
Only evaluate the written response provided below. Do NOT claim to know spoken tone or unobserved communication delivery.

Respond ONLY with valid JSON:
{
  "score": <integer 1-10>,
  "answerStructure": "<assessment of STAR structure and flow>",
  "relevance": "<how directly the written response answers the prompts>",
  "clarity": "<clarity and conciseness of written explanation>",
  "specificity": "<concrete examples, ownership, and measurable outcomes>",
  "strengths": "<bullet points starting with ->",
  "weaknesses": "<bullet points starting with ->",
  "improvementSuggestions": "<bullet points starting with ->"
}

Written candidate notes:
"""
${answer.slice(0, 20000)}
"""`;
    } else if (interviewType === "technical") {
      prompt = `You are evaluating written Technical Fundamentals interview notes for "${session.problem}".
Only evaluate the written concepts/code below.

Respond ONLY with valid JSON:
{
  "score": <integer 1-10>,
  "conceptualUnderstanding": "<accuracy of core CS/engineering concepts>",
  "accuracy": "<technical precision and absence of misconceptions>",
  "explanationQuality": "<clarity of explanation and practical examples>",
  "followUpPerformance": "<depth on edge cases and trade-offs visible in notes>",
  "strengths": "<bullet points starting with ->",
  "weaknesses": "<bullet points starting with ->",
  "improvementSuggestions": "<bullet points starting with ->"
}

Written candidate response:
"""
${answer.slice(0, 20000)}
"""`;
    } else if (interviewType === "mixed") {
      const roundsSummary = (session.rounds || [])
        .map((r, i) => `Round ${i + 1}: ${r.title} (${r.type}, ${r.durationMinutes}m)`)
        .join("\n");

      prompt = `You are summarizing a Mixed Placement Interview ("${session.problem}").
Rounds configured:
${roundsSummary || "Mixed Interview"}

Verified Judge0 execution for coding section: ${
        verifiedTestsPassed === true
          ? "Executed without errors"
          : verifiedTestsPassed === false
            ? "Execution failed/errored"
            : "Not executed"
      }

Only evaluate the written code and written answers below. Do not invent scores for unobserved verbal delivery.

Respond ONLY with valid JSON:
{
  "score": <integer 1-10>,
  "correctness": "<coding correctness summary>",
  "codeQuality": "<coding quality summary>",
  "timeComplexity": "<Big-O time if code present, else N/A>",
  "spaceComplexity": "<Big-O space if code present, else N/A>",
  "strengths": "<bullet points starting with ->",
  "weaknesses": "<bullet points starting with ->",
  "improvementSuggestions": "<bullet points starting with ->",
  "roundScores": [
    { "roundTitle": "<round title>", "roundType": "<dsa|hr|technical|project>", "aiScore": <1-10 or null>, "summary": "<1 concise sentence>" }
  ]
}

Code:
\`\`\`${language}
${code.slice(0, 18000)}
\`\`\`

Written HR/Technical/Project Notes:
"""
${answer.slice(0, 15000)}
"""`;
    } else {
      prompt = `You are evaluating code written during a DSA technical interview for "${session.problem}" (${session.difficulty}).
Language: ${language}
Verified Judge0 execution status: ${
        verifiedTestsPassed === true
          ? "Code executed without runtime/compilation errors."
          : verifiedTestsPassed === false
            ? `Execution failed/errored: ${session.lastExecution?.error || session.lastExecution?.statusDescription || "error"}`
            : "Not executed yet."
      }

Respond ONLY with valid JSON:
{
  "score": <integer 1-10>,
  "correctness": "<2 sentences on logical correctness>",
  "codeQuality": "<2 sentences on readability, naming, and modularity>",
  "timeComplexity": "<e.g. O(n) — one line>",
  "spaceComplexity": "<e.g. O(n) — one line>",
  "approach": "<2 sentences summarizing the chosen algorithm/data structures>",
  "edgeCases": "<bullet points starting with - on edge cases handled or missed>",
  "improvementSuggestions": "<bullet points starting with - on concrete improvements>"
}

Code:
\`\`\`${language}
${code.slice(0, 30000)}
\`\`\``;
    }

    const { text, provider, model } = await generateStructuredAI(prompt);
    const cleaned = text.replace(/```json\s*/gi, "").replace(/```\s*/g, "").trim();
    const parsed = JSON.parse(cleaned);

    const automatedEvaluation = {
      score: clamp(parsed.score, 1, 10) ?? 5,
      correctness: formatListField(parsed.correctness),
      codeQuality: formatListField(parsed.codeQuality),
      timeComplexity: formatListField(parsed.timeComplexity),
      spaceComplexity: formatListField(parsed.spaceComplexity),
      approach: formatListField(parsed.approach),
      edgeCases: formatListField(parsed.edgeCases),
      answerStructure: formatListField(parsed.answerStructure),
      relevance: formatListField(parsed.relevance),
      clarity: formatListField(parsed.clarity),
      specificity: formatListField(parsed.specificity),
      conceptualUnderstanding: formatListField(parsed.conceptualUnderstanding),
      accuracy: formatListField(parsed.accuracy),
      explanationQuality: formatListField(parsed.explanationQuality),
      followUpPerformance: formatListField(parsed.followUpPerformance),
      strengths: formatListField(parsed.strengths),
      weaknesses: formatListField(parsed.weaknesses),
      improvementSuggestions: formatListField(parsed.improvementSuggestions),
      roundScores: Array.isArray(parsed.roundScores)
        ? parsed.roundScores.slice(0, 8).map((rs) => ({
            roundTitle: String(rs.roundTitle || "Round").slice(0, 100),
            roundType: String(rs.roundType || "dsa"),
            aiScore: clamp(rs.aiScore, 1, 10),
            summary: String(rs.summary || "").slice(0, 400),
          }))
        : [],
      testsPassed: verifiedTestsPassed,
      language,
      codeSnapshot: code.slice(0, 50000),
      provider,
      model,
      generatedAt: new Date(),
    };

    const evaluation = await Evaluation.findOneAndUpdate(
      { sessionId: session._id },
      {
        $set: {
          problem: session.problem,
          problemId: session.problemId || "",
          interviewType,
          difficulty: session.difficulty,
          hostId: session.host,
          candidateId: session.participant || null,
          automatedEvaluation,
        },
      },
      { upsert: true, new: true }
    );

    res.json({ evaluation });
  } catch (error) {
    if (error instanceof AIProviderError) {
      return res.status(error.statusCode).json({ message: error.message });
    }
    console.error("Error in generateAutomatedEvaluation:", error.message);
    res.status(500).json({ message: "Failed to generate automated interview evaluation" });
  }
}

export async function submitHumanEvaluation(req, res) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid session ID" });
    }

    const session = await Session.findById(id).select("-yjsState");
    if (!session) return res.status(404).json({ message: "Session not found" });

    if (session.host.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        message: "Only the host interviewer can submit human interviewer ratings",
      });
    }

    const body = req.body ?? {};
    const humanEvaluation = {
      problemUnderstanding: clamp(body.problemUnderstanding, 1, 5),
      approachSelection: clamp(body.approachSelection, 1, 5),
      codeQuality: clamp(body.codeQuality, 1, 5),
      correctness: clamp(body.correctness, 1, 5),
      problemSolvingAbility: clamp(body.problemSolvingAbility, 1, 5),
      communicationClarity: clamp(body.communicationClarity, 1, 5),
      conceptualDepth: clamp(body.conceptualDepth, 1, 5),
      overallRating: clamp(body.overallRating, 1, 5),
      roundScores: Array.isArray(body.roundScores)
        ? body.roundScores.slice(0, 8).map((rs) => ({
            roundId: String(rs.roundId || ""),
            roundTitle: String(rs.roundTitle || "Round").slice(0, 100),
            roundType: String(rs.roundType || "dsa"),
            humanScore: clamp(rs.humanScore, 1, 5),
            summary: String(rs.summary || "").slice(0, 400),
          }))
        : [],
      strengths:
        typeof body.strengths === "string" ? body.strengths.trim().slice(0, 3000) : "",
      weaknesses:
        typeof body.weaknesses === "string" ? body.weaknesses.trim().slice(0, 3000) : "",
      interviewerFeedback:
        typeof body.interviewerFeedback === "string"
          ? body.interviewerFeedback.trim().slice(0, 5000)
          : "",
      improvementSuggestions:
        typeof body.improvementSuggestions === "string"
          ? body.improvementSuggestions.trim().slice(0, 5000)
          : "",
      submittedAt: new Date(),
    };

    const evaluation = await Evaluation.findOneAndUpdate(
      { sessionId: session._id },
      {
        $set: {
          problem: session.problem,
          problemId: session.problemId || "",
          interviewType: session.interviewType || "dsa",
          difficulty: session.difficulty,
          hostId: session.host,
          candidateId: session.participant || null,
          humanEvaluation,
        },
      },
      { upsert: true, new: true }
    );

    res.json({ evaluation });
  } catch (error) {
    console.error("Error in submitHumanEvaluation:", error.message);
    res.status(500).json({ message: "Failed to save interviewer evaluation" });
  }
}

export async function getMyEvaluations(req, res) {
  try {
    const uid = req.user._id;
    const evaluations = await Evaluation.find({
      $or: [{ hostId: uid }, { candidateId: uid }],
    })
      .populate("hostId", "name profileImage")
      .populate("candidateId", "name profileImage")
      .sort({ createdAt: -1 })
      .limit(25)
      .lean();

    res.json({ evaluations });
  } catch (error) {
    console.error("Error in getMyEvaluations:", error.message);
    res.status(500).json({ message: "Failed to load evaluations" });
  }
}
