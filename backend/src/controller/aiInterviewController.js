import mongoose from "mongoose";
import { ENV } from "../lib/env.js";
import { AIProviderError, generateStructuredAI } from "../lib/gemini.js";
import {
  extractPdfText,
  parseMultipartPdfUpload,
  PdfUploadError,
} from "../lib/pdfResume.js";
import { AudioUploadError, parseMultipartAudioUpload } from "../lib/audioUpload.js";
import { SpeechToTextError, transcribeWithGroq } from "../lib/speechToText.js";
import {
  abandonUnfinishedInterview,
  checkInterviewEligibility,
  ensureWallet,
  formatWalletSummary,
  refundUsageOnFailure,
  reserveUsageForStart,
  settleUsageOnComplete,
} from "../lib/tokenWallet.js";
import AIInterview from "../models/AIInterview.js";
import Resume from "../models/Resume.js";
import TokenTransaction from "../models/TokenTransaction.js";

const ALLOWED_TYPES = new Set(["hr", "technical", "dsa", "project", "mixed"]);
const ALLOWED_DIFFICULTIES = new Set(["beginner", "intermediate", "advanced"]);
const ALLOWED_DURATIONS = new Set([15, 30, 45]);
const ALLOWED_STYLES = new Set(["friendly", "realistic"]);

const QUESTION_COUNT_BY_DURATION = {
  15: 4,
  30: 6,
  45: 8,
};

function parseAIJson(rawText) {
  const cleaned = String(rawText || "")
    .replace(/```json\s*/gi, "")
    .replace(/```\s*/g, "")
    .trim();
  const parsed = JSON.parse(cleaned);
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("AI response was not a JSON object");
  }
  return parsed;
}

function asStringArray(val, limit = 15) {
  if (!Array.isArray(val)) return [];
  return val
    .map((item) => String(item || "").trim())
    .filter(Boolean)
    .slice(0, limit);
}

function asText(val, fallback = "") {
  if (typeof val === "string") return val.trim();
  if (Array.isArray(val)) return val.map((x) => `- ${String(x).trim()}`).join("\n");
  return fallback;
}

function clamp(val, min, max, fallback) {
  const num = Number(val);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, Math.round(num)));
}

function handleAiRouteError(res, err, fallbackMessage) {
  if (
    err instanceof PdfUploadError ||
    err instanceof AudioUploadError ||
    err instanceof SpeechToTextError ||
    err instanceof AIProviderError
  ) {
    return res.status(err.statusCode).json({
      success: false,
      code: err.code,
      message: err.message,
    });
  }
  if (err instanceof SyntaxError) {
    return res.status(502).json({
      success: false,
      code: "AI_MALFORMED",
      message: "Received malformed structured output from AI. Please try again.",
    });
  }
  console.error(fallbackMessage, err.message);
  return res.status(500).json({ success: false, message: fallbackMessage });
}

function formatResumeEvidence(resume) {
  const a = resume?.analysis || {};
  return JSON.stringify({
    summary: (a.candidateSummary || "").slice(0, 260),
    langs: (a.programmingLanguages || []).slice(0, 10),
    tech: (a.frameworksAndTech || []).slice(0, 14),
    skills: (a.skills || []).slice(0, 14),
    projects: (a.projects || []).slice(0, 4).map((p) => ({
      name: p.name,
      tech: (p.technologies || []).slice(0, 6),
      summary: (p.summary || "").slice(0, 140),
    })),
    exp: (a.experience || []).slice(0, 3).map((ex) => ({
      role: ex.role,
      company: ex.company,
      duration: ex.duration,
      highlights: (ex.highlights || []).slice(0, 2).map((h) => String(h).slice(0, 110)),
    })),
    gaps: (a.knowledgeGaps || []).slice(0, 4),
  });
}

// ==================================================
// PART 1: RESUME UPLOAD, EXTRACTION & MANAGEMENT
// ==================================================

export async function uploadAndAnalyzeResume(req, res) {
  try {
    const maxBytes = ENV.AI_INTERVIEW.MAX_RESUME_SIZE_MB * 1024 * 1024;
    const file = await parseMultipartPdfUpload(req, maxBytes, "resume");
    const { text: localExtractedText, encrypted } = extractPdfText(file.buffer);

    if (encrypted && localExtractedText.length < 40) {
      return res.status(400).json({
        success: false,
        code: "ENCRYPTED_PDF",
        message: "Password-protected or encrypted PDFs are not supported. Upload an unlocked PDF.",
      });
    }

    const hasUsableLocalText = localExtractedText.length >= 250;

    const prompt = `Extract ONLY factual details from this resume into concise JSON (never invent details; keep bullets short).

${
  hasUsableLocalText
    ? `Resume text:\n"""\n${localExtractedText.slice(0, 4500)}\n"""`
    : "Read the attached PDF resume directly."
}

Return ONLY JSON:
{"readable":boolean,"extractedSummaryText":"max 250 chars digest","candidateSummary":"2 crisp sentences","skills":["up to 12"],"programmingLanguages":["up to 8"],"frameworksAndTech":["up to 12"],"projects":[{"name":"","summary":"1 sentence","technologies":[""],"highlights":["1-2 short bullets"]}],"experience":[{"role":"","company":"","duration":"","highlights":["1-2 short bullets"]}],"education":[{"degree":"","institution":"","period":"","details":""}],"certifications":["up to 6"],"technicalStrengths":["up to 4"],"knowledgeGaps":["up to 4"]}`;

    // Send ONLY compact text when pure-Node extraction succeeded; attach PDF inlineData only for scanned/sparse PDFs
    const contents = hasUsableLocalText
      ? prompt
      : [
          { text: prompt },
          {
            inlineData: {
              mimeType: "application/pdf",
              data: file.buffer.toString("base64"),
            },
          },
        ];

    const { text: aiRaw } = await generateStructuredAI(contents, {
      maxOutputTokens: 1100,
      timeoutMs: 25_000,
    });
    const parsed = parseAIJson(aiRaw);

    if (parsed.readable === false && localExtractedText.length < 60) {
      return res.status(400).json({
        success: false,
        code: "UNREADABLE_RESUME",
        message: "Could not extract readable resume content from this PDF.",
      });
    }

    const analysis = {
      candidateSummary: asText(parsed.candidateSummary),
      skills: asStringArray(parsed.skills, 25),
      programmingLanguages: asStringArray(parsed.programmingLanguages, 15),
      frameworksAndTech: asStringArray(parsed.frameworksAndTech, 25),
      projects: Array.isArray(parsed.projects)
        ? parsed.projects.slice(0, 8).map((p) => ({
            name: asText(p?.name, "Project").slice(0, 120),
            summary: asText(p?.summary).slice(0, 500),
            technologies: asStringArray(p?.technologies, 12),
            highlights: asStringArray(p?.highlights, 6),
          }))
        : [],
      experience: Array.isArray(parsed.experience)
        ? parsed.experience.slice(0, 8).map((ex) => ({
            role: asText(ex?.role).slice(0, 120),
            company: asText(ex?.company).slice(0, 120),
            duration: asText(ex?.duration).slice(0, 80),
            highlights: asStringArray(ex?.highlights, 6),
          }))
        : [],
      education: Array.isArray(parsed.education)
        ? parsed.education.slice(0, 5).map((ed) => ({
            degree: asText(ed?.degree).slice(0, 140),
            institution: asText(ed?.institution).slice(0, 160),
            period: asText(ed?.period).slice(0, 60),
            details: asText(ed?.details).slice(0, 160),
          }))
        : [],
      certifications: asStringArray(parsed.certifications, 15),
      technicalStrengths: asStringArray(parsed.technicalStrengths, 10),
      knowledgeGaps: asStringArray(parsed.knowledgeGaps, 10),
    };

    const storedExtracted = (
      localExtractedText || asText(parsed.extractedSummaryText) || analysis.candidateSummary
    ).slice(0, 25_000);

    if (
      !storedExtracted &&
      analysis.skills.length === 0 &&
      analysis.projects.length === 0
    ) {
      return res.status(400).json({
        success: false,
        code: "EMPTY_RESUME_CONTENT",
        message: "No extractable resume text was found in this PDF.",
      });
    }

    // Replace existing resume for this user (never touches freeCreditsUsed or wallet)
    const resume = await Resume.findOneAndUpdate(
      { userId: req.user._id },
      {
        $set: {
          clerkId: req.user.clerkId,
          fileName: file.fileName,
          fileSizeBytes: file.fileSizeBytes,
          mimeType: "application/pdf",
          extractedText: storedExtracted,
          analysis,
          analyzedAt: new Date(),
        },
      },
      { upsert: true, new: true }
    );

    const safeResume = await Resume.findById(resume._id).lean();
    res.status(200).json({ resume: safeResume });
  } catch (err) {
    return handleAiRouteError(res, err, "Failed to upload and analyze resume");
  }
}

export async function getMyResume(req, res) {
  try {
    const resume = await Resume.findOne({ userId: req.user._id }).lean();
    res.json({ resume: resume || null });
  } catch (error) {
    console.error("Error in getMyResume:", error.message);
    res.status(500).json({ message: "Failed to load resume analysis" });
  }
}

export async function deleteMyResume(req, res) {
  try {
    await Resume.deleteOne({ userId: req.user._id });
    res.json({ message: "Resume deleted" });
  } catch (error) {
    console.error("Error in deleteMyResume:", error.message);
    res.status(500).json({ message: "Failed to delete resume" });
  }
}

// ==================================================
// PART 7: WALLET, ELIGIBILITY & TRANSACTIONS
// ==================================================

export async function getWalletStatus(req, res) {
  try {
    const wallet = await ensureWallet(req.user);
    const transactions = await TokenTransaction.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(30)
      .lean();

    res.json({
      wallet: formatWalletSummary(wallet),
      transactions,
    });
  } catch (error) {
    console.error("Error in getWalletStatus:", error.message);
    res.status(500).json({ message: "Failed to load token wallet" });
  }
}

export async function getEligibilityStatus(req, res) {
  try {
    const eligibility = await checkInterviewEligibility(req.user);
    res.json({ eligibility });
  } catch (error) {
    console.error("Error in getEligibilityStatus:", error.message);
    res.status(500).json({ message: "Failed to check interview eligibility" });
  }
}

// ==================================================
// PART 2 & 3: START INTERVIEW + FIRST QUESTION
// ==================================================

export async function startAiInterview(req, res) {
  try {
    if (!ENV.AI_INTERVIEW.ENABLED) {
      return res.status(503).json({
        success: false,
        code: "FEATURE_DISABLED",
        message: "AI Resume Interviews are currently disabled on this server.",
      });
    }

    const {
      interviewType = "technical",
      difficulty = "intermediate",
      durationMinutes = 30,
      style = "realistic",
      idempotencyKey,
    } = req.body ?? {};

    const cleanType = String(interviewType).toLowerCase().trim();
    const cleanDiff = String(difficulty).toLowerCase().trim();
    const cleanDuration = Number(durationMinutes);
    const cleanStyle = String(style).toLowerCase().trim();
    const cleanIdemKey =
      typeof idempotencyKey === "string" && idempotencyKey.trim()
        ? idempotencyKey.trim().slice(0, 80)
        : null;

    if (!ALLOWED_TYPES.has(cleanType)) {
      return res.status(400).json({ message: "Invalid interview type." });
    }
    if (!ALLOWED_DIFFICULTIES.has(cleanDiff)) {
      return res.status(400).json({ message: "Invalid difficulty level." });
    }
    if (!ALLOWED_DURATIONS.has(cleanDuration)) {
      return res.status(400).json({ message: "Duration must be 15, 30, or 45 minutes." });
    }
    if (!ALLOWED_STYLES.has(cleanStyle)) {
      return res.status(400).json({ message: "Style must be friendly or realistic." });
    }

    // Idempotent guard against duplicate start requests / double clicks
    if (cleanIdemKey) {
      const existing = await AIInterview.findOne({
        userId: req.user._id,
        idempotencyKey: cleanIdemKey,
      }).lean();
      if (existing) {
        const wallet = await ensureWallet(req.user);
        return res.status(200).json({
          interview: existing,
          wallet: formatWalletSummary(wallet),
          deduplicated: true,
        });
      }
    }

    // Must have an analyzed resume belonging to this user
    const resume = await Resume.findOne({ userId: req.user._id })
      .select("+extractedText")
      .lean();
    if (!resume) {
      return res.status(400).json({
        code: "RESUME_REQUIRED",
        message: "Please upload and analyze your PDF resume before starting an interview.",
      });
    }

    // Check eligibility BEFORE running Gemini generation
    const eligibility = await checkInterviewEligibility(req.user);
    if (!eligibility.eligible) {
      return res.status(403).json({
        success: false,
        code: "NO_CREDITS_OR_TOKENS",
        message:
          "Your free AI interviews are completed. Get more tokens to continue practising with personalized AI interviews.",
        eligibility,
      });
    }

    const compactResume = formatResumeEvidence(resume);
    const needsTextFallback =
      !resume.analysis?.skills?.length && !resume.analysis?.projects?.length;

    const firstPrompt = `${cleanDiff} ${cleanType.toUpperCase()} interview (${cleanDuration}m, ${cleanStyle} tone). Ask 1 opening question grounded ONLY in this resume (do NOT invent facts or reveal answers).

Resume: ${compactResume}${
      needsTextFallback && resume.extractedText
        ? `\nExcerpt: ${resume.extractedText.slice(0, 1200)}`
        : ""
    }

Return ONLY JSON:
{"introduction":"2 brief sentences welcoming candidate","firstQuestion":{"questionText":"single clear opening question","topic":"2-4 words","category":"hr|technical|dsa|project","sourceEvidence":"exact skill/project from resume"}}`;

    // Generate Q1 BEFORE reserving/charging any free slot or token (Part 7A rule)
    const { text: aiRaw } = await generateStructuredAI(firstPrompt, {
      maxOutputTokens: 450,
    });
    const parsed = parseAIJson(aiRaw);
    const q1Text = asText(parsed?.firstQuestion?.questionText);
    if (!q1Text) {
      return res.status(502).json({
        code: "AI_MALFORMED",
        message: "AI failed to generate an opening question. No credits were consumed.",
      });
    }

    const interviewId = new mongoose.Types.ObjectId();
    const reservation = await reserveUsageForStart(req.user, interviewId);
    if (!reservation.ok) {
      return res.status(reservation.statusCode).json({
        success: false,
        code: reservation.code,
        message: reservation.message,
      });
    }

    const firstQuestion = {
      index: 0,
      questionText: q1Text,
      topic: asText(parsed?.firstQuestion?.topic, "Resume Overview").slice(0, 80),
      category: asText(parsed?.firstQuestion?.category, cleanType).slice(0, 40),
      sourceEvidence: asText(parsed?.firstQuestion?.sourceEvidence).slice(0, 200),
      isFollowUp: false,
      followUpForIndex: null,
    };

    try {
      const interview = await AIInterview.create({
        _id: interviewId,
        userId: req.user._id,
        clerkId: req.user.clerkId,
        resumeId: resume._id,
        idempotencyKey: cleanIdemKey,
        interviewType: cleanType,
        difficulty: cleanDiff,
        durationMinutes: cleanDuration,
        style: cleanStyle,
        targetQuestionCount: QUESTION_COUNT_BY_DURATION[cleanDuration] || 6,
        status: "in_progress",
        usageSource: reservation.usageSource,
        tokenCost: reservation.tokenCost,
        introduction: asText(
          parsed.introduction,
          `Welcome! Let's begin your ${cleanDiff} ${cleanType} interview based on your resume.`
        ),
        questions: [firstQuestion],
        startedAt: new Date(),
      });

      const wallet = await ensureWallet(req.user);
      return res.status(201).json({
        interview,
        wallet: formatWalletSummary(wallet),
      });
    } catch (createErr) {
      // If duplicate idempotencyKey raced, safely refund/release and return existing interview
      await refundUsageOnFailure(
        {
          _id: interviewId,
          userId: req.user._id,
          clerkId: req.user.clerkId,
          usageSource: reservation.usageSource,
          tokenCost: reservation.tokenCost,
        },
        "Refund due to duplicate start request"
      );

      if (createErr?.code === 11000 && cleanIdemKey) {
        const existing = await AIInterview.findOne({
          userId: req.user._id,
          idempotencyKey: cleanIdemKey,
        }).lean();
        if (existing) {
          const wallet = await ensureWallet(req.user);
          return res.status(200).json({
            interview: existing,
            wallet: formatWalletSummary(wallet),
            deduplicated: true,
          });
        }
      }
      throw createErr;
    }
  } catch (err) {
    return handleAiRouteError(res, err, "Failed to start AI interview");
  }
}

// ==================================================
// PART 3, 4 & 5: SUBMIT ANSWER, EVALUATE & ADAPTIVE NEXT QUESTION
// ==================================================

export async function submitAiInterviewAnswer(req, res) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid interview ID" });
    }

    const interview = await AIInterview.findOne({ _id: id, userId: req.user._id });
    if (!interview) {
      return res.status(404).json({ message: "AI interview not found" });
    }
    if (interview.status !== "in_progress") {
      return res.status(400).json({
        message: `Cannot submit answer because interview is ${interview.status}.`,
      });
    }

    const {
      questionIndex,
      answerText,
      inputMode = "text",
      transcriptionEdited = false,
    } = req.body ?? {};

    const qIdx = Number(questionIndex);
    const activeQuestion = interview.questions.find((q) => q.index === qIdx);
    if (!activeQuestion) {
      return res.status(400).json({ message: "Invalid question index" });
    }

    // Idempotent duplicate answer guard
    const existingEval = interview.evaluations.find((e) => e.questionIndex === qIdx);
    if (existingEval) {
      const nextQ = interview.questions.find((q) => q.index === qIdx + 1) || null;
      return res.json({
        interview,
        latestEvaluation: existingEval,
        nextQuestion: nextQ,
        shouldComplete: !nextQ && interview.questions.length >= interview.targetQuestionCount,
        deduplicated: true,
      });
    }

    if (typeof answerText !== "string" || !answerText.trim()) {
      return res.status(400).json({ message: "Answer text cannot be empty." });
    }
    const cleanAnswer = answerText.trim().slice(0, 15_000);
    const cleanInputMode = inputMode === "voice" ? "voice" : "text";

    const resume = await Resume.findOne({
      _id: interview.resumeId,
      userId: req.user._id,
    }).lean();

    const needsMoreQuestions = interview.questions.length < interview.targetQuestionCount;
    const recentFollowUps = interview.questions.filter((q) => q.isFollowUp).length;
    const allowFollowUp = needsMoreQuestions && !activeQuestion.isFollowUp && recentFollowUps < 2;

    const rubricByType =
      interview.interviewType === "hr"
        ? `"rubric":{"structure":"short note","specificity":"short note","relevance":"short note","starFramework":"short note"}`
        : interview.interviewType === "project"
          ? `"rubric":{"architecture":"short note","techChoices":"short note","contribution":"short note","tradeOffs":"short note"}`
          : `"rubric":{"accuracy":"short note","concepts":"short note","practicality":"short note","clarity":"short note"}`;

    const askedList = interview.questions
      .map((q) => `Q${q.index + 1}[${q.topic}]: ${q.questionText.slice(0, 110)}`)
      .join("\n");

    const prompt = `Evaluate answer (${interview.difficulty} ${interview.interviewType}, ${interview.style}). Text-only estimate. Keep all feedback concise (1-2 sentences max).
Resume: ${resume ? formatResumeEvidence(resume) : "{}"}
Asked (do not repeat):
${askedList}
Current Q${qIdx + 1}: "${activeQuestion.questionText}"
Answer (${cleanInputMode}): "${cleanAnswer.slice(0, 2500)}"
Next rule: ${
      needsMoreQuestions
        ? allowFollowUp
          ? "Give 1 follow-up if answer had gaps (isFollowUp=true), else 1 new resume question (isFollowUp=false)."
          : "Give 1 new uncovered resume question (isFollowUp=false)."
        : "Set nextQuestion=null."
    }

Return ONLY JSON:
{"evaluation":{"score":1,${rubricByType},"whatWasGood":"1-2 sentences","whatWasMissing":"1-2 sentences","howToImprove":"1-2 sentences","suggestedStrongerAnswer":"2-3 sentences","followUpTopics":["max 2"]},"nextQuestion":${
      needsMoreQuestions
        ? `{"questionText":"single next question","topic":"2-4 words","category":"hr|technical|dsa|project","sourceEvidence":"resume ref","isFollowUp":boolean}`
        : "null"
    }}`;

    const { text: aiRaw } = await generateStructuredAI(prompt, {
      maxOutputTokens: 750,
    });
    const parsed = parseAIJson(aiRaw);
    const ev = parsed.evaluation || {};

    const newAnswer = {
      questionIndex: qIdx,
      questionText: activeQuestion.questionText,
      answerText: cleanAnswer,
      inputMode: cleanInputMode,
      transcriptionEdited: Boolean(transcriptionEdited),
      submittedAt: new Date(),
    };

    const newEvaluation = {
      questionIndex: qIdx,
      score: clamp(ev.score, 1, 10, 5),
      rubric: ev.rubric && typeof ev.rubric === "object" ? ev.rubric : {},
      whatWasGood: asText(ev.whatWasGood, "Provided a response to the prompt."),
      whatWasMissing: asText(ev.whatWasMissing, "Could add deeper concrete specifics."),
      howToImprove: asText(ev.howToImprove, "Structure your reasoning with concrete examples."),
      suggestedStrongerAnswer: asText(ev.suggestedStrongerAnswer),
      followUpTopics: asStringArray(ev.followUpTopics, 5),
      evaluatedAt: new Date(),
    };

    let nextQuestion = null;
    if (needsMoreQuestions && parsed.nextQuestion?.questionText) {
      const nextIdx = interview.questions.length;
      nextQuestion = {
        index: nextIdx,
        questionText: asText(parsed.nextQuestion.questionText),
        topic: asText(parsed.nextQuestion.topic, "Follow-up").slice(0, 80),
        category: asText(parsed.nextQuestion.category, interview.interviewType).slice(0, 40),
        sourceEvidence: asText(parsed.nextQuestion.sourceEvidence).slice(0, 200),
        isFollowUp: Boolean(parsed.nextQuestion.isFollowUp),
        followUpForIndex: parsed.nextQuestion.isFollowUp ? qIdx : null,
      };
    }

    const pushUpdate = {
      answers: newAnswer,
      evaluations: newEvaluation,
    };
    if (nextQuestion) {
      pushUpdate.questions = nextQuestion;
    }

    const updated = await AIInterview.findOneAndUpdate(
      {
        _id: interview._id,
        userId: req.user._id,
        status: "in_progress",
        "answers.questionIndex": { $ne: qIdx },
      },
      { $push: pushUpdate },
      { new: true }
    );

    if (!updated) {
      const fresh = await AIInterview.findOne({ _id: interview._id, userId: req.user._id });
      return res.json({ interview: fresh, deduplicated: true });
    }

    const shouldComplete =
      !nextQuestion && updated.answers.length >= updated.questions.length;

    res.json({
      interview: updated,
      latestEvaluation: newEvaluation,
      nextQuestion,
      shouldComplete,
    });
  } catch (err) {
    return handleAiRouteError(res, err, "Failed to evaluate interview answer");
  }
}

// ==================================================
// PART 6 & 7: COMPLETE INTERVIEW, FINAL REPORT & REFUND SAFETY
// ==================================================

export async function completeAiInterview(req, res) {
  let interview = null;
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid interview ID" });
    }

    interview = await AIInterview.findOne({ _id: id, userId: req.user._id });
    if (!interview) {
      return res.status(404).json({ message: "AI interview not found" });
    }

    // Idempotent duplicate completion returns saved report without double-consuming credits
    if (interview.status === "completed" && interview.report?.generatedAt) {
      const wallet = await ensureWallet(req.user);
      return res.json({
        interview,
        report: interview.report,
        wallet: formatWalletSummary(wallet),
        deduplicated: true,
      });
    }

    if (interview.status !== "in_progress") {
      return res.status(400).json({
        message: `Interview cannot be completed because it is ${interview.status}.`,
      });
    }

    if (interview.answers.length === 0) {
      return res.status(400).json({
        message: "Submit at least one answer before completing the interview.",
      });
    }

    const avgQuestionScore =
      interview.evaluations.reduce((sum, e) => sum + (e.score || 0), 0) /
      Math.max(1, interview.evaluations.length);

    const qaDigest = interview.answers
      .map((ans) => {
        const ev = interview.evaluations.find((e) => e.questionIndex === ans.questionIndex);
        return `Q${ans.questionIndex + 1}(${ev?.score ?? "-"}/10): ${ans.questionText.slice(0, 100)} | Ans: ${ans.answerText.slice(0, 260)} | Gap: ${(ev?.whatWasMissing || "").slice(0, 120)}`;
      })
      .join("\n");

    const reportPrompt = `Final ${interview.difficulty} ${interview.interviewType} interview report (avg ${avgQuestionScore.toFixed(1)}/10, text-only estimate). Keep arrays concise (3-4 short bullets each).

${qaDigest}

Return ONLY JSON:
{"overallScore":<0-100>,"summary":"2 concise sentences","strengths":["3-4 short items"],"weaknesses":["3-4 short items"],"technicalKnowledgeGaps":["3-4 short items"],"areasToImprove":["3-4 short items"],"recommendedStudyTopics":["3-4 short items"],"preparationPlan":["3 short actionable steps"]}`;

    const { text: aiRaw } = await generateStructuredAI(reportPrompt, {
      maxOutputTokens: 900,
      timeoutMs: 25_000,
    });
    const parsed = parseAIJson(aiRaw);

    const completedAt = new Date();
    const durationSeconds = Math.max(
      1,
      Math.floor((completedAt.getTime() - new Date(interview.startedAt).getTime()) / 1000)
    );

    const report = {
      overallScore: clamp(
        parsed.overallScore,
        0,
        100,
        Math.round(avgQuestionScore * 10)
      ),
      interviewType: interview.interviewType,
      durationSeconds,
      totalQuestions: interview.questions.length,
      answeredCount: interview.answers.length,
      strengths: asStringArray(parsed.strengths, 8),
      weaknesses: asStringArray(parsed.weaknesses, 8),
      technicalKnowledgeGaps: asStringArray(parsed.technicalKnowledgeGaps, 8),
      areasToImprove: asStringArray(parsed.areasToImprove, 8),
      recommendedStudyTopics: asStringArray(parsed.recommendedStudyTopics, 8),
      preparationPlan: asStringArray(parsed.preparationPlan, 8),
      summary: asText(parsed.summary),
      generatedAt: completedAt,
    };

    // Atomically mark interview completed & attach report (only once)
    const completedInterview = await AIInterview.findOneAndUpdate(
      {
        _id: interview._id,
        userId: req.user._id,
        status: "in_progress",
      },
      {
        $set: {
          status: "completed",
          completedAt,
          report,
        },
      },
      { new: true }
    );

    if (!completedInterview) {
      const fresh = await AIInterview.findOne({ _id: interview._id, userId: req.user._id });
      const wallet = await ensureWallet(req.user);
      return res.json({
        interview: fresh,
        report: fresh?.report,
        wallet: formatWalletSummary(wallet),
        deduplicated: true,
      });
    }

    // Settle free credit consumption (or mark paid token interview settled) ONLY after report saved
    const settledInterview = await settleUsageOnComplete(completedInterview);
    const wallet = await ensureWallet(req.user);

    return res.json({
      interview: settledInterview,
      report: settledInterview.report,
      wallet: formatWalletSummary(wallet),
    });
  } catch (err) {
    // If completion/report generation failed due to AI or server error, refund safely!
    if (interview && interview.status === "in_progress" && !interview.creditSettled) {
      await refundUsageOnFailure(
        interview,
        "Automatic refund: failed to generate final interview report"
      ).catch(() => {});
    }
    return handleAiRouteError(
      res,
      err,
      "Failed to complete interview and generate report. Any used credit/token was safely refunded."
    );
  }
}

export async function abandonAiInterview(req, res) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid interview ID" });
    }

    const interview = await AIInterview.findOne({ _id: id, userId: req.user._id });
    if (!interview) {
      return res.status(404).json({ message: "AI interview not found" });
    }

    const updated = await abandonUnfinishedInterview(interview);
    const wallet = await ensureWallet(req.user);
    res.json({ interview: updated, wallet: formatWalletSummary(wallet) });
  } catch (error) {
    console.error("Error in abandonAiInterview:", error.message);
    res.status(500).json({ message: "Failed to abandon interview" });
  }
}

export async function getAiInterviewById(req, res) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid interview ID" });
    }

    const interview = await AIInterview.findOne({
      _id: id,
      userId: req.user._id,
    }).lean();

    if (!interview) {
      return res.status(404).json({ message: "AI interview not found" });
    }

    const wallet = await ensureWallet(req.user);
    res.json({ interview, wallet: formatWalletSummary(wallet) });
  } catch (error) {
    console.error("Error in getAiInterviewById:", error.message);
    res.status(500).json({ message: "Failed to load AI interview" });
  }
}

export async function getAiInterviewHistoryAndStats(req, res) {
  try {
    const [wallet, interviews, resume] = await Promise.all([
      ensureWallet(req.user),
      AIInterview.find({ userId: req.user._id }).sort({ createdAt: -1 }).limit(50).lean(),
      Resume.findOne({ userId: req.user._id }).select("fileName analyzedAt").lean(),
    ]);

    const completed = interviews.filter((i) => i.status === "completed");
    const scored = completed.filter((i) => typeof i.report?.overallScore === "number");
    const avgScore =
      scored.length > 0
        ? Math.round(
            scored.reduce((sum, i) => sum + i.report.overallScore, 0) / scored.length
          )
        : null;

    const byType = {
      hr: completed.filter((i) => i.interviewType === "hr").length,
      technical: completed.filter((i) => i.interviewType === "technical").length,
      dsa: completed.filter((i) => i.interviewType === "dsa").length,
      project: completed.filter((i) => i.interviewType === "project").length,
      mixed: completed.filter((i) => i.interviewType === "mixed").length,
    };

    const topicGapCounts = new Map();
    const recTopicCounts = new Map();
    for (const item of completed) {
      for (const gap of item.report?.technicalKnowledgeGaps || []) {
        topicGapCounts.set(gap, (topicGapCounts.get(gap) || 0) + 1);
      }
      for (const rec of item.report?.recommendedStudyTopics || []) {
        recTopicCounts.set(rec, (recTopicCounts.get(rec) || 0) + 1);
      }
    }

    const weakTopics = Array.from(topicGapCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([topic]) => topic);

    const recommendedAreas = Array.from(recTopicCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([topic]) => topic);

    res.json({
      wallet: formatWalletSummary(wallet),
      hasResume: Boolean(resume),
      resumeMeta: resume || null,
      stats: {
        totalCompleted: completed.length,
        avgScore,
        hrCompleted: byType.hr,
        technicalCompleted: byType.technical,
        dsaCompleted: byType.dsa,
        projectCompleted: byType.project,
        mixedCompleted: byType.mixed,
        resumeBasedCompleted: completed.length,
        weakTopics,
        recommendedAreas,
      },
      interviews,
    });
  } catch (error) {
    console.error("Error in getAiInterviewHistoryAndStats:", error.message);
    res.status(500).json({ message: "Failed to load AI interview history" });
  }
}

// ==================================================
// AUDIO SPEECH-TO-TEXT TRANSCRIPTION (GEMINI FALLBACK)
// ==================================================

export async function transcribeAudioAnswer(req, res) {
  try {
    const { buffer, mimeType } = await parseMultipartAudioUpload(req, 10 * 1024 * 1024, "audio");

    // Primary: Groq Whisper via SPEECH_TO_TEXT env key
    if (ENV.SPEECH_TO_TEXT?.API_KEY?.trim()) {
      const transcript = await transcribeWithGroq(buffer, mimeType);
      return res.json({ transcript, provider: "groq" });
    }

    // Fallback: Gemini audio transcription when SPEECH_TO_TEXT is not set
    const prompt = `Listen carefully to the candidate's spoken technical interview answer in this audio clip and transcribe EVERY spoken word verbatim into plain text.
Do NOT evaluate, summarize, or add commentary. Transcribe accurately even if speech is brief, quiet, or accented, and preserve technical terms (React, Node.js, PostgreSQL, RAG, Docker, Big-O, etc.).
Only return an empty string if the clip contains pure silence with zero spoken words.

Respond ONLY with valid JSON:
{
  "transcript": "<verbatim spoken transcript>"
}`;

    const parts = [
      { text: prompt },
      {
        inlineData: {
          mimeType,
          data: buffer.toString("base64"),
        },
      },
    ];

    const { text: aiRaw } = await generateStructuredAI(parts, {
      maxOutputTokens: 1200,
      timeoutMs: 25_000,
    });
    const parsed = parseAIJson(aiRaw);
    const transcript = asText(parsed.transcript);

    res.json({ transcript, provider: "gemini" });
  } catch (err) {
    return handleAiRouteError(res, err, "Failed to transcribe voice recording");
  }
}
