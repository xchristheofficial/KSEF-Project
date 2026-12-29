import unittest

import checker


def make(school, area, teacher, scores, prior=None):
    recs = []
    for i, s in enumerate(scores):
        recs.append({
            'school': school, 'area': area, 'teacher': teacher,
            'learner': '%s-%d' % (teacher, i), 'score': float(s),
            'prior': None if prior is None else float(prior[i]),
        })
    return recs


class CheckerTests(unittest.TestCase):
    def honest_scores(self, n=20):
        return [2, 3, 2, 3, 2, 2, 3, 2, 3, 2, 2, 3, 2, 3, 2, 2, 3, 2, 3, 2][:n]

    def test_inflated_teacher_is_flagged(self):
        recs = []
        recs += make('S1', 'Maths', 'A', self.honest_scores())
        recs += make('S1', 'Maths', 'B', self.honest_scores())
        recs += make('S1', 'Maths', 'C', [4, 4, 3, 4, 4, 4, 3, 4, 4, 4, 3, 4, 4, 4, 4, 3, 4, 4, 4, 4])
        flags = checker.check(checker.summarise(recs))
        self.assertIn(('S1', 'Maths', 'C'), flags)
        self.assertNotIn(('S1', 'Maths', 'A'), flags)

    def test_similar_teachers_not_flagged(self):
        recs = []
        for t in 'ABC':
            recs += make('S2', 'English', t, self.honest_scores())
        self.assertEqual(checker.check(checker.summarise(recs)), {})

    def test_too_few_learners_not_judged(self):
        recs = []
        recs += make('S3', 'Science', 'A', self.honest_scores())
        recs += make('S3', 'Science', 'B', self.honest_scores())
        recs += make('S3', 'Science', 'C', [4] * 5)
        flags = checker.check(checker.summarise(recs))
        self.assertNotIn(('S3', 'Science', 'C'), flags)

    def test_naive_baseline_flags_high_mean(self):
        recs = make('S4', 'Maths', 'X', [4] * 20)
        self.assertIn(('S4', 'Maths', 'X'), checker.naive(checker.summarise(recs)))

    def test_jump_since_last_term(self):
        base = [2] * 20
        prior = [2] * 20
        recs = []
        recs += make('S5', 'Maths', 'A', base, prior)
        recs += make('S5', 'Maths', 'B', base, prior)
        recs += make('S5', 'Maths', 'C', [3] * 20, prior)  # jumped one band, same history
        flags = checker.check(checker.summarise(recs))
        self.assertIn(('S5', 'Maths', 'C'), flags)
        self.assertIn('jump since last term', flags[('S5', 'Maths', 'C')])


if __name__ == '__main__':
    unittest.main()
