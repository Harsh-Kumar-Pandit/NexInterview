import { ENV } from "./env.js";

const GROQ_TRANSCRIBE_URL = "https://api.groq.com/openai/v1/audio/transcriptions";
const TRANSCRIBE_TIMEOUT_MS = 15_000;

export class SpeechToTextError extends Error {
  constructor(message, statusCode = 500, code = "STT_ERROR") {
    super(message);
    this.name = "SpeechToTextError";
    this.statusCode = statusCode;
    this.code = code;
  }
}

function getExtensionFromMime(mimeType = "audio/webm") {
  const lower = mimeType.toLowerCase();
  if (lower.includes("mp4") || lower.includes("m4a")) return "m4a";
  if (lower.includes("ogg")) return "ogg";
  if (lower.includes("mpeg") || lower.includes("mp3")) return "mp3";
  if (lower.includes("wav")) return "wav";
  return "webm";
}

/**
 * Transcribes spoken audio buffer using Groq's OpenAI-compatible Whisper endpoint.
 */
export async function transcribeWithGroq(buffer, mimeType = "audio/webm") {
  const apiKey = ENV.SPEECH_TO_TEXT?.API_KEY?.trim();
  if (!apiKey) {
    throw new SpeechToTextError(
      "SPEECH_TO_TEXT API key is not configured on the server.",
      503,
      "STT_NOT_CONFIGURED"
    );
  }

  const model = ENV.SPEECH_TO_TEXT?.MODEL?.trim() || "whisper-large-v3-turbo";
  const ext = getExtensionFromMime(mimeType);
  const cleanMime = mimeType.split(";")[0].trim() || "audio/webm";

  const formData = new FormData();
  formData.append("file", new Blob([buffer], { type: cleanMime }), `recording.${ext}`);
  formData.append("model", model);
  formData.append("response_format", "verbose_json");
  formData.append("language", "en");
  formData.append(
    "prompt",
    "Technical software engineering interview answer covering JavaScript, TypeScript, React, Node.js, Python, Java, PostgreSQL, MongoDB, RAG, Docker, REST APIs, and Big-O complexity."
  );

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TRANSCRIBE_TIMEOUT_MS);

  try {
    const response = await fetch(GROQ_TRANSCRIBE_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
      },
      body: formData,
      signal: controller.signal,
    });

    if (!response.ok) {
      if (response.status === 401 || response.status === 403) {
        throw new SpeechToTextError(
          "Speech-to-text authentication failed. Check SPEECH_TO_TEXT key on server.",
          502,
          "STT_AUTH_ERROR"
        );
      }
      if (response.status === 429) {
        throw new SpeechToTextError(
          "Speech-to-text rate limit reached. Please pause briefly and try again.",
          429,
          "STT_RATE_LIMIT"
        );
      }
      throw new SpeechToTextError(
        `Speech-to-text provider returned status ${response.status}.`,
        502,
        "STT_PROVIDER_ERROR"
      );
    }

    const data = await response.json();
    // Filter pure-silence segments that Whisper sometimes hallucinates with high no_speech_prob
    if (Array.isArray(data?.segments) && data.segments.length > 0) {
      const validSegments = data.segments
        .filter((seg) => (seg?.no_speech_prob ?? 0) < 0.88)
        .map((seg) => String(seg?.text || "").trim())
        .filter(Boolean);
      return validSegments.join(" ").trim();
    }

    return String(data?.text || "").trim();
  } catch (err) {
    if (err instanceof SpeechToTextError) throw err;
    if (err?.name === "AbortError") {
      throw new SpeechToTextError("Speech transcription timed out.", 504, "STT_TIMEOUT");
    }
    throw new SpeechToTextError("Speech transcription failed.", 502, "STT_FAILED");
  } finally {
    clearTimeout(timer);
  }
}
