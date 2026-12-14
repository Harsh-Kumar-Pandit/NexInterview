import Draft from "../models/Draft.js";
import Attempt from "../models/Attempt.js";
import AiReview from "../models/AiReview.js";
import Session from "../models/Session.js";
import User from "../models/User.js";
import Note from "../models/Note.js";
import Evaluation from "../models/Evaluation.js";
import SavedAnswer from "../models/SavedAnswer.js";

const ALLOWED_LANGUAGES = new Set(["javascript", "python", "java"]);
const ALLOWED_THEMES = new Set(["vs-dark", "hc-black", "vs"]);

export async function getAllDrafts(req, res) {
  try {
    const drafts = await Draft.find({ userId: req.user._id })
      .sort({ updatedAt: -1 })
      .limit(30)
      .lean();

    res.json({ drafts });
  } catch (error) {
    console.error("Error in getAllDrafts:", error.message);
    res.status(500).json({ message: "Failed to load drafts" });
  }
}

export async function getDraft(req, res) {
  try {
    const { problemId, language } = req.params;
    const normalizedLang = language?.toLowerCase().trim();

    if (!problemId || !ALLOWED_LANGUAGES.has(normalizedLang)) {
      return res.status(400).json({ message: "Invalid problemId or language" });
    }

    const draft = await Draft.findOne({
      userId: req.user._id,
      problemId,
      language: normalizedLang,
    }).lean();

    res.json({ draft: draft || null });
  } catch (error) {
    console.error("Error in getDraft:", error.message);
    res.status(500).json({ message: "Failed to load draft" });
  }
}

export async function saveDraft(req, res) {
  try {
    const { problemId, language } = req.params;
    const normalizedLang = language?.toLowerCase().trim();
    const { code, clientUpdatedAt } = req.body ?? {};

    if (!problemId || !ALLOWED_LANGUAGES.has(normalizedLang)) {
      return res.status(400).json({ message: "Invalid problemId or language" });
    }

    if (typeof code !== "string" || code.length > 100_000) {
      return res.status(400).json({ message: "Invalid code payload" });
    }

    const incomingTs = Number(clientUpdatedAt) || Date.now();

    const existing = await Draft.findOne({
      userId: req.user._id,
      problemId,
      language: normalizedLang,
    });

    if (existing && existing.clientUpdatedAt && incomingTs < existing.clientUpdatedAt) {
      return res.status(200).json({ draft: existing, staleIgnored: true });
    }

    const draft = await Draft.findOneAndUpdate(
      {
        userId: req.user._id,
        problemId,
        language: normalizedLang,
      },
      {
        $set: {
          code,
          clientUpdatedAt: incomingTs,
        },
      },
      { upsert: true, new: true }
    );

    res.json({ draft, staleIgnored: false });
  } catch (error) {
    console.error("Error in saveDraft:", error.message);
    res.status(500).json({ message: "Failed to save draft" });
  }
}

export async function getNote(req, res) {
  try {
    const { problemId } = req.params;
    if (!problemId) {
      return res.status(400).json({ message: "Invalid problemId" });
    }

    const note = await Note.findOne({
      userId: req.user._id,
      problemId,
    }).lean();

    res.json({ note: note || { problemId, content: "" } });
  } catch (error) {
    console.error("Error in getNote:", error.message);
    res.status(500).json({ message: "Failed to load note" });
  }
}

export async function saveNote(req, res) {
  try {
    const { problemId } = req.params;
    const { content } = req.body ?? {};

    if (!problemId || typeof content !== "string" || content.length > 20_000) {
      return res.status(400).json({ message: "Invalid note payload" });
    }

    const note = await Note.findOneAndUpdate(
      { userId: req.user._id, problemId },
      { $set: { content } },
      { upsert: true, new: true }
    );

    res.json({ note });
  } catch (error) {
    console.error("Error in saveNote:", error.message);
    res.status(500).json({ message: "Failed to save note" });
  }
}

export async function recordAttempt(req, res) {
  try {
    const {
      problemId,
      problemTitle,
      difficulty,
      topics,
      language,
      code,
      type,
      status,
      output,
      error: errOutput,
      executionTimeMs,
    } = req.body ?? {};

    const normalizedLang = language?.toLowerCase().trim();
    if (!problemId || !problemTitle || !ALLOWED_LANGUAGES.has(normalizedLang)) {
      return res.status(400).json({ message: "Invalid attempt metadata" });
    }
    if (typeof code !== "string" || code.length > 100_000) {
      return res.status(400).json({ message: "Invalid code payload" });
    }
    if (!["run", "submit"].includes(type)) {
      return res.status(400).json({ message: "Attempt type must be run or submit" });
    }
    if (!["passed", "failed", "error"].includes(status)) {
      return res.status(400).json({ message: "Invalid attempt status" });
    }

    const attempt = await Attempt.create({
      userId: req.user._id,
      problemId: String(problemId).trim(),
      problemTitle: String(problemTitle).trim().slice(0, 120),
      difficulty: typeof difficulty === "string" ? difficulty.trim() : "Easy",
      topics: Array.isArray(topics) ? topics.map((t) => String(t).trim()).slice(0, 10) : [],
      language: normalizedLang,
      code,
      type,
      status,
      output: typeof output === "string" ? output.slice(0, 10_000) : "",
      error: typeof errOutput === "string" ? errOutput.slice(0, 10_000) : "",
      executionTimeMs: Number.isFinite(Number(executionTimeMs)) ? Number(executionTimeMs) : null,
    });

    res.status(201).json({ attempt });
  } catch (error) {
    console.error("Error in recordAttempt:", error.message);
    res.status(500).json({ message: "Failed to record attempt" });
  }
}

export async function getProblemHistory(req, res) {
  try {
    const { problemId } = req.params;
    const [attempts, reviews] = await Promise.all([
      Attempt.find({ userId: req.user._id, problemId })
        .sort({ createdAt: -1 })
        .limit(25)
        .lean(),
      AiReview.find({ userId: req.user._id, problemId, mode: "review" })
        .sort({ createdAt: -1 })
        .limit(10)
        .lean(),
    ]);

    res.json({ attempts, reviews });
  } catch (error) {
    console.error("Error in getProblemHistory:", error.message);
    res.status(500).json({ message: "Failed to load problem history" });
  }
}

export async function getPrepProgress(req, res) {
  try {
    const filter = { userId: req.user._id };
    const categoryType = req.query?.categoryType;
    if (categoryType === "hr" || categoryType === "technical") {
      filter.categoryType = categoryType;
    }

    const items = await SavedAnswer.find(filter).sort({ updatedAt: -1 }).lean();
    res.json({ items });
  } catch (error) {
    console.error("Error in getPrepProgress:", error.message);
    res.status(500).json({ message: "Failed to load practice items" });
  }
}

export async function upsertPrepAnswer(req, res) {
  try {
    const { categoryType, questionId } = req.params;
    if (!["hr", "technical"].includes(categoryType) || !questionId) {
      return res.status(400).json({ message: "Invalid category or questionId" });
    }

    const { answerText, practiced, bookmarked, subject, questionTitle } = req.body ?? {};
    const update = {};

    if (typeof answerText === "string") {
      if (answerText.length > 20000) {
        return res.status(400).json({ message: "Answer exceeds 20,000 characters" });
      }
      update.answerText = answerText;
    }
    if (typeof practiced === "boolean") update.practiced = practiced;
    if (typeof bookmarked === "boolean") update.bookmarked = bookmarked;
    if (typeof subject === "string") update.subject = subject.trim().slice(0, 80);
    if (typeof questionTitle === "string") update.questionTitle = questionTitle.trim().slice(0, 200);

    const item = await SavedAnswer.findOneAndUpdate(
      { userId: req.user._id, questionId: questionId.trim(), categoryType },
      { $set: update },
      { upsert: true, new: true }
    );

    res.json({ item });
  } catch (error) {
    console.error("Error in upsertPrepAnswer:", error.message);
    res.status(500).json({ message: "Failed to save practice item" });
  }
}

export async function getProgressSummary(req, res) {
  try {
    const userId = req.user._id;

    const [attempts, drafts, reviews, completedSessions, activeSessionsCount, evaluations, savedPrepItems] =
      await Promise.all([
        Attempt.find({ userId }).sort({ createdAt: -1 }).limit(300).lean(),
        Draft.find({ userId }).sort({ updatedAt: -1 }).limit(20).lean(),
        AiReview.find({ userId, mode: "review" }).sort({ createdAt: -1 }).limit(15).lean(),
        Session.find({
          status: "completed",
          $or: [{ host: userId }, { participant: userId }],
        })
          .select("-yjsState -interviewerNotes")
          .populate("host", "name profileImage clerkId")
          .populate("participant", "name profileImage clerkId")
          .sort({ createdAt: -1 })
          .limit(30)
          .lean(),
        Session.countDocuments({
          status: { $in: ["waiting", "active"] },
          visibility: "public",
        }),
        Evaluation.find({
          $or: [{ hostId: userId }, { candidateId: userId }],
        })
          .sort({ createdAt: -1 })
          .limit(10)
          .lean(),
        SavedAnswer.find({ userId }).sort({ updatedAt: -1 }).lean(),
      ]);

    const solvedSet = new Set();
    const attemptedSet = new Set();
    const solvedDifficultyMap = new Map();
    const topicMap = new Map();
    const problemTimingMap = new Map(); // problemId -> { firstAttemptMs, firstPassedMs }

    for (const d of drafts) {
      if (d.code?.trim()) {
        attemptedSet.add(d.problemId);
      }
    }

    // Iterate chronologically (oldest -> newest) for accurate solving-time calculation
    const chronologicalAttempts = attempts.slice().reverse();
    for (const a of chronologicalAttempts) {
      attemptedSet.add(a.problemId);

      const ts = new Date(a.createdAt).getTime();
      const timing = problemTimingMap.get(a.problemId) || {
        firstAttemptMs: ts,
        firstPassedMs: null,
      };
      if (ts < timing.firstAttemptMs) timing.firstAttemptMs = ts;
      if (a.type === "submit" && a.status === "passed" && timing.firstPassedMs === null) {
        timing.firstPassedMs = ts;
      }
      problemTimingMap.set(a.problemId, timing);

      for (const topic of a.topics || []) {
        const entry = topicMap.get(topic) || {
          topic,
          attemptedIds: new Set(),
          solvedIds: new Set(),
          totalRuns: 0,
          passedRuns: 0,
        };
        entry.attemptedIds.add(a.problemId);
        entry.totalRuns += 1;
        if (a.status === "passed") entry.passedRuns += 1;
        if (a.type === "submit" && a.status === "passed") {
          entry.solvedIds.add(a.problemId);
        }
        topicMap.set(topic, entry);
      }

      if (a.type === "submit" && a.status === "passed") {
        solvedSet.add(a.problemId);
        solvedDifficultyMap.set(a.problemId, (a.difficulty || "easy").toLowerCase());
      }
    }

    const difficultyBreakdown = { easy: 0, medium: 0, hard: 0 };
    for (const diff of solvedDifficultyMap.values()) {
      if (diff === "easy" || diff === "medium" || diff === "hard") {
        difficultyBreakdown[diff] += 1;
      }
    }

    const topicProgress = Array.from(topicMap.values()).map((entry) => ({
      topic: entry.topic,
      attempted: entry.attemptedIds.size,
      solved: entry.solvedIds.size,
      passRate:
        entry.totalRuns > 0 ? Math.round((entry.passedRuns / entry.totalRuns) * 100) : 0,
    }));

    // Weak topic identification: attempted topics with lowest pass rate or unsolved ratio
    const weakTopics = topicProgress
      .filter((t) => t.attempted > 0 && (t.solved < t.attempted || t.passRate < 60))
      .sort((a, b) => a.passRate - b.passRate || b.attempted - a.attempted)
      .slice(0, 4);

    // Average solving time (seconds) across solved problems that had an attempt->pass interval
    const solveDurationsSec = [];
    for (const timing of problemTimingMap.values()) {
      if (timing.firstPassedMs !== null && timing.firstPassedMs >= timing.firstAttemptMs) {
        const sec = Math.round((timing.firstPassedMs - timing.firstAttemptMs) / 1000);
        // Cap single-session outlier gap at 2 hours for realistic average solving time
        if (sec <= 7200) {
          solveDurationsSec.push(sec);
        }
      }
    }
    const avgSolvingTimeSeconds =
      solveDurationsSec.length > 0
        ? Math.round(solveDurationsSec.reduce((acc, s) => acc + s, 0) / solveDurationsSec.length)
        : null;

    // Coding activity heatmap (last 84 days / 12 weeks)
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    const dayCounts = new Map();
    for (const a of attempts) {
      const key = new Date(a.createdAt).toISOString().slice(0, 10);
      dayCounts.set(key, (dayCounts.get(key) || 0) + 1);
    }
    for (const s of completedSessions) {
      const key = new Date(s.createdAt).toISOString().slice(0, 10);
      dayCounts.set(key, (dayCounts.get(key) || 0) + 1);
    }

    const activityHeatmap = [];
    for (let i = 83; i >= 0; i--) {
      const d = new Date(today.getTime() - i * 86_400_000);
      const key = d.toISOString().slice(0, 10);
      activityHeatmap.push({
        date: key,
        count: dayCounts.get(key) || 0,
      });
    }

    // Weekly performance (last 7 days vs prior 7 days)
    const nowMs = Date.now();
    const sevenDaysMs = 7 * 86_400_000;
    const last7Submissions = attempts.filter(
      (a) => a.type === "submit" && nowMs - new Date(a.createdAt).getTime() <= sevenDaysMs
    );
    const prev7Submissions = attempts.filter((a) => {
      const age = nowMs - new Date(a.createdAt).getTime();
      return a.type === "submit" && age > sevenDaysMs && age <= sevenDaysMs * 2;
    });
    const last7Sessions = completedSessions.filter(
      (s) => nowMs - new Date(s.createdAt).getTime() <= sevenDaysMs
    );

    const weeklyPerformance = {
      submissions: last7Submissions.length,
      passedSubmissions: last7Submissions.filter((a) => a.status === "passed").length,
      completedSessions: last7Sessions.length,
      previousWeekSubmissions: prev7Submissions.length,
    };

    const recentActivity = [
      ...attempts.slice(0, 12).map((a) => ({
        id: a._id,
        kind: a.type === "submit" ? "submission" : "run",
        problemId: a.problemId,
        title: a.problemTitle,
        language: a.language,
        status: a.status,
        createdAt: a.createdAt,
      })),
      ...completedSessions.slice(0, 8).map((s) => ({
        id: s._id,
        kind: "session",
        title: s.problem,
        difficulty: s.difficulty,
        status: "completed",
        createdAt: s.createdAt,
      })),
    ]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 15);

    const hrPracticedCount = savedPrepItems.filter(
      (i) => i.categoryType === "hr" && i.practiced
    ).length;
    const techUnderstoodCount = savedPrepItems.filter(
      (i) => i.categoryType === "technical" && i.practiced
    ).length;
    const savedAnswersList = savedPrepItems.filter((i) => i.answerText?.trim().length > 0);

    res.json({
      solvedProblemIds: Array.from(solvedSet),
      attemptedProblemIds: Array.from(attemptedSet),
      totalSolved: solvedSet.size,
      totalAttempted: attemptedSet.size,
      totalSubmissions: attempts.filter((a) => a.type === "submit").length,
      hrPracticedCount,
      techUnderstoodCount,
      savedAnswersCount: savedAnswersList.length,
      savedAnswers: savedAnswersList.slice(0, 10),
      difficultyBreakdown,
      topicProgress,
      weakTopics,
      avgSolvingTimeSeconds,
      activityHeatmap,
      weeklyPerformance,
      recentActivity,
      recentReviews: reviews,
      recentEvaluations: evaluations,
      completedSessions,
      completedSessionsCount: completedSessions.length,
      activeSessionsCount,
      latestDraft: drafts[0] || null,
      bookmarks: req.user.bookmarks || [],
    });
  } catch (error) {
    console.error("Error in getProgressSummary:", error.message);
    res.status(500).json({ message: "Failed to load progress summary" });
  }
}

export async function getUserProfile(req, res) {
  try {
    const u = req.user;
    res.json({
      user: {
        name: u.name,
        email: u.email,
        profileImage: u.profileImage,
        clerkId: u.clerkId,
        preferences: u.preferences || {
          preferredLanguage: "javascript",
          editorTheme: "vs-dark",
          fontSize: 14,
        },
        bookmarks: u.bookmarks || [],
        createdAt: u.createdAt,
      },
    });
  } catch (error) {
    console.error("Error in getUserProfile:", error.message);
    res.status(500).json({ message: "Failed to load profile" });
  }
}

export async function updateUserPreferences(req, res) {
  try {
    const { preferredLanguage, editorTheme, fontSize } = req.body ?? {};
    const updates = {};

    if (preferredLanguage !== undefined) {
      if (!ALLOWED_LANGUAGES.has(preferredLanguage)) {
        return res.status(400).json({ message: "Invalid preferred language" });
      }
      updates["preferences.preferredLanguage"] = preferredLanguage;
    }

    if (editorTheme !== undefined) {
      if (!ALLOWED_THEMES.has(editorTheme)) {
        return res.status(400).json({ message: "Invalid editor theme" });
      }
      updates["preferences.editorTheme"] = editorTheme;
    }

    if (fontSize !== undefined) {
      const parsedSize = Number(fontSize);
      if (!Number.isInteger(parsedSize) || parsedSize < 12 || parsedSize > 22) {
        return res.status(400).json({ message: "Font size must be between 12 and 22" });
      }
      updates["preferences.fontSize"] = parsedSize;
    }

    const updated = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      { new: true }
    );

    res.json({ preferences: updated.preferences });
  } catch (error) {
    console.error("Error in updateUserPreferences:", error.message);
    res.status(500).json({ message: "Failed to update preferences" });
  }
}

export async function toggleBookmark(req, res) {
  try {
    const { problemId } = req.params;
    if (!problemId || typeof problemId !== "string") {
      return res.status(400).json({ message: "Invalid problemId" });
    }

    const user = await User.findById(req.user._id);
    const current = new Set(user.bookmarks || []);

    let bookmarked = false;
    if (current.has(problemId)) {
      current.delete(problemId);
      bookmarked = false;
    } else {
      current.add(problemId);
      bookmarked = true;
    }

    user.bookmarks = Array.from(current);
    await user.save();

    res.json({ bookmarks: user.bookmarks, bookmarked });
  } catch (error) {
    console.error("Error in toggleBookmark:", error.message);
    res.status(500).json({ message: "Failed to update bookmark" });
  }
}
