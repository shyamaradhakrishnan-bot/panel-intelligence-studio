"""AI Governance — policy engine, rate limiting, token budget enforcement."""

import time
import logging
from typing import Dict, Any, List, Optional
from collections import deque

logger = logging.getLogger(__name__)


class GovernancePolicy:
    """Defines a single governance policy rule."""

    def __init__(self, name: str, description: str, enabled: bool = True, threshold: Any = None):
        self.name = name
        self.description = description
        self.enabled = enabled
        self.threshold = threshold

    def to_dict(self) -> Dict[str, Any]:
        return {
            "name": self.name,
            "description": self.description,
            "enabled": self.enabled,
            "threshold": self.threshold,
        }


class GovernanceEngine:
    """
    Enforces AI usage policies:
    - Rate limiting (requests per minute)
    - Token budget (total tokens per session)
    - Model whitelist (only approved models)
    - System prompt enforcement (reject tampered prompts)
    """

    def __init__(
        self,
        max_calls_per_minute: int = 10,
        max_tokens_per_session: int = 50000,
        allowed_models: List[str] = None,
        approved_system_prefix: str = "",
    ):
        # --- Policies ---
        self.policies: List[GovernancePolicy] = [
            GovernancePolicy(
                name="rate_limit",
                description=f"Maximum {max_calls_per_minute} AI calls per minute",
                enabled=True,
                threshold=max_calls_per_minute,
            ),
            GovernancePolicy(
                name="token_budget",
                description=f"Session token budget: {max_tokens_per_session:,} tokens",
                enabled=True,
                threshold=max_tokens_per_session,
            ),
            GovernancePolicy(
                name="model_whitelist",
                description="Only approved AI models may be used",
                enabled=True,
                threshold=allowed_models or [],
            ),
            GovernancePolicy(
                name="system_prompt_integrity",
                description="System prompt must match approved template",
                enabled=True,
                threshold=None,
            ),
            GovernancePolicy(
                name="max_tokens_per_request",
                description="Maximum output tokens per single request: 2000",
                enabled=True,
                threshold=2000,
            ),
        ]

        # --- Config ---
        self.max_calls_per_minute = max_calls_per_minute
        self.max_tokens_per_session = max_tokens_per_session
        self.allowed_models = allowed_models or []
        self.approved_system_prefix = approved_system_prefix

        # --- Session accounting ---
        self.session_start = time.time()
        self.total_input_tokens = 0
        self.total_output_tokens = 0
        self.total_calls = 0
        self.blocked_count = 0
        self.violations: List[Dict[str, Any]] = []

        # --- Rate limiting (sliding window) ---
        self._call_timestamps: deque = deque()

    @property
    def total_tokens(self) -> int:
        return self.total_input_tokens + self.total_output_tokens

    @property
    def budget_remaining(self) -> int:
        return max(0, self.max_tokens_per_session - self.total_tokens)

    @property
    def budget_percent_used(self) -> float:
        if self.max_tokens_per_session == 0:
            return 0.0
        return min(100.0, (self.total_tokens / self.max_tokens_per_session) * 100)

    def enforce(self, request_model: str = "", request_max_tokens: int = 0, system_prompt: str = "") -> Dict[str, Any]:
        """
        Enforce all governance policies on an incoming request.

        Returns:
            {
                "allowed": bool,
                "violations": [{"policy": str, "reason": str}],
                "warnings": [str],
                "rate_limit_remaining": int,
                "token_budget_remaining": int,
            }
        """
        violations = []
        warnings = []

        # --- Rate limit check ---
        rate_policy = self._get_policy("rate_limit")
        if rate_policy and rate_policy.enabled:
            now = time.time()
            # Purge timestamps older than 60s
            while self._call_timestamps and self._call_timestamps[0] < now - 60:
                self._call_timestamps.popleft()

            if len(self._call_timestamps) >= self.max_calls_per_minute:
                violations.append({
                    "policy": "rate_limit",
                    "reason": f"Rate limit exceeded: {len(self._call_timestamps)}/{self.max_calls_per_minute} calls in last 60s",
                })

        # --- Token budget check ---
        budget_policy = self._get_policy("token_budget")
        if budget_policy and budget_policy.enabled:
            if self.total_tokens >= self.max_tokens_per_session:
                violations.append({
                    "policy": "token_budget",
                    "reason": f"Session token budget exhausted: {self.total_tokens:,}/{self.max_tokens_per_session:,}",
                })
            elif self.budget_percent_used >= 80:
                warnings.append(f"Token budget at {self.budget_percent_used:.0f}% ({self.budget_remaining:,} remaining)")

        # --- Model whitelist check ---
        model_policy = self._get_policy("model_whitelist")
        if model_policy and model_policy.enabled and self.allowed_models:
            if request_model and request_model not in self.allowed_models:
                violations.append({
                    "policy": "model_whitelist",
                    "reason": f"Model '{request_model}' not in approved list: {self.allowed_models}",
                })

        # --- Max tokens per request ---
        max_req_policy = self._get_policy("max_tokens_per_request")
        if max_req_policy and max_req_policy.enabled:
            limit = max_req_policy.threshold
            if request_max_tokens > limit:
                violations.append({
                    "policy": "max_tokens_per_request",
                    "reason": f"Requested max_tokens ({request_max_tokens}) exceeds limit ({limit})",
                })

        # --- System prompt integrity ---
        sys_policy = self._get_policy("system_prompt_integrity")
        if sys_policy and sys_policy.enabled and self.approved_system_prefix:
            if system_prompt and not system_prompt.startswith(self.approved_system_prefix):
                violations.append({
                    "policy": "system_prompt_integrity",
                    "reason": "System prompt does not match approved template",
                })

        # --- Decision ---
        allowed = len(violations) == 0

        if not allowed:
            self.blocked_count += 1
            for v in violations:
                self.violations.append({**v, "timestamp": time.time()})
                logger.warning(f"[Governance] Violation: {v['policy']} — {v['reason']}")

        rate_remaining = max(0, self.max_calls_per_minute - len(self._call_timestamps))

        return {
            "allowed": allowed,
            "violations": violations,
            "warnings": warnings,
            "rate_limit_remaining": rate_remaining,
            "token_budget_remaining": self.budget_remaining,
        }

    def record_call(self, input_tokens: int = 0, output_tokens: int = 0):
        """Record a successful AI call for accounting."""
        self._call_timestamps.append(time.time())
        self.total_input_tokens += input_tokens
        self.total_output_tokens += output_tokens
        self.total_calls += 1

    def get_status(self) -> Dict[str, Any]:
        """Return full governance status for the dashboard."""
        now = time.time()
        # Purge old timestamps for accurate rate count
        while self._call_timestamps and self._call_timestamps[0] < now - 60:
            self._call_timestamps.popleft()

        return {
            "session_duration_s": round(now - self.session_start, 1),
            "total_calls": self.total_calls,
            "total_input_tokens": self.total_input_tokens,
            "total_output_tokens": self.total_output_tokens,
            "total_tokens": self.total_tokens,
            "token_budget": self.max_tokens_per_session,
            "token_budget_remaining": self.budget_remaining,
            "token_budget_percent_used": round(self.budget_percent_used, 1),
            "rate_limit_current": len(self._call_timestamps),
            "rate_limit_max": self.max_calls_per_minute,
            "rate_limit_remaining": max(0, self.max_calls_per_minute - len(self._call_timestamps)),
            "blocked_count": self.blocked_count,
            "violations": self.violations[-20:],
            "policies": [p.to_dict() for p in self.policies],
        }

    def _get_policy(self, name: str) -> Optional[GovernancePolicy]:
        for p in self.policies:
            if p.name == name:
                return p
        return None
