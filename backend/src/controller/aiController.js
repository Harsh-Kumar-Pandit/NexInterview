import mongoose from "mongoose";
import { AIProviderError, generateStructuredAI } from "../lib/gemini.js";
import { getRoomCodeText } from "../lib/collabSocket.js";
import AiReview from "../models/AiReview.js";
import Session from "../models/Session.js";
import SavedAnswer from "../models/SavedAnswer.js";

const ALLOWED_LANGUAGES = new Set(["javascript", "python", "java"]);
const MAX_CODE_LENGTH = 40_000;

function parseAIJson(rawText) {
  const cleaned = rawText
    .replace(/```json\s*/gi, "")
    .replace(/```\s*/g, "")
    .trim();

  const parsed = JSON.parse(cleaned);
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("AI response was not a JSON object");
  }
  return parsed;
}

function asString(val, fallback = "") {
  if (typeof val === "string") return val.trim();
  if (Array.isArray(val)) return val.map((item) => `- ${String(item).trim()}`).join("\n");
  return fallback;
}

function clampScore(val) {
  const num = Number(val);
  if (!Number.isFinite(num)) return 5;
  return Math.min(10, Math.max(1, Math.round(num)));
}

function validateAiRequest(body) {
  const { code, language, problemTitle, problemId, description } = body ?? {};

  if (typeof code !== "string" || !code.trim()) {
    return { error: "Source code is required for AI analysis." };
  }
  if (code.length > MAX_CODE_LENGTH) {
    return { error: "Source code exceeds maximum length for AI analysis." };
  }

  const normalizedLang = typeof language === "string" ? language.toLowerCase().trim() : "";
  if (!ALLOWED_LANGUAGES.has(normalizedLang)) {
    return { error: "Language must be javascript, python, or java." };
  }

  const title =
    typeof problemTitle === "string" && problemTitle.trim()
      ? problemTitle.trim().slice(0, 120)
      : "Coding Problem";

  const id =
    typeof problemId === "string" && problemId.trim()
      ? problemId.trim().slice(0, 100)
      : title.toLowerCase().replace(/[^a-z0-9]+/g, "-");

  const desc = typeof description === "string" ? description.trim().slice(0, 2000) : "";

  return { code, language: normalizedLang, problemTitle: title, problemId: id, description: desc };
}

export const reviewCode = async (req, res) => {
  try {
    const validated = validateAiRequest(req.body);
    if (validated.error) {
      return res.status(400).json({ success: false, message: validated.error });
    }

    const { code, language, problemTitle, problemId, description } = validated;
    const testPassedContext =
      typeof req.body?.testsPassed === "boolean"
        ? `Sample test runner result observed by platform: ${req.body.testsPassed ? "Passed sample tests" : "Did NOT pass sample tests"}. Do not claim sample tests passed if this is false.`
        : "Note: Do not claim tests passed unless verified by the code execution runner.";

    const prompt = `You are a senior technical interview code reviewer.
Analyze the ${language} code below for the problem "${problemTitle}".
${description ? `Problem context: ${description}` : ""}
${testPassedContext}

Respond ONLY with valid JSON matching this exact structure (no markdown, no extra text):
{
  "score": <integer 1-10>,
  "correctness": "<1-2 concise sentences on logical correctness and potential flaws>",
  "bugs": "<bullet points starting with - for each bug found, or 'None found'>",
  "timeComplexity": "<e.g. O(n) — brief one-line explanation>",
  "spaceComplexity": "<e.g. O(1) — brief one-line explanation>",
  "codeQuality": "<1-2 concise sentences on readability, naming, and structure>",
  "betterApproach": "<2-3 concise lines describing an optimal approach or refinement>",
  "edgeCases": "<bullet points starting with - for missed edge cases, or 'None found'>",
  "suggestions": "<bullet points starting with - for concrete next improvements>"
}

Code:
\`\`\`${language}
${code}
\`\`\``;

    const { text, provider, model } = await generateStructuredAI(prompt);

    let parsed;
    try {
      parsed = parseAIJson(text);
    } catch {
      return res.status(502).json({
        success: false,
        message: "Received an invalid response format from the AI service. Please try again.",
      });
    }

    const review = {
      score: clampScore(parsed.score),
      correctness: asString(parsed.correctness, "Unable to determine correctness."),
      bugs: asString(parsed.bugs, "None found"),
      timeComplexity: asString(parsed.timeComplexity, "Unknown"),
      spaceComplexity: asString(parsed.spaceComplexity, "Unknown"),
      codeQuality: asString(parsed.codeQuality, ""),
      betterApproach: asString(parsed.betterApproach, ""),
      edgeCases: asString(parsed.edgeCases, "None found"),
      suggestions: asString(parsed.suggestions, ""),
    };

    const saved = await AiReview.create({
      userId: req.user._id,
      problemId,
      problemTitle,
      language,
      mode: "review",
      ...review,
      provider,
      model,
    });

    return res.json({
      success: true,
      review: {
        ...review,
        _id: saved._id,
        problemId,
        problemTitle,
        language,
        createdAt: saved.createdAt,
      },
    });
  } catch (error) {
    if (error instanceof AIProviderError) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
        code: error.code,
      });
    }
    console.error("AI review error:", error.message);
    return res.status(500).json({
      success: false,
      message: "AI review failed. Please try again.",
    });
  }
};

export const explainCode = async (req, res) => {
  try {
    const validated = validateAiRequest(req.body);
    if (validated.error) {
      return res.status(400).json({ success: false, message: validated.error });
    }

    const { code, language, problemTitle, problemId } = validated;

    const prompt = `You are a concise technical interview mentor.
Explain the ${language} solution below for "${problemTitle}".

Respond ONLY with valid JSON:
{
  "explanation": "<clear 3-5 sentence walkthrough of how the code works step by step>",
  "timeComplexity": "<e.g. O(n) — one-line explanation>",
  "spaceComplexity": "<e.g. O(1) — one-line explanation>",
  "suggestions": "<bullet points starting with - for clarity or edge-case improvements>"
}

Code:
\`\`\`${language}
${code}
\`\`\``;

    const { text, provider, model } = await generateStructuredAI(prompt);

    let parsed;
    try {
      parsed = parseAIJson(text);
    } catch {
      return res.status(502).json({
        success: false,
        message: "Received an invalid response format from the AI service.",
      });
    }

    const result = {
      explanation: asString(parsed.explanation, "No explanation generated."),
      timeComplexity: asString(parsed.timeComplexity, "Unknown"),
      spaceComplexity: asString(parsed.spaceComplexity, "Unknown"),
      suggestions: asString(parsed.suggestions, ""),
    };

    await AiReview.create({
      userId: req.user._id,
      problemId,
      problemTitle,
      language,
      mode: "explain",
      ...result,
      provider,
      model,
    });

    return res.json({ success: true, result });
  } catch (error) {
    if (error instanceof AIProviderError) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
        code: error.code,
      });
    }
    console.error("AI explain error:", error.message);
    return res.status(500).json({
      success: false,
      message: "AI explanation failed. Please try again.",
    });
  }
};

const INTERVIEWER_ACTION_INSTRUCTIONS = {
  follow_up: "Ask 2 sharp technical follow-up questions tailored to the candidate's current code and problem.",
  explain_approach: "Ask the candidate to explain their algorithm choice, invariants, and trade-offs concisely.",
  complexity: "Ask targeted questions probing the time and space complexity of their current implementation.",
  hint: "Give a subtle, non-spoiler hint that nudges them toward the next step without writing the full solution.",
  edge_cases: "Identify 2-3 specific edge cases their current code may mishandle and ask how they would address them.",
  review: "Provide a concise mid-interview review of correctness, structure, and potential bugs.",
};

export const interviewerAssist = async (req, res) => {
  try {
    const { sessionId, action = "follow_up", customPrompt = "", code: bodyCode, language: bodyLang, problemTitle: bodyTitle } = req.body ?? {};

    let problemTitle = typeof bodyTitle === "string" ? bodyTitle.trim().slice(0, 120) : "Coding Problem";
    let language = ALLOWED_LANGUAGES.has(bodyLang) ? bodyLang : "javascript";
    let code = typeof bodyCode === "string" ? bodyCode : "";

    if (sessionId) {
      if (!mongoose.Types.ObjectId.isValid(sessionId)) {
        return res.status(400).json({ success: false, message: "Invalid session ID" });
      }
      const session = await Session.findById(sessionId).select("host participant problem language");
      if (!session) {
        return res.status(404).json({ success: false, message: "Session not found" });
      }
      const uid = req.user._id.toString();
      if (session.host.toString() !== uid) {
        return res.status(403).json({
          success: false,
          message: "AI Interviewer is restricted to the host interviewer.",
        });
      }

      problemTitle = session.problem || problemTitle;
      language = session.language || language;
      const liveText = getRoomCodeText(sessionId);
      if (typeof liveText === "string" && liveText.trim()) {
        code = liveText;
      }
    }

    if (!code.trim()) {
      return res.status(400).json({
        success: false,
        message: "Write or load starter code in the editor before asking the AI interviewer.",
      });
    }

    const directive =
      action === "custom" && typeof customPrompt === "string" && customPrompt.trim()
        ? customPrompt.trim().slice(0, 600)
        : INTERVIEWER_ACTION_INSTRUCTIONS[action] || INTERVIEWER_ACTION_INSTRUCTIONS.follow_up;

    const prompt = `You are an experienced technical interviewer conducting a live coding interview for "${problemTitle}" in ${language}.
Task: ${directive}

Keep the response concise, technically accurate, and relevant to the candidate's current code. Do not give away the full solution code.

Respond ONLY with valid JSON:
{
  "title": "<short 3-6 word heading>",
  "message": "<2-4 concise sentences>",
  "questions": ["<concise question 1>", "<concise question 2>"],
  "edgeCases": ["<edge case 1>", "<edge case 2>"]
}

Candidate's current ${language} code:
\`\`\`${language}
${code.slice(0, 25000)}
\`\`\``;

    const { text } = await generateStructuredAI(prompt);

    let parsed;
    try {
      parsed = parseAIJson(text);
    } catch {
      return res.status(502).json({
        success: false,
        message: "Invalid response from AI interviewer. Please retry.",
      });
    }

    return res.json({
      success: true,
      interviewer: {
        action,
        title: asString(parsed.title, "AI Interviewer Prompt"),
        message: asString(parsed.message, ""),
        questions: Array.isArray(parsed.questions)
          ? parsed.questions.map((q) => String(q).trim()).filter(Boolean).slice(0, 4)
          : [],
        edgeCases: Array.isArray(parsed.edgeCases)
          ? parsed.edgeCases.map((e) => String(e).trim()).filter(Boolean).slice(0, 4)
          : [],
        createdAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    if (error instanceof AIProviderError) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
        code: error.code,
      });
    }
    console.error("AI interviewer error:", error.message);
    return res.status(500).json({
      success: false,
      message: "AI interviewer failed. Please try again.",
    });
  }
};

export const reviewHrAnswer = async (req, res) => {
  try {
    const { questionId, questionTitle, category, expectedFocus, answerText } = req.body ?? {};

    if (!questionId || !questionTitle || typeof answerText !== "string" || !answerText.trim()) {
      return res.status(400).json({
        success: false,
        message: "Question details and a non-empty answer are required for HR review.",
      });
    }

    if (answerText.length > 15000) {
      return res.status(400).json({
        success: false,
        message: "Answer exceeds maximum length for AI review.",
      });
    }

    const prompt = `You are a senior HR & behavioral interview coach.
Evaluate the candidate's written answer to the behavioral/HR question below.
Question: "${String(questionTitle).slice(0, 300)}"
Category: "${String(category || "Behavioral").slice(0, 80)}"
What interviewers expect: "${String(expectedFocus || "").slice(0, 500)}"

Respond ONLY with valid JSON:
{
  "clarity": "<1-2 concise sentences assessing clarity and conciseness>",
  "relevance": "<1-2 concise sentences assessing direct relevance to the question>",
  "structure": "<1-2 concise sentences assessing logical flow and STAR (Situation, Task, Action, Result) structure>",
  "specificity": "<1-2 concise sentences assessing concrete examples, metrics, and ownership>",
  "starBreakdown": "<brief assessment of Situation / Task / Action / Result coverage>",
  "suggestions": "<bullet points starting with - for actionable improvements>"
}

Candidate's written answer:
"""
${answerText.trim()}
"""`;

    const { text } = await generateStructuredAI(prompt);

    let parsed;
    try {
      parsed = parseAIJson(text);
    } catch {
      return res.status(502).json({
        success: false,
        message: "Invalid response from AI service. Please try again.",
      });
    }

    const aiFeedback = {
      clarity: asString(parsed.clarity, ""),
      relevance: asString(parsed.relevance, ""),
      structure: asString(parsed.structure, ""),
      specificity: asString(parsed.specificity, ""),
      starBreakdown: asString(parsed.starBreakdown, ""),
      suggestions: asString(parsed.suggestions, ""),
      reviewedAt: new Date(),
    };

    // Never overwrite user's original answerText; only attach aiFeedback
    const saved = await SavedAnswer.findOneAndUpdate(
      { userId: req.user._id, questionId: String(questionId).trim(), categoryType: "hr" },
      {
        $set: {
          subject: String(category || "").slice(0, 80),
          questionTitle: String(questionTitle).slice(0, 200),
          aiFeedback,
        },
        $setOnInsert: {
          answerText: answerText.trim(),
        },
      },
      { upsert: true, new: true }
    );

    return res.json({ success: true, aiFeedback: saved.aiFeedback, item: saved });
  } catch (error) {
    if (error instanceof AIProviderError) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
        code: error.code,
      });
    }
    console.error("AI HR review error:", error.message);
    return res.status(500).json({
      success: false,
      message: "HR answer review failed. Please try again.",
    });
  }
};

export const explainTechQuestion = async (req, res) => {
  try {
    const { question, subject, shortAnswer, followUpPrompt } = req.body ?? {};
    if (typeof question !== "string" || !question.trim()) {
      return res.status(400).json({ success: false, message: "Question is required." });
    }

    const prompt = `You are a senior systems & software engineering interviewer.
Topic: "${String(subject || "Computer Science").slice(0, 80)}"
Question: "${question.trim().slice(0, 400)}"
${shortAnswer ? `Core concept: "${String(shortAnswer).slice(0, 600)}"` : ""}
${followUpPrompt ? `Specific focus requested: "${String(followUpPrompt).slice(0, 300)}"` : ""}

Respond ONLY with valid JSON:
{
  "deepDive": "<3-4 concise sentences explaining the underlying mechanism and trade-offs>",
  "example": "<brief concrete engineering scenario or code snippet summary>",
  "followUps": ["<sharp follow-up question 1>", "<sharp follow-up question 2>"]
}`;

    const { text } = await generateStructuredAI(prompt);
    let parsed;
    try {
      parsed = parseAIJson(text);
    } catch {
      return res.status(502).json({
        success: false,
        message: "Invalid response from AI service. Please try again.",
      });
    }

    return res.json({
      success: true,
      explanation: {
        deepDive: asString(parsed.deepDive, ""),
        example: asString(parsed.example, ""),
        followUps: Array.isArray(parsed.followUps)
          ? parsed.followUps.map((q) => String(q).trim()).filter(Boolean).slice(0, 4)
          : [],
      },
    });
  } catch (error) {
    if (error instanceof AIProviderError) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
        code: error.code,
      });
    }
    console.error("AI tech explain error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to generate technical explanation.",
    });
  }
};
