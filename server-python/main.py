"""Panel Intelligence Studio — Python/FastAPI server with hybrid RAG (FAISS + BM25) + AI Governance."""

import os
import json
import base64
import logging
from pathlib import Path
from contextlib import asynccontextmanager

import httpx
import numpy as np
from fastapi import FastAPI, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from dotenv import load_dotenv

load_dotenv()

# Set HF_HUB_DOWNLOAD_TIMEOUT to prevent hanging on model downloads
if not os.environ.get("HF_HUB_DOWNLOAD_TIMEOUT"):
    os.environ["HF_HUB_DOWNLOAD_TIMEOUT"] = "30"

from rag_engine import RAGEngine
from guard import check_input, check_output
from governance import GovernanceEngine
from trace import TraceRecord, TraceStore

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
logger = logging.getLogger(__name__)

# --- Configuration ---
PORT = int(os.getenv("PORT", "3001"))
ALLOWED_ORIGIN = os.getenv("ALLOWED_ORIGIN", "http://localhost:8080")
ANTHROPIC_MODEL = os.getenv("ANTHROPIC_MODEL", "bedrock.anthropic.claude-sonnet-4-6")
MAX_TOKENS = int(os.getenv("MAX_TOKENS", "1200"))
ANTHROPIC_API_KEY = os.getenv("ANTHROPIC_API_KEY", "")
ANTHROPIC_BASE_URL = os.getenv("ANTHROPIC_BASE_URL", "")
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "")

# Governance config
GOV_MAX_CALLS_PER_MINUTE = int(os.getenv("GOV_MAX_CALLS_PER_MINUTE", "10"))
GOV_MAX_TOKENS_PER_SESSION = int(os.getenv("GOV_MAX_TOKENS_PER_SESSION", "50000"))
GOV_ALLOWED_MODELS = os.getenv("GOV_ALLOWED_MODELS", ANTHROPIC_MODEL).split(",")

# --- Global state ---
rag_engine: RAGEngine = None
governance: GovernanceEngine = None
trace_store: TraceStore = None


@asynccontextmanager
async def lifespan(app: FastAPI):
    global rag_engine, governance, trace_store
    logger.info(f"Starting Panel Intelligence Studio server on port {PORT}")
    logger.info(f"Model: {ANTHROPIC_MODEL} | CORS: {ALLOWED_ORIGIN}")

    if not ANTHROPIC_API_KEY:
        logger.warning("ANTHROPIC_API_KEY not set — model analysis unavailable")
    if not OPENAI_API_KEY:
        logger.warning("OPENAI_API_KEY not set — Whisper transcription unavailable")
    else:
        logger.info("OpenAI Whisper transcription: enabled")

    # Initialize RAG engine
    knowledge_dir = Path(__file__).parent.parent / "server" / "knowledge"
    rag_engine = RAGEngine(knowledge_dir)
    await rag_engine.initialize()

    # Initialize Governance engine
    governance = GovernanceEngine(
        max_calls_per_minute=GOV_MAX_CALLS_PER_MINUTE,
        max_tokens_per_session=GOV_MAX_TOKENS_PER_SESSION,
        allowed_models=GOV_ALLOWED_MODELS,
    )
    logger.info(f"[Governance] Rate limit: {GOV_MAX_CALLS_PER_MINUTE}/min | Token budget: {GOV_MAX_TOKENS_PER_SESSION:,}")

    # Initialize Trace store
    traces_dir = Path(__file__).parent / "traces"
    trace_store = TraceStore(persist_dir=traces_dir)
    logger.info("[Trace] Observability layer active")

    yield

    logger.info("Server shutting down")


app = FastAPI(title="Panel Intelligence Studio", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[ALLOWED_ORIGIN],
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type"],
)


# --- Health ---
@app.get("/api/health")
async def health():
    rag_status = rag_engine.get_status() if rag_engine else {"status": "not loaded", "chunks": 0}
    gov_status = governance.get_status() if governance else {}
    return {
        "status": "ok",
        "model": ANTHROPIC_MODEL,
        "rag": rag_status,
        "whisper": bool(OPENAI_API_KEY),
        "governance": {
            "active": True,
            "rate_limit": f"{GOV_MAX_CALLS_PER_MINUTE}/min",
            "token_budget": f"{GOV_MAX_TOKENS_PER_SESSION:,}",
            "policies_enabled": sum(1 for p in governance.policies if p.enabled) if governance else 0,
        },
    }


# --- Analyze (Anthropic proxy with governance pipeline) ---
@app.post("/api/analyze")
async def analyze(request: Request):
    if not ANTHROPIC_API_KEY:
        return JSONResponse(status_code=503, content={"error": "ANTHROPIC_API_KEY not configured"})

    try:
        body = await request.json()
    except Exception:
        return JSONResponse(status_code=400, content={"error": "invalid json"})

    statement = body.get("statement", "")
    speaker = body.get("speaker", "Panelist")
    system = body.get("system", "")
    messages = body.get("messages")

    if not statement and not messages:
        return JSONResponse(status_code=400, content={"error": "statement or messages required"})

    if not messages:
        messages = [{"role": "user", "content": f"SPEAKER: {speaker}\nSTATEMENT: {statement}"}]

    # --- [1] Start trace ---
    trace = TraceRecord(endpoint="/api/analyze", speaker=speaker, statement_preview=statement)

    # --- [2] Prompt injection guard ---
    guard_result = check_input(statement=statement, speaker=speaker, messages=messages)
    trace.set_guard_result(
        risk_score=guard_result.risk_score,
        risk_level=guard_result._risk_level(),
        flags=guard_result.flags,
    )

    if not guard_result.allowed:
        trace.end(status="blocked", error=guard_result.reason)
        trace_store.record(trace)
        logger.warning(f"[Guard] BLOCKED input from '{speaker}': {guard_result.reason}")
        return JSONResponse(status_code=422, content={
            "error": "prompt_injection_detected",
            "reason": guard_result.reason,
            "risk_score": guard_result.risk_score,
            "flags": guard_result.flags,
        })

    # --- [3] Governance enforcement ---
    gov_result = governance.enforce(
        request_model=ANTHROPIC_MODEL,
        request_max_tokens=body.get("max_tokens", MAX_TOKENS),
        system_prompt=system,
    )
    trace.set_governance_result(
        status="pass" if gov_result["allowed"] else "blocked",
        rate_remaining=gov_result["rate_limit_remaining"],
        budget_remaining=gov_result["token_budget_remaining"],
        violations=gov_result["violations"],
    )

    if not gov_result["allowed"]:
        trace.end(status="blocked", error="; ".join(v["reason"] for v in gov_result["violations"]))
        trace_store.record(trace)
        return JSONResponse(status_code=429, content={
            "error": "governance_violation",
            "violations": gov_result["violations"],
            "token_budget_remaining": gov_result["token_budget_remaining"],
        })

    # --- [4] Execute AI call ---
    trace.start()

    base_url = ANTHROPIC_BASE_URL or "https://api.anthropic.com"
    headers = {
        "x-api-key": ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
        "content-type": "application/json",
    }
    payload = {"model": ANTHROPIC_MODEL, "max_tokens": MAX_TOKENS, "messages": messages}
    if system:
        payload["system"] = system

    try:
        async with httpx.AsyncClient(timeout=60.0) as client:
            resp = await client.post(f"{base_url}/v1/messages", headers=headers, json=payload)

        if resp.status_code >= 400:
            detail = resp.text[:300]
            logger.error(f"Anthropic error {resp.status_code}: {detail}")
            trace.end(status="error", model=ANTHROPIC_MODEL, error=detail)
            trace_store.record(trace)
            return JSONResponse(status_code=resp.status_code, content={"error": "model_error", "message": detail})

        response_json = resp.json()

        # --- [5] Output validation ---
        output_guard = check_output(response_json, original_statement=statement)
        if not output_guard.allowed:
            logger.warning(f"[Guard] Output validation failed: {output_guard.reason}")
            trace.end(status="error", model=ANTHROPIC_MODEL, error=f"Output guard: {output_guard.reason}")
            trace_store.record(trace)
            return JSONResponse(status_code=502, content={
                "error": "output_validation_failed",
                "reason": output_guard.reason,
            })

        # --- [6] Extract token usage and complete trace ---
        usage = response_json.get("usage", {})
        input_tokens = usage.get("input_tokens", 0)
        output_tokens = usage.get("output_tokens", 0)

        trace.end(
            status="success",
            input_tokens=input_tokens,
            output_tokens=output_tokens,
            model=response_json.get("model", ANTHROPIC_MODEL),
        )
        trace_store.record(trace)

        # --- [7] Record call in governance accounting ---
        governance.record_call(input_tokens=input_tokens, output_tokens=output_tokens)

        # --- [8] Return response with governance metadata ---
        response_payload = response_json
        response_payload["_governance"] = {
            "trace_id": trace.trace_id,
            "risk_score": guard_result.risk_score,
            "risk_level": guard_result._risk_level(),
            "token_budget_remaining": governance.budget_remaining,
            "warnings": gov_result.get("warnings", []),
        }

        return JSONResponse(content=response_payload)

    except Exception as e:
        logger.error(f"Anthropic request failed: {e}")
        trace.end(status="error", model=ANTHROPIC_MODEL, error=str(e))
        trace_store.record(trace)
        return JSONResponse(status_code=502, content={"error": "model_error", "message": str(e)})


# --- RAG (with guard check) ---
@app.post("/api/rag")
async def rag_retrieve(request: Request):
    try:
        body = await request.json()
    except Exception:
        return JSONResponse(status_code=400, content={"error": "invalid json"})

    statement = body.get("statement")
    speaker = body.get("speaker", "")
    if not statement:
        return JSONResponse(status_code=400, content={"error": "statement required"})

    # --- Guard check on RAG query ---
    trace = TraceRecord(endpoint="/api/rag", speaker=speaker, statement_preview=statement)
    guard_result = check_input(statement=statement, speaker=speaker)
    trace.set_guard_result(
        risk_score=guard_result.risk_score,
        risk_level=guard_result._risk_level(),
        flags=guard_result.flags,
    )

    if not guard_result.allowed:
        trace.end(status="blocked", error=guard_result.reason)
        trace_store.record(trace)
        return JSONResponse(status_code=422, content={
            "error": "prompt_injection_detected",
            "reason": guard_result.reason,
            "risk_score": guard_result.risk_score,
        })

    trace.start()

    try:
        query = f"{statement} {speaker}".strip()
        results = await rag_engine.hybrid_retrieve(query, top_k=5, min_score=0.30)
        trace.end(status="success")
        trace_store.record(trace)
        return {"results": results}
    except Exception as e:
        logger.error(f"RAG error: {e}")
        trace.end(status="error", error=str(e))
        trace_store.record(trace)
        return JSONResponse(status_code=500, content={"error": "rag_error", "message": str(e)})


# --- Governance API: Traces ---
@app.get("/api/governance/traces")
async def governance_traces(limit: int = 50, offset: int = 0):
    """Return recent AI interaction traces for the observability dashboard."""
    if not trace_store:
        return {"traces": [], "total": 0}
    traces = trace_store.get_traces(limit=limit, offset=offset)
    return {"traces": traces, "total": len(trace_store._traces)}


# --- Governance API: Status ---
@app.get("/api/governance/status")
async def governance_status():
    """Return full governance status: policies, budget, metrics, risk distribution."""
    if not governance or not trace_store:
        return {"error": "Governance not initialized"}

    gov_status = governance.get_status()
    trace_metrics = trace_store.get_metrics()

    return {
        "governance": gov_status,
        "observability": trace_metrics,
    }


# --- Whisper hallucination detection ---
_HALLUCINATION_PHRASES = {
    "thank you", "thanks for watching", "subscribe", "you", "bye",
    "thank you for watching", "please subscribe", "see you next time",
    "thanks for listening", "like and subscribe",
}


def _is_hallucination(text: str) -> bool:
    if not text:
        return False
    lower = text.lower().translate(str.maketrans("", "", ".,!?;:'\"")).strip()
    words = lower.split()
    if not words:
        return False
    # Single word repeated
    if len(words) >= 3 and len(set(words)) == 1:
        return True
    # Two-word phrase repeated
    if len(words) >= 4 and len(words) % 2 == 0:
        pair = f"{words[0]} {words[1]}"
        if all(f"{words[i]} {words[i+1]}" == pair for i in range(0, len(words), 2)):
            return True
    # Known hallucination phrases
    if lower in _HALLUCINATION_PHRASES:
        return True
    # High repetition ratio (>60% same word)
    if len(words) >= 4:
        from collections import Counter
        freq = Counter(words)
        if freq.most_common(1)[0][1] / len(words) > 0.6:
            return True
    return False


# --- Transcribe (Whisper proxy with hallucination filtering) ---
@app.post("/api/transcribe")
async def transcribe(request: Request):
    if not OPENAI_API_KEY:
        return JSONResponse(status_code=503, content={"error": "OPENAI_API_KEY not configured — Whisper transcription unavailable"})

    try:
        body = await request.json()
    except Exception:
        return JSONResponse(status_code=400, content={"error": "invalid json"})

    audio_b64 = body.get("audio")
    mime_type = body.get("mimeType", "audio/webm")
    if not audio_b64:
        return JSONResponse(status_code=400, content={"error": "audio required"})

    try:
        buf = base64.b64decode(audio_b64)
        logger.info(f"[Whisper] Received chunk: {len(buf)/1024:.1f}KB, mime: {mime_type}")

        media_type = mime_type.split(";")[0]
        ext = "webm"
        if "wav" in media_type:
            ext = "wav"
        elif "mp4" in media_type:
            ext = "mp4"
        elif "ogg" in media_type:
            ext = "ogg"

        async with httpx.AsyncClient(timeout=30.0) as client:
            files = {"file": (f"audio.{ext}", buf, media_type)}
            data = {"model": "whisper-1", "language": "en", "response_format": "json"}
            resp = await client.post(
                "https://api.openai.com/v1/audio/transcriptions",
                headers={"Authorization": f"Bearer {OPENAI_API_KEY}"},
                files=files,
                data=data,
            )

        if resp.status_code != 200:
            err_text = resp.text[:200]
            logger.error(f"Whisper API error {resp.status_code}: {err_text}")
            return JSONResponse(status_code=resp.status_code, content={"error": "whisper_error", "message": err_text})

        result = resp.json()
        text = (result.get("text") or "").strip()

        # Filter Whisper hallucinations on silent audio
        if _is_hallucination(text):
            logger.info(f"[Whisper] Filtered hallucination: {text[:60]}")
            return {"text": "", "engine": "whisper", "filtered": "hallucination"}

        if text:
            logger.info(f"Whisper transcribed: {text[:80]}")
        return {"text": text, "engine": "whisper"}

    except Exception as e:
        logger.error(f"Transcription error: {e}")
        return JSONResponse(status_code=502, content={"error": "transcription_error", "message": str(e)})


# --- Extract DOCX (unchanged) ---
@app.post("/api/extract-docx")
async def extract_docx(request: Request):
    try:
        buf = await request.body()
        from docx_extractor import extract_text_from_docx
        text = extract_text_from_docx(buf)
        logger.info(f"[DOCX] Extracted {len(text)} chars, {text.count(chr(10))+1} lines")
        return {"text": text}
    except Exception as e:
        logger.error(f"[DOCX] Extraction error: {e}")
        return JSONResponse(status_code=400, content={"error": "docx_error", "message": str(e)})


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=PORT, reload=False)
