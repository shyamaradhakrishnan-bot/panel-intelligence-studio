---
domain: guidewire-go
tier: 1
tags: [guidewire, Go, personal lines, small commercial, rapid deployment, mid-market, InsuranceSuite, cloud-native]
---

## Go Product Suite Overview

Guidewire Go is a family of pre-configured insurance products built on Guidewire Cloud Platform, designed to give mid-market carriers, startup insurers, and managing general agents a production-ready core system without the multi-year implementation cycles associated with the full InsuranceSuite. Go packages policy administration, billing, and claims into vertically integrated offerings that ship with pre-built lines of business, rating algorithms, workflows, and regulatory content. The strategic positioning targets organizations that need modern cloud-native infrastructure but lack the budget or timeline tolerance for a bespoke InsuranceSuite deployment. By constraining configuration choices to industry-proven defaults, Go compresses the path from contract signature to first policy bound into weeks rather than years.

---

## Go for Personal Lines

Go for Personal Lines delivers pre-configured auto and homeowners products with state-specific rating, rules, and forms for the US market. The auto product includes liability, collision, comprehensive, uninsured/underinsured motorist, medical payments, and rental reimbursement coverages with ISO-based rating factors. The homeowners product covers HO-3 and HO-6 form types with dwelling, other structures, personal property, loss of use, and liability sections. Both products ship with out-of-box underwriting rules, document templates, and regulatory filing content for a launch subset of states, with a defined path to expand jurisdiction coverage. Carriers can adjust rating variables, tier structures, and eligibility rules within the configuration guardrails without engaging custom development.

---

## Go for Small Commercial

Go for Small Commercial provides pre-built Business Owners Policy (BOP), commercial auto, and general liability products targeting Main Street and micro-commercial segments. The BOP product bundles commercial property and general liability with standard optional coverages such as hired and non-owned auto, employee dishonesty, and equipment breakdown. Rating uses class-code-based algorithms with territory, building characteristics, and revenue as primary factors. The commercial auto product supports liability, physical damage, and hired/non-owned auto for fleets under 25 vehicles. These products target the low-touch, high-volume segment where appetite-fit submissions can be quoted and bound with minimal underwriter intervention, enabling straight-through processing rates above 60 percent for in-appetite risks.

---

## Rapid Deployment Model

Go fundamentally redefines time-to-market for core system implementations. Traditional InsuranceSuite deployments involve 18-36 months of requirements gathering, configuration, integration, testing, and rollout. Go compresses this to 8-16 weeks for initial production launch by eliminating the blank-slate configuration phase. The deployment model follows a prescriptive methodology: carrier onboarding and environment provisioning in week one, configuration of carrier-specific rating and eligibility parameters in weeks two through six, integration setup and testing in weeks four through ten, user acceptance testing in weeks eight through twelve, and production cutover with controlled rollout thereafter. This acceleration comes from the constraint that carriers adopt Go's pre-built product designs rather than specifying custom workflows from scratch.

---

## Pre-Configured vs Custom

Go draws a deliberate boundary between what ships ready and what carriers can tailor. Out-of-box capabilities include product models, rating algorithms, underwriting rules, claims workflows, billing plans, document templates, portal experiences, and regulatory content. Carrier-configurable elements include rating variables and factors, eligibility and appetite rules, tier structures, agency and commission schedules, payment plan options, and branding. Elements that require Guidewire professional services or partner engagement include new coverage additions beyond shipped products, custom integrations not in the Go marketplace, jurisdiction expansion beyond launch states, and non-standard workflow modifications. This tiered model means carriers must evaluate whether their competitive differentiation requires capabilities beyond Go's configuration envelope before committing to the platform.

---

## Go Pricing and Economics

Go uses a subscription-based pricing model that bundles platform licensing, cloud infrastructure, and ongoing maintenance into a predictable annual fee, typically structured as a per-policy or gross-written-premium-based charge. This contrasts with full InsuranceSuite deployments where carriers face separate license fees, cloud hosting costs, implementation partner charges often exceeding ten million dollars, and ongoing run-the-engine operational expenses. Go's total cost of ownership over five years typically ranges 40-60 percent lower than equivalent InsuranceSuite deployments for carriers writing under 200 million dollars in premium. The subscription includes platform upgrades delivered continuously, eliminating the costly major-version upgrade projects that historically plagued on-premises Guidewire installations. Carriers trade customization freedom for economic predictability and reduced operational burden.

---

## Go Technology Stack

Go runs entirely on Guidewire Cloud Platform, leveraging the same cloud-native architecture as the full InsuranceSuite. The infrastructure is built on AWS with Guidewire managing all compute, storage, networking, and security operations. The application layer uses Guidewire's modern cloud architecture with containerized microservices, event-driven processing, and API-first design. The frontend is built on Jutro Digital Platform, Guidewire's React-based UI framework that provides responsive agent and policyholder portal experiences with configurable themes and layouts. The integration layer exposes Cloud API — a RESTful API surface — for all inbound and outbound system interactions. Data flows through Guidewire Data Platform, providing analytics-ready extracts and event streams without carriers needing to build custom data warehousing infrastructure.

---

## Go Integration Patterns

Go supports integration through Cloud API endpoints, pre-built marketplace connectors, and event-based messaging. Third-party data integrations available out-of-box include prefill services (LexisNexis, Verisk), credit scoring, MVR, CLUE, property data (Cape Analytics, CoreLogic), and geocoding. Payment integrations support ACH, credit card processing, and recurring billing through partners like One Inc and PayNearMe. Distribution channel APIs enable embedded insurance workflows, comparative rater connectivity, and agency management system interfaces. The integration architecture follows a hub-and-spoke model where Go's Cloud API serves as the central orchestration point, with pre-built adapters handling protocol translation, data mapping, and error handling for each connected partner. Carriers can add custom integrations using the same Cloud API surface, though non-marketplace integrations require additional implementation effort.

---

## Target Market

Go serves a specific segment of the insurance market: carriers and MGAs writing under 500 million dollars in gross written premium who need modern core technology but cannot justify the investment profile of a full InsuranceSuite deployment. Primary buyer profiles include startup carriers launching new ventures and needing production systems within months, regional carriers modernizing from legacy platforms without the capital for enterprise transformation programs, MGAs seeking their own policy administration rather than relying on carrier-provided systems, and program administrators wanting dedicated infrastructure for delegated authority programs. Go is less suitable for large carriers with complex multi-state, multi-line portfolios requiring deep configuration, organizations with highly differentiated product designs that cannot conform to Go's pre-built structures, or carriers requiring specialty lines not covered by Go's current product offerings.

---

## Go vs Full InsuranceSuite

Go and InsuranceSuite share the same underlying cloud platform but differ significantly in scope, flexibility, and investment profile. InsuranceSuite offers unlimited configuration depth across PolicyCenter, BillingCenter, and ClaimCenter with support for any line of business, any jurisdiction, and any workflow complexity. Go constrains these choices to pre-built product designs with bounded configuration. Feature gaps in Go relative to full suite include: limited line-of-business coverage, fewer supported jurisdictions at launch, restricted workflow customization, no reinsurance management, limited large-commercial or specialty capabilities, and fewer analytics modules. The migration path from Go to InsuranceSuite is architecturally supported since both share Cloud Platform, but it is not a simple toggle — it requires re-implementation of configurations in the full suite's more granular model. Carriers should evaluate Go as a permanent platform for constrained portfolios or as a rapid-start option with planned graduation to full suite as the book grows.

---

## Go Implementation Timeline

A typical Go implementation follows four phases across 8-16 weeks. Phase one (weeks 1-2) covers carrier onboarding: environment provisioning, access setup, project governance, and configuration workshop to define carrier-specific parameters. Phase two (weeks 3-8) is configuration and integration: adjusting rating factors, eligibility rules, commission structures, branding, and connecting third-party data sources and payment providers. Phase three (weeks 7-12) handles testing: system integration testing, user acceptance testing, performance validation, and regulatory review of rating output. Phase four (weeks 11-16) is production launch: controlled rollout with limited agent groups, production monitoring, defect resolution, and expansion to full distribution. Carrier responsibilities include providing product specifications within Go's configuration parameters, dedicating business and technical resources for testing, completing agent training, and managing state filing activities for any jurisdiction-specific requirements.

---

## Go Marketplace and Extensions

The Go marketplace provides pre-integrated partner solutions that extend platform capabilities without custom development. Available categories include data enrichment (property characteristics, driver history, claims history, credit), document management (correspondence generation, e-signature, document storage), payment processing (multi-channel payment acceptance, disbursement), distribution technology (comparative raters, digital storefronts, embedded insurance APIs), and analytics (loss control, pricing optimization, fraud indicators). Marketplace partners have completed Guidewire's technical certification, meaning their integrations are tested against Go's specific API contracts and upgrade cadence. This reduces integration risk compared to custom-built connections and ensures partner solutions remain functional as Guidewire delivers continuous platform updates. The marketplace catalog expands with each Go release as Guidewire onboards additional partners aligned with Go's target market segments.

---

## Carrier Success Stories with Go

Early Go adopters demonstrate consistent patterns: startup carriers achieving first-policy-bound within 12 weeks of contract signature, regional carriers migrating from legacy platforms with less than six months total program duration, and MGAs establishing independent policy administration in under 90 days. Measured outcomes include 70-80 percent reduction in time-to-market compared to traditional implementations, 40-60 percent lower five-year total cost of ownership, straight-through processing rates exceeding 50 percent for new business in personal auto, and policy lifecycle automation reducing per-policy operational costs by 30-45 percent. Adoption patterns show carriers typically launch with a single state and product, expand jurisdictions over subsequent quarters, and reach portfolio-wide deployment within 12-18 months. The constraint-first model means carriers that align their product strategy with Go's pre-built designs achieve the fastest returns, while those attempting to push beyond configuration boundaries encounter friction that erodes the speed advantage.
