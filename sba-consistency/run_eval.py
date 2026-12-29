"""Evaluate the checker against synthetic ground truth. SIMULATED DATA ONLY.

Compares three methods at the teacher level:
  naive        - flag mean >= 3.5 (baseline)
  no-history   - full checker, scores only (no prior-term column)
  full         - full checker with prior-term scores
"""
import checker
import simulate


def confusion(flagged, labels):
    tp = fp = fn = tn = 0
    for key, is_inflated in labels.items():
        hit = key in flagged
        if is_inflated and hit:
            tp += 1
        elif is_inflated:
            fn += 1
        elif hit:
            fp += 1
        else:
            tn += 1
    return tp, fp, fn, tn


def rates(tp, fp, fn, tn):
    precision = tp / (tp + fp) if tp + fp else 0.0
    recall = tp / (tp + fn) if tp + fn else 0.0
    fpr = fp / (fp + tn) if fp + tn else 0.0
    return precision, recall, fpr


def run(seeds=(1, 2, 3, 4, 5)):
    methods = {'naive': None, 'no-history': None, 'full': None}
    totals = {m: [0, 0, 0, 0] for m in methods}
    print('%-5s | %-11s | %-9s %-9s %-9s' % ('seed', 'method', 'precision', 'recall', 'FP rate'))
    for seed in seeds:
        recs, labels = simulate.generate(seed)
        no_hist = [dict(r, prior=None) for r in recs]
        results = {
            'naive': checker.naive(checker.summarise(recs)),
            'no-history': checker.check(checker.summarise(no_hist)),
            'full': checker.check(checker.summarise(recs)),
        }
        for m, flagged in results.items():
            c = confusion(flagged, labels)
            for i in range(4):
                totals[m][i] += c[i]
            p, r, f = rates(*c)
            print('%-5d | %-11s | %-9.3f %-9.3f %-9.3f' % (seed, m, p, r, f))
    print()
    print('Totals across seeds:')
    for m in methods:
        p, r, f = rates(*totals[m])
        print('  %-11s precision %.3f  recall %.3f  FP rate %.3f' % (m, p, r, f))


if __name__ == '__main__':
    run()
