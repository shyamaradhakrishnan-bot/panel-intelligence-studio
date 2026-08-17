---
domain: guidewire-qusar-agentic
tier: 2
tags: [guidewire, Qusar, agentic framework, AI Connect, MCP, Claude, LLM, automation]
---

## Qusar Release Overview and Positioning

Guidewire's Qusar release represents the platform's definitive shift toward AI-native insurance operations. Building on the cloud-first foundation established in previous releases (Hakuba, Innsbruck, Jasper, Kufri, Las Leñas), Qusar introduces agentic AI as a first-class capability embedded across ClaimCenter, PolicyCenter, and BillingCenter. The release positions Guidewire not merely as a system of record but as an orchestration layer where autonomous AI agents collaborate with human operators to process insurance transactions end-to-end.

Qusar's market positioning targets carriers who have completed their cloud migration and are ready to move beyond traditional rule-based automation. Guidewire frames the release around three pillars: agentic autonomy (AI agents that can take actions, not just recommend them), contextual intelligence (deep understanding of policy, claim, and customer context), and governed execution (enterprise-grade guardrails ensuring compliance and auditability). The release directly competes with best-of-breed point solutions by offering native AI capabilities that leverage Guidewire's proprietary data model without requiring complex integration.

---

## Agentic Framework Architecture

The Guidewire Agentic Framework is a purpose-built runtime environment for deploying autonomous AI agents within the InsuranceSuite ecosystem. The architecture follows a layered design: at the base sits the Guidewire Data Platform providing real-time access to policy, claims, billing, and customer data; above that, the Agent Runtime manages agent lifecycle, memory, and tool access; and at the top, individual agents execute domain-specific tasks using a combination of LLM reasoning and deterministic business rules.

Each agent operates within a defined scope (e.g., a single claim, a submission, a billing inquiry) and possesses a set of tools it can invoke—reading policy details, updating claim reserves, sending communications, or triggering workflows. The framework implements a ReAct-style reasoning loop where agents observe their environment, reason about next steps, take actions, and evaluate results. Crucially, the architecture supports multi-agent collaboration: a claims agent can delegate to a coverage-verification agent, which in turn consults a policy-interpretation agent, with each maintaining its own context window and tool permissions.

---

## AI Connect Platform

AI Connect is Guidewire's managed integration layer for connecting external AI services—large language models, specialized ML models, and third-party AI APIs—to the InsuranceSuite. Rather than requiring carriers to build custom integrations for each AI provider, AI Connect provides a standardized abstraction with built-in credential management, rate limiting, response caching, cost tracking, and failover routing. The platform supports multiple LLM providers simultaneously, enabling carriers to route different task types to different models based on cost, latency, and capability requirements.

AI Connect handles prompt management through a template registry where carriers define, version, and A/B test prompts without code deployments. It implements semantic caching to avoid redundant LLM calls for similar inputs, tracks token consumption and cost allocation by line of business, and provides observability dashboards showing latency percentiles, error rates, and quality metrics. The platform also manages model version transitions, allowing carriers to test new model versions against production traffic before full cutover.

---

## MCP Integration with Guidewire

Model Context Protocol (MCP) integration enables external AI agents and LLM-powered applications to interact with Guidewire's InsuranceSuite through a standardized, tool-based interface. Guidewire exposes its core operations—policy lookup, claim creation, reserve adjustment, document retrieval, workflow advancement—as MCP tools that any MCP-compatible client can discover and invoke. This transforms Guidewire from a closed system into a programmable platform accessible to the broader AI ecosystem.

The MCP server implementation sits alongside Guidewire's existing Cloud API (REST) and provides semantic descriptions of each tool, input schemas with insurance-specific validation, and structured output formats. For example, an MCP tool for "search_claims" accepts natural-language queries alongside structured filters, enabling an AI agent to find relevant claims without knowing the exact API query syntax. Authentication flows through Guidewire's existing OAuth infrastructure, and each MCP session carries the permissions of the authenticated user or service account, ensuring that AI agents cannot exceed their authorized access.

---

## Claude for Guidewire Capabilities

Claude for Guidewire is the productized integration between Anthropic's Claude models and the InsuranceSuite, delivered through AI Connect. The integration provides pre-built capabilities optimized for insurance workflows: policy document comprehension (parsing endorsements, exclusions, and coverage grants), claims narrative summarization, medical record analysis for injury claims, fraud indicator identification, and natural-language query answering over a carrier's book of business.

The implementation leverages Claude's extended context window to process complete claim files—including correspondence, adjuster notes, medical records, and policy documents—in a single inference call, eliminating the chunking and retrieval complexity that RAG-based approaches introduce. Claude for Guidewire includes insurance-specific system prompts that ground the model's responses in carrier-specific policy language and jurisdiction-specific regulations. Fine-tuned extraction schemas ensure outputs conform to Guidewire's data model, enabling direct commit of AI-generated insights to claim or policy records without manual transformation.

---

## Agentic Workflows in Claims and Underwriting

In claims, agentic workflows automate the end-to-end handling of low-complexity claims (auto glass, simple theft, straightforward property damage) from FNOL through settlement. The claims agent validates coverage, orders vendor services, reviews repair estimates against historical benchmarks, calculates settlement amounts, and issues payments—all without human intervention for claims meeting straight-through processing criteria. For complex claims, agents serve as intelligent assistants: pre-populating investigation plans, drafting reserve recommendations with supporting evidence, and monitoring subrogation opportunities.

In underwriting, agentic workflows transform submission handling by autonomously gathering supplemental data (loss runs, building valuations, fleet telematics), pre-scoring risks against appetite guidelines, identifying coverage gaps or over-insurance, and generating quote options with pricing rationale. The underwriting agent can negotiate within defined parameters—adjusting deductibles, sublimits, or endorsements—to find terms that satisfy both risk appetite and producer expectations. Human underwriters focus on complex accounts, relationship management, and exception handling while agents manage the transactional volume.

---

## Governance and Guardrails for Agentic Actions

Guidewire's agentic governance framework implements defense-in-depth controls ensuring AI agents operate within carrier-defined boundaries. The primary mechanism is the Action Policy Engine, where carriers define which actions agents may take autonomously, which require human approval, and which are prohibited entirely. Policies are defined per agent type, per line of business, and per transaction value threshold—for example, a claims agent might auto-approve payments under $5,000 but require adjuster approval above that threshold.

Every agent action is logged to an immutable audit trail capturing the agent's reasoning chain, the tools invoked, the data accessed, and the outcome produced. This audit trail satisfies regulatory requirements for explainability and enables carriers to demonstrate that AI-driven decisions have clear rationale. The framework includes circuit breakers that halt agent execution when anomaly detection identifies unusual patterns—sudden spikes in payment approvals, repeated access to sensitive data, or decisions that deviate significantly from historical human decisions. Carriers can configure escalation paths so that halted agents route to specific human reviewers with full context of the agent's reasoning up to the intervention point.

---

## Carrier Adoption Requirements

Carriers adopting Qusar's agentic capabilities must meet several foundational prerequisites. First, they must be running InsuranceSuite on Guidewire Cloud (self-managed deployments are not supported for agentic features). Second, their data must meet minimum quality thresholds—clean customer records, consistent coding of claim types and causes of loss, and digitized policy documents. Third, they need established AI governance frameworks including responsible AI policies, model risk management procedures, and defined human oversight structures.

From a technical standpoint, adoption requires configuring AI Connect with at least one LLM provider, defining action policies for each agent type, and completing a guided calibration period where agents run in shadow mode (recommending but not executing actions) to establish baseline performance metrics. Carriers must also designate AI Operations personnel responsible for monitoring agent performance, tuning action policies, and managing escalations. Guidewire recommends a phased rollout: starting with read-only agents (summarization, recommendation), progressing to write agents with human approval gates, and ultimately enabling autonomous execution for well-understood, bounded workflows.

---

## Qusar vs Prior Guidewire AI Capabilities

Previous Guidewire releases offered AI primarily through predictive analytics (scoring models for claim severity, litigation propensity, fraud likelihood) and Intelligent Document Processing (IDP) for structured data extraction. These capabilities were point solutions—isolated models producing scores or extracted fields that humans then acted upon. They required carriers to build their own ML pipelines, train custom models, and maintain prediction infrastructure.

Qusar fundamentally changes this paradigm by shifting from predictive AI (models that score) to agentic AI (systems that act). Rather than a fraud score that an SIU analyst must interpret and investigate, Qusar offers a fraud investigation agent that reviews the claim, identifies anomalies, gathers corroborating evidence, and drafts a referral recommendation. The shift is from "here's a number" to "here's a complete analysis with recommended action." Additionally, Qusar leverages foundation models (LLMs) rather than task-specific ML models, eliminating the need for carriers to collect training data and maintain custom models for each use case.

---

## Implementation Patterns

The recommended implementation pattern for Qusar agentic capabilities follows a "crawl-walk-run" methodology. In the crawl phase, carriers deploy read-only agents that observe transactions and generate insights without taking actions—claims summarization agents, underwriting pre-analysis agents, and customer service FAQ agents. This phase validates data quality, establishes performance baselines, and builds organizational comfort with AI-generated content.

The walk phase introduces agents with bounded write capabilities behind approval gates. A claims agent might draft a payment recommendation that an adjuster approves with one click, or an underwriting agent might generate a quote that an underwriter reviews before binding. The run phase enables full autonomy for defined transaction types meeting specific criteria—auto glass claims under $2,000, monoline BOP renewals with no material changes, or standard billing inquiries. Each phase includes defined success metrics (accuracy, cycle time reduction, customer satisfaction) that must be met before advancing. Implementation typically spans 12-18 months from initial deployment to meaningful autonomous processing.

---

## Security and Compliance Considerations

Agentic AI introduces novel security considerations beyond traditional application security. Agent prompt injection—where malicious input in claims descriptions or policy documents attempts to manipulate agent behavior—is mitigated through input sanitization, system prompt hardening, and output validation against expected schemas. The framework implements least-privilege access where each agent type receives only the minimum data access and action permissions required for its designated function.

Data residency and sovereignty requirements are addressed through AI Connect's routing capabilities, ensuring that data subject to jurisdictional restrictions is processed only by models deployed in compliant regions. For regulated lines, the framework supports complete model lineage tracking—documenting which model version, system prompt, and input context produced each decision. SOC 2 Type II and ISO 27001 controls extend to the agentic infrastructure, and penetration testing specifically targets agent manipulation vectors. Carriers in regulated markets (workers' compensation, auto in certain states) must ensure their agentic implementations comply with emerging AI regulations including Colorado's SB21-169, Connecticut's AI governance requirements, and anticipated NAIC model bulletins on AI in insurance.

---

## Roadmap and Future Capabilities

Guidewire's published roadmap for post-Qusar releases indicates deepening agentic capabilities across several vectors. Multi-modal agents capable of processing images (damage photos), audio (recorded statements), and video (surveillance footage) alongside text are planned for near-term releases. These agents will perform visual damage assessment, transcribe and analyze recorded statements, and cross-reference physical evidence with claim narratives.

Longer-term roadmap items include carrier-to-carrier agent communication for streamlined subrogation and reinsurance workflows, customer-facing agents that handle policy servicing through conversational interfaces, and predictive portfolio agents that continuously monitor book composition and recommend underwriting actions to optimize risk-adjusted returns. Guidewire has also signaled intent to create an Agent Marketplace where carriers and partners publish specialized agents (e.g., a marine cargo specialist agent, a cyber liability assessment agent) that other carriers can deploy within their environments, accelerating the ecosystem's collective AI capability.

---

## Agent Observability and Performance Monitoring

Qusar includes a dedicated Agent Operations Dashboard providing real-time visibility into agent behavior across the carrier's portfolio. Key metrics include agent throughput (transactions processed per hour), accuracy rates (measured against human review samples), escalation frequency, average reasoning chain length, and cost per transaction (combining compute, LLM tokens, and data enrichment fees). The dashboard surfaces anomalies automatically—agents that suddenly begin escalating more frequently, taking longer to reason, or producing outputs that diverge from historical patterns.

Performance monitoring extends to individual reasoning traces, allowing AI Operations teams to replay an agent's complete thought process for any transaction. This capability supports both debugging (why did the agent make an unexpected decision?) and continuous improvement (identifying common reasoning patterns that lead to suboptimal outcomes). Carriers can configure automated regression testing where agents are periodically re-evaluated against a curated set of historical transactions with known-good outcomes, ensuring that model updates or configuration changes don't degrade performance.
