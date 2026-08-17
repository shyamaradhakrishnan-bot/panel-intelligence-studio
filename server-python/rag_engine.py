"""Hybrid RAG engine: FAISS (semantic) + BM25 (keyword) with Reciprocal Rank Fusion."""

import logging
import re
from pathlib import Path
from typing import List, Dict, Any, Optional

import numpy as np

logger = logging.getLogger(__name__)


class RAGEngine:
    """Manages knowledge chunks with FAISS vector index and BM25 keyword index."""

    def __init__(self, knowledge_dir: Path):
        self.knowledge_dir = knowledge_dir
        self.chunks: List[Dict[str, Any]] = []
        self.faiss_index = None
        self.embeddings: Optional[np.ndarray] = None
        self.bm25 = None
        self.model = None
        self.domains: set = set()

    async def initialize(self):
        """Load knowledge chunks, build FAISS and BM25 indices."""
        self._load_chunks()
        if not self.chunks:
            logger.warning("No knowledge chunks found — RAG disabled")
            return
        try:
            self._build_indices()
        except Exception as e:
            logger.error(f"Failed to build indices: {e}")
            if not self.bm25:
                logger.info("Attempting BM25-only fallback...")
                try:
                    self._build_bm25_only()
                except Exception as e2:
                    logger.error(f"BM25 fallback also failed: {e2}")
        if self.faiss_index:
            logger.info(f"RAG engine ready (hybrid): {len(self.chunks)} chunks, {len(self.domains)} domains")
        elif self.bm25:
            logger.info(f"RAG engine ready (BM25 only): {len(self.chunks)} chunks, {len(self.domains)} domains")

    def _load_chunks(self):
        """Parse markdown files from knowledge directory into chunks."""
        chunks_dir = self.knowledge_dir / "chunks"
        if chunks_dir.exists():
            scan_dir = chunks_dir
        elif self.knowledge_dir.exists():
            scan_dir = self.knowledge_dir
        else:
            logger.warning(f"Knowledge directory not found: {self.knowledge_dir}")
            return

        md_files = sorted(scan_dir.glob("*.md"))
        if not md_files:
            logger.warning(f"No .md files in {self.knowledge_dir}")
            return

        tier_pattern = re.compile(r"^tier(\d+)[-_]")

        for fp in md_files:
            try:
                text = fp.read_text(encoding="utf-8")
            except Exception as e:
                logger.warning(f"Could not read {fp.name}: {e}")
                continue

            # Extract tier from filename (e.g. tier1-guidewire-architecture.md)
            tier = "t1"
            m = tier_pattern.match(fp.stem)
            if m:
                tier = f"t{m.group(1)}"

            # Extract domain from filename
            domain = fp.stem
            m2 = re.match(r"tier\d+[-_](.*)", fp.stem)
            if m2:
                domain = m2.group(1).replace("-", " ").replace("_", " ").title()

            # Override from YAML frontmatter if present
            fm_tier, fm_domain = self._parse_frontmatter(text)
            if fm_tier:
                tier = f"t{fm_tier}"
            if fm_domain:
                domain = fm_domain.replace("-", " ").replace("_", " ").title()

            sections = self._split_sections(text)
            for heading, body in sections:
                body_stripped = body.strip()
                if not body_stripped or len(body_stripped) < 30:
                    continue
                self.chunks.append({
                    "text": body_stripped,
                    "heading": heading,
                    "domain": domain,
                    "tier": tier,
                    "file": fp.name,
                })
                self.domains.add(domain)

        logger.info(f"Loaded {len(self.chunks)} chunks from {len(md_files)} files, {len(self.domains)} domains")

    def _parse_frontmatter(self, text: str) -> tuple:
        """Extract tier and domain from YAML frontmatter."""
        lines = text.split("\n")
        if not lines or lines[0].strip() != "---":
            return None, None
        tier = None
        domain = None
        for line in lines[1:]:
            if line.strip() == "---":
                break
            tm = re.match(r"tier:\s*(\d+)", line)
            if tm:
                tier = tm.group(1)
            dm = re.match(r"domain:\s*(.+)", line)
            if dm:
                domain = dm.group(1).strip()
        return tier, domain

    def _split_sections(self, text: str) -> List[tuple]:
        """Split markdown text into (heading, body) sections, skipping YAML frontmatter."""
        lines = text.split("\n")
        sections = []
        current_heading = "Overview"
        current_body = []

        # Skip YAML frontmatter (---...---)
        start = 0
        if lines and lines[0].strip() == "---":
            for i in range(1, len(lines)):
                if lines[i].strip() == "---":
                    start = i + 1
                    break

        for line in lines[start:]:
            hm = re.match(r"^#{1,3}\s+(.+)", line)
            if hm:
                if current_body:
                    sections.append((current_heading, "\n".join(current_body)))
                current_heading = hm.group(1).strip()
                current_body = []
            else:
                current_body.append(line)

        if current_body:
            sections.append((current_heading, "\n".join(current_body)))

        return sections

    def _build_indices(self):
        """Build FAISS vector index and BM25 keyword index."""
        import os
        import faiss
        from rank_bm25 import BM25Okapi

        logger.info("Loading sentence-transformers model (all-MiniLM-L6-v2)...")
        try:
            from sentence_transformers import SentenceTransformer
            self.model = SentenceTransformer("all-MiniLM-L6-v2")
        except Exception as e:
            err_msg = str(e)
            logger.error(f"Could not load embedding model: {err_msg[:150]}")
            logger.info("Falling back to BM25-only mode. Restart server when model is available.")
            self._build_bm25_only()
            return

        texts = [c["text"] for c in self.chunks]

        logger.info(f"Encoding {len(texts)} chunks...")
        self.embeddings = self.model.encode(texts, show_progress_bar=False, normalize_embeddings=True)
        dim = self.embeddings.shape[1]

        self.faiss_index = faiss.IndexFlatIP(dim)
        self.faiss_index.add(self.embeddings.astype(np.float32))
        logger.info(f"FAISS index built: {self.faiss_index.ntotal} vectors, dim={dim}")

        tokenized = [self._tokenize(t) for t in texts]
        self.bm25 = BM25Okapi(tokenized)
        logger.info("BM25 index built")

    def _build_bm25_only(self):
        """Build BM25 index only (fallback when neural model unavailable)."""
        from rank_bm25 import BM25Okapi

        texts = [c["text"] for c in self.chunks]
        tokenized = [self._tokenize(t) for t in texts]
        self.bm25 = BM25Okapi(tokenized)
        logger.info(f"BM25-only index built: {len(texts)} chunks (no semantic search)")

    def _tokenize(self, text: str) -> List[str]:
        """Simple whitespace + lowercase tokenizer for BM25."""
        return re.findall(r"[a-z0-9]+", text.lower())

    async def hybrid_retrieve(self, query: str, top_k: int = 5, min_score: float = 0.30) -> List[Dict[str, Any]]:
        """Hybrid retrieval: FAISS semantic + BM25 keyword, fused with RRF."""
        if not self.chunks or not self.bm25:
            return []

        k_fetch = min(top_k * 4, len(self.chunks))

        # --- Keyword search (BM25) — always available ---
        q_tokens = self._tokenize(query)
        bm25_scores = self.bm25.get_scores(q_tokens)
        bm25_top_ids = np.argsort(bm25_scores)[::-1][:k_fetch]

        # --- Semantic search (FAISS) — only if model loaded ---
        faiss_ids = []
        if self.faiss_index and self.model:
            q_vec = self.model.encode([query], normalize_embeddings=True).astype(np.float32)
            faiss_scores_arr, faiss_ids_arr = self.faiss_index.search(q_vec, k_fetch)
            faiss_ids = faiss_ids_arr[0]

        # --- Reciprocal Rank Fusion ---
        rrf_k = 60
        scores: Dict[int, float] = {}

        for rank, idx in enumerate(faiss_ids):
            if idx < 0:
                continue
            scores[int(idx)] = scores.get(int(idx), 0.0) + 1.0 / (rrf_k + rank + 1)

        for rank, idx in enumerate(bm25_top_ids):
            if bm25_scores[idx] <= 0:
                continue
            scores[int(idx)] = scores.get(int(idx), 0.0) + 1.0 / (rrf_k + rank + 1)

        # --- Tier boosting (tier1 = highest priority) ---
        tier_boost = {"t1": 1.2, "t2": 1.0, "t3": 0.85}
        for idx in scores:
            tier = self.chunks[idx].get("tier", "t1")
            scores[idx] *= tier_boost.get(tier, 0.75)

        # --- Sort and filter ---
        sorted_ids = sorted(scores.keys(), key=lambda i: scores[i], reverse=True)

        results = []
        for idx in sorted_ids[:top_k]:
            score = scores[idx]
            normalized_score = min(score * 30, 1.0)
            if normalized_score < min_score:
                continue
            chunk = self.chunks[idx]
            results.append({
                "text": chunk["text"][:500],
                "heading": chunk["heading"],
                "domain": chunk["domain"],
                "tier": chunk["tier"],
                "score": round(normalized_score, 4),
            })

        return results

    def get_status(self) -> Dict[str, Any]:
        """Return RAG status for health endpoint."""
        if self.faiss_index:
            status = "ready"
            search = "hybrid (FAISS semantic + BM25 keyword + RRF)"
        elif self.bm25:
            status = "degraded (BM25 only)"
            search = "BM25 keyword only (neural model unavailable)"
        else:
            status = "not loaded"
            search = "unavailable"
        return {
            "status": status,
            "chunks": len(self.chunks),
            "model": "all-MiniLM-L6-v2",
            "embedder": "sentence-transformers + FAISS",
            "search": search,
            "domains": len(self.domains),
        }
