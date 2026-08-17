"""Tracing & Observability — full audit log of AI interactions."""

import os
import json
import time
import uuid
import logging
from pathlib import Path
from typing import Dict, Any, List, Optional
from collections import deque

logger = logging.getLogger(__name__)

# Maximum traces kept in memory
MAX_MEMORY_TRACES = 500


class TraceRecord:
    """A single AI interaction trace record."""

    def __init__(self, endpoint: str, speaker: str = "", statement_preview: str = ""):
        self.trace_id = str(uuid.uuid4())
        self.timestamp = time.time()
        self.endpoint = endpoint
        self.speaker = speaker
        self.statement_preview = statement_preview[:200]

        # Populated after guard check
        self.risk_score: float = 0.0
        self.risk_level: str = "clean"
        self.guard_flags: List[Dict] = []

        # Populated after governance check
        self.governance_status: str = "pass"
        self.rate_limit_remaining: int = 0
        self.token_budget_remaining: int = 0
        self.policy_violations: List[Dict] = []

        # Populated after AI call completes
        self.status: str = "pending"  # pending | success | blocked | error
        self.latency_ms: float = 0.0
        self.input_tokens: int = 0
        self.output_tokens: int = 0
        self.model: str = ""
        self.dimensions_detected: List[str] = []
        self.error_message: str = ""

        # Internal timing
        self._start_time: float = 0.0

    def start(self):
        """Mark the start of the AI call (for latency measurement)."""
        self._start_time = time.time()

    def end(self, status: str = "success", input_tokens: int = 0, output_tokens: int = 0,
            model: str = "", dimensions: List[str] = None, error: str = ""):
        """Mark the end of the AI call."""
        if self._start_time:
            self.latency_ms = round((time.time() - self._start_time) * 1000, 1)
        self.status = status
        self.input_tokens = input_tokens
        self.output_tokens = output_tokens
        self.model = model
        self.dimensions_detected = dimensions or []
        self.error_message = error

    def set_guard_result(self, risk_score: float, risk_level: str, flags: List[Dict]):
        """Record guard check results."""
        self.risk_score = risk_score
        self.risk_level = risk_level
        self.guard_flags = flags

    def set_governance_result(self, status: str, rate_remaining: int, budget_remaining: int, violations: List[Dict]):
        """Record governance enforcement results."""
        self.governance_status = status
        self.rate_limit_remaining = rate_remaining
        self.token_budget_remaining = budget_remaining
        self.policy_violations = violations

    def to_dict(self) -> Dict[str, Any]:
        """Serialize to dictionary for API response and storage."""
        return {
            "trace_id": self.trace_id,
            "timestamp": self.timestamp,
            "timestamp_iso": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime(self.timestamp)),
            "endpoint": self.endpoint,
            "input": {
                "speaker": self.speaker,
                "statement_preview": self.statement_preview,
                "input_tokens": self.input_tokens,
                "risk_score": round(self.risk_score, 3),
                "risk_level": self.risk_level,
            },
            "output": {
                "status": self.status,
                "output_tokens": self.output_tokens,
                "latency_ms": self.latency_ms,
                "model": self.model,
                "dimensions_detected": self.dimensions_detected,
                "error": self.error_message,
            },
            "governance": {
                "guard_check": self.risk_level,
                "guard_flags": self.guard_flags,
                "governance_status": self.governance_status,
                "rate_limit_remaining": self.rate_limit_remaining,
                "token_budget_remaining": self.token_budget_remaining,
                "policy_violations": self.policy_violations,
            },
        }


class TraceStore:
    """In-memory trace storage with optional JSONL file persistence."""

    def __init__(self, persist_dir: Optional[Path] = None):
        self._traces: deque = deque(maxlen=MAX_MEMORY_TRACES)
        self._persist_file: Optional[Path] = None

        # Risk score distribution counters
        self.clean_count = 0
        self.suspicious_count = 0
        self.blocked_count = 0

        # Latency tracking
        self._latencies: List[float] = []

        if persist_dir:
            persist_dir.mkdir(parents=True, exist_ok=True)
            session_ts = time.strftime("%Y%m%d_%H%M%S")
            self._persist_file = persist_dir / f"session_{session_ts}.jsonl"
            logger.info(f"[Trace] Persisting to {self._persist_file}")

    def record(self, trace: TraceRecord):
        """Store a completed trace record."""
        self._traces.append(trace)

        # Update counters
        if trace.risk_level == "clean":
            self.clean_count += 1
        elif trace.risk_level == "suspicious":
            self.suspicious_count += 1
        elif trace.risk_level == "blocked":
            self.blocked_count += 1

        if trace.latency_ms > 0:
            self._latencies.append(trace.latency_ms)

        # Persist to file
        if self._persist_file:
            try:
                with open(self._persist_file, "a", encoding="utf-8") as f:
                    f.write(json.dumps(trace.to_dict()) + "\n")
            except Exception as e:
                logger.error(f"[Trace] Failed to persist trace: {e}")

    def get_traces(self, limit: int = 50, offset: int = 0) -> List[Dict[str, Any]]:
        """Return recent traces (newest first)."""
        traces_list = list(self._traces)
        traces_list.reverse()
        return [t.to_dict() for t in traces_list[offset:offset + limit]]

    def get_metrics(self) -> Dict[str, Any]:
        """Return observability metrics summary."""
        total = len(self._traces)
        avg_latency = round(sum(self._latencies) / len(self._latencies), 1) if self._latencies else 0.0
        p95_latency = round(sorted(self._latencies)[int(len(self._latencies) * 0.95)] if len(self._latencies) >= 2 else avg_latency, 1)

        total_input = sum(t.input_tokens for t in self._traces)
        total_output = sum(t.output_tokens for t in self._traces)
        token_efficiency = round(total_output / total_input, 2) if total_input > 0 else 0.0

        success_count = sum(1 for t in self._traces if t.status == "success")
        error_count = sum(1 for t in self._traces if t.status == "error")

        return {
            "total_traces": total,
            "success_count": success_count,
            "error_count": error_count,
            "blocked_count": self.blocked_count,
            "risk_distribution": {
                "clean": self.clean_count,
                "suspicious": self.suspicious_count,
                "blocked": self.blocked_count,
            },
            "latency": {
                "avg_ms": avg_latency,
                "p95_ms": p95_latency,
                "min_ms": round(min(self._latencies), 1) if self._latencies else 0.0,
                "max_ms": round(max(self._latencies), 1) if self._latencies else 0.0,
            },
            "tokens": {
                "total_input": total_input,
                "total_output": total_output,
                "efficiency_ratio": token_efficiency,
            },
        }
