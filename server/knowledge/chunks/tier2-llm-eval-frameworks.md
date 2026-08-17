---
domain: llm-eval-frameworks
tier: 2
tags: [evaluation, RAGAS, TruLens, DeepEval, hallucination, faithfulness, RAG metrics, LLM testing]
---

## RAGAS — RAG Assessment Framework

Source: https://github.com/explodinggradients/ragas

RAGAS (Retrieval Augmented Generation Assessment) provides ground-truth-free evaluation metrics for RAG systems. Core metrics: (1) Faithfulness — measures whether the generated answer is supported by the retrieved context (detects hallucination). (2) Answer Relevancy — measures whether the answer addresses the question asked. (3) Context Precision — measures whether retrieved passages are relevant to the question (precision of retrieval). (4) Context Recall — measures whether all information needed to answer is present in retrieved context. For insurance RAG evaluation: faithfulness is critical (answers about coverage must be grounded in actual policy language), context precision matters for efficiency (irrelevant chunks waste context window), and context recall catches dangerous gaps (missing an exclusion that applies). RAGAS is lightweight, integrates with LangChain/LlamaIndex, and runs without human-labeled ground truth — making it ideal as a first evaluation layer for Guidewire-integrated RAG systems.

---

## TruLens — Feedback Functions and RAG Triad

Source: https://github.com/truera/trulens

TruLens provides feedback functions with OpenTelemetry tracing for RAG system evaluation. Core framework: the RAG Triad of (1) Context Relevance — is the retrieved context relevant to the input query? (2) Answer Relevance — does the generated answer address the query? (3) Groundedness — is the answer supported by the retrieved context? Additional capabilities: (1) Full OpenTelemetry integration for production observability. (2) Custom feedback functions — define domain-specific evaluators (e.g., "does the answer cite a valid policy section number?"). (3) Human feedback collection for calibration. (4) Cost tracking per evaluation. Insurance application: TruLens is particularly valuable for production monitoring — once a RAG system is deployed for underwriting or claims support, continuous evaluation catches drift (model degradation as documents update, new policy forms not yet indexed). The tracing capability helps debug retrieval failures when an adjuster reports an incorrect coverage determination.

---

## DeepEval (Confident AI) — Pytest-Style LLM Testing

Source: https://github.com/confident-ai/deepeval

DeepEval provides pytest-style unit testing for LLM applications with 50+ metrics. Key capabilities: (1) RAG-specific metrics — faithfulness, contextual relevancy, answer correctness. (2) Agent evaluation — tool selection accuracy, multi-turn coherence, task completion. (3) MCP evaluation — measures whether AI agents correctly invoke tools and interpret results. (4) Safety metrics — toxicity, bias, PII leakage detection. (5) Custom metrics — define insurance-specific evaluators (e.g., "does the response correctly identify the applicable deductible?"). (6) CI/CD integration — run eval suites on every code change to catch regressions. For P&C insurance: build test cases from real defect tickets (e.g., "claim was incorrectly denied because AI missed an endorsement") and verify the system handles them correctly. DeepEval's agent metrics are especially relevant for evaluating Guidewire MCP-connected AI agents that must select the right API call and interpret complex system responses.

---

## RAGAS vs TruLens vs DeepEval — Framework Comparison (Atlan 2026)

Source: https://atlan.com/know/llm-evaluation-frameworks-compared/

Comparison of leading LLM evaluation frameworks (2026): RAGAS — best for: lightweight RAG evaluation without ground truth; weakest at: production monitoring, agent evaluation. Ideal use: research prototyping, initial quality gates. TruLens — best for: production observability with OpenTelemetry integration; weakest at: offline batch evaluation at scale. Ideal use: deployed systems requiring continuous monitoring. DeepEval — best for: comprehensive testing in CI/CD pipelines; weakest at: real-time production monitoring. Ideal use: development teams wanting test-driven AI development. Recommendation for insurance: use RAGAS during development (fast feedback), DeepEval in CI/CD (regression prevention), TruLens in production (drift detection). All three support custom metrics essential for insurance-specific validation (coverage accuracy, regulatory compliance, citation correctness).

---

## RAG Evaluation Tools Landscape (Iguazio, Deepchecks, Inference.net)

Source: https://www.iguazio.com/blog/best-rag-evaluation-tools/ | https://deepchecks.com/best-rag-evaluation-tools/ | https://inference.net/content/llm-evaluation-tools-comparison/

Extended RAG evaluation tool landscape (2026): (1) LlamaIndex evaluation modules — built-in evaluators for LlamaIndex RAG pipelines (pairwise comparison, faithfulness, relevancy). (2) Promptfoo — security and adversarial testing for LLM applications (prompt injection resistance, jailbreak detection). (3) LangFuse — open-source LLM observability with prompt management and A/B testing. (4) Phoenix (Arize AI) — LLM observability focused on embedding drift detection and retrieval quality monitoring. (5) LangSmith — LangChain's native tracing/evaluation platform. Cost tiers: $0 open-source stack (RAGAS + DeepEval + LangFuse) through mid-tier ($500-2000/mo for managed platforms) to enterprise ($10K+/mo for full observability suites). For insurance budget planning: start with open-source tools, invest in managed platforms only when production RAG volume justifies observability spend.

---

## EleutherAI lm-evaluation-harness — Base Model Benchmarking

Source: https://github.com/EleutherAI/lm-evaluation-harness

EleutherAI's lm-evaluation-harness provides a standardized benchmark framework with 60+ evaluation tasks for base language model assessment. Insurance relevance: before deploying any LLM (Claude, GPT, Llama, Mistral) for insurance tasks, run baseline benchmarks to validate: (1) Reading comprehension (policy language understanding). (2) Logical reasoning (coverage determination requires multi-step logic). (3) Numerical reasoning (reserve calculations, limit/deductible arithmetic). (4) Long-context handling (commercial policies can exceed 100 pages). (5) Instruction following (structured output generation for system integration). The harness enables apples-to-apples model comparison — critical when evaluating which foundation model to use for insurance-specific fine-tuning or RAG deployment. Note: general benchmarks don't substitute for insurance-specific evaluation, but they establish a baseline capability floor.

---

## HaluEval — Hallucination Benchmark

Source: https://www.emergentmind.com/topics/halueval

HaluEval provides reference dataset structure for building hallucination detection benchmarks. Insurance application: build a custom "does the answer hallucinate a Guidewire field?" test set using the HaluEval methodology. Approach: (1) Collect real questions about Guidewire configuration (data dictionary fields, business rules, API endpoints). (2) Generate correct answers grounded in actual documentation. (3) Generate plausible-but-incorrect hallucinated answers (wrong field names, non-existent API endpoints, incorrect business rule logic). (4) Train/evaluate detection models to distinguish grounded vs. hallucinated responses. Critical for insurance: a hallucinated policy term, coverage grant, or system field name can lead to incorrect claim payments, coverage disputes, or system integration failures. The HaluEval framework provides the methodology to systematically test for and mitigate this risk in insurance AI deployments.

---

## Awesome-AI-Evaluations-Tools (Community Curated List)

Source: https://github.com/danielrosehill/Awesome-AI-Evaluations-Tools

Meta-list of AI evaluation and observability tools covering: (1) RAG-specific evaluators (RAGAS, TruLens, DeepEval). (2) Agentic AI evaluators (AgentBench, GAIA, SWE-bench). (3) MCP-specific evaluators — emerging tools that assess whether AI agents correctly discover, invoke, and interpret MCP tool responses. (4) Safety/alignment evaluators (Anthropic's HHH, Constitutional AI metrics). (5) Domain-specific benchmarks (legal, medical, financial — closest analogues for insurance). (6) Observability platforms (Weights & Biases, Neptune, MLflow for experiment tracking). For P&C insurance practitioners: no insurance-specific eval benchmark exists publicly yet (as of 2026). The highest-value approach is to build a small gold Q&A set from your own Guidewire defect tickets, data dictionary fields, and coverage scenarios, then run established frameworks (RAGAS faithfulness + DeepEval contextual-recall) against your RAG system's retrieval output.

---

## Practical LLM Evaluation Strategy for P&C Insurance

Building an insurance-specific evaluation framework since no public P&C benchmark exists: (1) Gold Q&A set creation — extract questions from real scenarios: "Is water damage from a burst pipe covered under HO-3?" with ground-truth answers citing specific policy provisions. (2) Guidewire-specific test cases — "What field stores the claim loss date in ClaimCenter?" with correct answer from data dictionary. (3) Multi-turn evaluation — test conversational flows (underwriting interview, claims investigation) for coherence and accuracy across turns. (4) Adversarial testing — attempt to get the system to hallucinate non-existent coverages, invent policy provisions, or cite incorrect Guidewire API endpoints. (5) Metrics to track: faithfulness (are answers grounded in retrieved documents?), coverage accuracy (do coverage determinations match expert adjuster decisions?), field accuracy (do Guidewire field references map to actual system fields?), regulatory compliance (do outputs respect state-specific requirements?). Run these evaluations on every RAG index rebuild and model update.

