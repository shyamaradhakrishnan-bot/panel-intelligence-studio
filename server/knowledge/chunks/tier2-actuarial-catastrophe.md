---
domain: actuarial-catastrophe
tier: 2
tags: [actuarial, catastrophe, CAT modeling, RMS, AIR, CoreLogic, climate, AAL, PML, reinsurance]
---

## Catastrophe Modeling Overview

Catastrophe modeling uses computer simulation to estimate the probability and severity of losses from natural and man-made catastrophic events. Unlike traditional actuarial methods that rely on historical loss data, CAT models simulate tens of thousands to millions of potential events — many of which have never been observed — to characterize the full distribution of possible catastrophe losses for a given portfolio of insured exposures.

The need for CAT models arises from the fundamental inadequacy of historical data for pricing and managing catastrophe risk. Major hurricanes, earthquakes, and other catastrophic events are rare, and the historical record is too short and non-stationary to reliably estimate tail risks. CAT models incorporate scientific understanding of hazard processes (meteorology, seismology, hydrology) with engineering vulnerability research and insurance financial modeling to produce probabilistic loss estimates essential for pricing, reserving, reinsurance purchasing, and capital management.

---

## Major CAT Model Vendors

The commercial CAT modeling market is dominated by three vendors: Moody's RMS (Risk Management Solutions), Verisk AIR (Applied Insurance Research), and CoreLogic. Each maintains proprietary models for major perils across global territories, with particularly deep coverage of North American hurricane, earthquake, and severe weather risks.

RMS is known for its RiskLink and Risk Intelligence platforms, with strong market penetration in reinsurance and specialty markets. AIR's Touchstone platform is widely used by primary insurers and reinsurers for portfolio management and regulatory compliance. CoreLogic provides models through its RQE (Risk Quantification and Engineering) division, with particular strength in U.S. property exposure data and spatial analytics. While all three produce loss estimates for the same perils, their underlying scientific assumptions, vulnerability functions, and financial modules differ, leading to meaningful divergence in results — particularly for tail events and secondary perils.

---

## CAT Model Components

Every catastrophe model comprises three sequential modules: the hazard module, the vulnerability module, and the financial module. The hazard module generates a stochastic event set — thousands of simulated catastrophic events with associated physical intensity measures (wind speed, ground acceleration, flood depth) at every modeled location. Each event carries a probability of occurrence derived from scientific research.

The vulnerability module translates physical intensity at each location into damage to structures and contents, expressed as a mean damage ratio (percentage of insured value destroyed) with associated uncertainty. Vulnerability functions vary by construction type, occupancy, building height, and other structural characteristics. The financial module applies insurance policy terms — deductibles, limits, sublimits, coinsurance, and reinsurance structures — to the damage estimates to produce insured loss for each simulated event. The output is a full event loss table (ELT) enabling any desired loss metric calculation.

---

## Key Output Metrics

CAT model outputs are expressed through several standard metrics that characterize different aspects of the loss distribution. AAL (Average Annual Loss) represents the expected annual loss across all simulated years — the long-run average cost of catastrophes. It serves as the baseline for catastrophe pricing and pure premium calculations.

OEP (Occurrence Exceedance Probability) measures the probability that the single largest event in a year exceeds a given threshold, while AEP (Aggregate Exceedance Probability) measures the probability that total annual losses from all events exceed that threshold. PML (Probable Maximum Loss) or its modern equivalent VaR (Value-at-Risk) reports the loss at a specified return period (e.g., 1-in-100-year or 1-in-250-year). TVaR (Tail Value-at-Risk), also called Conditional Tail Expectation, averages all losses beyond the VaR threshold, providing a measure of severity in the tail. These metrics inform capital requirements, reinsurance attachment points, and risk appetite frameworks.

---

## Hurricane Modeling

Hurricane models simulate the full lifecycle of tropical cyclones from genesis through landfall and inland decay. The hazard module generates synthetic storm tracks using statistical models calibrated to historical Atlantic basin activity, with each track carrying intensity parameters (maximum wind speed, central pressure, radius of maximum wind, forward speed) that evolve along the path.

At landfall, the model computes local wind fields, pressure-induced storm surge, and rainfall-driven inland flooding at each exposure location. Wind vulnerability functions account for building characteristics such as roof shape, wall type, opening protection, roof-to-wall connections, and terrain roughness. Storm surge vulnerability addresses foundation type, first-floor height, and flood resistance. Post-2017 model updates have significantly enhanced treatment of inland flood from tropical cyclones, demand surge (post-event price inflation for materials and labor), and loss amplification from sequential storms in active seasons.

---

## Earthquake Modeling

Earthquake models begin with seismic source characterization: identifying active fault segments, subduction zones, and background seismicity, and assigning magnitude-frequency relationships to each source. The model generates thousands of potential ruptures, each with a location, magnitude, rupture geometry, and occurrence probability derived from paleoseismic and geodetic data.

Ground motion at each site is computed using attenuation relationships (ground motion prediction equations) that account for source characteristics, distance, path effects, and local soil conditions (site amplification). Vulnerability functions translate ground motion intensity (peak ground acceleration, spectral acceleration) into structural damage, differentiating by construction type (wood frame, unreinforced masonry, steel moment frame, tilt-up concrete), building age, height, and retrofitting status. Secondary perils — fire following earthquake, liquefaction, landslide, and tsunami — are modeled as correlated sub-perils that can significantly amplify losses beyond shaking damage alone.

---

## Severe Convective Storm Modeling

Severe convective storm (SCS) models address the trio of hail, tornado, and straight-line wind events associated with thunderstorm systems. These perils are challenging to model because individual storms are small-scale (tornadoes may be only hundreds of meters wide) and short-lived, making historical observations sparse relative to the spatial resolution needed for portfolio analysis.

Hail models simulate storm cells producing hailstones of varying size distributions across swath paths, with vulnerability depending on roofing material (asphalt shingle, tile, metal), siding type, and auto exposure. Tornado models generate tracks with intensity profiles (Enhanced Fujita scale), where even small shifts in path can mean the difference between total destruction and no damage for a specific location. The high spatial granularity required for SCS modeling — individual building placement matters for tornado — makes precise geocoding of exposures critical. Recent model advances incorporate changing severe weather climatology patterns, including potential shifts in Tornado Alley and increasing hail frequency in previously low-risk areas.

---

## Wildfire Modeling

Wildfire catastrophe models simulate fire ignition, spread, and suppression across landscapes to estimate insured losses from conflagrations. Key modeling components include fuel load characterization (vegetation type, moisture content, density), weather scenarios (temperature, humidity, wind speed and direction — particularly critical foehn winds like Santa Ana or Diablo events), topographic effects on fire spread, and the wildland-urban interface (WUI) where structures intermingle with combustible vegetation.

Ember transport modeling has emerged as a critical capability, as embers can ignite structures well ahead of the fire front, creating spot fires that bypass firebreaks and defensible space. Vulnerability depends on construction materials (roof covering, exterior wall, deck, vent screening), vegetation clearance around structures (defensible space), and community-level factors such as road access for evacuation and firefighting resources. Post-2017/2018 California events (Tubbs, Camp, Woolsey fires), vendors substantially enhanced wildfire models to address underestimation of losses in WUI communities.

---

## Flood Modeling

Flood catastrophe models address three distinct flood mechanisms: riverine flooding (river overflow from sustained rainfall or snowmelt), pluvial flooding (surface water from localized intense rainfall exceeding drainage capacity), and coastal flooding (storm surge, wave action, and sea-level-related inundation). Each mechanism requires different hazard modeling approaches and produces distinct spatial patterns of inundation.

Riverine models simulate rainfall events, route water through catchment systems, and compute flood extent and depth using hydrological and hydraulic models with digital elevation data. Pluvial models are computationally intensive, requiring high-resolution terrain data (LiDAR-derived) and urban drainage network characterization. Coastal flood models integrate tropical and extratropical storm simulations with tidal conditions and sea-level scenarios. First-floor elevation relative to flood level is the dominant vulnerability variable, making building-level data quality (foundation type, lowest floor elevation, flood-proofing measures) critical for accurate loss estimation.

---

## Model Uncertainty and Blending

No single CAT model represents objective truth — each embeds scientific judgments, simplifying assumptions, and calibration choices that produce different estimates of the same risk. Comparing results across vendors (RMS, AIR, CoreLogic) for the same portfolio routinely reveals differences of 30-50% or more at tail return periods, reflecting genuine epistemic uncertainty about hazard frequency, intensity, and vulnerability relationships.

Model blending combines outputs from multiple models to produce a composite view that may be more robust than any individual model. Common approaches include simple averaging (equal weight to each model), credibility-weighted blending (based on model validation performance), and selective blending (using different models for different perils or regions based on demonstrated strengths). The blending methodology should be documented and consistently applied, as the resulting loss estimates drive reinsurance purchasing, capital allocation, and rate filings. Regulators increasingly expect companies to demonstrate understanding of inter-model differences rather than relying on a single vendor's output.

---

## Climate Change Integration in CAT Models

Climate change introduces non-stationarity into catastrophe risk assessment: historical patterns may not represent future hazard frequency or intensity. CAT model vendors are incorporating climate science through various mechanisms, including near-term event set updates reflecting observed changes in sea surface temperatures, adjusted storm frequency and intensity distributions, and long-term scenario-based projections aligned with Representative Concentration Pathways (RCPs) or Shared Socioeconomic Pathways (SSPs).

Key climate-impacted perils include tropical cyclone intensification (higher peak wind speeds, wetter storms, slower translational speeds), sea-level rise (amplifying storm surge and coastal flooding at all return periods), wildfire (extended fire seasons, drier fuels, more extreme fire weather), and changing precipitation patterns affecting both flood and drought risk. Insurers face the challenge of incorporating these forward-looking views into pricing (typically 1-year prospective) and capital planning (3-5 year time horizons) while managing the deep uncertainty in climate projections and the timing of risk materialization.

---

## CAT Modeling for Reinsurance Purchasing

Catastrophe models provide the analytical foundation for structuring and pricing reinsurance programs. Cedants use model output to determine optimal attachment points (retention levels), layer limits, and aggregate coverage based on their risk appetite and capital position. The OEP curve informs per-occurrence excess-of-loss placement, while the AEP curve guides aggregate cover and reinstatement analysis.

Reinsurers use models to price catastrophe risk across their portfolios, assessing both individual deal profitability (technical price relative to premium) and portfolio accumulation management. Model output drives calculation of rate-on-line (premium as a percentage of limit), the ILW (Industry Loss Warranty) market, and catastrophe bond (ILS) pricing. The difference between cedant and reinsurer model views — due to model version, assumptions, or vendor choice — creates the basis for market negotiation, making model transparency and assumption documentation critical to efficient risk transfer.

---

## Regulatory Use of CAT Models

Insurance regulators rely on catastrophe model output for multiple supervisory functions. Rate filings for catastrophe-exposed lines (Florida homeowners, California earthquake) often require model-based loss estimates to justify hurricane or earthquake provisions in the rate. Regulators may specify approved models (Florida Commission on Hurricane Loss Projection Methodology certifies acceptable models for rate filings) or require specific modeling standards.

Capital adequacy frameworks — including the NAIC Risk-Based Capital system, Solvency II (EU), and rating agency capital models (AM Best BCAR, S&P) — use modeled catastrophe losses at specified return periods as inputs to capital requirements. Catastrophe risk charges are typically based on the 1-in-100-year or 1-in-250-year net loss after reinsurance. Regulators may also require catastrophe stress testing, reverse stress testing (identifying scenarios that would exhaust capital), and Own Risk and Solvency Assessment (ORSA) documentation incorporating modeled catastrophe scenarios.

---

## Managing Model Change

CAT model vendors periodically release major version updates that incorporate new scientific research, updated vulnerability data, improved resolution, and recalibrated parameters based on recent event validation. These updates can significantly change modeled loss estimates — version changes of 20-50% at the portfolio level are not uncommon — creating challenges for multi-year strategic planning, reinsurance program continuity, and regulatory compliance.

Effective model change management requires advance impact assessment (running the new version against the existing portfolio before official adoption), clear communication to stakeholders (underwriting, finance, reinsurance, board) about what changed and why, transition planning for rate filings (regulatory acceptance of new model versions), and documentation of whether changes reflect genuine risk reassessment versus model methodology improvement. Companies typically maintain parallel results during transition periods and may phase in model changes over multiple underwriting cycles to avoid rate disruption.
