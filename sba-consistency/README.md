# SBA Score-Consistency Checker (prototype)

Flags teachers whose school-based assessment scores look unusual compared
with other teachers in the same school and learning area, so a moderator can review them.

**A flag is a prompt for review, never proof of wrongdoing.** A genuinely strong
class can look like an inflated one from scores alone.

## Status
- Prototype on **synthetic data only**. No real Kenyan school data has been tested.
- Standard library only (Python 3). No internet, no paid tools.

## Run
    python3 test_checker.py          # unit tests
    python3 run_eval.py              # evaluation on simulated data, seeds 1-5
    python3 checker.py scores.csv    # check a real score file

## Input format (scores.csv)
Columns: school, area, teacher, learner, score, prior (optional, last term's score).

## Results on synthetic data (totals across 5 seeds)
| Method | Precision | Recall | False-flag rate |
|---|---|---|---|
| Naive (mean >= 3.5) | 0.36 | 0.01 | 0.003 |
| Checker, no history | 0.39 | 0.14 | 0.037 |
| Checker, with history | 0.62 | 0.42 | 0.043 |

These numbers come from injected errors that we designed, so they show the code works,
not that it works on real schools. Recall is limited by design: inflation is one band on
half of learners. Prior-term scores improve results a lot.

## Not yet done
- Real score files and independent moderator labels.
- Consent and data-protection plan for learner data.
- Checking the official KNEC scoring bands and file format.
