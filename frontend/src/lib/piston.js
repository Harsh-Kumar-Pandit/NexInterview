import axiosInstance from "./axios";

const LANGUAGE_IDS = {
  javascript: 63,
  python: 71,
  java: 62,
};

/**
 * Executes code on Judge0 CE via authenticated backend route /api/code/execute.
 * Accepts optional sessionId/actionType/stdin for synchronized room execution and custom test cases.
 */
export async function executeCode(
  language,
  code,
  runTests = true,
  options = {}
) {
  try {
    const languageId = LANGUAGE_IDS[language];

    if (!languageId) {
      return {
        success: false,
        error: `Unsupported language: ${language}`,
      };
    }

    const preparedCode = runTests ? prepareCodeForExecution(language, code) : code;

    const response = await axiosInstance.post("/code/execute", {
      source_code: preparedCode,
      language_id: languageId,
      stdin: options.stdin ?? "",
      sessionId: options.sessionId || undefined,
      language,
      actionType: options.actionType || undefined,
    });

    const data = response.data || {};
    const output = data.output || "";
    const stderr = data.error || "";

    if (stderr || data.success === false) {
      return {
        success: false,
        output,
        error: stderr || "Execution failed",
        executionTimeMs: data.executionTimeMs ?? null,
        judgeTime: data.judgeTime ?? null,
        judgeMemory: data.judgeMemory ?? null,
        statusDescription: data.statusDescription ?? "",
      };
    }

    return {
      success: true,
      output: output || "No output",
      executionTimeMs: data.executionTimeMs ?? null,
      judgeTime: data.judgeTime ?? null,
      judgeMemory: data.judgeMemory ?? null,
      statusDescription: data.statusDescription ?? "Accepted",
    };
  } catch (error) {
    const serverMsg = error.response?.data?.error || error.response?.data?.message;
    return {
      success: false,
      error: serverMsg || `Failed to execute code: ${error.message}`,
    };
  }
}

export function prepareCodeForExecution(language, code) {
  if (!code) return code;

  const lines = code.split(/\r?\n/);

  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (
      /Test cases \(commented out\)/i.test(l) ||
      /^\s*\/\/\s*Test cases/i.test(l) ||
      /^\s*#\s*Test cases/i.test(l)
    ) {
      let j = i + 1;
      for (; j < lines.length; j++) {
        const ln = lines[j];
        if (language === "javascript" || language === "java") {
          if (/^\s*\/\//.test(ln)) {
            lines[j] = ln.replace(/^\s*\/\/\s?/, "");
            continue;
          }
          if (/^\s*$/.test(ln)) continue;
          break;
        } else if (language === "python") {
          if (/^\s*#/.test(ln)) {
            lines[j] = ln.replace(/^\s*#\s?/, "");
            continue;
          }
          if (/^\s*$/.test(ln)) continue;
          break;
        }
      }
      break;
    }
  }

  for (let k = 0; k < lines.length; k++) {
    const ln = lines[k];
    if (language === "javascript") {
      if (/^\s*\/\/\s*console\.log\(/.test(ln)) {
        lines[k] = ln.replace(/^\s*\/\/\s?/, "");
      }
    } else if (language === "python") {
      if (/^\s*#\s*print\(/.test(ln)) {
        lines[k] = ln.replace(/^\s*#\s?/, "");
      }
    } else if (language === "java") {
      if (
        /^\s*\/\/\s*System\.out\.(println|print)\(/.test(ln) ||
        /^\s*\/\/\s*System\.out\./.test(ln)
      ) {
        lines[k] = ln.replace(/^\s*\/\/\s?/, "");
      }
    }
  }

  return lines.join("\n");
}
