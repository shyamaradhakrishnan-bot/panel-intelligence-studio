# Panel Intelligence Studio — Python Server

Hybrid RAG server with FAISS semantic search + BM25 keyword search + Reciprocal Rank Fusion.

## Setup

```bash
cd server-python

# Create virtual environment (recommended)
python -m venv venv
venv\Scripts\activate   # Windows
# source venv/bin/activate  # Mac/Linux

# Install dependencies (PyTorch CPU ~200MB download)
pip install torch --index-url https://download.pytorch.org/whl/cpu
pip install -r requirements.txt

# Copy environment file and add your keys
copy .env.example .env
# Edit .env with your ANTHROPIC_API_KEY and OPENAI_API_KEY
```

## Running

```bash
python main.py
```

Server starts on `http://localhost:3001` (same port as the Node.js server).

## Optional: Pre-build FAISS Index

For faster cold starts, pre-build the index:

```bash
python build_index.py
```

This creates `index.faiss` and `index_meta.json`. Without these, the server builds the index on every startup (~10-15 seconds).

## Architecture

- **main.py** — FastAPI app, all endpoints
- **rag_engine.py** — Hybrid RAG: FAISS (semantic) + BM25 (keyword) + RRF fusion
- **docx_extractor.py** — .docx text extraction
- **build_index.py** — Optional offline index builder

## API Endpoints (same contract as Node.js server)

| Method | Path | Description |
|--------|------|-------------|
| GET | /api/health | Server + RAG status |
| POST | /api/analyze | Claude proxy (interpretation) |
| POST | /api/rag | Hybrid knowledge retrieval |
| POST | /api/transcribe | Whisper STT proxy |
| POST | /api/extract-docx | .docx text extraction |

## Tech Stack

- **FastAPI** — async HTTP framework
- **FAISS** (Facebook AI Similarity Search) — vector index
- **sentence-transformers** (all-MiniLM-L6-v2) — neural embeddings
- **rank_bm25** (BM25Okapi) — keyword search
- **Reciprocal Rank Fusion** — score combination
- **httpx** — async HTTP client for API proxying
