import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";

const __dirname = fileURLToPath(new URL(".", import.meta.url));
const INDEX_PATH = join(__dirname, "knowledge", "index.json");
const MODEL_NAME = "Xenova/all-MiniLM-L6-v2";
const EMBED_DIM = 384;

let embedder = null;
let embedderLoading = false;
let useNeural = false;
const embedderQueue = [];
let index = null;
let indexModel = null;
let ragStatus = "not loaded";

function cosineSimilarity(a, b) {
  let dot = 0, normA = 0, normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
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
  return vec;
}

async function getEmbedder() {
  if (embedder) return embedder;
  if (embedderLoading) {
    return new Promise(resolve => embedderQueue.push(resolve));
  }
  embedderLoading = true;
  console.log("[RAG] Loading neural embedding model...");
  try {
    const { pipeline } = await import("@xenova/transformers");
    embedder = await pipeline("feature-extraction", MODEL_NAME, { quantized: true });
    useNeural = true;
    console.log("[RAG] Neural embedding model ready.");
    embedderQueue.forEach(resolve => resolve(embedder));
    embedderQueue.length = 0;
    return embedder;
  } catch (e) {
    embedderLoading = false;
    console.warn("[RAG] Neural model unavailable, using hash embeddings:", e.message.slice(0, 80));
    embedderQueue.forEach(resolve => resolve(null));
    embedderQueue.length = 0;
    return null;
  }
}

async function embedQuery(text) {
  if (useNeural && embedder) {
    const output = await embedder(text, { pooling: "mean", normalize: true });
    return new Float32Array(output.data);
  }
  return hashEmbed(text);
}

export async function initRAG() {
  if (!existsSync(INDEX_PATH)) {
    console.warn("[RAG] Index not found at", INDEX_PATH);
    console.warn("[RAG] Run 'npm run build-index' to generate the knowledge graph index.");
    ragStatus = "no index";
    return false;
  }

  try {
    const raw = readFileSync(INDEX_PATH, "utf-8");
    const data = JSON.parse(raw);
    indexModel = data.model || "unknown";
    index = data.chunks.map(c => ({
      ...c,
      embeddingF32: new Float32Array(c.embedding)
    }));
    ragStatus = "loaded";
    console.log(`[RAG] PanelAI Knowledge - RAG loaded: ${index.length} chunks indexed (${indexModel}).`);

    if (indexModel.includes("MiniLM")) {
      getEmbedder().catch(() => {});
    }
    return true;
  } catch (e) {
    console.error("[RAG] Failed to load index:", e.message);
    ragStatus = "error";
    return false;
  }
}

export async function retrieve(query, options = {}) {
  const { topK = 5, minScore = 0.35, tierBoost = true } = options;

  if (!index || !index.length) return [];

  const queryVec = await embedQuery(query);

  const scored = index.map(chunk => {
    let score = cosineSimilarity(queryVec, chunk.embeddingF32);
    if (tierBoost) {
      if (chunk.metadata.tier === 1) score += 0.05;
      else if (chunk.metadata.tier === 2) score += 0.02;
    }
    return { chunk, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored
    .filter(s => s.score >= minScore)
    .slice(0, topK)
    .map(s => ({
      text: s.chunk.text,
      heading: s.chunk.heading,
      domain: s.chunk.metadata.domain,
      tier: s.chunk.metadata.tier,
      score: Math.round(s.score * 100) / 100
    }));
}

export async function getRAGContext(statement, speaker) {
  if (!index || !index.length) {
    return { contextBlock: "", sources: [], chunksUsed: 0 };
  }

  const insuranceTerms = [];
  if (/claim|fnol|adjust|settlement|loss/i.test(statement)) insuranceTerms.push("claims processing");
  if (/underwrit|submission|risk|pricing|rating/i.test(statement)) insuranceTerms.push("underwriting");
  if (/automat|agent|ai|machine|intelligent|autonomous/i.test(statement)) insuranceTerms.push("AI automation");
  if (/guidewire|claimcenter|policycenter/i.test(statement)) insuranceTerms.push("Guidewire platform");
  if (/governance|control|audit|compliance|regulat/i.test(statement)) insuranceTerms.push("governance regulatory");
  if (/data|analytics|model|predict/i.test(statement)) insuranceTerms.push("data analytics");
  if (/workforce|skill|role|talent|reskill/i.test(statement)) insuranceTerms.push("workforce transformation");
  if (/fund|budget|invest|roi|cost/i.test(statement)) insuranceTerms.push("funding investment");
  if (/fraud|siu|detection/i.test(statement)) insuranceTerms.push("fraud detection");
  if (/customer|experience|digital|self-service/i.test(statement)) insuranceTerms.push("digital customer experience");

  const enrichedQuery = `${speaker} says: ${statement}${insuranceTerms.length ? " [context: " + insuranceTerms.join(", ") + "]" : ""}`;

  try {
    const results = await retrieve(enrichedQuery, { topK: 5, minScore: 0.32 });

    if (!results.length) {
      return { contextBlock: "", sources: [], chunksUsed: 0 };
    }

    let tokenBudget = 2000;
    const selected = [];
    for (const r of results) {
      const estTokens = Math.ceil(r.text.split(/\s+/).length * 1.3);
      if (tokenBudget - estTokens < 0 && selected.length > 0) break;
      selected.push(r);
      tokenBudget -= estTokens;
    }

    const contextBlock = `<domain_knowledge>
The following domain intelligence is retrieved from the PanelAI Knowledge Graph. Use it to ground your analysis in industry-standard frameworks, known carrier practices, and regulatory context. Integrate naturally — do not cite sources explicitly.

${selected.map((r, i) => `[${i + 1}] ${r.heading || r.domain} (${r.domain}, relevance: ${r.score})
${r.text}`).join("\n\n")}
</domain_knowledge>`;

    const sources = selected.map(r => ({
      domain: r.domain,
      heading: r.heading,
      score: r.score,
      tier: r.tier
    }));

    return { contextBlock, sources, chunksUsed: selected.length };
  } catch (e) {
    console.error("[RAG] Retrieval error:", e.message);
    return { contextBlock: "", sources: [], chunksUsed: 0 };
  }
}

export function getRAGStatus() {
  return {
    status: ragStatus,
    chunks: index ? index.length : 0,
    model: indexModel || MODEL_NAME,
    embedder: useNeural ? "neural" : "hash"
  };
}
