---
domain: guidewire-apd
tier: 1
tags: [guidewire, APD, advanced product designer, product model, rating, Gosu, LOB, policy administration]
---

## APD Overview

Advanced Product Designer (APD) is Guidewire's declarative configuration framework for defining insurance products within PolicyCenter. Rather than writing custom Java or Gosu code to model every coverage, exclusion, and rating algorithm, APD provides a structured, metadata-driven approach where product definitions are expressed as configuration artifacts. APD separates the "what" of a product (its business logic and structure) from the "how" of the platform (PolicyCenter's transactional engine). This enables business analysts and product managers to participate more directly in product definition while maintaining the rigor required for policy administration. APD configurations deploy into PolicyCenter's runtime and drive quoting, binding, issuance, endorsement, and renewal processing without requiring custom application code for standard product behaviors.

---

## Product Model Architecture

The APD product model is organized as a hierarchy: Line of Business sits at the top, containing Coverages, Conditions, and Exclusions that attach at the policy, line, or risk level. Each line defines its own set of coverable risk units (e.g., vehicles for Personal Auto, locations/buildings for Commercial Property). Coverages are the fundamental insuring agreements, each carrying coverage terms that specify limits, deductibles, and other quantitative parameters. Conditions modify how coverage applies without changing the insuring agreement itself, while exclusions remove coverage for specific perils or circumstances. This hierarchical decomposition maps directly to how insurance contracts are legally structured, ensuring that the data model supports accurate policy issuance and claims adjudication. Modifiers such as schedule items and additional interests attach to specific risk units, enabling the granularity carriers need for commercial lines.

---

## Rating Engine

APD's rating engine executes rate algorithms defined as rating routines — sequences of rate steps that calculate premium from base rates through final premium. Rate tables store the lookup data (base rates, factors, relativities) indexed by dimensions such as territory, class code, or coverage amount. Each rate step performs an operation: table lookup, arithmetic computation, rounding, minimum/maximum enforcement, or conditional branching. Rating routines are organized per coverage and per line, with cost-level structures that separate individual coverage costs from policy-level calculations like expense constants and taxes. The engine supports both loss-cost and fixed-rate methodologies, handles pro-rata and short-rate calculations for mid-term changes, and maintains an audit trail of every intermediate result for regulatory transparency and rate justification.

---

## Gosu Scripting Language

Gosu is Guidewire's statically-typed scripting language that runs on the JVM and serves as the extension language across all Guidewire products. In APD, Gosu is used for validation rules, availability conditions, default value logic, and custom rating steps that exceed what declarative configuration can express. The syntax resembles a hybrid of Java and modern scripting languages: it supports type inference (`var x = someValue`), closures/blocks, null-safe navigation (`?.`), enhancements (extension methods on existing types), and first-class property access. Gosu code in APD typically lives in validation rules that enforce underwriting constraints, in availability rules that control when coverages or terms are visible, and in custom rate routines that implement carrier-specific rating logic. Because Gosu is statically typed and compiled, errors surface at deployment time rather than runtime, providing a safety net that pure scripting languages lack.

---

## LOB Configuration

Defining a new line of business in APD begins with creating a line-level configuration that specifies the line's risk model — what types of coverable entities exist, what coverages attach to them, and how they relate. Carriers configure the line's clause hierarchy: which coverages are mandatory vs. optional, which exclusions can be waived, and how conditions interact. Each LOB definition includes its own set of policy-line-level attributes (e.g., retroactive date for claims-made lines, policy form edition), risk-unit definitions with their attributes, and the rules governing how risks can be added, removed, or modified during the policy lifecycle. LOB configuration also specifies the line's integration points: which bureau content applies, what forms are triggered, and how the line participates in package policies. Carriers extending an existing line (e.g., adding a new coverage to Commercial Auto) work within the same framework, adding new clauses and terms to the existing hierarchy.

---

## Coverage Patterns

Coverage patterns define the structure and behavior of individual coverages within APD. Each coverage pattern specifies its coverage terms — the limit and deductible options available, their data types (dollar amount, percentage, unlimited), allowed values or ranges, and dependencies between terms. Coverage groups organize related coverages for presentation and rating purposes, enabling carriers to bundle coverages that are typically sold together or that share rating characteristics. The pattern also defines the coverage's availability rules (what makes it eligible for selection), its required/optional status, and its mutual exclusivity relationships with other coverages. Deductible patterns can be configured as flat amounts, percentages of loss, percentages of coverage limit, or waiting periods, with separate handling for per-occurrence vs. aggregate deductibles. Limit patterns support per-occurrence, aggregate, split (e.g., BI per-person/per-occurrence), and shared limit structures.

---

## Policy Transactions

APD drives all standard policy transactions through the same product configuration. New business creates the initial policy with all selected coverages, terms, and rated premium. Endorsements modify the in-force policy: APD's change model tracks which fields were altered, recalculates premium pro-rata for the remaining term, and enforces underwriting rules specific to mid-term changes. Renewals regenerate the policy for a new term, applying updated rates and any renewal-specific logic (renewal credits, persistence discounts). Cancellations compute earned and return premium based on the cancellation method (pro-rata, short-rate, flat). Each transaction type has its own set of validation rules and availability conditions — for example, certain coverages may be addable only at new business or renewal, not mid-term. APD also supports reinstatement, rewrite, and policy-period-level operations, with each transaction maintaining full audit history and the ability to compare any two versions of the policy.

---

## Forms and Documents

APD manages policy forms through form patterns that associate specific form editions with coverage selections, state jurisdictions, and policy characteristics. Form inference rules automatically determine which forms should attach to a policy based on the current transaction: adding a coverage triggers its associated form, selecting a specific state activates state-mandated endorsements, and changing a term value may swap one form edition for another. Each form pattern defines the conditions under which the form is included, removed, or replaced. State-specific forms are handled through jurisdiction-aware rules that overlay the base form set with state-mandated additions or substitutions. The forms system supports form scheduling (listing forms on the declarations page), form ordering, and form-level versioning so that policies issued under older editions retain their original form sets while new business picks up current editions.

---

## Integration with External Rating

Many carriers rely on bureau content from organizations like ISO (Insurance Services Office), AAIS, or NCCI for base rates, class codes, and rating algorithms. APD supports importing bureau rate tables and rating routines as a foundation, which carriers then modify with their own loss-cost multipliers, deviations, and proprietary factors. For third-party rating engines (e.g., vendor catastrophe models, telematics scoring services), APD provides integration points where a rate step can call an external service, pass risk attributes, and incorporate the returned values into the premium calculation. ISO's Electronic Rating Content (ERC) and similar structured bureau filings can be loaded into APD's rate table format, with versioning that tracks filing effective dates. This architecture lets carriers adopt bureau updates on their regulatory timelines while maintaining carrier-specific modifications in separate configuration layers.

---

## APD Studio and Cloud Tooling

Guidewire Cloud deployments use APD Studio, a browser-based IDE purpose-built for product configuration. APD Studio provides visual editors for coverage hierarchies, rate tables, and rule definitions, with Git-backed version control for every configuration change. Teams work in branches, submit merge requests for peer review, and promote configurations through environments (development, QA, staging, production) via CI/CD pipelines. The tooling includes schema validation that catches structural errors before deployment, conflict detection when multiple team members modify the same product component, and diff views that highlight exactly what changed between versions. For on-premise deployments, the equivalent tooling runs within Guidewire Studio (the Eclipse-based IDE), but cloud-native APD Studio adds collaboration features, deployment automation, and environment management that align with modern DevOps practices.

---

## Testing Product Configurations

Testing APD configurations requires validating both individual components and end-to-end transaction flows. Unit testing for rating verifies that individual rate steps produce correct results for known inputs — carriers build rate test cases that exercise each table lookup and calculation with boundary values, typical values, and edge cases. Regression testing runs a portfolio of representative policies through the rating engine after any configuration change, comparing results against a baseline to detect unintended premium impacts. Validation testing confirms that availability rules, required fields, and underwriting constraints behave correctly across all transaction types. APD supports test automation through PolicyCenter's API layer: test scripts create policies programmatically, apply endorsements, trigger renewals, and assert that the resulting state matches expectations. Performance testing matters especially for complex commercial lines where a single policy may have hundreds of risk units and thousands of coverage terms.

---

## Migration from Legacy Product Models

Migrating from custom-coded product implementations to APD's declarative model is a multi-phase effort. Legacy products typically embed business logic in Gosu enhancement classes, custom entities, and procedural rating code that must be reverse-engineered into APD's structured patterns. The migration process begins with cataloging the existing product's coverage hierarchy, term definitions, availability logic, and rating flow, then mapping each element to its APD equivalent. Behaviors that fit APD's declarative constructs (standard limit/deductible patterns, table-driven rating, conditional coverage availability) convert directly. Custom behaviors that exceed APD's out-of-box capabilities require Gosu extensions within APD's plugin points rather than standalone custom code. The key benefit is maintainability: declarative configurations are transparent, auditable, and modifiable without deep platform expertise, whereas custom code often becomes tribal knowledge that only original developers can safely change.

---

## Multi-State Product Management

Insurance products must comply with varying regulatory requirements across jurisdictions, and APD provides structured mechanisms for managing these differences. State-specific configuration layers overlay the base product definition: a coverage might have different minimum limits in New York vs. Texas, different mandatory offerings in California, or different rate table values by territory within each state. Jurisdiction rules control which coverages are required, prohibited, or optionally available in each state, and which form editions apply. Rate filings are tracked per state with effective dates, enabling carriers to implement approved rate changes on their regulatory timelines without disrupting other states. APD's architecture keeps the base product definition clean while isolating state-specific variations in dedicated configuration layers, avoiding the combinatorial explosion that occurs when carriers try to maintain separate product clones per jurisdiction.

---

## APD Best Practices

Effective APD configuration follows several proven patterns. Keep the coverage hierarchy shallow and semantically clear — deep nesting creates maintenance burden and confuses business stakeholders during review. Use coverage groups to organize presentation without over-engineering the structural hierarchy. Externalize rate values into tables rather than hard-coding them in rate routine logic, enabling actuarial teams to update values independently of configuration deployments. Write fine-grained availability rules that can be tested in isolation rather than monolithic rules that combine multiple conditions. Version rate tables with effective dates aligned to regulatory filings so that in-force policies rate correctly under their original filed rates while new business uses current rates. Document the intent behind complex Gosu extensions in comments, since declarative configuration is self-documenting but custom code is not. Establish naming conventions for coverage patterns, rate tables, and rule sets that encode the LOB and jurisdiction context, making configurations navigable at scale across a multi-product book of business.
