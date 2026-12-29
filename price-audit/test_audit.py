"""Unit tests for PRICE-AUDIT rules. Run: python3 -m unittest test_audit.py"""
import unittest
from datetime import date

from audit import audit


def rec(i, **kw):
    base = {
        "id": i, "source": "KAMIS", "market": "M1", "market_county": "C1",
        "county": "C1", "product": "white maize", "date": "2026-03-02", "price": 60.0,
    }
    base.update(kw)
    return base


REF = date(2026, 3, 2)


class AuditRules(unittest.TestCase):
    def test_clean_record_not_flagged(self):
        self.assertEqual(audit([rec(1)], REF), {})

    def test_stale_feed_silent_too_long(self):
        out = audit([rec(1, date="2025-10-01")], REF)
        self.assertIn("stale", out[1])

    def test_stale_repeated_value(self):
        data = [rec(1, date="2026-02-16", price=61.0), rec(2, date="2026-02-23", price=61.0)]
        out = audit(data, REF)
        self.assertNotIn(1, out)
        self.assertIn("stale", out[2])

    def test_unit(self):
        out = audit([rec(1, price=5400.0)], REF)
        self.assertIn("unit", out[1])

    def test_county(self):
        out = audit([rec(1, county="C2")], REF)
        self.assertIn("county", out[1])

    def test_duplicate_flags_second_copy_only(self):
        out = audit([rec(1), rec(2)], REF)
        self.assertNotIn(1, out)
        self.assertIn("duplicate", out[2])

    def test_disagree_with_other_source_consensus(self):
        data = [
            rec(1, source="KAMIS", date="2026-02-23", price=60.0),
            rec(2, source="KAMIS", date="2026-03-02", price=61.0),
            rec(3, source="KADIC", date="2026-03-02", price=100.0),
        ]
        out = audit(data, REF)
        self.assertIn("disagree", out[3])
        self.assertNotIn(2, out)


if __name__ == "__main__":
    unittest.main()
