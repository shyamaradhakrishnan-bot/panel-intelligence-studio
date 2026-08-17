---
domain: actuarial-pricing
tier: 2
tags: [actuarial, pricing, rating, territory, class plan, GLM, predictive, usage-based, insurance]
---

## P&C Insurance Pricing Overview

Property and casualty insurance pricing determines the premium charged to transfer risk from the policyholder to the insurer. The fundamental pricing equation decomposes the premium into its component parts: pure premium (expected losses per exposure), fixed and variable expenses (commissions, general expenses, taxes), and a profit and contingency provision. The goal is to set rates that are adequate (sufficient to cover all obligations), not excessive (not unreasonably high relative to risk), and not unfairly discriminatory (differences in price reflect differences in expected cost).

Pricing actuaries analyze historical loss experience, adjust for trend and development, project future costs, and allocate those costs to individual risks based on measurable risk characteristics. The process must balance statistical accuracy with regulatory acceptance, market competitiveness, and operational feasibility. Rate changes are typically filed with state regulators, who review the actuarial justification before rates take effect.

---

## Pure Premium and Loss Cost Methods

The pure premium method calculates the indicated rate by dividing projected ultimate losses and LAE (loss adjustment expense) by projected exposures, then loading for expenses and profit. The formula is: Rate = (Pure Premium) / (1 - Variable Expense Ratio - Profit Provision). This approach requires the actuary to estimate all cost components independently and combine them into a final rate.

The loss cost method, used by advisory organizations such as ISO (Insurance Services Office), develops loss costs (pure premiums without expense or profit loading) that member companies can adopt. Each insurer then applies its own expense and profit factors (the loss cost multiplier) to derive final rates. This approach promotes consistency in loss cost estimation while allowing competitive differentiation in expense management and profit targets. Both methods must produce the same indicated rate when applied consistently.

---

## Rating Algorithm Components

The rating algorithm translates risk characteristics into a premium for each individual policy. It typically begins with a base rate (the starting point for a reference class), then applies multiplicative or additive factors for each rating variable. Common components include territory factors, class factors, increased limits factors, deductible credits, experience rating modifications, schedule rating credits or debits, and package discounts.

The multiplicative structure means each factor represents a relativity to the base class. For example, a territory factor of 1.30 indicates that location carries 30% higher expected losses than the base territory. The order of factor application can matter when caps, minimums, or transition rules are applied. Modern rating plans may incorporate hundreds of variables processed through complex algorithms, though transparency requirements often constrain complexity for personal lines products.

---

## Territory Rating

Territory rating recognizes that geographic location is a significant predictor of insurance loss costs. Urban areas generally exhibit higher auto theft and collision frequency than rural areas; coastal zones face hurricane and flood exposure; regions with specific soil types face different foundation damage risks. Territories are defined by grouping geographic units (ZIP codes, counties, census tracts) with similar expected loss experience.

Territory definition involves statistical analysis of loss experience by geographic unit, credibility weighting to stabilize volatile small-area estimates, and smoothing to avoid implausible rate discontinuities at boundaries. Regulators scrutinize territory plans for potential proxy discrimination — where geographic factors correlate with protected classes such as race or income. Modern approaches use continuous spatial models (geographic smoothing, distance-to-hazard variables) rather than discrete territory boundaries, enabling more granular and actuarially defensible geographic differentiation.

---

## Class Plan Design

Class plans group risks with similar expected loss characteristics into rating categories based on observable, objective criteria. For personal auto, common class variables include driver age, gender (where permitted), marital status, vehicle use (commute vs. pleasure), annual mileage, and vehicle type. For homeowners, variables include construction type, protection class, age of home, and roof material.

Effective class plan design requires that variables be statistically significant predictors of loss, objectively measurable and verifiable, not subject to manipulation by the policyholder (to prevent adverse selection), and acceptable to regulators and the public. Each class should be large enough to produce credible experience and homogeneous enough that within-class variation is small relative to between-class variation. The actuary must balance granularity (more classes, better risk differentiation) against credibility (fewer classes, more stable estimates) and operational complexity.

---

## Experience Rating and Schedule Rating

Experience rating adjusts an individual commercial risk's premium based on its own historical loss experience relative to expectations for its class. The experience modification factor (mod) compares actual losses to expected losses, with credibility weighting that increases with the risk's size (measured by expected losses). A mod below 1.00 indicates better-than-average experience and earns a premium credit; above 1.00 earns a debit.

Schedule rating applies judgment-based credits or debits (typically capped at plus or minus 25-40%) for risk characteristics not fully captured by the class plan, such as management quality, safety programs, premises condition, or equipment maintenance. Unlike experience rating, schedule rating is prospective and qualitative, relying on underwriter assessment rather than statistical formulas. Both mechanisms serve to improve individual risk equity and incentivize loss prevention by making premium responsive to the insured's own risk profile.

---

## Individual Risk Rating for Commercial

Large commercial risks often warrant individual risk rating approaches that go beyond standard class-plan pricing. Loss-sensitive programs — including retrospective rating, large deductible plans, and self-insured retentions — allow the insured's premium to vary directly with actual loss experience during the policy period, subject to minimum and maximum premium constraints.

Retrospective rating plans calculate the final premium after the policy period using a formula: Retro Premium = (Basic Premium + Converted Losses + Excess Loss Premium) * Tax Multiplier, bounded by minimum and maximum premiums. The basic premium covers fixed expenses and the insurance charge for limiting premium variability. These programs are appropriate for large, financially sophisticated insureds who can absorb premium variability in exchange for direct alignment between their loss control efforts and their insurance costs.

---

## GLM for Pricing

Generalized Linear Models (GLMs) have become the standard multivariate technique for insurance pricing. GLMs extend classical linear regression by allowing the response variable to follow distributions from the exponential family (Poisson for claim frequency, Gamma for claim severity) and by linking the linear predictor to the mean through a specified link function (log link for multiplicative tariffs).

The modeling process involves selecting candidate predictor variables, fitting the model using maximum likelihood estimation, testing variable significance (deviance tests, AIC/BIC), checking for interactions, and validating on holdout data. GLMs produce relativities for each factor level that are adjusted for the confounding effects of other variables — a critical advantage over traditional univariate analysis where correlations between rating variables can distort relativity estimates. Model output translates directly into the multiplicative rating structure used in production systems.

---

## Multivariate Pricing Models

Traditional univariate pricing analyzes each rating variable independently, producing one-way relativities that fail to account for correlations between variables. For example, young drivers may also drive high-performance vehicles, causing a univariate analysis to overstate the impact of both age and vehicle type. Multivariate models — primarily GLMs but also GAMs (Generalized Additive Models), gradient-boosted machines, and neural networks — disentangle these effects.

The transition from univariate to multivariate pricing requires careful consideration of model complexity, interpretability, regulatory acceptance, and operational implementation. Many jurisdictions require that filed rates be explainable and that the contribution of each variable be demonstrable. This creates tension between predictive power (complex models) and transparency (simple models). Actuaries increasingly use complex models for insight and variable selection, then distill findings into GLM structures suitable for filing and production implementation.

---

## Usage-Based Insurance Pricing

Usage-based insurance (UBI) programs collect real-time driving data through telematics devices (OBD-II dongles, smartphone apps, or embedded vehicle systems) and use this behavioral data to price auto insurance more precisely. Key variables include miles driven, time of day, hard braking frequency, rapid acceleration, cornering force, phone distraction, and speed relative to posted limits.

Telematics scoring models convert raw sensor data into risk scores that predict loss propensity. These scores may serve as discount-only programs (rewarding safe drivers with up to 30-40% discounts), full rating variables integrated into the class plan, or pay-per-mile products where premium scales linearly with exposure. Actuarial challenges include data volume management, model updating frequency, selection bias (safer drivers opt in), privacy concerns, regulatory acceptance of opaque algorithmic scoring, and integrating short-term behavioral data with long-term loss experience.

---

## Competitive Pricing Considerations

While actuarial pricing focuses on cost-based rate adequacy, market dynamics require consideration of competitive position, price elasticity, and customer lifetime value. Price optimization — the practice of adjusting rates based on willingness-to-pay rather than pure cost — has been restricted or banned by many state regulators who view it as unfairly discriminatory because price differences would not reflect cost differences.

Legitimate competitive pricing analysis includes monitoring market position by segment (identifying where the company is priced above or below market), analyzing shopping and retention patterns by price change magnitude, segmenting the book by profitability to identify opportunities for targeted rate action, and assessing the competitive landscape to understand how rate changes will affect new business and retention volumes. The actuary's role is ensuring that competitive actions do not compromise overall rate adequacy.

---

## Rate Level Indications

The overall rate level indication quantifies the percentage change needed in current rates to achieve the target combined ratio or return on equity. The calculation adjusts historical loss experience to current cost levels (loss development, trend, benefit level changes), compares projected costs to current revenue (on-level premium), and expresses the gap as a percentage adjustment.

The standard formula is: Indicated Change = (Projected Loss Ratio + Fixed Expense Ratio) / (1 - Variable Expense Ratio - Target Profit Provision) - 1.0. Key adjustments include on-leveling premium to current rate levels using historical rate change factors, developing losses to ultimate, trending losses to the prospective period, and adjusting for operational changes (deductible shifts, coverage modifications). The indication provides the actuarial basis for rate filings, though business decisions may implement less than the full indication over multiple filings.

---

## Trend Analysis

Trend analysis projects how loss costs change over time, enabling the actuary to estimate future costs from historical experience. Loss trend encompasses frequency trend (change in claim rate per exposure) and severity trend (change in average cost per claim). Premium trend reflects changes in average premium due to distributional shifts, exposure growth, and rate changes.

Frequency trends for personal auto have shown long-term decline (improved vehicle safety, better roads) with recent increases attributed to distracted driving and increased miles driven. Severity trends are driven by medical cost inflation, litigation costs, vehicle repair costs (technology, labor rates, parts availability), and social inflation (expanding theories of liability, nuclear verdicts). Trend selection involves fitting mathematical models (exponential, linear) to historical data, evaluating goodness of fit, and exercising judgment about whether historical patterns will continue.

---

## Credibility Weighting in Pricing

Credibility theory provides the mathematical framework for blending an individual risk's or class's own experience with external benchmarks when the risk's own data is insufficient for reliable estimation. The classical credibility formula is: Estimate = Z * (Subject Experience) + (1 - Z) * (Complement of Credibility), where Z is the credibility weight assigned to the subject's own data.

Full credibility (Z = 1.0) is achieved when the subject's expected claim count exceeds a threshold (commonly 1,082 claims for full credibility within plus or minus 5% of the true mean with 90% probability). Partial credibility is typically assigned using the square root rule: Z = sqrt(n/n_full). Buhlmann credibility provides a more sophisticated framework based on the ratio of within-risk variance to total variance. In pricing, credibility determines how much weight individual state, territory, or class experience receives versus countrywide or industry benchmarks in setting relativities.
