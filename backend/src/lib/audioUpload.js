const ALLOWED_AUDIO_MIMES = new Set([
  "audio/webm",
  "audio/ogg",
  "audio/mp4",
  "audio/mpeg",
  "audio/wav",
  "audio/x-m4a",
]);

export class AudioUploadError extends Error {
  constructor(message, statusCode = 400, code = "AUDIO_UPLOAD_ERROR") {
    super(message);
    this.name = "AudioUploadError";
    this.statusCode = statusCode;
    this.code = code;
  }
}

export async function parseMultipartAudioUpload(
  req,
  maxBytes = 10 * 1024 * 1024,
  fieldName = "audio"
) {
  const contentType = req.headers["content-type"] || "";
  const boundaryMatch = contentType.match(/boundary=(?:"([^"]+)"|([^;\s]+))/i);
  if (!contentType.toLowerCase().includes("multipart/form-data") || !boundaryMatch) {
    throw new AudioUploadError("Request must be multipart/form-data with audio.", 400);
  }

  const boundary = boundaryMatch[1] || boundaryMatch[2];
  const boundaryBuf = Buffer.from(`--${boundary}`, "latin1");
  const maxBodyBytes = maxBytes + 64 * 1024;

  const body = await new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    let settled = false;

    const fail = (err) => {
      if (settled) return;
      settled = true;
      reject(err);
    };

    req.on("data", (chunk) => {
      if (settled) return;
      total += chunk.length;
      if (total > maxBodyBytes) {
        req.pause();
        return fail(new AudioUploadError("Audio recording exceeds 10 MB limit.", 413));
      }
      chunks.push(chunk);
    });

    req.on("end", () => {
      if (settled) return;
      settled = true;
      resolve(Buffer.concat(chunks, total));
    });

    req.on("error", () => fail(new AudioUploadError("Audio upload stream failed.", 400)));
  });

  const headerSep = Buffer.from("\r\n\r\n", "latin1");
  let offset = body.indexOf(boundaryBuf);
  while (offset !== -1) {
    const partStart = offset + boundaryBuf.length;
    if (body.subarray(partStart, partStart + 2).toString("latin1") === "--") break;

    const headerStart =
      body.subarray(partStart, partStart + 2).toString("latin1") === "\r\n"
        ? partStart + 2
        : partStart;
    const nextBoundary = body.indexOf(boundaryBuf, headerStart);
    if (nextBoundary === -1) break;

    const headerEnd = body.indexOf(headerSep, headerStart);
    if (headerEnd !== -1 && headerEnd < nextBoundary) {
      const headersText = body.subarray(headerStart, headerEnd).toString("utf8");
      const nameMatch = headersText.match(/name="([^"]+)"/i);
      if (nameMatch && nameMatch[1] === fieldName) {
        const mimeMatch = headersText.match(/content-type:\s*([^\r\n;]+)/i);
        const baseMime = (mimeMatch?.[1] || "audio/webm").trim().toLowerCase();

        let contentEnd = nextBoundary;
        if (contentEnd >= 2 && body[contentEnd - 2] === 13 && body[contentEnd - 1] === 10) {
          contentEnd -= 2;
        }
        const buffer = Buffer.from(body.subarray(headerEnd + 4, contentEnd));
        if (buffer.length === 0) {
          throw new AudioUploadError("Recorded audio clip was empty.", 400);
        }
        if (buffer.length > maxBytes) {
          throw new AudioUploadError("Audio recording exceeds 10 MB limit.", 413);
        }

        const cleanMime = ALLOWED_AUDIO_MIMES.has(baseMime) ? baseMime : "audio/webm";
        return { buffer, mimeType: cleanMime };
      }
    }

    offset = nextBoundary;
  }

  throw new AudioUploadError("No audio field found in upload.", 400);
}
