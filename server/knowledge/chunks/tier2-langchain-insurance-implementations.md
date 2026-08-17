---
domain: langchain-insurance-implementations
tier: 2
tags: [LangChain, LangGraph, RAG, chatbot, agent, Bedrock, insurance, open-source]
---

## ClaimCompanion — Insurance QnA Chatbot (LangChain RAG + Agentic)

Source: https://github.com/shudhanshurp/ClaimCompanion-Insurance-QnA-Chatbot

Full working reference implementation of an insurance Q&A chatbot using LangChain with agentic architecture: (1) Classifier agent — determines user intent (claim inquiry, policy question, coverage check, general FAQ). (2) Sentiment agent — analyzes user tone to adjust response style (empathetic for frustrated claimants, informative for routine queries). (3) Grounded response generation — RAG retrieval from PDF policy documents ensures answers cite actual policy language. (4) Streamlit UI — web interface for interactive policy Q&A. Architecture: PDF ingestion → chunking → vector store → retrieval → LLM generation with citation. Key patterns for insurance: intent classification before retrieval improves accuracy (claim-related queries retrieve from claims knowledge, policy queries from policy documents). The multi-agent approach mirrors how a real insurance contact center routes calls — initial triage, then specialist handling.

---

## Insurance-RAG-Chatbot "IVA" (LangChain + AWS Bedrock + Docker)

Source: https://github.com/arpan65/Insurance-RAG-Chatbot

End-to-end cloud-deployable insurance RAG chatbot using AWS Bedrock as the LLM backend. Architecture: (1) S3 ingestion — insurance documents uploaded to S3 bucket trigger automated processing. (2) Vectorization — documents chunked and embedded using Bedrock Titan embeddings. (3) Vector store — Amazon OpenSearch Serverless for similarity search. (4) LLM — AWS Bedrock (Claude or Titan) for generation. (5) Docker containerization — full deployment package with docker-compose. Key relevance: demonstrates a production-grade architecture pattern directly applicable to carriers using AWS (common in insurance — Guidewire Cloud runs on AWS). The Bedrock integration is directly analogous to the PwC shared services endpoint pattern (both provide managed Claude access). Implementation lesson: separate document processing (batch, async) from query handling (real-time, sync) for cost optimization.

---

## Insurance Documents QA Chatbot (LangChain + LlamaIndex + ChromaDB)

Source: https://github.com/SandeepGitGuy/Insurance_Documents_QA_Chatbot_RAG_LlamaIndex_LangChain

Dual-path retrieval architecture combining document RAG with web search for comprehensive insurance Q&A: (1) Document RAG path — retrieves from indexed insurance documents (policies, guidelines, manuals) for carrier-specific questions. (2) Web search path — queries external sources for general insurance knowledge, regulatory updates, or industry context. (3) Dynamic tool selection — the agent decides which retrieval path (or combination) best answers each query. (4) ChromaDB vector store — lightweight, open-source vector database for document embeddings. Pattern value for Guidewire implementations: this dual-path approach maps to a common need — answer Guidewire-specific configuration questions from internal documentation while falling back to general insurance knowledge for conceptual questions. The router pattern prevents the system from hallucinating internal details when the answer isn't in the indexed documents.

---

## LangChain-RAG-Agent-Chatbot (ReAct Agent Pattern)

Source: https://github.com/riolaf05/langchain-rag-agent-chatbot

Reference implementation for agent-type selection in LangChain insurance applications: (1) Function-calling agents — structured tool invocation, best for well-defined operations (lookup policy, check claim status). (2) Tools-based agents — dynamic tool selection from a toolkit, best for multi-step workflows. (3) ReAct agents — think-act-observe loops, best for complex reasoning tasks. (4) XML-style reasoning — noted that Claude performs particularly well with XML-structured reasoning prompts. Key insight for insurance: different query types benefit from different agent architectures. Simple factual lookups (policy number, claim status) → function calling. Multi-step research (coverage analysis across policy + endorsements + exclusions) → ReAct with multiple retrieval tools. Complex determination (liability analysis considering multiple parties and jurisdictions) → chain-of-thought with explicit reasoning steps.

---

## LangChain Core and LangGraph — Framework Fundamentals

Source: https://github.com/langchain-ai/langchain

LangChain framework capabilities relevant to insurance AI: (1) `init_chat_model` — universal interface to multiple LLM providers (Anthropic Claude, OpenAI GPT, AWS Bedrock, Azure OpenAI). (2) LangGraph — graph-based agent workflow orchestration enabling: conditional branching (if claim > $100K → senior adjuster review path), parallel execution (simultaneously retrieve policy AND prior claims AND regulatory context), human-in-the-loop checkpoints (pause workflow for underwriter approval), and state persistence (save agent state for long-running claims investigations). (3) Structured output — force LLM responses into typed schemas matching system field requirements. (4) Memory management — conversation history handling for multi-turn insurance interactions (extended FNOL interviews, underwriting discussions). LangGraph's controllable workflows make it particularly suited to insurance where regulatory requirements mandate specific process steps and approval gates.

---

## LangSmith — Tracing and Observability for Insurance AI

Source: https://www.langchain.com/langsmith

LangSmith provides tracing, evaluation, and observability specifically designed for LLM applications: (1) Full trace capture — every LLM call, retrieval, tool invocation recorded with inputs/outputs. (2) Evaluation datasets — create test suites from production examples (real underwriting questions, actual claims inquiries). (3) A/B testing — compare different prompt versions, retrieval strategies, or model choices on the same evaluation set. (4) Prompt management — version-controlled prompts with deployment lifecycle. (5) Production monitoring — real-time dashboards of LLM performance (latency, cost, quality scores). For insurance compliance: LangSmith's complete audit trail satisfies regulatory requirements for documenting AI decision-making processes. Every coverage determination, underwriting recommendation, or claims triage decision can be traced back through the full reasoning chain, including what documents were retrieved and how the model interpreted them.

---

## LangChain Agent Chat UI — Reference Frontend

Source: https://docs.langchain.com/oss/python/langchain/ui

LangChain's reference UI scaffold for building chat-based AI interfaces in insurance applications. Key components: (1) Streaming response display — shows AI reasoning in real-time (important for complex insurance queries where users need to see the system "thinking"). (2) Source citation display — shows retrieved documents supporting each answer (critical for insurance credibility). (3) Multi-turn conversation management — maintains context across a claims investigation or underwriting discussion. (4) Tool invocation display — shows when the agent calls external tools (Guidewire API lookups, document retrieval, calculations). (5) Feedback collection — thumbs up/down on responses for continuous improvement. Application: this UI pattern serves as a template for building internal carrier tools — underwriting assistants, claims research tools, or agent-facing policy inquiry systems.

