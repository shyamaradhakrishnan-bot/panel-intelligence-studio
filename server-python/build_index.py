"""Pre-build FAISS index for faster cold starts (optional).

Run: python build_index.py
Generates: index.faiss + index_meta.json in server-python/

If these files exist, main.py can load them instead of rebuilding on every start.
This script is optional — the server builds the index on startup if it's missing.
"""

import json
import time
from pathlib import Path

import numpy as np
import faiss
from sentence_transformers import SentenceTransformer

from rag_engine import RAGEngine


def main():
    knowledge_dir = Path(__file__).parent.parent / "server" / "knowledge"
    chunks_dir = knowledge_dir / "chunks"
    print(f"Knowledge directory: {knowledge_dir}")
    print(f"Chunks directory: {chunks_dir} (exists: {chunks_dir.exists()})")

    engine = RAGEngine(knowledge_dir)
    engine._load_chunks()

    if not engine.chunks:
        print("ERROR: No chunks loaded. Check knowledge directory.")
        return

    print(f"Loaded {len(engine.chunks)} chunks from {len(engine.domains)} domains")

    print("Loading sentence-transformers model (all-MiniLM-L6-v2)...")
    model = SentenceTransformer("all-MiniLM-L6-v2")

    texts = [c["text"] for c in engine.chunks]
    print(f"Encoding {len(texts)} chunks...")
    t0 = time.time()
    embeddings = model.encode(texts, show_progress_bar=True, normalize_embeddings=True)
    elapsed = time.time() - t0
    print(f"Encoded in {elapsed:.1f}s ({len(texts)/elapsed:.0f} chunks/sec)")

    dim = embeddings.shape[1]
    index = faiss.IndexFlatIP(dim)
    index.add(embeddings.astype(np.float32))

    out_dir = Path(__file__).parent
    faiss.write_index(index, str(out_dir / "index.faiss"))

    meta = []
    for c in engine.chunks:
        meta.append({
            "text": c["text"][:500],
            "heading": c["heading"],
            "domain": c["domain"],
            "tier": c["tier"],
            "file": c["file"],
        })

    with open(out_dir / "index_meta.json", "w", encoding="utf-8") as f:
        json.dump(meta, f, ensure_ascii=False)

    print(f"\nSaved: index.faiss ({index.ntotal} vectors, dim={dim})")
    print(f"Saved: index_meta.json ({len(meta)} entries)")
    print("Done. Server will load these on startup for faster cold starts.")


if __name__ == "__main__":
    main()
