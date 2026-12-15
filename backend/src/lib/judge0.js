import https from "node:https";
import axios from "axios";

// Force IPv4 to avoid stalled IPv6 Cloudflare routes on networks with broken IPv6,
// and keep connections warm for lower Judge0 latency.
const judge0Agent = new https.Agent({ family: 4, keepAlive: true });

const JUDGE0_BASE = "https://ce.judge0.com";

export async function executeOnJudge0({ source_code, language_id, stdin = "" }) {
  const submitRes = await axios.post(
    `${JUDGE0_BASE}/submissions?base64_encoded=false&wait=true`,
    {
      source_code,
      language_id,
      stdin: typeof stdin === "string" ? stdin.slice(0, 10_000) : "",
    },
    {
      httpsAgent: judge0Agent,
      timeout: 25_000,
    }
  );

  let data = submitRes.data || {};

  // If Judge0 queued instead of completing synchronously within wait window, poll briefly by token
  if (data.token && (!data.status || data.status.id <= 2)) {
    for (let attempt = 0; attempt < 6; attempt++) {
      await new Promise((r) => setTimeout(r, 800));
      const pollRes = await axios.get(
        `${JUDGE0_BASE}/submissions/${encodeURIComponent(data.token)}?base64_encoded=false`,
        { httpsAgent: judge0Agent, timeout: 10_000 }
      );
      data = pollRes.data || data;
      if (data.status && data.status.id > 2) break;
    }
  }

  return data;
}
