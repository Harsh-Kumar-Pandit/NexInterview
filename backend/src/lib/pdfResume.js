import zlib from "node:zlib";

const MAX_INFLATED_STREAM_BYTES = 4 * 1024 * 1024;

export class PdfUploadError extends Error {
  constructor(message, statusCode = 400, code = "PDF_UPLOAD_ERROR") {
    super(message);
    this.name = "PdfUploadError";
    this.statusCode = statusCode;
    this.code = code;
  }
}

export function sanitizePdfFilename(rawName = "resume.pdf") {
  const base = String(rawName || "resume.pdf")
    .split(/[/\\]/)
    .pop()
    .replace(/[^a-zA-Z0-9._ -]/g, "_")
    .trim();
  const safe = base || "resume.pdf";
  return safe.slice(0, 120);
}

/**
 * Validates that a Buffer begins with the %PDF- magic header and fits size limits.
 */
export function validatePdfBuffer(buffer, maxBytes) {
  if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
    throw new PdfUploadError("Uploaded PDF file is empty.", 400, "EMPTY_FILE");
  }
  if (buffer.length > maxBytes) {
    const maxMb = Math.round((maxBytes / (1024 * 1024)) * 10) / 10;
    throw new PdfUploadError(
      `Resume PDF exceeds maximum size of ${maxMb} MB.`,
      413,
      "FILE_TOO_LARGE"
    );
  }
  // Check first 16 bytes for %PDF- magic header
  const headerSlice = buffer.subarray(0, Math.min(16, buffer.length)).toString("latin1");
  if (!headerSlice.includes("%PDF-")) {
    throw new PdfUploadError(
      "Invalid file type. Only valid PDF documents are accepted.",
      400,
      "INVALID_PDF"
    );
  }
}

/**
 * Lightweight streaming multipart/form-data parser for a single "resume" PDF field.
 * Avoids unbounded memory buffering by terminating immediately once maxBytes + overhead is exceeded.
 */
export async function parseMultipartPdfUpload(req, maxBytes, fieldName = "resume") {
  const contentType = req.headers["content-type"] || "";
  const boundaryMatch = contentType.match(/boundary=(?:"([^"]+)"|([^;\s]+))/i);
  if (!contentType.toLowerCase().includes("multipart/form-data") || !boundaryMatch) {
    throw new PdfUploadError(
      "Request must be multipart/form-data with a PDF file.",
      400,
      "INVALID_CONTENT_TYPE"
    );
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
        const maxMb = Math.round((maxBytes / (1024 * 1024)) * 10) / 10;
        req.pause();
        return fail(
          new PdfUploadError(
            `Resume PDF exceeds maximum allowed size of ${maxMb} MB.`,
            413,
            "FILE_TOO_LARGE"
          )
        );
      }
      chunks.push(chunk);
    });

    req.on("end", () => {
      if (settled) return;
      settled = true;
      resolve(Buffer.concat(chunks, total));
    });

    req.on("error", () => fail(new PdfUploadError("File upload stream failed.", 400)));
  });

  // Split multipart sections using boundary buffer
  const headerSep = Buffer.from("\r\n\r\n", "latin1");
  let offset = body.indexOf(boundaryBuf);
  while (offset !== -1) {
    const partStart = offset + boundaryBuf.length;
    if (body.subarray(partStart, partStart + 2).toString("latin1") === "--") {
      break; // closing boundary
    }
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
        const filenameMatch = headersText.match(/filename="([^"]*)"/i);
        const mimeMatch = headersText.match(/content-type:\s*([^\r\n;]+)/i);
        const partMime = (mimeMatch?.[1] || "").trim().toLowerCase();

        // Trim trailing \r\n before the next boundary
        let contentEnd = nextBoundary;
        if (contentEnd >= 2 && body[contentEnd - 2] === 13 && body[contentEnd - 1] === 10) {
          contentEnd -= 2;
        }
        const fileBuffer = body.subarray(headerEnd + 4, contentEnd);

        if (partMime && !partMime.includes("pdf") && partMime !== "application/octet-stream") {
          throw new PdfUploadError(
            "Only PDF files are supported for resume upload.",
            400,
            "INVALID_MIME_TYPE"
          );
        }

        validatePdfBuffer(fileBuffer, maxBytes);

        return {
          buffer: Buffer.from(fileBuffer),
          fileName: sanitizePdfFilename(filenameMatch?.[1] || "resume.pdf"),
          mimeType: "application/pdf",
          fileSizeBytes: fileBuffer.length,
        };
      }
    }

    offset = nextBoundary;
  }

  throw new PdfUploadError("No PDF file found in the 'resume' field.", 400, "MISSING_FILE");
}

function decodePdfLiteralString(raw) {
  let out = "";
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (ch !== "\\") {
      out += ch;
      continue;
    }
    i += 1;
    if (i >= raw.length) break;
    const esc = raw[i];
    if (esc === "n") out += "\n";
    else if (esc === "r") out += "\r";
    else if (esc === "t") out += "\t";
    else if (esc === "b") out += "\b";
    else if (esc === "f") out += "\f";
    else if (esc === "(" || esc === ")" || esc === "\\") out += esc;
    else if (/[0-7]/.test(esc)) {
      let oct = esc;
      if (i + 1 < raw.length && /[0-7]/.test(raw[i + 1])) {
        oct += raw[++i];
        if (i + 1 < raw.length && /[0-7]/.test(raw[i + 1])) {
          oct += raw[++i];
        }
      }
      out += String.fromCharCode(parseInt(oct, 8));
    } else if (esc === "\r" || esc === "\n") {
      if (esc === "\r" && raw[i + 1] === "\n") i += 1;
    } else {
      out += esc;
    }
  }
  return out;
}

function decodePdfHexString(hex) {
  const clean = hex.replace(/\s+/g, "");
  if (clean.length < 2) return "";
  const padded = clean.length % 2 === 1 ? `${clean}0` : clean;
  const buf = Buffer.from(padded, "hex");
  if (buf.length >= 2 && buf[0] === 0xfe && buf[1] === 0xff) {
    // UTF-16BE BOM -> swap to UTF-16LE for Node decoding
    const body = buf.subarray(2);
    const swapped = Buffer.alloc(body.length - (body.length % 2));
    for (let i = 0; i + 1 < body.length; i += 2) {
      swapped[i] = body[i + 1];
      swapped[i + 1] = body[i];
    }
    return swapped.toString("utf16le");
  }
  return buf.toString("latin1");
}

function extractTextOperators(contentStr) {
  const pieces = [];
  // Match Tj / TJ text blocks inside PDF content streams
  let i = 0;
  while (i < contentStr.length) {
    if (contentStr[i] === "(") {
      let depth = 1;
      let j = i + 1;
      while (j < contentStr.length && depth > 0) {
        if (contentStr[j] === "\\") {
          j += 2;
          continue;
        }
        if (contentStr[j] === "(") depth += 1;
        else if (contentStr[j] === ")") depth -= 1;
        j += 1;
      }
      const lit = contentStr.slice(i + 1, j - 1);
      const after = contentStr.slice(j, j + 16);
      if (/^\s*(?:Tj|'|")/.test(after) || pieces.length > 0) {
        const decoded = decodePdfLiteralString(lit);
        if (decoded && /[\w.,@:/+#-]/.test(decoded)) {
          pieces.push(decoded);
        }
      }
      i = j;
      continue;
    }
    if (contentStr[i] === "<" && contentStr[i + 1] !== "<") {
      const end = contentStr.indexOf(">", i + 1);
      if (end !== -1 && end - i < 2048) {
        const decoded = decodePdfHexString(contentStr.slice(i + 1, end));
        if (decoded && /[\w.,@:/+#-]/.test(decoded)) {
          pieces.push(decoded);
        }
        i = end + 1;
        continue;
      }
    }
    if (contentStr.startsWith("ET", i) || contentStr.startsWith("T*", i)) {
      pieces.push("\n");
    }
    i += 1;
  }

  return pieces.join(" ").replace(/[ \t]+/g, " ").replace(/\n\s+/g, "\n").trim();
}

/**
 * Extracts readable text directly from PDF content streams using Node's built-in zlib.
 * Returns { text, encrypted }.
 */
export function extractPdfText(buffer) {
  const latin = buffer.toString("latin1");
  const encrypted = /\/Encrypt\s+\d+\s+\d+\s+R|\/Encrypt\s*<</.test(latin);
  const extractedParts = [];

  let cursor = 0;
  while (cursor < buffer.length) {
    const streamIdx = buffer.indexOf("stream", cursor, "latin1");
    if (streamIdx === -1) break;

    let dataStart = streamIdx + 6;
    if (buffer[dataStart] === 13 && buffer[dataStart + 1] === 10) dataStart += 2;
    else if (buffer[dataStart] === 10 || buffer[dataStart] === 13) dataStart += 1;

    const endIdx = buffer.indexOf("endstream", dataStart, "latin1");
    if (endIdx === -1) break;

    let dataEnd = endIdx;
    if (buffer[dataEnd - 1] === 10) dataEnd -= 1;
    if (buffer[dataEnd - 1] === 13) dataEnd -= 1;

    const dictLookback = buffer
      .subarray(Math.max(0, streamIdx - 320), streamIdx)
      .toString("latin1");
    const streamBytes = buffer.subarray(dataStart, Math.max(dataStart, dataEnd));

    let inflated = null;
    if (/\/FlateDecode/i.test(dictLookback)) {
      try {
        inflated = zlib.inflateSync(streamBytes, { maxOutputLength: MAX_INFLATED_STREAM_BYTES });
      } catch {
        try {
          inflated = zlib.inflateRawSync(streamBytes, {
            maxOutputLength: MAX_INFLATED_STREAM_BYTES,
          });
        } catch {
          inflated = null;
        }
      }
    } else if (!/\/Image|\/DCTDecode|\/JPXDecode/i.test(dictLookback)) {
      inflated = streamBytes;
    }

    if (inflated && inflated.length > 0) {
      const content = inflated.toString("latin1");
      if (content.includes("BT") || content.includes("Tj") || content.includes("TJ")) {
        const text = extractTextOperators(content);
        if (text) extractedParts.push(text);
      }
    }

    cursor = endIdx + 9;
  }

  const combined = extractedParts
    .join("\n")
    .replace(/[^\x20-\x7E\n\r\t]/g, " ")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, 25_000);

  return { text: combined, encrypted };
}
