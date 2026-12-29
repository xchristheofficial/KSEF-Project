"""Synthetic SBA score generator with injected inflation.

ALL DATA IS SIMULATED. Schools and teachers are invented. Ground-truth labels
are known only because we chose them here. Real evaluation needs real
score files and independent moderator labels.

Teacher kinds:
  honest   - scores follow the learner's ability.
  strong   - a genuinely stronger class (ability and prior shifted together).
             Should NOT be flagged. A useful false-positive trap.
  inflated - about half of learners get one extra band on this term's score
             only, with no matching change in their prior-term score.
"""
import random

AREAS = ['Mathematics', 'English', 'Integrated Science']


def band(x):
    return min(4, max(1, round(x)))


def generate(seed, n_schools=60):
    rnd = random.Random(seed)
    recs = []
    labels = {}  # (school, area, teacher) -> True if inflated
    for si in range(n_schools):
        school = 'S%03d' % si
        school_shift = rnd.gauss(0, 0.3)
        for area in AREAS:
            for t in range(rnd.randint(2, 4)):
                teacher = '%s-%s-T%d' % (school, area[:3].upper(), t)
                u = rnd.random()
                if u < 0.15:
                    kind, shift = 'inflated', 0.0
                elif u < 0.30:
                    kind, shift = 'strong', 0.5
                else:
                    kind, shift = 'honest', 0.0
                labels[(school, area, teacher)] = (kind == 'inflated')
                for li in range(rnd.randint(15, 40)):
                    ability = rnd.gauss(0, 1) + school_shift + shift
                    prior = band(2.5 + ability + rnd.gauss(0, 0.5))
                    cur = band(2.5 + ability + rnd.gauss(0, 0.5))
                    if kind == 'inflated' and rnd.random() < 0.5:
                        cur = min(4, cur + 1)
                    recs.append({
                        'school': school, 'area': area, 'teacher': teacher,
                        'learner': '%s-L%03d' % (teacher, li),
                        'score': float(cur), 'prior': float(prior),
                    })
    return recs, labels


def write_csv(recs, path):
    import csv
    fields = ['school', 'area', 'teacher', 'learner', 'score', 'prior']
    with open(path, 'w', newline='', encoding='utf-8') as f:
        w = csv.DictWriter(f, fieldnames=fields)
        w.writeheader()
        for r in recs:
            w.writerow(r)


if __name__ == '__main__':
    import sys
    seed = int(sys.argv[1]) if len(sys.argv) > 1 else 1
    out = sys.argv[2] if len(sys.argv) > 2 else 'synthetic_scores.csv'
    recs, _ = generate(seed)
    write_csv(recs, out)
    print('wrote %d records to %s' % (len(recs), out))
