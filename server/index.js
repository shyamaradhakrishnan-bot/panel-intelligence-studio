import http from "node:http";
import zlib from "node:zlib";
import Anthropic from "@anthropic-ai/sdk";
import { initRAG, retrieve, getRAGContext, getRAGStatus } from "./rag.js";

const PORT = process.env.PORT || 3001;
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || "*";
const MODEL = process.env.ANTHROPIC_MODEL || "bedrock.anthropic.claude-sonnet-4-6";
const MAX_TOKENS = parseInt(process.env.MAX_TOKENS) || 1200;
const OPENAI_KEY = process.env.OPENAI_API_KEY || "";

if (!process.env.ANTHROPIC_API_KEY) {
  console.warn("WARNING: ANTHROPIC_API_KEY not set — model analysis will be unavailable.");
}
if (!process.env.ANTHROPIC_BASE_URL) {
  console.warn("WARNING: ANTHROPIC_BASE_URL not set — SDK will use default Anthropic endpoint.");
}
if (!OPENAI_KEY) {
  console.warn("WARNING: OPENAI_API_KEY not set — Whisper unavailable, using Claude for audio transcription.");
} else {
  console.log("OpenAI Whisper transcription: enabled");
}

const client = process.env.ANTHROPIC_API_KEY ? new Anthropic() : null;


/* ---- DOCX text extraction (ZIP + inflate via Node zlib) ---- */
function extractTextFromDocx(buf) {
  const bytes = new Uint8Array(buf.buffer || buf);
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

  // Find End of Central Directory
  let eocdOff = -1;
  for (let i = bytes.length - 22; i >= 0; i--) {
    if (view.getUint32(i, true) === 0x06054b50) { eocdOff = i; break; }
  }
  if (eocdOff < 0) throw new Error("Not a valid ZIP/docx file");

  const cdOff = view.getUint32(eocdOff + 16, true);
  const cdCount = view.getUint16(eocdOff + 10, true);

  let pos = cdOff;
  for (let i = 0; i < cdCount; i++) {
    if (pos + 46 > bytes.length || view.getUint32(pos, true) !== 0x02014b50) break;
    const method = view.getUint16(pos + 10, true);
    const compSize = view.getUint32(pos + 20, true);
    const nameLen = view.getUint16(pos + 28, true);
    const extraLen = view.getUint16(pos + 30, true);
    const commentLen = view.getUint16(pos + 32, true);
    const localOff = view.getUint32(pos + 42, true);
    const name = Buffer.from(bytes.slice(pos + 46, pos + 46 + nameLen)).toString("utf8");
    pos += 46 + nameLen + extraLen + commentLen;

    if (name !== "word/document.xml") continue;

    const lNameLen = view.getUint16(localOff + 26, true);
    const lExtraLen = view.getUint16(localOff + 28, true);
    const dataStart = localOff + 30 + lNameLen + lExtraLen;
    const raw = bytes.slice(dataStart, dataStart + compSize);

    let xml;
    if (method === 0) {
      xml = Buffer.from(raw).toString("utf8");
    } else if (method === 8) {
      xml = zlib.inflateRawSync(Buffer.from(raw)).toString("utf8");
    } else {
      throw new Error("Unsupported compression method: " + method);
    }

    // Extract text from <w:t> elements
    const lines = [];
    const paraRe = /<w:p[\s>][\s\S]*?<\/w:p>/g;
    let pm;
    while ((pm = paraRe.exec(xml)) !== null) {
      let line = "";
      const tRe = /<w:t[^>]*>([^<]*)<\/w:t>/g;
      let tm;
      while ((tm = tRe.exec(pm[0])) !== null) line += tm[1];
      if (line.trim()) lines.push(line.trim());
    }
    if (!lines.length) {
      const stripped = xml.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
      if (stripped) return stripped;
    }
    return lines.join("\n");
  }
  throw new Error("word/document.xml not found in .docx archive");
}

/* ---- HTTP server (existing analyze + health endpoints) ---- */
function cors(res) {
  res.setHeader("Access-Control-Allow-Origin", ALLOWED_ORIGIN);
  res.setHeader("Access-Control-Allow-Methods", "POST, GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
}

function json(res, status, data) {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on("data", c => chunks.push(c));
    req.on("end", () => { try { resolve(JSON.parse(Buffer.concat(chunks).toString())); } catch { reject(new Error("invalid json")); } });
    req.on("error", reject);
  });
}

const server = http.createServer(async (req, res) => {
  cors(res);

  if (req.method === "OPTIONS") { res.writeHead(204); res.end(); return; }

  if (req.method === "GET" && req.url === "/api/health") {
    const rag = getRAGStatus();
    return json(res, 200, { status: "ok", model: MODEL, rag, whisper: !!OPENAI_KEY });
  }

  if (req.method === "POST" && req.url === "/api/analyze") {
    if (!client) return json(res, 503, { error: "ANTHROPIC_API_KEY not configured" });
    let body;
    try { body = await readBody(req); } catch { return json(res, 400, { error: "invalid json" }); }

    const { statement, speaker, system, messages } = body;
    if (!statement && !messages) return json(res, 400, { error: "statement or messages required" });

    try {
      const sysPrompt = system || "";
      const msgs = messages || [{ role: "user", content: "SPEAKER: " + (speaker || "Panelist") + "\nSTATEMENT: " + statement }];

      const params = { model: MODEL, max_tokens: MAX_TOKENS, messages: msgs };
      if (sysPrompt) params.system = sysPrompt;

      const message = await client.messages.create(params);

      return json(res, 200, message);
    } catch (err) {
      const status = err.status || 502;
      const detail = err.message || "unknown error";
      if (/model.*not found|invalid.*model/i.test(detail)) {
        console.error(`MODEL ID ERROR: "${MODEL}" is not available on this endpoint. Check ANTHROPIC_MODEL env var.`);
      } else if (status === 401) {
        console.error("AUTH ERROR: API key rejected. Check ANTHROPIC_API_KEY.");
      } else {
        console.error("Anthropic error:", detail);
      }
      return json(res, status >= 400 && status < 600 ? status : 502, { error: "model_error", message: detail });
    }
  }

  if (req.method === "POST" && req.url === "/api/rag") {
    let body;
    try { body = await readBody(req); } catch { return json(res, 400, { error: "invalid json" }); }
    const { statement, speaker } = body;
    if (!statement) return json(res, 400, { error: "statement required" });
    try {
      const results = await retrieve(statement + " " + (speaker || ""), { topK: 5, minScore: 0.30 });
      return json(res, 200, { results });
    } catch (err) {
      return json(res, 500, { error: "rag_error", message: err.message });
    }
  }

  if (req.method === "POST" && req.url === "/api/transcribe") {
    let body;
    try { body = await readBody(req); } catch { return json(res, 400, { error: "invalid json" }); }
    const { audio, mimeType } = body;
    if (!audio) return json(res, 400, { error: "audio required" });

    const mediaType = (mimeType || "audio/webm").split(";")[0];
    const buf = Buffer.from(audio, "base64");
    console.log(`[Transcribe] Received chunk: ${(buf.length/1024).toFixed(1)}KB, mime: ${mediaType}`);

    // Detect Whisper hallucination patterns (repetitive words on silent audio)
    function isHallucination(text) {
      if (!text) return false;
      const lower = text.toLowerCase().replace(/[.,!?;:'"]/g, "").trim();
      const words = lower.split(/\s+/);
      // Single word repeated (e.g. "you you you you")
      if (words.length >= 3 && new Set(words).size === 1) return true;
      // Two-word phrase repeated (e.g. "thank you thank you thank you")
      if (words.length >= 4) {
        const pair = words[0] + " " + words[1];
        const allPairs = words.length % 2 === 0;
        if (allPairs) {
          let repeated = true;
          for (let i = 0; i < words.length; i += 2) {
            if (words[i] + " " + words[i + 1] !== pair) { repeated = false; break; }
          }
          if (repeated) return true;
        }
      }
      // Common Whisper silence hallucinations
      const HALLUCINATIONS = [
        "thank you", "thanks for watching", "subscribe", "you", "bye",
        "thank you for watching", "please subscribe", "see you next time",
        "thanks for listening", "like and subscribe"
      ];
      if (HALLUCINATIONS.includes(lower)) return true;
      // Very high repetition ratio (>60% same word)
      if (words.length >= 4) {
        const freq = {};
        for (const w of words) freq[w] = (freq[w] || 0) + 1;
        const maxFreq = Math.max(...Object.values(freq));
        if (maxFreq / words.length > 0.6) return true;
      }
      return false;
    }

    // Try Whisper first if key is available
    if (OPENAI_KEY) {
      try {
        const ext = mediaType.includes("wav") ? "wav" : mediaType.includes("mp4") ? "mp4" : mediaType.includes("ogg") ? "ogg" : "webm";
        const file = new File([buf], `audio.${ext}`, { type: mediaType });
        const form = new FormData();
        form.append("file", file);
        form.append("model", "whisper-1");
        form.append("language", "en");
        form.append("response_format", "json");

        const resp = await fetch("https://api.openai.com/v1/audio/transcriptions", {
          method: "POST",
          headers: { "Authorization": `Bearer ${OPENAI_KEY}` },
          body: form
        });
        if (resp.ok) {
          const result = await resp.json();
          const text = (result.text || "").trim();
          if (isHallucination(text)) {
            console.log("[Whisper] Filtered hallucination:", text.slice(0, 60));
            return json(res, 200, { text: "", engine: "whisper", filtered: "hallucination" });
          }
          if (text) console.log("[Whisper] transcribed:", text.slice(0, 80));
          return json(res, 200, { text, engine: "whisper" });
        }
        const errText = await resp.text();
        console.error("[Whisper] API error:", resp.status, errText.slice(0, 200));
      } catch (err) {
        console.error("[Whisper] error, falling back to Claude:", err.message);
      }
    }

    // Fallback: use Claude for audio transcription
    if (!client) {
      return json(res, 503, { error: "No transcription engine available — set OPENAI_API_KEY or ANTHROPIC_API_KEY" });
    }

    try {
      const message = await client.messages.create({
        model: MODEL,
        max_tokens: 1024,
        messages: [{
          role: "user",
          content: [
            {
              type: "input_audio",
              source: { type: "base64", media_type: mediaType, data: audio }
            },
            {
              type: "text",
              text: "Transcribe this audio verbatim. Return ONLY the spoken words, nothing else. If no speech is detected or the audio is silent/unintelligible, return an empty string."
            }
          ]
        }]
      });

      const text = (message.content[0]?.text || "").trim();
      if (text && text !== '""' && text !== "''") {
        console.log("[Claude] transcribed:", text.slice(0, 80));
      }
      return json(res, 200, { text: (text === '""' || text === "''") ? "" : text, engine: "claude" });
    } catch (err) {
      console.error("[Claude transcription] error:", err.message);
      return json(res, 502, { error: "transcription_error", message: err.message });
    }
  }

  if (req.method === "POST" && req.url === "/api/extract-docx") {
    const chunks = [];
    req.on("data", c => chunks.push(c));
    req.on("end", () => {
      try {
        const buf = Buffer.concat(chunks);
        const text = extractTextFromDocx(buf);
        console.log("[DOCX] Extracted", text.length, "chars,", text.split("\n").length, "lines");
        return json(res, 200, { text });
      } catch (err) {
        console.error("[DOCX] Extraction error:", err.message);
        return json(res, 400, { error: "docx_error", message: err.message });
      }
    });
    return;
  }

  json(res, 404, { error: "not found" });
});

/* ---- Start ---- */
server.listen(PORT, async () => {
  console.log(`Relay server on http://localhost:${PORT}`);
  console.log(`Model: ${MODEL} | CORS: ${ALLOWED_ORIGIN}`);
  await initRAG();
});
