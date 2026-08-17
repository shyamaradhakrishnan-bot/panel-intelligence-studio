import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";

const __dirname = fileURLToPath(new URL(".", import.meta.url));
const CHUNKS_DIR = join(__dirname, "chunks");
const INDEX_PATH = join(__dirname, "index.json");
const EMBED_DIM = 384;
const MAX_CHUNK_TOKENS = 100;
const MIN_CHUNK_TOKENS = 12;

let useTransformers = false;
let embedder = null;

async function tryLoadTransformers() {
  try {
    const { pipeline } = await import("@xenova/transformers");
    embedder = await pipeline("feature-extraction", "Xenova/all-MiniLM-L6-v2", { quantized: true });
    useTransformers = true;
    console.log("[Embedder] Using Xenova/all-MiniLM-L6-v2 (neural).");
  } catch (e) {
    console.warn("[Embedder] Neural model unavailable (" + e.message.slice(0, 80) + ")");
    console.log("[Embedder] Using local hash-based embeddings (no download required).");
  }
}

function hashEmbed(text) {
  const words = text.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter(Boolean);
  const vec = new Float32Array(EMBED_DIM);

  const bigrams = [];
  for (let i = 0; i < words.length - 1; i++) bigrams.push(words[i] + "_" + words[i + 1]);
  const tokens = [...words, ...bigrams];

  for (const token of tokens) {
    const h = createHash("md5").update(token).digest();
    for (let d = 0; d < EMBED_DIM; d++) {
      const byte = h[d % 16];
      vec[d] += (byte & (1 << (d % 8))) ? 1 : -1;
    }
  }

  let norm = 0;
  for (let i = 0; i < EMBED_DIM; i++) norm += vec[i] * vec[i];
  norm = Math.sqrt(norm) || 1;
  for (let i = 0; i < EMBED_DIM; i++) vec[i] /= norm;

  return Array.from(vec);
}

async function neuralEmbed(text) {
  const output = await embedder(text, { pooling: "mean", normalize: true });
  return Array.from(output.data);
}

async function embed(text) {
  return useTransformers ? neuralEmbed(text) : hashEmbed(text);
}

function estimateTokens(text) {
  return Math.ceil(text.split(/\s+/).length * 1.3);
}

function parseFrontmatter(content) {
  const match = content.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) return { meta: {}, body: content };
  const lines = match[1].split("\n");
  const meta = {};
  for (const line of lines) {
    const [key, ...rest] = line.split(":");
    if (!key) continue;
    let val = rest.join(":").trim();
    if (val.startsWith("[") && val.endsWith("]")) {
      val = val.slice(1, -1).split(",").map(s => s.trim().replace(/^['"]|['"]$/g, ""));
    } else if (!isNaN(val)) {
      val = Number(val);
    }
    meta[key.trim()] = val;
  }
  return { meta, body: match[2] };
}

function chunkFile(filename, content) {
  const { meta, body } = parseFrontmatter(content);
  const sections = body.split(/\n---\n/).filter(s => s.trim().length > 0);
  const chunks = [];

  for (const section of sections) {
    const headingMatch = section.match(/^##\s+(.+)/m);
    const heading = headingMatch ? headingMatch[1].trim() : "";
    const text = section.replace(/^##\s+.+\n/, "").trim();

    if (!text || estimateTokens(text) < MIN_CHUNK_TOKENS) continue;

    if (estimateTokens(text) > MAX_CHUNK_TOKENS) {
      const sentences = text.split(/(?<=[.!?])\s+/);
      let current = "";
      for (const sentence of sentences) {
        if (estimateTokens(current + " " + sentence) > MAX_CHUNK_TOKENS && current) {
          chunks.push({ text: current.trim(), heading, meta, file: filename });
          current = sentence;
        } else {
          current = current ? current + " " + sentence : sentence;
        }
      }
      if (current.trim() && estimateTokens(current) >= MIN_CHUNK_TOKENS) {
        chunks.push({ text: current.trim(), heading, meta, file: filename });
      }
    } else {
      chunks.push({ text, heading, meta, file: filename });
    }
  }
  return chunks;
}

async function main() {
  console.log("PanelAI Knowledge - RAG — Index Builder");
  console.log("========================================");
  console.log(`Chunks directory: ${CHUNKS_DIR}`);
  console.log("");

  await tryLoadTransformers();
  console.log("");

  const files = readdirSync(CHUNKS_DIR).filter(f => f.endsWith(".md"));
  console.log(`Found ${files.length} knowledge files.`);

  let allChunks = [];
  for (const file of files) {
    const content = readFileSync(join(CHUNKS_DIR, file), "utf-8");
    const chunks = chunkFile(file, content);
    console.log(`  ${file}: ${chunks.length} chunks`);
    allChunks = allChunks.concat(chunks);
  }
  console.log(`\nTotal chunks: ${allChunks.length}`);
  console.log("\nEmbedding chunks...\n");

  const indexed = [];
  const batchSize = 10;
  for (let i = 0; i < allChunks.length; i += batchSize) {
    const batch = allChunks.slice(i, i + batchSize);
    const results = await Promise.all(
      batch.map(async (chunk, j) => {
        const idx = i + j;
        const embedding = await embed(chunk.text);
        return {
          id: `chunk_${idx}`,
          text: chunk.text,
          heading: chunk.heading,
          embedding,
          metadata: {
            tier: chunk.meta.tier || 0,
            domain: chunk.meta.domain || "unknown",
            tags: chunk.meta.tags || [],
            file: chunk.file
          }
        };
      })
    );
    indexed.push(...results);
    process.stdout.write(`\r  Embedded ${indexed.length}/${allChunks.length} chunks`);
  }

  console.log("\n\nWriting index...");
  const output = {
    chunks: indexed,
    model: useTransformers ? "Xenova/all-MiniLM-L6-v2" : "hash-embed-384d",
    built: new Date().toISOString()
  };
  writeFileSync(INDEX_PATH, JSON.stringify(output));
  const sizeMB = (readFileSync(INDEX_PATH).length / 1024 / 1024).toFixed(1);
  console.log(`Index written to ${INDEX_PATH} (${sizeMB} MB)`);
  console.log(`\nPanelAI Knowledge - RAG index ready: ${indexed.length} chunks indexed.`);
}

main().catch(e => { console.error("Build failed:", e); process.exit(1); });
