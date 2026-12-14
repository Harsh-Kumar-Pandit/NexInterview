import dotenv from "dotenv";

dotenv.config({ quiet: true });

function parseIntEnv(name, defaultValue, { min = 0, max = 1000 } = {}) {
  const raw = process.env[name];
  if (raw === undefined || raw === "") return defaultValue;
  const parsed = Number.parseInt(raw, 10);
  if (!Number.isFinite(parsed) || parsed < min || parsed > max) {
    console.warn(`Invalid ${name}="${raw}", falling back to ${defaultValue}`);
    return defaultValue;
  }
  return parsed;
}

export const ENV = {
  PORT: process.env.PORT || 5000,
  MONGO_URL: process.env.MONGO_DB || process.env.MONGO_URL,
  NODE_ENV: process.env.NODE_ENV || "development",

  INNGEST: {
    EVENT_KEY: process.env.INNGEST_EVENT_KEY,
    SIGNING_KEY: process.env.INNGEST_SIGNING_KEY,
  },

  STREAM: {
    API_KEY: process.env.STREAM_API_KEY,
    API_SECRET: process.env.STREAM_API_SECRET,
  },

  CLERK: {
    PUBLISHABLE_KEY: process.env.CLERK_PUBLISHABLE_KEY,
    SECRET_KEY: process.env.CLERK_SECRET_KEY,
  },

  GEMINI: {
    API_KEY: process.env.GEMINI_API_KEY,
    MODEL: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
  },

  SPEECH_TO_TEXT: {
    API_KEY: process.env.SPEECH_TO_TEXT,
    MODEL: process.env.SPEECH_TO_TEXT_MODEL || "whisper-large-v3-turbo",
  },

  OPENROUTER: {
    ENABLED: process.env.ENABLE_OPENROUTER_FALLBACK === "true",
    API_KEY: process.env.OPENROUTER_API_KEY,
    MODEL: process.env.AI_MODEL,
  },

  AI_INTERVIEW: {
    ENABLED: process.env.AI_INTERVIEW_ENABLED !== "false",
    FREE_TRIALS: parseIntEnv("AI_INTERVIEW_FREE_TRIALS", 2, { min: 0, max: 50 }),
    TOKEN_COST: parseIntEnv("AI_INTERVIEW_TOKEN_COST", 1, { min: 1, max: 100 }),
    UNLIMITED: process.env.AI_INTERVIEW_UNLIMITED === "true",
    MAX_RESUME_SIZE_MB: parseIntEnv("AI_INTERVIEW_MAX_RESUME_SIZE_MB", 5, { min: 1, max: 20 }),
  },

  CLIENT_URL: process.env.CLIENT_URL || "http://localhost:5173",
};
