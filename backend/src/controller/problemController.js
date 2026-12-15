import Problem from "../models/Problem.js";
import Attempt from "../models/Attempt.js";
import { executeOnJudge0 } from "../lib/judge0.js";
import { ALL_PROBLEMS, DSA_CATEGORIES, PROBLEMS_BY_ID } from "../data/allProblems.js";

const LANGUAGE_IDS = {
  javascript: 63,
  python: 71,
  java: 62,
};

const MAX_SOURCE_LENGTH = 50_000;

export function normalizeTestOutput(output) {
  return String(output || "")
    .trim()
    .split("\n")
    .map((line) =>
      line
        .trim()
        .replace(/\[\s+/g, "[")
        .replace(/\s+\]/g, "]")
        .replace(/\s*,\s*/g, ",")
    )
    .filter((line) => line.length > 0)
    .join("\n");
}

function stripSampleTrailer(language, userCode) {
  const code = String(userCode || "");
  if (language === "java") {
    const mainIdx = code.search(/public\s+static\s+void\s+main\s*\(/);
    if (mainIdx !== -1) {
      return code.slice(0, mainIdx).trimEnd();
    }
    const lastBrace = code.lastIndexOf("}");
    return lastBrace !== -1 ? code.slice(0, lastBrace).trimEnd() : code;
  }

  // Strip the commented-out sample trailer added by starter code in JS & Python
  const markers = [
    "/*\nSample test cases",
    "/*\r\nSample test cases",
    "// Test cases (commented out)",
    '"""\nSample test cases',
    '"""\r\nSample test cases',
    "# Test cases (commented out)",
  ];
  let cutIdx = -1;
  for (const m of markers) {
    const idx = code.indexOf(m);
    if (idx !== -1 && (cutIdx === -1 || idx < cutIdx)) {
      cutIdx = idx;
    }
  }
  return cutIdx !== -1 ? code.slice(0, cutIdx).trimEnd() : code;
}

function buildSubmissionSource(language, userCode, publicCases, hiddenCases) {
  const baseCode = stripSampleTrailer(language, userCode);

  if (language === "javascript") {
    const pubLines = publicCases.map(
      (c, i) => `console.log("__NEX_P_${i}__:" + String(${c.jsCall}));`
    );
    const hidLines = hiddenCases.map(
      (c, i) => `console.log("__NEX_H_${i}__:" + String(${c.jsCall}));`
    );
    return `${baseCode}\n\n${pubLines.join("\n")}\n${hidLines.join("\n")}\n`;
  }

  if (language === "python") {
    const pubLines = publicCases.map(
      (c, i) => `print("__NEX_P_${i}__:" + str(${c.pyCall}))`
    );
    const hidLines = hiddenCases.map(
      (c, i) => `print("__NEX_H_${i}__:" + str(${c.pyCall}))`
    );
    return `${baseCode}\n\n${pubLines.join("\n")}\n${hidLines.join("\n")}\n`;
  }

  // Java: ensure baseCode starts inside class Main and close class after generated main()
  const pubLines = publicCases.map(
    (c, i) => `        System.out.println("__NEX_P_${i}__:" + (${c.javaCall}));`
  );
  const hidLines = hiddenCases.map(
    (c, i) => `        System.out.println("__NEX_H_${i}__:" + (${c.javaCall}));`
  );
  return `${baseCode}\n\n    public static void main(String[] args) {\n${pubLines.join("\n")}\n${hidLines.join("\n")}\n    }\n}\n`;
}

function toPublicProblem(doc) {
  const obj = typeof doc.toObject === "function" ? doc.toObject() : { ...doc };
  delete obj.hiddenTestCases;
  return {
    ...obj,
    hiddenTestCount: Array.isArray(doc.hiddenTestCases)
      ? doc.hiddenTestCases.length
      : obj.hiddenTestCount || 0,
  };
}

export async function getAllProblems(req, res) {
  try {
    const { category, difficulty, search } = req.query;
    const filter = { isPublished: true };
    if (category && category !== "ALL") filter.category = String(category);
    if (difficulty && difficulty !== "ALL") filter.difficulty = String(difficulty);
    if (search && String(search).trim()) {
      const q = String(search).trim();
      filter.$or = [
        { title: { $regex: q, $options: "i" } },
        { category: { $regex: q, $options: "i" } },
        { topics: { $regex: q, $options: "i" } },
        { subtopics: { $regex: q, $options: "i" } },
      ];
    }

    let docs = await Problem.find(filter)
      .select("-hiddenTestCases")
      .sort({ source: 1, problemNumber: 1, title: 1 })
      .lean();

    // Fallback gracefully to bundled catalog if seed hasn't run yet in fresh environments
    if (!docs.length && !category && !difficulty && !search) {
      docs = ALL_PROBLEMS.map((p) => {
        const copy = { ...p, hiddenTestCount: p.hiddenTestCases?.length || 0 };
        delete copy.hiddenTestCases;
        return copy;
      });
    }

    const totalCurated = docs.filter((d) => d.source === "curated-100").length;

    return res.status(200).json({
      problems: docs,
      categories: DSA_CATEGORIES,
      total: docs.length,
      curatedCount: totalCurated,
    });
  } catch (error) {
    console.error("getAllProblems error:", error);
    return res.status(500).json({ message: "Failed to load problems" });
  }
}

export async function getProblemById(req, res) {
  try {
    const problemId = String(req.params.problemId || "").trim();
    if (!problemId) {
      return res.status(400).json({ message: "Problem ID is required" });
    }

    let doc = await Problem.findOne({ id: problemId, isPublished: true })
      .select("-hiddenTestCases")
      .lean();

    if (!doc && PROBLEMS_BY_ID[problemId]) {
      doc = toPublicProblem(PROBLEMS_BY_ID[problemId]);
    }

    if (!doc) {
      return res.status(404).json({ message: "Problem not found" });
    }

    return res.status(200).json({ problem: doc });
  } catch (error) {
    console.error("getProblemById error:", error);
    return res.status(500).json({ message: "Failed to load problem" });
  }
}

async function evaluateProblemWithJudge0(req, res, { includeHidden = false } = {}) {
  try {
    const userId = req.user?._id;
    const problemId = String(req.params.problemId || "").trim();
    const { language, code } = req.body || {};

    if (!userId) {
      return res.status(401).json({ message: "Authentication required" });
    }
    if (!LANGUAGE_IDS[language]) {
      return res.status(400).json({ message: "Unsupported language. Allowed: javascript, python, java." });
    }
    if (typeof code !== "string" || !code.trim()) {
      return res.status(400).json({ message: "Source code cannot be empty." });
    }
    if (code.length > MAX_SOURCE_LENGTH) {
      return res.status(400).json({ message: "Source code exceeds 50,000 character limit." });
    }

    const query = Problem.findOne({ id: problemId, isPublished: true });
    if (includeHidden) query.select("+hiddenTestCases");
    let problem = await query.lean();

    if (!problem && PROBLEMS_BY_ID[problemId]) {
      problem = PROBLEMS_BY_ID[problemId];
    }
    if (!problem) {
      return res.status(404).json({ message: "Problem not found" });
    }

    const publicCases = problem.publicTestCases || [];
    const hiddenCases = includeHidden ? problem.hiddenTestCases || [] : [];
    const sourceCode = buildSubmissionSource(language, code, publicCases, hiddenCases);

    const startTime = Date.now();
    const judgeData = await executeOnJudge0({
      source_code: sourceCode,
      language_id: LANGUAGE_IDS[language],
      stdin: "",
    });
    const executionTimeMs = Date.now() - startTime;

    const { stdout, stderr, compile_output, status, time, memory } = judgeData;
    const rawStdout = stdout || "";
    const execError = stderr || compile_output || "";
    const statusDescription = status?.description || "";
    const hasExecFailure = Boolean(execError) || status?.id === 6 || status?.id > 4;

    const pubOutputs = new Map();
    const hidOutputs = new Map();
    const visibleUserStdout = [];

    for (const line of rawStdout.split(/\r?\n/)) {
      const pubMatch = line.match(/^__NEX_P_(\d+)__:(.*)$/);
      if (pubMatch) {
        pubOutputs.set(Number(pubMatch[1]), pubMatch[2]);
        continue;
      }
      const hidMatch = line.match(/^__NEX_H_(\d+)__:(.*)$/);
      if (hidMatch) {
        hidOutputs.set(Number(hidMatch[1]), hidMatch[2]);
        continue;
      }
      if (line.trim()) visibleUserStdout.push(line);
    }

    const publicResults = publicCases.map((tc, idx) => {
      const actual = pubOutputs.has(idx) ? pubOutputs.get(idx) : "";
      const expected = tc.expectedOutput;
      const passed =
        !hasExecFailure &&
        pubOutputs.has(idx) &&
        normalizeTestOutput(actual) === normalizeTestOutput(expected);
      return {
        index: idx + 1,
        input: tc.input,
        expectedOutput: expected,
        actualOutput: actual,
        passed,
      };
    });

    let hiddenPassed = 0;
    let firstFailedHiddenIndex = null;
    if (includeHidden) {
      hiddenCases.forEach((tc, idx) => {
        const actual = hidOutputs.has(idx) ? hidOutputs.get(idx) : "";
        const passed =
          !hasExecFailure &&
          hidOutputs.has(idx) &&
          normalizeTestOutput(actual) === normalizeTestOutput(tc.expectedOutput);
        if (passed) hiddenPassed++;
        else if (firstFailedHiddenIndex === null) firstFailedHiddenIndex = idx + 1;
      });
    }

    const publicPassed = publicResults.filter((r) => r.passed).length;
    const allPublicPassed = publicPassed === publicCases.length;
    const allHiddenPassed = !includeHidden || hiddenPassed === hiddenCases.length;
    const allPassed = !hasExecFailure && allPublicPassed && allHiddenPassed && publicCases.length > 0;

    // Never expose hidden test case outputs in client response or saved attempt output
    const safeOutput = [
      ...visibleUserStdout,
      ...publicResults.map((r) => r.actualOutput).filter((v) => v !== ""),
    ].join("\n");

    const attemptStatus = hasExecFailure ? "error" : allPassed ? "passed" : "failed";

    const attempt = await Attempt.create({
      userId,
      problemId: problem.id,
      problemTitle: problem.title,
      difficulty: problem.difficulty || "Medium",
      topics: problem.topics || [],
      language,
      code,
      type: includeHidden ? "submit" : "run",
      status: attemptStatus,
      output: safeOutput.slice(0, 10_000),
      error: String(execError || "").slice(0, 10_000),
      executionTimeMs,
    });

    return res.status(200).json({
      success: !hasExecFailure,
      passed: allPassed,
      publicPassed,
      publicTotal: publicCases.length,
      hiddenPassed: includeHidden ? hiddenPassed : 0,
      hiddenTotal: includeHidden ? hiddenCases.length : 0,
      firstFailedHiddenIndex,
      publicResults,
      output: safeOutput,
      error: execError,
      statusDescription: hasExecFailure
        ? statusDescription || "Execution Error"
        : allPassed
        ? "Accepted"
        : "Wrong Answer",
      executionTimeMs,
      judgeTime: time ?? null,
      judgeMemory: memory ?? null,
      attempt,
    });
  } catch (error) {
    if (error.code === "ECONNABORTED" || error.message?.includes("timeout")) {
      return res.status(504).json({
        success: false,
        passed: false,
        error: "Code execution timed out",
      });
    }
    console.error("evaluateProblemWithJudge0 error:", error);
    return res.status(500).json({
      success: false,
      passed: false,
      error: "Failed to execute code",
    });
  }
}

export function runProblemSolution(req, res) {
  return evaluateProblemWithJudge0(req, res, { includeHidden: false });
}

export function submitProblemSolution(req, res) {
  return evaluateProblemWithJudge0(req, res, { includeHidden: true });
}
