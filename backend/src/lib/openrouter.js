import axios from "axios";
import { ENV } from "./env.js";

export const askOpenRouter = async (prompt) => {
  if (!ENV.OPENROUTER.ENABLED || !ENV.OPENROUTER.API_KEY) {
    throw new Error("OpenRouter fallback is disabled or unconfigured");
  }

  const model = ENV.OPENROUTER.MODEL;
  const res = await axios.post(
    "https://openrouter.ai/api/v1/chat/completions",
    {
      model,
      messages: [{ role: "user", content: prompt }],
      max_tokens: 1500,
    },
    {
      timeout: 20_000,
      headers: {
        Authorization: `Bearer ${ENV.OPENROUTER.API_KEY}`,
        "Content-Type": "application/json",
      },
    }
  );

  return res.data.choices[0].message.content;
};
