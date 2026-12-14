import { GoogleGenAI } from "@google/genai";
import { ENV } from "./env.js";
import { askOpenRouter } from "./openrouter.js";

const DEFAULT_TIMEOUT_MS = 20_000;
const MAX_TRANSIENT_RETRIES = 1;

export class AIProviderError extends Error {
  constructor(message, statusCode = 500, code = "AI_ERROR") {
    super(message);
    this.name = "AIProviderError";
    this.statusCode = statusCode;
    this.code = code;
  }
}

function getHttpStatusFromError(err) {
  return (
    err?.status ||
    err?.statusCode ||
    err?.response?.status ||
    (typeof err?.message === "string" && /\b(400|401|403|429|500|503)\b/.test(err.message)
      ? Number(err.message.match(/\b(400|401|403|429|500|503)\b/)[1])
      : null)
  );
}

function sleepWithJitter(attempt) {
  const baseMs = 500 * Math.pow(2, attempt);
  const jitter = Math.floor(Math.random() * 250);
  return new Promise((resolve) => setTimeout(resolve, baseMs + jitter));
}

function withTimeout(promise, ms) {
  let timer;
  const timeoutPromise = new Promise((_, reject) => {
    timer = setTimeout(() => {
      reject(new AIProviderError("AI request timed out. Please try again.", 504, "AI_TIMEOUT"));
    }, ms);
  });

  return Promise.race([promise, timeoutPromise]).finally(() => clearTimeout(timer));
}

function mapGeminiError(err) {
  if (err instanceof AIProviderError) return err;

  const status = getHttpStatusFromError(err);
  if (status === 400) {
    return new AIProviderError("Invalid AI analysis request.", 400, "AI_BAD_REQUEST");
  }
  if (status === 401) {
    return new AIProviderError("AI provider authentication failed.", 502, "AI_AUTH_ERROR");
  }
  if (status === 403) {
    return new AIProviderError("AI provider permission denied.", 502, "AI_PERMISSION_ERROR");
  }
  if (status === 429) {
    return new AIProviderError(
      "AI service rate limit reached. Please wait a moment and try again.",
      429,
      "AI_RATE_LIMIT"
    );
  }
  if (status === 503) {
    return new AIProviderError(
      "AI service is temporarily unavailable. Please try again shortly.",
      503,
      "AI_UNAVAILABLE"
    );
  }
  return new AIProviderError("AI analysis failed. Please try again.", 500, "AI_INTERNAL_ERROR");
}

/**
 * Generates structured JSON content using Google Gemini (@google/genai).
 * Accepts either a string prompt or an array of multimodal parts (e.g. text + inlineData PDF).
 * Uses timeout and bounded exponential backoff with jitter for transient network/500 errors only.
 * Never retries 400/401/403/429/503 endlessly.
 */
export async function generateStructuredAI(
  promptOrParts,
  { maxOutputTokens = 750, timeoutMs = DEFAULT_TIMEOUT_MS } = {}
) {
  const apiKey = ENV.GEMINI.API_KEY?.trim();
  const model = ENV.GEMINI.MODEL?.trim() || "gemini-3.5-flash-lite";
  const textFallbackPrompt =
    typeof promptOrParts === "string"
      ? promptOrParts
      : Array.isArray(promptOrParts)
        ? promptOrParts
            .filter((p) => typeof p?.text === "string")
            .map((p) => p.text)
            .join("\n\n")
        : "";

  if (!apiKey) {
    if (ENV.OPENROUTER.ENABLED && ENV.OPENROUTER.API_KEY && textFallbackPrompt) {
      const text = await askOpenRouter(textFallbackPrompt);
      return { text, provider: "openrouter", model: ENV.OPENROUTER.MODEL || "openrouter" };
    }
    throw new AIProviderError(
      "AI service is not configured. Missing GEMINI_API_KEY on server.",
      503,
      "AI_NOT_CONFIGURED"
    );
  }

  const ai = new GoogleGenAI({ apiKey });
  let lastError = null;

  for (let attempt = 0; attempt <= MAX_TRANSIENT_RETRIES; attempt++) {
    try {
      const response = await withTimeout(
        ai.models.generateContent({
          model,
          contents: promptOrParts,
          config: {
            responseMimeType: "application/json",
            temperature: 0.2,
            maxOutputTokens,
          },
        }),
        timeoutMs
      );

      const text = response?.text;
      if (!text || typeof text !== "string") {
        throw new AIProviderError("Malformed empty response from AI provider.", 502, "AI_MALFORMED");
      }

      return { text, provider: "gemini", model };
    } catch (err) {
      lastError = err;
      const status = getHttpStatusFromError(err);

      // Do not retry client errors, auth errors, rate limits (429), or 503 outages
      if (status && [400, 401, 403, 429, 503].includes(status)) {
        break;
      }
      if (err instanceof AIProviderError && err.code === "AI_TIMEOUT") {
        break;
      }

      if (attempt < MAX_TRANSIENT_RETRIES) {
        await sleepWithJitter(attempt);
      }
    }
  }

  // Optional explicit OpenRouter fallback only if user opted in via env
  if (ENV.OPENROUTER.ENABLED && ENV.OPENROUTER.API_KEY && textFallbackPrompt) {
    try {
      const text = await askOpenRouter(textFallbackPrompt);
      return { text, provider: "openrouter", model: ENV.OPENROUTER.MODEL || "openrouter" };
    } catch {
      // fall through to mapped Gemini error
    }
  }

  throw mapGeminiError(lastError);
}
