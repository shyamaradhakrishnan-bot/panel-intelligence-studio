---
domain: fraud-vendors
tier: 2
tags: [fraud, vendors, Shift Technology, FRISS, SAS, Guidewire SIU, LexisNexis, BAE Systems, platforms]
---

## Shift Technology Platform Overview

Shift Technology is an AI-native insurance fraud detection vendor whose platform spans claims fraud, underwriting fraud, and subrogation optimization. Founded in 2014 in Paris, Shift has grown to serve over 100 insurers globally, processing hundreds of millions of claims annually. Their core differentiator is purpose-built AI trained exclusively on insurance data—unlike horizontal fraud platforms adapted from banking or e-commerce, Shift's models understand insurance-specific fraud patterns, coverage structures, and claims workflows from the ground up.

The platform operates on a SaaS model with configurable deployment options for data residency requirements. Shift's architecture processes claims in real-time at FNOL (First Notice of Loss) and continues scoring throughout the claim lifecycle as new information emerges, enabling early intervention on fraudulent claims before significant payments are made. Their models combine supervised learning (trained on confirmed fraud cases) with unsupervised anomaly detection and network analysis, producing explainable scores with specific indicators that SIU investigators can immediately act upon rather than opaque risk numbers.

---

## Shift Technology Force Product Suite

Shift's Force suite comprises three primary products: Force Claims for post-bind fraud detection, Force Underwriting for application-stage fraud and risk assessment, and Force Subrogation for identifying recovery opportunities. Force Claims analyzes every incoming claim against historical patterns, provider networks, and behavioral indicators, scoring fraud likelihood from 1-100 with detailed reasoning for each alert. The system identifies professional fraud rings through network analysis, detecting shared addresses, phone numbers, attorneys, medical providers, and repair shops across otherwise unrelated claims.

Force Underwriting evaluates applications at the point of quote for misrepresentation indicators, analyzing consistency between stated information and available third-party data. It identifies synthetic identities, detects application mills (agents generating high volumes of suspicious applications), and flags premium leakage opportunities. Force Subrogation uses NLP to analyze claim narratives and identify recovery potential that adjusters may overlook—third-party liability indicators, product defect patterns, and contractual recovery opportunities. Across all products, Shift provides investigation workflow tools including case management, evidence aggregation, and regulatory reporting templates.

---

## FRISS Real-Time Risk and Fraud Platform

FRISS (Fraud, Risk, and Compliance Solutions) provides real-time scoring across the insurance lifecycle—from quote through claims settlement. The platform assigns Trust Scores at underwriting (predicting application fraud and adverse selection), during the policy lifecycle (detecting mid-term changes that indicate emerging risk), and at claims (identifying fraudulent, inflated, or opportunistic claims). FRISS's distinguishing approach is scoring every transaction in real-time rather than batch-processing, enabling intervention at the moment of truth when fraudulent activity can still be prevented.

The FRISS platform integrates natively with major insurance platforms including Guidewire, Duck Creek, and Sapiens, with pre-built connectors that minimize implementation time. Their network detection capability maps relationships across the carrier's entire portfolio, identifying connections between policyholders, claimants, providers, and third parties that suggest coordinated fraud activity. FRISS emphasizes configurability—carriers can adjust scoring models, define custom rules, and tune alert thresholds without vendor involvement, enabling rapid adaptation to emerging fraud patterns specific to their book of business.

---

## FRISS Trust Automation

FRISS Trust Automation extends beyond detection into automated decisioning, enabling carriers to straight-through-process low-risk transactions while automatically escalating high-risk ones. For underwriting, Trust Automation can auto-accept clean applications, auto-decline known-bad applications, and route borderline cases to human review with pre-populated risk summaries. For claims, it enables auto-payment of clearly legitimate low-complexity claims while holding suspicious claims for investigation—reducing both fraud losses and legitimate customer friction simultaneously.

The automation engine implements configurable business rules layered on top of ML-driven risk scores, allowing carriers to define precisely which combinations of risk indicators trigger automatic actions versus human review. Trust Automation tracks its own performance through automated feedback loops: claims that were auto-paid are monitored for subsequent indicators of fraud (reopening, litigation, linked claims), and this feedback continuously refines the automation thresholds. FRISS reports that carriers implementing Trust Automation typically achieve 80%+ straight-through-processing rates for clean transactions while catching 4-5x more fraud cases than manual review alone.

---

## SAS Insurance Analytics and Fraud Framework

SAS provides an enterprise analytics platform with specialized insurance fraud capabilities built on their broader data management, advanced analytics, and AI infrastructure. The SAS Fraud Framework for Insurance combines rules-based detection, predictive modeling, social network analysis, and text mining in an integrated environment. Unlike pure-play fraud vendors, SAS positions as an enterprise analytics platform where fraud detection is one use case alongside actuarial modeling, marketing analytics, and regulatory reporting—appealing to carriers who want a unified analytics infrastructure.

The SAS fraud framework includes a visual investigation environment where SIU analysts explore claim networks, timeline visualizations, and geographic patterns. Alert management workflows support case assignment, evidence attachment, investigation notes, outcome recording, and regulatory reporting. SAS's strength lies in its flexibility for carriers with strong internal analytics teams—the platform provides tools to build, train, and deploy custom fraud models alongside pre-built insurance-specific models. However, this flexibility creates higher implementation complexity and longer time-to-value compared to purpose-built fraud vendors that deliver production-ready models out of the box.

---

## Guidewire SIU Integration and Fraud Capabilities

Guidewire's native Special Investigations Unit (SIU) capabilities are embedded within ClaimCenter, providing fraud detection and investigation workflow tools that operate directly on the claims data without external integration. The system evaluates claims against configurable fraud indicators—pattern-based rules that flag suspicious characteristics such as claims filed shortly after policy inception, claims during financial stress periods, prior similar claims, or involvement of flagged providers or attorneys. When indicators accumulate beyond configurable thresholds, claims are automatically referred to the SIU queue.

The Guidewire SIU module provides investigation workflow tools including evidence management (linking documents, photos, recorded statements to investigations), activity tracking (surveillance requests, database checks, contact logs), outcome recording, and regulatory reporting. Integration with the broader ClaimCenter means investigators have immediate access to the complete claim context—policy details, coverage analysis, payment history, and related claims—without switching systems. For carriers using Guidewire as their claims platform, the native SIU module provides basic fraud management without additional vendor cost, though many augment it with specialized AI-driven platforms (Shift, FRISS) that provide more sophisticated detection capabilities.

---

## LexisNexis Insurance Data and Fraud Solutions

LexisNexis Risk Solutions provides foundational data assets that underpin fraud detection across the insurance industry. C.L.U.E. (Comprehensive Loss Underwriting Exchange) is the industry-standard claims history database containing over 99% of personal lines claims data, enabling carriers to verify applicant loss histories and detect concealment. The LexisNexis Insurance Linking platform connects identities across policies and claims, revealing undisclosed relationships between policyholders, claimants, and third parties that indicate organized fraud activity.

Beyond data assets, LexisNexis provides fraud scoring solutions including the Attract Score (assigning risk to insurance applications based on public records, identity attributes, and behavioral patterns) and claims-level risk scoring. Their identity verification suite combines document authentication, biometric matching, phone/email verification, and device intelligence to confirm applicant identities at the point of quote. LexisNexis's unique value proposition is breadth: their data covers credit, public records, property, vehicle, identity, and claims domains, enabling cross-referential analysis that no single-domain vendor can replicate. Carriers typically use LexisNexis as a data foundation supplemented by AI-driven platforms for advanced pattern detection.

---

## BAE Systems NetReveal for Insurance

BAE Systems NetReveal is an enterprise fraud detection platform originally developed for financial services (banking, payments) and adapted for insurance applications. NetReveal's core capability is network analytics—mapping relationships between entities (people, organizations, addresses, accounts, devices) to reveal hidden connections that indicate organized fraud. The platform ingests data from multiple sources, constructs entity-relationship graphs, and applies algorithms to detect suspicious network structures: tightly connected clusters of claimants, unusual money flows, or entities acting as bridges between otherwise separate fraud networks.

NetReveal also incorporates sequential behavior analytics (detecting unusual patterns in how claims progress through workflows), text analytics (mining adjuster notes and correspondence for fraud indicators), and image analytics (detecting duplicate or manipulated claim documentation). The platform's insurance deployments focus primarily on large carriers and reinsurers managing complex, high-value fraud scenarios—organized catastrophe fraud rings, premium diversion schemes, and multi-jurisdictional syndicated fraud operations. Implementation timelines are typically longer than purpose-built insurance fraud vendors, but the platform's network analysis depth is among the most sophisticated available for identifying coordinated fraud activity.

---

## Verisk ISO ClaimSearch and NICB Databases

Verisk's ISO ClaimSearch is the insurance industry's largest shared claims database, containing over 1.5 billion claims records from more than 1,100 contributing insurance companies. The database supports both underwriting verification (confirming or contradicting applicant loss histories) and claims investigation (identifying prior claims, duplicate claims, and claimant patterns across carriers). ISO ClaimSearch's real-time alerting notifies carriers when related claims are filed at other companies—critical for detecting fraud rings operating across multiple carriers simultaneously.

The National Insurance Crime Bureau (NICB) maintains complementary databases including the Questionable Claims database (indexing claims referred by member companies as suspicious), the VINassist database (vehicle history and theft records), and analytical products that identify emerging fraud patterns by geography and scheme type. Carriers access these databases through direct integration with claims platforms, batch processing for portfolio analysis, and real-time API calls during claims handling. The combination of ISO ClaimSearch (breadth of claims data), NICB databases (curated suspicious activity), and LexisNexis C.L.U.E. (personal lines focus) provides comprehensive claims history visibility that forms the foundation for all other fraud detection capabilities.

---

## Vendor Comparison and Selection Criteria

Selecting a fraud detection platform requires evaluating vendors across multiple dimensions: detection efficacy (measured by fraud identification rate and false positive rate), integration complexity (time and cost to connect with existing platforms), configurability (ability to tune models and rules without vendor dependence), total cost of ownership (licensing, implementation, ongoing support), and scalability (performance at the carrier's transaction volume). Purpose-built fraud vendors (Shift, FRISS) typically offer faster implementation and insurance-specific features, while enterprise platforms (SAS, BAE Systems) offer broader analytics capabilities but longer time-to-value.

Key differentiators include model transparency (can investigators understand why a claim was flagged?), feedback loop maturity (how effectively does the system learn from investigation outcomes?), and coverage breadth (does the platform address underwriting fraud, claims fraud, and provider fraud, or only one domain?). Carriers should evaluate vendors against their specific fraud profile—a personal auto carrier facing organized staged accident rings has different needs than a commercial property carrier dealing with arson-for-profit schemes. Proof-of-concept evaluations using historical confirmed fraud cases provide objective detection rate comparisons, though vendors should also demonstrate their unknown-fraud discovery capability through network analysis on real portfolio data.

---

## Integration Architecture Patterns

Fraud detection platforms integrate with carrier systems through several architectural patterns. Real-time API integration scores individual transactions (applications, claims) synchronously during processing, enabling immediate intervention but requiring sub-second response times. Event-driven integration publishes claim events to the fraud platform asynchronously, with fraud scores and alerts returned through callbacks or polling—suitable when immediate scoring isn't required but near-real-time detection is desired. Batch integration processes claim portfolios periodically (daily, weekly), suitable for retrospective analysis and network detection but insufficient for real-time fraud prevention.

Most mature implementations combine multiple patterns: real-time scoring at FNOL for immediate triage, event-driven processing for ongoing claim lifecycle monitoring, and batch network analysis for detecting organized rings that only become visible when analyzing claims collectively. Integration with Guidewire specifically leverages the Cloud API for bidirectional data exchange, Guidewire's event model for triggering fraud evaluations, and the activity pattern framework for creating SIU referrals directly from vendor alerts. Data mapping between vendor schemas and Guidewire's claim model is typically the most time-consuming integration task, requiring careful alignment of code tables, party structures, and coverage representations.

---

## ROI Measurement Across Fraud Vendors

Measuring fraud platform ROI requires tracking both direct financial impact and operational efficiency gains. Direct financial impact includes prevented fraud payments (claims flagged and confirmed before payment), recovered payments (claims identified post-payment and recouped through legal action or offset), and premium recovery (underwriting fraud detected leading to policy cancellation or re-rating). Operational efficiency gains include reduced investigation time per case (through better evidence aggregation and prioritization), improved investigation-to-confirmation ratio (fewer false positives consuming investigator time), and reduced claims leakage on non-fraudulent claims identified for correction.

Industry benchmarks suggest that mature fraud platform deployments achieve 5-10x ROI on platform investment, with typical carriers recovering $3-8 in fraud savings for every $1 spent on detection technology and associated SIU operations. ROI measurement should account for both fraudulent claims that are stopped entirely and claims where fraud platforms identify exaggeration or inflation, recovering partial overpayment. Leading carriers also measure deterrence effect—the reduction in fraud attempt frequency observed after publicizing detection capabilities or denying fraudulent claims, though attribution for deterrence is inherently difficult to isolate.

---

## Emerging AI-First Fraud Vendors

A new generation of fraud detection vendors is entering the market with architectures built entirely on modern AI foundations—large language models, multimodal AI, and generative AI capabilities—rather than retrofitting AI onto legacy rule-based platforms. These vendors offer capabilities including natural-language claim narrative analysis (understanding the semantics of adjuster notes rather than keyword matching), automated document authenticity verification using computer vision, voice analytics for recorded statement analysis, and conversational AI that conducts structured fraud interviews.

Notable emerging vendors include companies applying computer vision to detect manipulated damage photos (identifying inconsistencies in lighting, metadata, or scene composition that indicate fabrication), firms using LLMs to analyze medical records for treatment patterns inconsistent with claimed injuries, and platforms that combine satellite imagery analysis with claims data to verify catastrophe damage claims at scale. While these AI-first vendors often lack the claims volume and historical training data of established players, they bring capabilities—particularly in unstructured data analysis—that complement rather than replace traditional structured-data fraud detection. Carriers increasingly adopt multi-vendor strategies: established platforms for core transaction scoring, augmented by specialized AI vendors for specific high-value detection scenarios.
