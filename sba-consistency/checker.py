"""SBA score-consistency checker. Standard library only.

Flags teachers whose school-based assessment (SBA) scores look unusual
compared with other teachers in the same school and learning area.

A flag is a prompt for moderator review. It is never proof of wrongdoing:
a strong class can look the same as an inflated one from scores alone.
"""
import csv
import statistics
import sys
from collections import defaultdict

TOP_BAND = 4          # top band on a 1-4 scale
MIN_LEARNERS = 15     # teachers with fewer scored learners are not judged
MIN_PEERS = 2         # need at least this many comparable teachers
MEAN_GAP = 0.5        # band points above the peer median mean
TOP_SHARE = 0.7       # share of learners at the top band
PEER_TOP_SHARE = 0.3  # peers' typical share at the top band
JUMP_GAP = 0.4        # band points more than peers' change since last term
NAIVE_MEAN = 3.5      # baseline: flag any teacher whose mean is this high


def load_csv(path):
    """Read scores. Columns: school, area, teacher, learner, score[, prior]."""
    recs = []
    with open(path, newline='', encoding='utf-8') as f:
        for r in csv.DictReader(f):
            prior = (r.get('prior') or '').strip()
            recs.append({
                'school': r['school'].strip(),
                'area': r['area'].strip(),
                'teacher': r['teacher'].strip(),
                'learner': r['learner'].strip(),
                'score': float(r['score']),
                'prior': float(prior) if prior else None,
            })
    return recs


def summarise(recs):
    """Per-teacher summary keyed by (school, area, teacher)."""
    groups = defaultdict(list)
    for r in recs:
        groups[(r['school'], r['area'], r['teacher'])].append(r)
    out = {}
    for key, rs in groups.items():
        scores = [r['score'] for r in rs]
        n = len(scores)
        jumps = [r['score'] - r['prior'] for r in rs if r['prior'] is not None]
        out[key] = {
            'n': n,
            'mean': statistics.fmean(scores),
            'top': sum(1 for x in scores if x >= TOP_BAND) / n,
            'jump': statistics.fmean(jumps) if len(jumps) >= MIN_LEARNERS else None,
        }
    return out


def _peers(key, stats):
    """Other judgeable teachers in the same school and learning area."""
    school, area, _ = key
    return [stats[k] for k in stats
            if k != key and k[0] == school and k[1] == area
            and stats[k]['n'] >= MIN_LEARNERS]


def check(stats):
    """Return {teacher_key: [reasons]} for every teacher with at least one flag."""
    flags = {}
    for key, me in stats.items():
        if me['n'] < MIN_LEARNERS:
            continue
        peers = _peers(key, stats)
        if len(peers) < MIN_PEERS:
            continue
        reasons = []
        peer_mean = statistics.median(p['mean'] for p in peers)
        if me['mean'] - peer_mean >= MEAN_GAP:
            reasons.append('mean above peers')
        peer_top = statistics.median(p['top'] for p in peers)
        if me['top'] >= TOP_SHARE and peer_top <= PEER_TOP_SHARE:
            reasons.append('top band concentration')
        peer_jumps = [p['jump'] for p in peers if p['jump'] is not None]
        if me['jump'] is not None and len(peer_jumps) >= MIN_PEERS:
            if me['jump'] - statistics.median(peer_jumps) >= JUMP_GAP:
                reasons.append('jump since last term')
        if reasons:
            flags[key] = reasons
    return flags


def naive(stats):
    """Baseline: flag any judgeable teacher whose mean is high in absolute terms."""
    return {k: ['mean >= %.1f' % NAIVE_MEAN] for k, s in stats.items()
            if s['n'] >= MIN_LEARNERS and s['mean'] >= NAIVE_MEAN}


def main(argv):
    if len(argv) != 2:
        print('usage: python3 checker.py scores.csv')
        return 2
    stats = summarise(load_csv(argv[1]))
    flags = check(stats)
    print('Teachers judged: %d' % sum(1 for s in stats.values() if s['n'] >= MIN_LEARNERS))
    print('Teachers flagged for review: %d' % len(flags))
    for key in sorted(flags):
        school, area, teacher = key
        print('  %s | %s | %s: %s' % (school, area, teacher, '; '.join(flags[key])))
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv))
