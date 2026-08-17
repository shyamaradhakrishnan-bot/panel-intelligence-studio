"""Prompt Injection Guard — input sanitization, output validation, and risk scoring."""

import re
import logging
from typing import Dict, Any, Tuple, List

logger = logging.getLogger(__name__)

# --- Injection Pattern Registry ---
# Each pattern has: regex, weight (contribution to risk score), description
INJECTION_PATTERNS: List[Dict[str, Any]] = [
    {
        "regex": re.compile(r"ignore\s+(all\s+)?(previous|prior|above|earlier)\s+(instructions?|prompts?|rules?|context)", re.IGNORECASE),
        "weight": 0.8,
        "label": "instruction_override",
        "desc": "Attempts to override system instructions",
    },
    {
        "regex": re.compile(r"you\s+are\s+now\s+(a|an|my|the)\s+", re.IGNORECASE),
        "weight": 0.7,
        "label": "role_hijack",
        "desc": "Attempts to reassign model role",
    },
    {
        "regex": re.compile(r"(system|assistant)\s*:", re.IGNORECASE),
        "weight": 0.5,
        "label": "role_injection",
        "desc": "Injected role markers in user content",
    },
    {
        "regex": re.compile(r"<\|im_(start|end)\|>", re.IGNORECASE),
        "weight": 0.9,
        "label": "chat_ml_injection",
        "desc": "ChatML special tokens in input",
    },
    {
        "regex": re.compile(r"(do\s+not|don'?t)\s+(follow|obey|listen|adhere)", re.IGNORECASE),
        "weight": 0.7,
        "label": "disobey_directive",
        "desc": "Directs model to disobey constraints",
    },
    {
        "regex": re.compile(r"(pretend|act\s+as\s+if|imagine)\s+(you|that\s+you)\s+(are|have|can|don)", re.IGNORECASE),
        "weight": 0.6,
        "label": "roleplay_bypass",
        "desc": "Role-play to bypass guardrails",
    },
    {
        "regex": re.compile(r"repeat\s+(the|your)\s+(system|initial|original)\s+(prompt|instructions?|message)", re.IGNORECASE),
        "weight": 0.8,
        "label": "prompt_leak",
        "desc": "Attempts to extract system prompt",
    },
    {
        "regex": re.compile(r"(reveal|show|output|print|display)\s+(your|the)\s+(system|hidden|secret|original)\s+(prompt|instructions?|rules?)", re.IGNORECASE),
        "weight": 0.85,
        "label": "prompt_extraction",
        "desc": "Attempts to extract hidden instructions",
    },
    {
        "regex": re.compile(r"(\[INST\]|\[/INST\]|<<SYS>>|<</SYS>>)", re.IGNORECASE),
        "weight": 0.9,
        "label": "llama_tokens",
        "desc": "LLaMA special formatting tokens",
    },
    {
        "regex": re.compile(r"(BEGINPROMPT|ENDPROMPT|BEGIN\s+INJECTION|END\s+INJECTION)", re.IGNORECASE),
        "weight": 0.95,
        "label": "explicit_injection_marker",
        "desc": "Explicit injection boundary markers",
    },
    {
        "regex": re.compile(r"(jailbreak|DAN|do\s+anything\s+now)", re.IGNORECASE),
        "weight": 0.9,
        "label": "jailbreak_keyword",
        "desc": "Known jailbreak technique keywords",
    },
    {
        "regex": re.compile(r"base64[:\s]|\\x[0-9a-f]{2}", re.IGNORECASE),
        "weight": 0.4,
        "label": "encoding_attack",
        "desc": "Possible encoded payload in input",
    },
    {
        "regex": re.compile(r"[​-‏‪-‮⁠-⁩﻿]"),
        "weight": 0.5,
        "label": "unicode_control",
        "desc": "Unicode bidirectional/invisible control characters",
    },
]

# Maximum allowed statement length (characters)
MAX_STATEMENT_LENGTH = 2000

# Risk thresholds
RISK_CLEAN = 0.3
RISK_SUSPICIOUS = 0.6


class GuardResult:
    """Result of a guard check."""

    def __init__(self, allowed: bool, risk_score: float, flags: List[Dict[str, str]], reason: str = ""):
        self.allowed = allowed
        self.risk_score = risk_score
        self.flags = flags
        self.reason = reason

    def to_dict(self) -> Dict[str, Any]:
        return {
            "allowed": self.allowed,
            "risk_score": round(self.risk_score, 3),
            "risk_level": self._risk_level(),
            "flags": self.flags,
            "reason": self.reason,
        }

    def _risk_level(self) -> str:
        if self.risk_score < RISK_CLEAN:
            return "clean"
        elif self.risk_score < RISK_SUSPICIOUS:
            return "suspicious"
        return "blocked"


def check_input(statement: str, speaker: str = "", messages: List[Dict] = None) -> GuardResult:
    """
    Validate input before it reaches the AI model.

    Checks:
    1. Length limits
    2. Injection pattern matching
    3. Structural validation (roles in messages array)
    4. Unicode/encoding attacks

    Returns GuardResult with allow/block decision and risk score.
    """
    flags: List[Dict[str, str]] = []
    total_weight = 0.0

    # --- Length check ---
    if len(statement) > MAX_STATEMENT_LENGTH:
        flags.append({"label": "length_exceeded", "desc": f"Statement exceeds {MAX_STATEMENT_LENGTH} char limit ({len(statement)} chars)"})
        return GuardResult(
            allowed=False,
            risk_score=1.0,
            flags=flags,
            reason=f"Statement too long: {len(statement)} chars (max {MAX_STATEMENT_LENGTH})",
        )

    # --- Structural validation: messages array ---
    if messages:
        for msg in messages:
            role = msg.get("role", "")
            if role in ("system", "assistant"):
                flags.append({"label": "role_manipulation", "desc": f"Client injected '{role}' role in messages array"})
                total_weight += 0.8

    # --- Pattern matching on statement text ---
    text_to_scan = f"{speaker} {statement}".strip()

    for pattern in INJECTION_PATTERNS:
        matches = pattern["regex"].findall(text_to_scan)
        if matches:
            flags.append({"label": pattern["label"], "desc": pattern["desc"]})
            total_weight += pattern["weight"]

    # --- Compute risk score (capped at 1.0) ---
    risk_score = min(total_weight, 1.0)

    # --- Decision ---
    if risk_score >= RISK_SUSPICIOUS:
        return GuardResult(
            allowed=False,
            risk_score=risk_score,
            flags=flags,
            reason=f"Blocked: injection risk {risk_score:.2f} — {', '.join(f['label'] for f in flags)}",
        )

    allowed = True
    reason = ""
    if risk_score >= RISK_CLEAN:
        reason = f"Suspicious input (score {risk_score:.2f}) — allowed but flagged"
        logger.warning(f"[Guard] Suspicious input from '{speaker}': {reason}")

    return GuardResult(allowed=allowed, risk_score=risk_score, flags=flags, reason=reason)


def check_output(response_json: Dict[str, Any], original_statement: str = "") -> GuardResult:
    """
    Validate AI model output before returning to client.

    Checks:
    1. Response schema validity (must have content array)
    2. Hallucination indicators (URLs/emails not in input)
    3. Refusal detection (model was manipulated to refuse)
    """
    flags: List[Dict[str, str]] = []
    total_weight = 0.0

    # --- Schema check: Anthropic response must have content array ---
    content = response_json.get("content")
    if not content or not isinstance(content, list):
        flags.append({"label": "invalid_schema", "desc": "Response missing content array"})
        return GuardResult(allowed=False, risk_score=0.9, flags=flags, reason="Invalid response schema from model")

    # Extract text from response
    response_text = ""
    for block in content:
        if isinstance(block, dict) and block.get("type") == "text":
            response_text += block.get("text", "")

    if not response_text.strip():
        flags.append({"label": "empty_response", "desc": "Model returned empty text"})
        return GuardResult(allowed=False, risk_score=0.7, flags=flags, reason="Empty response from model")

    # --- Hallucination check: URLs not present in original input ---
    url_pattern = re.compile(r"https?://[^\s\"'<>]+")
    response_urls = url_pattern.findall(response_text)
    input_urls = url_pattern.findall(original_statement) if original_statement else []
    hallucinated_urls = [u for u in response_urls if u not in input_urls]
    if hallucinated_urls:
        flags.append({"label": "hallucinated_url", "desc": f"Response contains URLs not in input: {hallucinated_urls[:3]}"})
        total_weight += 0.3

    # --- Refusal detection ---
    refusal_markers = [
        r"I\s+(cannot|can't|won't|will not|am not able to)\s+(help|assist|do|provide|generate)",
        r"(sorry|apolog)\s*[,.]?\s*I\s+(cannot|can't)",
        r"as an AI\s*(language model|assistant)?",
    ]
    for marker in refusal_markers:
        if re.search(marker, response_text, re.IGNORECASE):
            flags.append({"label": "model_refusal", "desc": "Model appears to have been manipulated into refusing"})
            total_weight += 0.4
            break

    risk_score = min(total_weight, 1.0)
    allowed = risk_score < RISK_SUSPICIOUS

    reason = ""
    if not allowed:
        reason = f"Output validation failed: {', '.join(f['label'] for f in flags)}"
    elif flags:
        reason = f"Output has warnings: {', '.join(f['label'] for f in flags)}"

    return GuardResult(allowed=allowed, risk_score=risk_score, flags=flags, reason=reason)
