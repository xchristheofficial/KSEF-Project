# PRICE-AUDIT — KSEF project plan (draft)

**Title:** PRICE-AUDIT: Automated quality auditing of public food-price data for Kenya's 47 counties
**Category:** Computer Science (Senior School) · **Scope:** National

## Status — read this first
- The prototype runs, and its unit tests pass (`python3 -m unittest test_audit.py`).
- **All results so far come from synthetic data with errors we injected ourselves.** The rules were written to catch those exact patterns, so near-perfect recall proves only that the code works. It is **not evidence** the tool works on real Kenyan data.
- No real Kenyan price data is in this repository yet.

## Problem
Public food-price sources disagree and contain errors that can mislead farmers, traders and officials:
- **Stale data shown as live.** KADIC labels its dashboard "LIVE quotes", but its latest displayed observation was dated 6 March 2026 when the page was checked on 20 October 2026. ([Streamline, Oct 2026](https://streamlinefeed.co.ke/news/kadic-market-data-check-the-date-before-you-sell))
- **Unit confusion.** KADIC shows dry maize at KSh4,300 per 90 kg bag and separately at KSh44 per kg, and the two don't convert cleanly. ([same source](https://streamlinefeed.co.ke/news/kadic-market-data-check-the-date-before-you-sell))
- **County mismatch.** KADIC lists 72 "counties with markets" for a country with 47 counties. ([same source](https://streamlinefeed.co.ke/news/kadic-market-data-check-the-date-before-you-sell))
- **Estimates mixed with observations.** The World Bank food-price dataset is largely model-estimated, with only about 3,000 directly observed maize values out of about 55,000 rows. ([243David/kenya-maize-price-forecasting](https://github.com/243David/kenya-maize-price-forecasting))

**Focus question:** Can rule-based auditing find errors in public food-price records more reliably than a naive range check, with few false alarms?

**Hypothesis:** On verified real records, the audit will catch a larger share of errors than a naive range-and-median check, while keeping false alarms on clean records below 5%.

## Method (current prototype)
Rules in `audit.py`:
| Rule | What it catches | Threshold (assumption) |
|---|---|---|
| stale | Feed silent too long, or same price repeated | 45 days |
| unit | Price outside plausible per-kg range | KSh 20–200/kg |
| county | Recorded county ≠ market's county | — |
| duplicate | Same source, market, product, date repeated | — |
| outlier | Robust z-score within a market-product series | 3.5 |
| disagree | Record ≥40% away from the other source's consensus within ±21 days | 40% |

Baseline (`baseline()`): range check plus a 0.5×–2× check against the series median.

**Independent variables:** the record's source, market, date and price fields. **Dependent variable:** whether the record contains an error (verified by ground truth).

## Evaluation (to do on real data)
1. Collect snapshots from KAMIS, KADIC and the World Bank/FAO dataset over at least six months, timestamped at collection.
2. **Ground truth:** spot-check a random sample against market clerks, county extension officers or published bulletins. Two people label each record, and disagreements are resolved by a third.
3. Report precision, recall and false-alarm rate per rule and overall, against the baseline, with bootstrap confidence intervals.
4. Calibrate thresholds on one half of the labelled data and test on the other half. Never tune on the test half.
5. Limitations: sample size, which markets are covered, whether labels are reliable.

## Data and permissions (must be resolved before collecting)
- **KAMIS:** check the Ministry's terms of use before storing or sharing copies.
- **KADIC:** check its terms, and do not treat its dashboard figures as offers to buy or sell.
- **World Bank food-price data:** check the licence on the source page.
- **Market clerks and officers:** get written consent for any spot checks.

## Score-sheet mapping (KSEF Grand Award rubric)
- **Research question (10):** the focus question above, tied to a named gap.
- **Design and method (15):** rule design, baseline, pre-registered thresholds, the labelling protocol.
- **Execution (20):** real labelled data, precision and recall with confidence intervals, the calibration/test split.
- **Creativity and impact (20):** a national tool that flags unreliable prices before they are used.
- **Presentation (35):** a clear poster, and an interview where you can explain every rule, threshold and limitation.

## Risks
- **Uniqueness:** I haven't found a national KSEF entry on auditing public price data, but my search wasn't exhaustive. Your teacher should check the KSEF archive.
- **Judging as data cleaning:** the rules must be justified and evaluated rigorously, or judges may see this as tidying data rather than computing research.
- **Ground truth:** the spot checks depend on access to clerks or officers. Arrange this early.
- **Overclaiming:** the synthetic results must never be presented as real-world accuracy.

## Timeline (to be set with your teacher)
| When | Task |
|---|---|
| Now–Jan 2027 | Confirm data terms; begin snapshot collection; secure ground-truth contacts. |
| Jan–Feb 2027 | Label records; calibrate on half; test on the other half; write the report. |
| Feb 2027 | Sub-county. |
| Feb–Mar 2027 | County, then Coast Region. |
