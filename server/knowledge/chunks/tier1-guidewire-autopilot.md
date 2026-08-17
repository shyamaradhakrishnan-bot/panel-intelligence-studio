---
domain: guidewire-autopilot
tier: 1
tags: [guidewire, autopilot, claims automation, STP, AI decisioning, ClaimCenter, touchless claims]
---

## Guidewire Autopilot — Product Overview

Guidewire Autopilot is ClaimCenter's embedded automation engine that enables carriers to configure touchless and low-touch claims processing workflows. Autopilot evaluates incoming claims against carrier-defined rules and machine learning models to determine which claims can be processed without human adjuster intervention. The product operates within ClaimCenter's existing security, audit, and compliance framework, ensuring all automated decisions are logged and traceable. Autopilot is not a standalone product — it is a capability layer within ClaimCenter Cloud that carriers activate and configure progressively.

---

## Autopilot Claims Eligibility Engine

The eligibility engine evaluates each claim at FNOL against a configurable set of criteria to determine automation candidacy. Typical eligibility factors include: claim type (auto physical damage, property, glass-only), loss amount thresholds, coverage verification status, claimant history (prior claims frequency, fraud indicators), policy standing (active, paid-to-date), and complexity signals (multi-vehicle, injury involvement, litigation flags). Carriers define eligibility tiers — fully automated (no human touch), semi-automated (human review at decision points), and manual (routed to adjuster queue). The engine runs synchronously at FNOL creation, producing an automation score and routing recommendation within milliseconds.

---

## Straight-Through Processing (STP) Workflow

When Autopilot determines a claim is STP-eligible, the system executes a pre-configured workflow: (1) validates coverage against PolicyCenter data, (2) sets initial reserves based on historical patterns and declared loss amount, (3) requests supporting documentation from the claimant via digital channels, (4) upon document receipt, runs damage estimation (photo AI for auto, contractor estimates for property), (5) calculates settlement amount within carrier authority limits, (6) issues payment through BillingCenter integration. The entire workflow can complete in minutes for simple claims (windshield replacement, minor property damage) versus the traditional 15-30 day adjuster-handled cycle.

---

## Autopilot Decision Points and Guardrails

Every Autopilot workflow includes configurable decision points where the system must either proceed automatically or escalate to a human. Key guardrails: (1) Authority limits — automated payments cannot exceed carrier-defined thresholds (typically $5,000-$15,000 depending on line and complexity), (2) Fraud score gates — if Shift/FRISS/internal scoring exceeds threshold, claim exits automation, (3) Coverage ambiguity — unclear coverage triggers underwriting review, (4) Claimant dispute — any claimant objection routes to adjuster, (5) Regulatory holds — state-specific requirements (independent appraisal, mandatory inspection) pause automation, (6) Litigation — attorney involvement immediately exits the claim from Autopilot.

---

## Autopilot Configuration Architecture

Carriers configure Autopilot through ClaimCenter's business rules framework combined with a dedicated Autopilot configuration UI. Configuration layers: (1) Eligibility rules — Gosu-based or declarative rules defining which claims enter automation, (2) Workflow templates — step sequences for each claim type/line combination, (3) Decision models — ML model endpoints (internal or third-party) that provide scoring at each decision point, (4) Authority matrices — dollar thresholds by claim type, complexity, and adjuster level, (5) Communication templates — automated customer correspondence at each stage, (6) Escalation paths — routing rules for claims that exit automation mid-workflow.

---

## Autopilot Performance Metrics

Carriers measure Autopilot effectiveness through: STP rate (percentage of eligible claims completing without human touch — industry leaders achieve 25-40% for personal auto PD), cycle time reduction (average days from FNOL to payment for automated vs manual claims), customer satisfaction (NPS for automated claims typically +15 points above manual), leakage prevention (automated consistency reduces over/under-payment), cost per claim (fully loaded cost comparison), and false positive rate (claims incorrectly routed to automation that subsequently required adjuster intervention). Carriers typically start with conservative thresholds and expand eligibility as confidence builds.

---

## Autopilot Integration with External AI

Autopilot is designed to consume external AI model outputs at decision points. Integration patterns: (1) Photo estimation — CCC, Mitchell, Tractable provide damage assessments that Autopilot uses for reserve setting and settlement, (2) Fraud scoring — Shift Technology, FRISS, SAS provide real-time fraud risk scores consumed as eligibility gates, (3) Document AI — extraction models parse uploaded documents (repair estimates, medical records, police reports) into structured data, (4) Weather/CAT — parametric triggers from weather services can auto-initiate CAT claims workflows, (5) Telematics — connected vehicle data provides first-party loss details for auto claims.

---

## Carrier Adoption Patterns for Autopilot

Carrier adoption follows a maturity curve: Phase 1 (Pilot) — single line of business, single claim type (typically glass-only or simple auto PD), conservative thresholds, 100% human audit of automated decisions. Phase 2 (Expand) — additional claim types, raised authority limits, sampling-based audit (10-20% review), begin measuring STP rate. Phase 3 (Scale) — multiple LOBs, ML-driven eligibility (replacing static rules), exception-based human review, STP rates targeting 30%+. Phase 4 (Optimize) — continuous model retraining, dynamic thresholds, predictive escalation (route to human before problems emerge), integration of customer sentiment signals.

---

## Autopilot and Regulatory Compliance

Autopilot operates within insurance regulatory constraints: (1) Claims handling timeframes — automated workflows are configured to meet state-mandated acknowledgment, investigation, and payment deadlines (typically 15-30-45 day frameworks), (2) Good faith requirements — automated decisions must demonstrate reasonable investigation and fair valuation, (3) Unfair claims practices — automation rules are validated against state UCSP provisions, (4) Documentation — every automated decision generates audit trail entries equivalent to adjuster notes, (5) Consumer rights — automated correspondence includes required disclosures (right to appeal, appraisal process, regulator contact), (6) Anti-discrimination — eligibility rules and models are tested for disparate impact on protected classes.

---

## Autopilot vs Traditional Adjuster Workflow

Comparison for a typical auto physical damage claim: Traditional workflow — FNOL (day 0), adjuster assignment (day 1-2), initial contact (day 2-3), inspection scheduling (day 5-10), estimate review (day 10-15), negotiation if needed (day 15-20), payment authorization (day 20-25), payment issuance (day 25-30). Autopilot workflow — FNOL with photo upload (minute 0), eligibility determination (minute 0), coverage verification (minute 1), AI damage estimation (minute 5), reserve setting (minute 5), settlement calculation (minute 6), payment authorization (minute 6), payment issuance (minute 10-60 depending on payment method). The traditional 30-day process compresses to under an hour for straightforward claims.

---

## Autopilot Machine Learning Models

Autopilot leverages multiple ML model types: (1) Claim complexity predictor — classifies claims at FNOL into complexity tiers using loss description NLP, policy attributes, and claimant history, (2) Settlement predictor — estimates ultimate claim cost for reserve accuracy and authority limit validation, (3) Litigation propensity — predicts likelihood of attorney involvement, triggering early human engagement for high-risk claims, (4) Subrogation opportunity — identifies recovery potential to ensure automated settlements preserve subrogation rights, (5) Customer churn risk — flags claims where automation might damage retention, routing to high-touch adjuster handling. Models are retrained quarterly using closed claim outcomes.

---

## Autopilot Reporting and Analytics

Autopilot provides dedicated dashboards: (1) Throughput — claims entering, completing, and exiting automation by type/line/region, (2) Decision analysis — breakdown of why claims exited automation (which guardrail triggered, at which step), (3) Financial impact — cost per claim, cycle time, leakage comparison between automated and manual paths, (4) Quality audit — random sample review results, false positive/negative rates, customer complaint correlation, (5) Model performance — prediction accuracy, drift detection, feature importance shifts, (6) Regulatory compliance — timeliness adherence, documentation completeness, disclosure delivery confirmation.

---

## Autopilot Roadmap and Future Capabilities

Guidewire's Autopilot roadmap includes: (1) Agentic claims handling — integration with Guidewire's Qusar Agentic Framework to enable multi-step reasoning (not just rule-based decisioning) for complex claim scenarios, (2) Generative AI correspondence — LLM-powered customer communications that adapt tone and content to claim context, (3) Predictive escalation — AI that identifies claims likely to become complex before triggers fire, enabling proactive human engagement, (4) Cross-claim intelligence — patterns across claims (same intersection, same contractor, same medical provider) surfaced to inform individual claim decisions, (5) Real-time adjustment — dynamic threshold modification based on portfolio performance and capacity.

---

## Autopilot Implementation Best Practices

Successful Autopilot implementations follow key patterns: (1) Start narrow — single LOB, single peril, conservative thresholds; prove value before expanding, (2) Parallel processing — run Autopilot decisions alongside human adjusters initially; compare outcomes before going live, (3) Stakeholder alignment — claims leadership, compliance, actuarial, and customer experience must agree on automation boundaries, (4) Data readiness — Autopilot requires clean, complete FNOL data; poor data quality is the #1 implementation blocker, (5) Change management — adjusters need to understand their role shifts from routine processing to exception handling and complex claims, (6) Continuous monitoring — weekly review of automated decisions in early phases, monthly after stabilization.

---

## Autopilot Economics and ROI

ROI calculation framework: (1) Direct savings — adjuster time freed from routine claims × fully loaded cost per hour (typically $75-$120/hour including benefits, technology, overhead), (2) Cycle time value — faster payment improves customer retention (1-2% improvement in retention = millions in premium preservation for mid-size carriers), (3) Leakage reduction — consistent automated decisions reduce both overpayment (adjuster-dependent variability) and underpayment (inadequate investigation on simple claims), (4) Scalability — handles volume spikes (CAT events, seasonal peaks) without temporary staffing, (5) Compliance — reduced regulatory risk from missed deadlines or inconsistent handling. Typical payback period is 12-18 months for personal lines auto carriers.
