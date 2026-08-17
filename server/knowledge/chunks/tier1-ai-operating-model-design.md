---
domain: ai-operating-model
tier: 1
tags: [AI, operating model, CoE, federated, hybrid, talent, governance, structure]
---

## AI Operating Model Design Overview

An AI operating model defines how an insurance carrier organizes people, processes, technology, and governance to develop, deploy, and sustain AI capabilities at scale. The operating model answers fundamental questions: where does AI talent sit, who decides which projects to pursue, how are models governed, and how does AI integrate with existing business operations.

The design must reflect the carrier's size, complexity, culture, strategic ambition, and current maturity. A regional mutual with $2 billion in premium requires a fundamentally different model than a global composite insurer writing $50 billion. Similarly, a carrier at AI maturity Level 2 needs a different structure than one at Level 4.

There is no single correct operating model; the optimal design evolves as the organization matures. Most carriers begin with centralized models for coordination efficiency and migrate toward hybrid or federated models as AI capability becomes embedded throughout the organization. The key is designing for evolution rather than permanence.

---

## Center of Excellence Model

The Center of Excellence (CoE) model concentrates AI talent and capabilities in a single centralized team that serves all business units. The CoE owns the AI platform, employs data scientists and ML engineers, manages the use case portfolio, and deploys models into business unit operations. Business units are consumers of AI services.

Advantages include efficient use of scarce AI talent, consistent methodology and tooling, easier governance and standards enforcement, and clear accountability. The CoE can build deep technical expertise and create reusable components that benefit multiple business lines.

Disadvantages emerge as scale increases. A centralized team can become a bottleneck, with business units queuing for attention. Distance from business context means the CoE may build technically elegant solutions that miss operational nuances. Business units may view the CoE as unresponsive or disconnected. Typical CoE size at scale ranges from 30-80 people for a mid-size carrier, though many start with 8-15.

---

## Federated Model

In a federated model, AI teams are embedded directly within each business unit (claims AI team, underwriting AI team, distribution AI team). Each team reports to the business unit leader and is funded by the business unit budget. A lightweight central function may set standards and manage shared infrastructure but has no authority over business unit AI activities.

This model maximizes business context and responsiveness. Embedded teams understand their domain deeply, respond to business priorities directly, and can iterate rapidly without cross-functional coordination overhead. Business units feel ownership over their AI capabilities.

The trade-offs include talent fragmentation (spreading scarce AI engineers across many small teams), methodology inconsistency, duplicated infrastructure investment, and governance complexity. A federated model also creates risk that business units develop incompatible approaches, making enterprise-level initiatives (like a unified customer view) difficult. This model works best for large carriers with mature AI capabilities where each business unit has sufficient scale to support a viable team (typically 8+ people per embedded team).

---

## Hybrid Model

The hybrid model combines a central AI function with embedded practitioners in business units. The central team owns the platform, sets standards, manages the most complex cross-functional use cases, and provides specialized expertise (MLOps, advanced modeling techniques). Embedded practitioners in business units handle domain-specific model development and serve as the interface between central capabilities and business needs.

This model attempts to capture the benefits of both centralized and federated approaches: coordination efficiency and standards consistency from the center, business context and responsiveness from the embedded teams. The embedded practitioners maintain dual reporting relationships (solid line to business, dotted line to central AI function, or vice versa).

Success requires clear delineation of responsibilities between central and embedded teams, strong relationship management, and a collaboration culture. Common failure modes include turf battles over project ownership, unclear escalation paths, and embedded practitioners becoming isolated from the central team's technical community. The hybrid model is the most common target state for mid-to-large carriers.

---

## Talent Model Options

Insurance carriers have four primary approaches to AI talent: build (hire and develop internal capability), buy (acquire companies with AI talent), partner (strategic relationships with AI vendors and consultancies), and outsource (contract specific AI development to external firms). Most carriers use a combination.

Build is essential for long-term competitive advantage but slow and expensive. Insurance is not a natural destination for top AI talent, so carriers must compete aggressively on compensation, interesting problems, and culture. Building internal capability also requires investment in training infrastructure, career paths, and technical leadership.

Buy (acqui-hires or company acquisitions) provides rapid capability injection but creates integration challenges and retention risk. Partner models (strategic vendor relationships) provide access to specialized capabilities without the overhead of building everything internally. Outsource works for well-defined, bounded projects but creates dependency and limits internal learning. The optimal mix depends on which capabilities are strategic (build/buy) versus commodity (partner/outsource).

---

## AI Governance Structure

AI governance in insurance operates at three levels: strategic (steering committee setting direction and approving major investments), tactical (review boards approving model deployments and monitoring performance), and operational (day-to-day processes for model development, testing, and maintenance).

The steering committee typically includes the CIO/CTO, heads of major business units, Chief Risk Officer, Chief Actuary, and General Counsel. It meets quarterly to review the AI portfolio, approve significant investments, resolve cross-functional conflicts, and assess enterprise AI risk. Decisions include which use cases to fund, when to scale pilots, and how to respond to regulatory developments.

Model review boards operate at a tactical level, reviewing individual models before production deployment and periodically thereafter. Composition includes model validators, business domain experts, compliance representatives, and technology architects. The board assesses model methodology, performance, fairness, explainability, and operational readiness. Review rigor is proportional to model risk tier.

---

## Roles and Responsibilities in AI Organizations

The Chief Data Officer (CDO) or Chief Analytics Officer (CAO) typically leads the AI function, responsible for strategy, talent, and delivery. Reporting to the CDO/CAO are functional leaders for data science, ML engineering, data engineering, and AI product management. Each function has distinct skills and career paths.

Data scientists design experiments, build models, and validate performance. ML engineers productionize models, build serving infrastructure, and manage MLOps platforms. Data engineers create and maintain data pipelines, feature stores, and data quality frameworks. AI product managers translate business problems into AI requirements, manage stakeholders, and define success metrics.

Additional specialized roles include model validators (independent review of model methodology and performance), AI ethicists (fairness assessment and responsible AI practices), data stewards (data quality ownership), and AI trainers (domain experts who label data and provide feedback). The exact configuration depends on organizational size and maturity.

---

## Decision Rights Framework

A decision rights framework clarifies who can approve what in the AI organization, preventing both bottlenecks (too much escalation) and unmanaged risk (insufficient oversight). The framework defines authority levels for decisions including use case selection, model methodology, production deployment, model retirement, data access, and vendor selection.

A tiered approach works well: low-risk models (internal productivity tools, non-customer-facing analytics) can be approved by the AI team lead. Medium-risk models (influencing human decisions about customers) require model review board approval. High-risk models (autonomous customer-facing decisions, pricing, coverage determinations) require steering committee awareness and enhanced validation.

The framework should also address operational decisions: who can override a model recommendation, who approves retraining with new data, who decides when a model's performance degradation requires intervention, and who communicates with regulators about model changes. Clear decision rights reduce friction while maintaining appropriate governance.

---

## Funding Models for AI

How AI is funded significantly influences what gets built and how the AI function is perceived by the business. Common models include central funding (AI budget allocated at enterprise level, projects selected by priority regardless of business unit), business unit funding (each BU budgets its own AI projects and "buys" from central), chargeback (central team's costs allocated proportionally to consuming business units), and hybrid models.

Central funding works well early in AI maturity when building foundational capabilities that benefit the entire enterprise. It avoids the problem of no single business unit willing to fund shared infrastructure. However, it can lead to projects disconnected from business needs if governance is weak.

Business unit funding creates direct accountability and ensures projects address real business problems. However, it leads to underinvestment in shared infrastructure (no single BU wants to fund the feature store that benefits everyone) and can fragment the AI portfolio. The most effective mature model is typically a hybrid: central funding for platform and cross-functional initiatives, business unit funding for domain-specific use cases, with clear allocation of shared costs.

---

## Vendor Management for AI

Insurance carriers increasingly rely on AI vendors for specialized capabilities (fraud detection networks, computer vision for claims, conversational AI platforms). Effective vendor management requires clear strategy about which AI capabilities are core (build internally for competitive differentiation) versus commodity (source from vendors for speed and cost efficiency).

Vendor evaluation must go beyond standard IT procurement to assess AI-specific factors: model explainability and auditability, training data provenance, model performance on insurance-specific benchmarks, integration with carrier data infrastructure, bias testing methodology, and the vendor's model update and versioning processes.

Ongoing vendor management includes regular model performance reviews against SLAs, monitoring for model drift, managing version upgrades, ensuring continued regulatory compliance, and maintaining exit strategies. The carrier must retain sufficient internal expertise to evaluate vendor model quality, challenge vendor claims, and manage the overall AI architecture even when individual components are sourced externally.

---

## Measuring AI Team Effectiveness

AI team effectiveness requires measurement beyond traditional IT metrics. Relevant dimensions include delivery velocity (time from use case identification to production deployment), portfolio value (aggregate business impact of deployed models), model health (performance maintenance, drift frequency, retraining cadence), reusability (shared components, feature reuse across models), and talent health (retention, skill growth, engagement).

Delivery velocity should improve over time as the platform matures and patterns become reusable. Early projects may take 9-12 months; at maturity, similar-complexity projects should deploy in 3-4 months using established infrastructure and methodologies.

Avoid measuring AI teams solely on number of models deployed. A team deploying many low-impact models is less valuable than one deploying fewer high-impact models. Value-weighted metrics (total annual business impact divided by team cost) provide better signal, though attribution challenges make precise calculation difficult.

---

## Scaling AI Teams

Scaling AI teams in insurance requires navigating a talent market where insurance competes against technology companies, financial services, and consulting firms for the same scarce skills. Successful scaling strategies include: building from adjacent internal talent (actuaries into data scientists, software engineers into ML engineers), university partnerships with rotational programs, competitive compensation with insurance-specific value propositions (meaningful work, work-life balance, mission), and geographic strategy (establishing AI hubs in talent-rich locations).

Team scaling should follow demand rather than lead it. Hiring ahead of a clear use case pipeline creates retention risk as talented people leave if they lack interesting work. A useful ratio is approximately one data scientist per two production models in steady state, plus ML engineers for platform work.

Organizational design matters as much as headcount. Cross-functional pods (data scientist, ML engineer, data engineer, product manager) aligned to business domains tend to outperform functional silos where all data scientists sit together without dedicated engineering support.

---

## Reporting Structure Options

Where the AI function reports in the organizational hierarchy signals its strategic importance and influences its effectiveness. Common reporting structures include: reporting to the CIO/CTO (emphasizes technical capability, risks disconnection from business), reporting to a business unit head (ensures relevance to one area but limits enterprise view), reporting to the COO (emphasizes operational transformation), or reporting directly to the CEO (signals strategic priority).

The most effective structure for AI at scale is a dedicated C-level role (CDO or CAO) reporting to the CEO or COO, with a matrix relationship to business unit leaders. This provides sufficient organizational authority to drive cross-functional change, attract senior talent, and maintain enterprise perspective while staying connected to business operations.

Regardless of reporting structure, the AI leader needs three things: direct access to the most senior business strategy conversations, budget authority sufficient for multi-year platform investments, and credibility with both technology and business leadership. Without all three, the AI function becomes either a disconnected technology lab or a subservient support function unable to drive transformation.

---

## Operating Model Evolution and Maturity

The AI operating model should be designed for evolution, with explicit triggers for structural changes. At maturity Level 1-2, a small centralized team (5-15 people) with dotted-line relationships to interested business units is appropriate. At Level 3, the team scales (30-60 people) with embedded practitioners in business units and formal governance.

At Level 4, the model shifts toward a platform and enablement orientation where the central team provides infrastructure, tools, and standards while business units increasingly develop their own models using self-service platforms. The central team focuses on the hardest problems, platform capabilities, and governance.

Each transition is disruptive and requires deliberate change management. Shifting from centralized to hybrid means relinquishing some central control. Shifting toward federated means accepting some inconsistency in exchange for speed and business ownership. The key is recognizing when the current model has become a constraint and having the organizational courage to evolve.
