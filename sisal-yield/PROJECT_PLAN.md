# SISAL-SENSE — KSEF Project Plan (Draft)

**Title:** SISAL-SENSE: An Offline Regression Model for Forecasting Sisal Fibre Yield in Taita Taveta County
**School:** Kenyatta High School Mwatate · **Category:** Computer Science (Senior School) · **Level:** Grade 11

## 1. Why this topic
- Taita Taveta is Kenya's largest sisal producer, with 9,462.90 tonnes in 2024 (35% of national volume). The largest sisal estate, Teita Estates, is in Mwatate. ([Daily Nation, Oct 2025](https://nation.africa/kenya/business/-kenya-sisal-exports-surge-on-bigger-nigeria-orders-5228854); [SAFIC AgriIntel](https://test.saficai.safic.org/counties/taita-taveta))
- National output fell 19.4% in 2025 because of drought, disease and wildfires. Farmers and estates need better planning. ([Kenyan Wallstreet, Oct 2026](https://kenyanwallstreet.com/kenyas-sisal-trade-shrinks-as-three-markets-go-silent))
- **Novelty check:** My searches found no KSEF or school computer project on sisal yield forecasting. The search was not exhaustive, so verify this with your teacher and the KSEF archive before you claim it as original.

## 2. Problem statement
Sisal blocks are harvested on schedules set by habit, not by data. Estates and smallholders cannot easily predict how much fibre a block will yield, so harvest and labour planning is weak.

**Focus question:** Can a linear model using rainfall, leaf count, leaf length, plant age, disease score and days since harvest predict fibre yield per hectare more accurately than the simple average?

**Hypothesis:** The model's cross-validated mean absolute error will be lower than the average-only baseline.

## 3. Variables
- **Independent (measured per block):** rain30 (mm), leaves per plant, average leaf length (cm), plant age (months), disease score 0–3, days since last harvest.
- **Dependent:** fibre yield (kg/ha) at the next harvest.
- **Controls:** same measuring method and person, same block size, same leaf-measurement rule.

## 4. Method
- Multiple linear regression with ridge regularisation (λ = 1), solved exactly with Gaussian elimination. Written from scratch in plain JavaScript; runs offline.
- Features are standardised using training data only.
- Validation: 5-fold cross-validation. Metrics: MAE, RMSE, R², compared against the mean-only baseline.

## 5. Data plan (critical; this decides your score)
- Measure at least **120 block-visits** (for example, 4 blocks × 6 months × 5 samples) at a partner estate or with smallholder permission.
- Record each variable in a data sheet. Keep the raw sheets, which form part of the project data file.
- Weigh fibre from a fixed area and convert to kg/ha. Ask the estate supervisor to check your measurements.
- Replace the simulated rows in `demo-data.js` with your records. Report that all results come from real data.
- Get written permission before collecting data on any estate.

## 6. Score-sheet mapping
Session 1 (write-up and poster): background, focus question, variables, tables and graphs (predicted vs actual, baseline comparison), analysis, discussion of limitations (e.g. sample size, rainfall measurement), conclusions, references (at least 15), acknowledgements (estate, extension officer), project data file.
Session 2 (oral): explain regression and cross-validation in your own words, justify the variables, and answer how the model would be used. Demo: `sisal-yield/sisal-sense.html`.

## 7. Timeline
| When | Task |
|---|---|
| Now–Jan 2027 | Get permission and a partner estate; collect data (dry and wet seasons). |
| Jan–Feb 2027 | Clean data, retrain model, write chapters, build poster. |
| Feb 2027 | Sub-county. |
| Feb–Mar 2027 | County, then Coast Region. |

## 8. Honest risks
- **Uniqueness is not guaranteed.** I found no comparable project, but my search was limited.
- **Results depend on real data.** The demo currently gives high accuracy only because it was simulated from assumed relationships.
- **Judges will test your reasoning.** Explain why each variable matters and what the model cannot do.
- **Winning is not guaranteed.** Quality of data and presentation decide outcomes.
