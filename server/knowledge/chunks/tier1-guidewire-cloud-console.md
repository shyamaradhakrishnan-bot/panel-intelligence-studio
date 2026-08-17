---
domain: guidewire-cloud-console
tier: 1
tags: [guidewire, GWCP, cloud console, CI/CD, deployment, monitoring, DevConnect, cloud platform]
---

## Guidewire Cloud Platform (GWCP) Overview

Guidewire Cloud Platform (GWCP) is Guidewire's managed cloud infrastructure for running InsuranceSuite applications — PolicyCenter, ClaimCenter, and BillingCenter — as a service. Rather than carriers hosting and maintaining their own on-premise installations, GWCP provides a fully managed environment built on AWS where Guidewire handles infrastructure provisioning, patching, upgrades, and operational monitoring. GWCP bundles the core transactional systems with Guidewire's data and analytics platform (DataHub, InfoCenter, Explore) and the integration layer (Cloud Integration Gateway). Carriers retain full configurability of business rules, workflows, and product models while offloading the undifferentiated heavy lifting of infrastructure management to Guidewire's cloud operations team.

---

## Cloud Console — The Carrier-Facing Management UI

Cloud Console is the web-based management portal that gives carrier teams visibility and operational control over their GWCP environments. Through Cloud Console, administrators can view environment status, trigger deployments, access logs, manage user permissions, and monitor system health without raising support tickets. The interface organizes functionality around environments, pipelines, and observability. It exposes deployment history with commit-level traceability, real-time resource utilization graphs, and alerting configuration. Cloud Console also serves as the gateway to Guidewire's support integration — carriers can escalate issues directly from the console with environment context automatically attached to the ticket.

---

## Environment Management

GWCP provisions a standard set of isolated environments for each carrier tenant: development, integration testing, user acceptance testing (UAT), staging, and production. Each environment runs the full InsuranceSuite stack with its own database instance, integration endpoints, and configuration set. Cloud Console allows teams to promote builds between environments through a controlled pipeline. Environment-level configuration (integration URLs, feature flags, rate limits) is managed separately from application code, ensuring the same build artifact can move cleanly across tiers. Carriers can request additional sandbox or performance-testing environments as needed, though each incurs incremental cost.

---

## CI/CD Pipeline — Code Deployment Workflow

GWCP's CI/CD pipeline integrates with carrier source control (typically GitHub Enterprise or Bitbucket) through Jenkins-based build orchestration. When a carrier pushes configuration or code changes to a designated branch, the pipeline triggers automatically: it compiles the Guidewire project, runs unit and integration tests in a containerized build environment, packages the artifact, and publishes it to an artifact repository. From Cloud Console, teams can then deploy that versioned artifact to any target environment. The pipeline enforces quality gates — builds that fail tests or static analysis checks cannot be promoted to higher environments. Carriers can customize pipeline stages, add security scanning steps, and configure notification webhooks for build status changes.

---

## Deployment Model — Rolling Updates and Rollback

GWCP uses a rolling deployment strategy to achieve zero-downtime releases. When a new version is deployed to production, the platform brings up new application server instances running the updated code while continuing to serve traffic on existing instances. Once health checks confirm the new instances are stable, traffic is gradually shifted and old instances are drained and terminated. If health checks fail during rollout, the deployment automatically rolls back to the previous known-good version. Carriers can also trigger manual rollbacks from Cloud Console at any time, reverting to any previously deployed artifact version. Blue-green deployment patterns are supported for major version upgrades where schema changes require coordinated cutover.

---

## Monitoring and Observability

GWCP provides a comprehensive observability stack accessible through Cloud Console. Application logs from all InsuranceSuite servers are aggregated into a centralized logging platform (built on Elasticsearch/OpenSearch) with full-text search, structured filtering by severity/module/transaction-ID, and configurable retention periods. Metrics dashboards display real-time and historical data on request latency, throughput, error rates, JVM heap utilization, database connection pool status, and batch job execution times. Carriers can define custom alert rules that trigger notifications via email, PagerDuty, or webhook when thresholds are breached. Distributed tracing is available for diagnosing performance bottlenecks across service boundaries in the integration layer.

---

## Security and Compliance

GWCP maintains SOC 2 Type II certification, with annual audits covering security, availability, and confidentiality trust service criteria. All data is encrypted at rest using AES-256 and in transit using TLS 1.2+. Access control follows a role-based model (RBAC) with carrier-managed user directories federated via SAML 2.0 or OIDC to the carrier's identity provider. Privileged operations (production deployments, configuration changes) require multi-factor authentication and generate immutable audit trail entries. Network isolation between carrier tenants is enforced at the VPC level. Guidewire undergoes regular penetration testing and maintains a vulnerability management program with defined SLAs for patch application based on severity classification.

---

## Shared Responsibility Model

GWCP follows a clearly delineated shared responsibility model. Guidewire manages the underlying AWS infrastructure, operating system patching, database engine maintenance, network security, platform upgrades, backup execution, and 24/7 infrastructure monitoring. Carriers are responsible for their application-layer configuration (business rules, product definitions, workflows), integration endpoint development and maintenance, data quality, user access management within their tenant, performance testing of custom code paths, and defining business continuity requirements. The boundary sits at the application layer: Guidewire guarantees platform availability and operational integrity while carriers own the functional correctness and performance characteristics of their configurations and customizations.

---

## DevConnect and Developer Tools

DevConnect is Guidewire's developer ecosystem portal providing IDE plugins, API documentation, sample code, and community forums. The Guidewire Studio plugin for IntelliJ IDEA offers syntax highlighting, code completion, and debugging support for Gosu (Guidewire's configuration language) and the InsuranceSuite type system. For local development, carriers can run a containerized InsuranceSuite instance connected to a local database, enabling rapid iteration without deploying to GWCP. The Integration Gateway exposes RESTful APIs documented via OpenAPI specifications that developers can test locally using tools like Postman or automated test suites. DevConnect also hosts Guidewire's Marketplace where carriers can discover and install partner-built accelerators and integrations.

---

## Release Management and Upgrade Cadence

Guidewire delivers platform releases on a defined cadence: major versions annually and minor/patch releases quarterly. Each release includes new features, performance improvements, regulatory updates, and security patches. Carriers on GWCP receive platform-layer updates (infrastructure, security patches, engine optimizations) automatically with no action required. Application-layer updates (new API versions, product model enhancements, UI framework changes) are made available for carrier adoption on a flexible timeline — carriers can evaluate, test, and adopt these at their own pace within a supported version window. Guidewire provides detailed release notes, migration guides, and automated compatibility checks through Cloud Console to streamline the upgrade assessment process.

---

## Performance and Scaling

GWCP provides automatic horizontal scaling of application server instances based on real-time demand signals including CPU utilization, request queue depth, and concurrent user count. The platform's load balancer distributes traffic across healthy instances using least-connections routing with session affinity where required by the application. Database performance is managed through Aurora PostgreSQL with read replicas for reporting workloads, connection pooling via PgBouncer, and automated storage scaling. Carriers can define scaling policies and schedule capacity increases for known peak periods (renewal seasons, catastrophe events). Performance baselines are established during onboarding and monitored continuously — Guidewire's SRE team proactively engages when degradation trends are detected before they impact end users.

---

## Disaster Recovery

GWCP disaster recovery architecture targets an RPO (Recovery Point Objective) of less than one hour and an RTO (Recovery Time Objective) of less than four hours for production environments. Database backups are taken continuously using point-in-time recovery with transaction log shipping to a secondary AWS region. Application state is stateless by design, allowing rapid rehydration from stored configuration and the latest database snapshot. Guidewire conducts regular DR drills (at minimum semi-annually) and provides carriers with runbooks detailing failover procedures, communication protocols, and validation checklists. For carriers requiring stricter DR guarantees, active-active multi-region configurations are available as a premium option with near-zero RPO/RTO at additional infrastructure cost.

---

## Cost Model and Pricing

GWCP uses a consumption-based pricing model anchored to two primary drivers: gross written premium (GWP) of the carrier and transaction volume processed through the platform. Base platform fees cover the standard environment set, a defined level of compute and storage, and Guidewire's operational support. Costs scale with additional environments, higher transaction throughput, expanded storage for document management, and premium support tiers. Performance testing environments, disaster recovery in secondary regions, and marketplace add-ons are priced incrementally. Carriers receive monthly usage reports through Cloud Console showing resource consumption trends, enabling forecasting and budget planning. The model incentivizes carriers to optimize batch processing schedules and archive dormant data to control storage-driven cost growth.
