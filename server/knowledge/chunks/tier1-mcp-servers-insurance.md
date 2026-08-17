---
domain: mcp-servers-insurance
tier: 1
tags: [MCP, Model Context Protocol, Guidewire, agentic, API, governance, Claude, tools]
---

## Guidewire MCP for Claude — Community Carrier-Native MCP Server

Source: https://gist.githubusercontent.com/jeremylongshore/7f2718520f8a2a392866d99dfa4038bb/raw/7122c0279c9b5710a503e5aabd252ed62f049be8/0-guidewire-mcp-for-claude-one-pager-and-operator-audit.md

Community-built MCP server that exposes Guidewire InsuranceSuite as carrier-vocabulary tools for Claude. Key innovation: uses insurance domain language instead of raw API verbs. Example tools: `find-submissions-waiting-on-me` (not `GET /pc/submissions?status=pending&assignedTo=current`), `get-claim-summary` (not `GET /cc/claims/{id}/notes + /activities + /exposures`). Governance harness follows six-step lifecycle: (1) Plan — AI proposes actions in natural language. (2) Policy — system validates against carrier rules and permissions. (3) Approval — human approves high-risk actions (payments, coverage changes). (4) Execute — MCP tools invoke Guidewire APIs. (5) Audit — all actions logged with full context (who requested, what was approved, what executed). (6) Rollback — automated reversal capability for erroneous actions. This is the directly relevant blueprint for production Guidewire AI integration — it solves the "how do you let AI agents safely interact with core insurance systems?" problem.

---

## Start AI Tools — Guidewire MCP v0.1.0 Blueprint

Source: https://startaitools.com/posts/guidewire-mcp-v0-1-0-foundation-ship/

Build log for Guidewire MCP v0.1.0 foundation release. Architecture: 6 foundation packages — (1) Core MCP protocol handler (JSON-RPC 2.0 server). (2) Guidewire REST API client (handles auth, pagination, error mapping). (3) PolicyCenter tools (5 read-only operations: search policies, get policy details, list submissions, get submission details, check policy status). (4) ClaimCenter tools (planned for v0.2). (5) BillingCenter tools (planned for v0.3). (6) Shared data models (TypeScript types matching Guidewire's REST API response schemas). Claude Code plugin manifest enables the MCP server to be used directly from Claude's development environment. Key design decisions: read-only in v0.1 (safe exploration), typed responses matching Guidewire schemas, comprehensive error handling with insurance-specific error messages ("Policy not found in the effective date range" vs. generic "404").

---

## BalaMani-proj/mcp — Guidewire Swagger to MCP Tools

Source: https://github.com/BalaMani-proj/mcp

Automated tool that loads a Guidewire REST Swagger/OpenAPI specification and auto-registers all endpoints as MCP tools. Practical pattern: (1) Input: Guidewire's published OpenAPI spec (available for PolicyCenter, ClaimCenter, BillingCenter Cloud APIs). (2) Processing: parses each endpoint's path, parameters, request/response schemas. (3) Output: MCP tool definitions with names derived from operation IDs, parameter schemas from OpenAPI params, and response type descriptions. (4) Runtime: proxies MCP tool calls to actual Guidewire REST endpoints with proper authentication. Value: turns your entire Guidewire data dictionary into AI-callable tools without hand-coding each one. Limitation: auto-generated tools lack domain context (doesn't know that "effectiveDate" relates to policy term, not claim date) — may need manual annotation for complex operations.

---

## Guidewire Qusar — Official Agentic Framework + MCP Servers

Source: https://www.guidewire.com/products/technology/guidewire-cloud-platform-releases

Guidewire's vendor-official Agentic Framework (Qusar release) provides native MCP server capabilities: (1) Agentic Framework — built-in orchestration layer for multi-step AI workflows within InsuranceSuite. (2) Agent Studio — low-code visual builder for creating AI agents that interact with PolicyCenter, ClaimCenter, BillingCenter without custom development. (3) Native core-system access — agents have direct access to business rules, workflow states, and data objects (not just REST APIs). (4) Developer Assistant — AI agent that understands Guidewire's Gosu language, PCF page configuration, and business rule syntax to help developers build and debug. (5) Builder Assistant — business analyst-facing AI that translates requirements into Guidewire configuration changes. (6) Pre-built agent templates — common insurance workflows (FNOL intake, renewal processing, billing inquiry resolution) available as starting points. This is Guidewire's answer to the question "how should carriers adopt agentic AI?" — through native platform integration rather than external orchestration layers.

---

## BriteCore — What Is an MCP Server and Why Should P&C Insurers Care?

Source: https://www.britecore.com/resources/what-is-an-mcp-server-and-why-should-p-c-insurers-care

Plain-language MCP primer for P&C carrier audiences. Key explanations: (1) MCP (Model Context Protocol) standardizes how AI models discover and use external tools/data — like a "USB port for AI applications." (2) For insurers: MCP enables AI assistants to directly query policy systems, claims databases, and billing platforms through standardized interfaces. (3) Benefits over custom API integrations: standardized discovery (AI can learn what's available), consistent error handling, built-in security model, vendor-agnostic (works with Claude, GPT, open-source models). (4) Implementation path: expose existing REST APIs as MCP tools with descriptive schemas so AI models understand what each operation does and when to use it. (5) Competitive advantage: carriers with MCP-enabled systems can adopt new AI capabilities faster (plug in new AI model → it immediately discovers and uses existing tools). The article positions MCP as critical infrastructure for AI-first insurance operations.

---

## Arcade.dev — MCP for InsurTech: Secure Multi-User AI Auth

Source: https://www.arcade.dev/blog/enterprise-mcp-guide-for-insurtech/

Authorization and governance patterns for MCP agents acting across policy/billing/claims systems on behalf of users. Key patterns: (1) Delegated authorization — AI agent acts with the permissions of the requesting user (adjuster can only access their assigned claims, not all claims). (2) Scope limitation — MCP tools expose only the operations appropriate for each user role (agents can quote but not bind, adjusters can set reserves but not issue payments above threshold). (3) Audit trail — every MCP tool invocation logged with: requesting user, AI agent identity, tool called, parameters passed, result returned, timestamp. (4) Consent management — explicit user approval before AI performs sensitive operations (payment, coverage change, non-renewal). (5) Token-based authentication flow — OAuth 2.0 integration between MCP server and Guidewire/core system. Critical for production: any AI system that writes back to Guidewire (creates activities, updates reserves, issues payments) must implement these governance patterns to satisfy regulatory requirements and internal audit.

---

## Root Platform — MCP: The Future of Insurance Distribution?

Source: https://rootplatform.com/blog/model-context-protocol-insurance

Distribution and embedded insurance perspective on MCP in insurance. Key concept: MCP enables natural language interfaces for insurance operations — "get me a quote for a 2024 Toyota Camry in Austin TX" becomes a tool call to a rating engine. Applications: (1) Voice assistant integration — Alexa/Siri/Google Home can invoke insurance MCP tools for policy service. (2) Embedded insurance — partner platforms (car dealers, real estate apps, e-commerce) use MCP to offer instant quotes without building custom insurance integrations. (3) Agent desktop — insurance agents interact with core systems through natural language rather than navigating complex UI workflows. (4) Customer self-service — policyholders ask questions and make changes through conversational AI backed by MCP tools. (5) Broker platforms — wholesale brokers use MCP-enabled AI to simultaneously query multiple carrier systems for competitive quotes.

---

## Winsurtech — Model Context Protocol (FastAPI Example)

Source: https://winsurtech.com/blog/model-context-protocol/

Minimal working code example of an insurance MCP server built with FastAPI. Key implementation: `get_policy_summary(policy_number)` MCP tool that accepts a policy number, queries a backend system, and returns structured policy information (policyholder name, coverage limits, premium, effective dates, status). Architecture: (1) FastAPI server implements MCP JSON-RPC protocol. (2) Tool definitions specify parameter schemas and return types. (3) Backend integration connects to policy admin database/API. (4) Response formatting presents data in AI-consumable structure. Code pattern demonstrates: tool registration, parameter validation, error handling (policy not found, system unavailable), and response formatting. Starting point for building custom MCP servers over any insurance system — the pattern generalizes from policy lookup to claims lookup, billing inquiry, underwriting rule checking, etc.

---

## Official MCP Specification

Source: https://modelcontextprotocol.io/specification/2025-11-25

Canonical Model Context Protocol specification. Core elements: (1) Transport — JSON-RPC 2.0 over stdio, SSE, or WebSocket. (2) Resources — read-only data sources the AI can access (documents, database records, file contents). (3) Tools — callable operations the AI can invoke (create claim, update policy, send communication). (4) Prompts — reusable prompt templates the server provides. (5) Security model — capability-based access control, server declares what it offers, client (AI) requests what it needs. (6) Trust model — client trusts server (server is part of the application), server controls what the AI can access. Insurance implications: the specification's security model maps well to insurance requirements — carriers can expose only appropriate operations, enforce read vs. write permissions, and maintain audit trails. The resource/tool distinction maps to insurance: resources = policy documents, claim files (read); tools = create FNOL, issue payment, change coverage (write/mutate).

---

## Anthropic MCP Servers — Official Reference Implementations

Source: https://github.com/modelcontextprotocol/servers

Anthropic's official MCP server implementations providing patterns for custom insurance servers: (1) Filesystem server — read/write local files (pattern for document management). (2) Fetch server — HTTP requests to external APIs (pattern for third-party data enrichment). (3) GitHub server — repository operations (pattern for version-controlled configuration). (4) Postgres server — database queries (pattern for direct database access to policy/claims data). (5) Brave Search server — web search (pattern for external research augmentation). Implementation patterns transferable to Guidewire: authentication handling, error propagation, streaming responses for large result sets, tool description best practices (clear names, comprehensive parameter descriptions, examples). Each server demonstrates proper MCP lifecycle management: initialization, capability negotiation, tool registration, request handling, and graceful shutdown.

---

## Awesome MCP Servers — Community Curated Catalog

Source: https://github.com/punkpeye/awesome-mcp-servers

Comprehensive community-maintained catalog of MCP server implementations. Categories relevant to insurance: (1) REST/API servers — generic patterns for wrapping any REST API as MCP tools (directly applicable to Guidewire Cloud APIs). (2) Database servers — SQL and NoSQL connectors (applicable to insurance data warehouses, reporting databases). (3) Document servers — PDF, Word, spreadsheet processing (applicable to policy documents, ACORD forms, loss runs). (4) Communication servers — email, Slack, Teams integration (applicable to carrier communication workflows). (5) Workflow/BPM servers — task management, approval routing (applicable to underwriting referrals, claims authority levels). Search terms for insurance-relevant entries: "insurance," "REST," "Swagger," "database," "document," "PDF," "workflow." The catalog provides tested, production-ready patterns that can be adapted for insurance-specific MCP server development.

