---
domain: guidewire-claimcenter-deep
tier: 2
tags: [guidewire, ClaimCenter, claims, workflow, exposure, reserves, payments, SIU, CAT]
---

## ClaimCenter Data Model

ClaimCenter's core data model follows a hierarchical structure rooted in the Claim entity. A Claim represents a single loss event and contains one or more Exposures, each representing a distinct coverage or injured party. Below Exposures sit Activities (tasks assigned to adjusters or automated workflows), Reserve Lines (financial tracking per coverage and cost type), and Transactions (payments, recoveries, reserve changes). The Claim also links to Contacts (claimants, witnesses, attorneys), Incidents (vehicle, property, injury details), and Documents (uploaded evidence, correspondence). This hierarchy enables multi-party, multi-coverage claims to be tracked within a single loss event while maintaining financial separation at the exposure level. The data model is extensible through Guidewire's entity framework, allowing carriers to add custom fields, entities, and typekeys without modifying base code.

---

## Exposure-Based Handling

Exposure-based handling is ClaimCenter's fundamental claims management paradigm. Each exposure represents a separate line of coverage triggered by the loss — for example, a single auto accident claim might generate a Vehicle Damage exposure under Collision coverage, a Bodily Injury exposure for the other driver, and a Medical Payments exposure for the insured's passenger. This separation ensures that each coverage line has its own assigned adjuster (matched by skill and authority), its own reserve lines, its own lifecycle state, and its own closure criteria. Adjusters can close individual exposures independently as they resolve, even while the parent claim remains open for other exposures. This granularity enables accurate cycle-time metrics per coverage type, ensures proper reserving at the coverage level, and supports regulatory reporting that demands line-of-business specificity. Exposure creation can be automated through business rules that inspect the loss type, reported injuries, and involved parties at FNOL time.

---

## Reserve Management

ClaimCenter manages reserves at multiple levels of granularity. Case reserves are set by individual adjusters at the exposure and cost-type level (indemnity, expense, or specific cost categories like defense and cost containment). Each reserve change creates a Transaction record with a timestamp, the adjuster who made the change, and an optional explanation — creating a full audit trail. Reserve rules can enforce authority limits, requiring supervisory approval when an adjuster attempts to set reserves above their granted threshold. Beyond case reserves, ClaimCenter integrates with actuarial systems for bulk and IBNR (Incurred But Not Reported) reserve calculations, typically through batch interfaces that update aggregate reserve positions nightly. The platform supports reserve worksheets that guide adjusters through structured evaluation (e.g., medical specials multiplied by a severity factor for BI claims). Carriers can also configure automatic initial reserves based on loss type, jurisdiction, and injury severity to ensure immediate financial visibility on new claims.

---

## Payment Processing

ClaimCenter's payment processing supports check issuance, EFT (electronic funds transfer), and one-time payment methods. Payments are created against specific reserve lines and must reference a payee contact. The system enforces validation rules: payments cannot exceed available reserves unless an automatic reserve increase is configured, payments to attorneys require proper representation documentation, and payments above threshold amounts require supervisory approval. Multi-payee checks are supported for scenarios like mortgage company co-payment requirements. Payment schedules can be configured for recurring disbursements such as workers' compensation wage-loss benefits. Integration with external payment vendors (like One Inc or VPay) enables digital payment delivery with real-time status tracking. The check register provides complete visibility into all financial transactions, and ClaimCenter maintains running totals of paid, outstanding reserves, and total incurred at every level of the claim hierarchy.

---

## SIU Integration and Fraud Scoring

ClaimCenter provides a Special Investigations Unit (SIU) framework that combines rules-based red-flag detection with integration points for external fraud scoring services. Configurable indicators assess claims at FNOL and throughout the lifecycle — evaluating factors like prior claim frequency, policy age at loss, geographic anomalies, provider patterns, and inconsistency between reported facts and coverage details. When accumulated indicators exceed a threshold, the claim is automatically flagged and optionally referred to the SIU queue. External fraud analytics vendors (such as Shift Technology, FRISS, or SAS) integrate through REST APIs or batch scoring to provide machine-learning-based fraud propensity scores that supplement the rules engine. SIU investigators work within ClaimCenter using a dedicated investigation activity plan, tracking interview notes, surveillance results, and referral outcomes. Claims under investigation can have holds placed on payments, and final dispositions (confirmed fraud, inconclusive, cleared) are recorded for downstream reporting and model training.

---

## CAT Response and Catastrophe Operations

ClaimCenter's catastrophe (CAT) management capabilities activate when a carrier declares a catastrophe event. A CAT record is created with geographic boundaries (ZIP codes, counties, or polygon coordinates), event dates, and response parameters. Incoming claims that match the CAT's temporal and geographic criteria are automatically associated, enabling aggregate tracking of event exposure. Temporary assignment rules override normal workload distribution, routing CAT claims to deployed field adjusters or designated response teams. Batch FNOL processing allows carriers to create hundreds of claims simultaneously from policyholder notifications or agent reports, using templates that pre-populate loss details common to the event. CAT dashboards provide real-time visibility into claim counts, reserve positions, closure rates, and geographic concentration. Special CAT-specific business rules can relax documentation requirements, expand authority limits, and accelerate payment timelines to meet regulatory and customer-service obligations during disaster response. Resource management tools track adjuster deployments, hotel assignments, and equipment allocation.

---

## Workload Management and Assignment

ClaimCenter's assignment engine determines which adjuster handles each claim and exposure based on configurable rules. Assignment criteria include geographic territory, line of business, coverage type, loss complexity, adjuster skill certifications, current caseload count, and weighted workload scores. The engine supports multiple assignment strategies: round-robin distributes work evenly across a team; skill-based matching routes complex claims to experienced handlers; load-balanced assignment considers each adjuster's current weighted workload; and direct assignment allows supervisors to manually assign specific claims. Assignment cascades from group to queue to individual — if no specific adjuster matches, work lands in a team queue for manual pickup. Reassignment rules handle adjuster absences, workload rebalancing, and escalation when claims exceed complexity thresholds. The supervisor dashboard displays team workload distribution, aging metrics, and identifies adjusters who may be over or under capacity. Assignment history is preserved for audit purposes, tracking every routing decision and its rationale.

---

## Subrogation Tracking

ClaimCenter provides end-to-end subrogation management from identification through recovery. Subrogation potential is flagged at claim creation based on loss circumstances (e.g., rear-end collision with clear liability on another party, product defect, premises liability). The subrogation workflow tracks the responsible party, their insurer, liability assessment, demand preparation, and negotiation status. Financial tracking separates subrogation recoveries by reserve line, calculating net claim cost as paid amounts minus recovered amounts. Statute-of-limitation alerts ensure carriers do not miss filing deadlines by jurisdiction. Integration with external subrogation networks (like Arbitration Forums) enables electronic demand submission, response tracking, and arbitration filing. Referral rules automatically escalate high-value or disputed subrogation to dedicated recovery specialists. Reporting captures recovery rates by loss type, responsible party, and jurisdiction, enabling carriers to identify opportunities where subrogation pursuit is cost-effective versus waiving recovery for low-value claims.

---

## Salvage and Recovery

ClaimCenter manages salvage operations for total-loss vehicles and damaged property through integration with salvage vendors and auction houses. When a vehicle or property is declared a total loss, the system initiates a salvage workflow that tracks title acquisition, vehicle pickup, auction listing, and sale proceeds. Integration with salvage companies like Copart and IAA enables automated assignment and status updates. Recovery financials are tracked against the original claim, reducing the net incurred cost. For non-total-loss recoveries, the system handles deductible recovery from responsible parties and tracks partial recovery through settlement negotiations. The salvage module maintains a complete chain-of-custody record from the moment property is declared a total loss through final disposition and fund receipt. Carriers can configure rules that automatically initiate salvage workflows when settlement type is set to total loss and ACV payment is issued.

---

## Litigation Management

ClaimCenter's litigation management module tracks claims that enter the legal process, from initial suit receipt through trial or settlement. When a suit is reported, a litigation record captures plaintiff information, attorney details, court jurisdiction, case number, and alleged damages. The system manages litigation-specific activities: answer filing deadlines, discovery schedules, deposition coordination, mediation dates, and trial preparation tasks. Defense counsel assignment rules match claims to panel attorneys based on jurisdiction, coverage type, and complexity. Financial tracking separates defense and cost-containment expenses (DCCE) from indemnity reserves, providing visibility into the total litigation cost. Litigation scorecards assess case outcomes against reserves to measure accuracy. Integration with legal billing systems (like Tymetrix or CounselLink) enables electronic invoice submission, guideline compliance checking, and automated approval workflows. Diary systems ensure that no critical legal deadline is missed, with escalation rules that alert supervisors when deadlines approach without recorded activity.

---

## Vendor Integration

ClaimCenter integrates with a broad ecosystem of service vendors through assignment and tracking workflows. For property claims, the system dispatches to contractor networks, tracks repair estimates, and manages supplement requests. Auto claims route to body shops, rental car agencies, and independent appraisers through automated assignment rules based on location and vendor program participation. Medical claims integrate with bill review services, pharmacy benefit managers, and nurse case management vendors. Each vendor interaction is tracked as a service request with status milestones, due dates, and cost tracking. Vendor scorecards measure performance on metrics like response time, estimate accuracy, customer satisfaction, and cost containment. Preferred vendor programs configure tiered routing that directs work to top-performing vendors first. API-based integrations enable real-time status updates, photo/document exchange, and electronic estimate import that eliminates manual data entry. Vendor invoices flow through configured approval workflows before triggering payment.

---

## ClaimCenter Reporting and Dashboards

ClaimCenter provides multi-level reporting from operational dashboards for adjusters to strategic analytics for executives. Adjuster dashboards surface personal workload, aging claims requiring attention, upcoming activities, and reserve adequacy alerts. Supervisor views aggregate team metrics including new claim volume, closure rates, cycle time, pending-to-closed ratios, and litigation frequency. Executive dashboards present portfolio-level KPIs: loss ratios by line, severity trends, development patterns, and geographic heat maps. The reporting framework leverages both real-time queries against the operational database and scheduled batch reports from the data warehouse. Pre-built reports cover regulatory requirements (state filings, large-loss notifications) and industry benchmarks. Custom reports are built using Guidewire's reporting tools or through integration with enterprise BI platforms. Drill-down capabilities allow users to navigate from aggregate metrics to individual claims, enabling root-cause investigation when trends emerge.

---

## Configurable Business Rules Engine

ClaimCenter's business rules engine enables carriers to encode their operating procedures, regulatory requirements, and best practices without custom code. Rules fire at defined trigger points throughout the claim lifecycle: FNOL validation, exposure creation, reserve changes, payment submission, and closure authorization. Rule types include validation rules (blocking actions that violate business logic), pre-update rules (modifying data before persistence), and post-update rules (triggering downstream actions after state changes). Rules are written in Gosu (Guidewire's JVM-based language) and organized into rule sets that can be enabled, disabled, or versioned independently. The rules engine supports jurisdiction-specific variations, allowing different processing requirements by state without duplicating logic. Rule ordering and short-circuit evaluation ensure predictable execution. A rules testing framework enables isolated validation before promotion to production, and rule execution is logged for audit and performance analysis.

---

## Activity Pattern Management

Activity patterns in ClaimCenter define the standard tasks that adjusters and support staff must complete throughout the claim lifecycle. Each pattern specifies the activity type, description, default assignee (by role or skill), priority, target and escalation dates (calculated from configurable business calendars), and whether the activity is mandatory or optional. Activity plans group related patterns into lifecycle-appropriate sequences — for example, a new Bodily Injury exposure might generate a contact-claimant activity due within 24 hours, a recorded-statement activity due within 5 days, and a medical-records-request activity due within 10 days. Patterns can be triggered automatically by state changes (new exposure, reserve increase, litigation referral) or manually by the adjuster. The activity management view provides a consolidated task list with color-coded urgency indicators, overdue alerts, and one-click completion. Supervisors monitor team activity completion rates and identify process bottlenecks where activities consistently age beyond their targets.
