"""
Evaluate PRICE-AUDIT against the baseline on synthetic data with known errors.
Run: python3 price-audit/run_eval.py
"""
from audit import audit, baseline
from simulate import ERROR_TYPES, generate


def score(records, flagged_ids):
    truth = {r["id"]: r["_truth"] for r in records}
    clean = [rid for rid, t in truth.items() if t is None]
    injected = {rid for rid, t in truth.items() if t is not None}
    flagged = set(flagged_ids)
    tp = len(flagged & injected)
    precision = tp / len(flagged) if flagged else 0.0
    recall = tp / len(injected) if injected else 0.0
    fp_rate = len(flagged & set(clean)) / len(clean) if clean else 0.0
    per_type = {}
    for kind in ERROR_TYPES + ["duplicate"]:
        ids = [rid for rid, t in truth.items() if t == kind]
        per_type[kind] = len(flagged & set(ids)) / len(ids) if ids else 0.0
    return precision, recall, fp_rate, per_type


def main(seeds=(1, 2, 3, 4, 5)):
    rows = []
    for seed in seeds:
        records, ref = generate(seed=seed)
        audited = set(audit(records, ref).keys())
        base = baseline(records)
        rows.append((seed, score(records, audited), score(records, base)))

    print("Seed  | Audit precision recall FPrate | Baseline precision recall FPrate")
    for seed, a, b in rows:
        print(f"{seed:<5} | {a[0]:.3f}     {a[1]:.3f}  {a[2]:.3f}  | {b[0]:.3f}     {b[1]:.3f}  {b[2]:.3f}")

    print("\nRecall by injected error type (audit, averaged over seeds):")
    for kind in ERROR_TYPES + ["duplicate"]:
        avg = sum(a[3][kind] for _, a, _ in rows) / len(rows)
        base_avg = sum(b[3][kind] for _, _, b in rows) / len(rows)
        print(f"  {kind:<10} audit {avg:.3f}   baseline {base_avg:.3f}")


if __name__ == "__main__":
    main()
