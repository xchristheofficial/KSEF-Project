"""
Synthetic test data with KNOWN injected errors. Market and county names are
invented on purpose: this data is NOT real Kenyan price data.

Replace with verified KAMIS / KADIC / World Bank snapshots and spot-checked
ground truth before the KSEF entry.
"""
import random
from datetime import date, timedelta
from math import pi, sin

MARKETS = {
    "Market A": "County 1", "Market B": "County 1", "Market C": "County 1",
    "Market D": "County 2", "Market E": "County 2", "Market F": "County 2",
    "Market G": "County 3", "Market H": "County 3", "Market I": "County 3",
    "Market J": "County 4", "Market K": "County 4", "Market L": "County 4",
}
COUNTIES = sorted(set(MARKETS.values()))
ERROR_TYPES = ["stale", "unit", "county", "outlier", "disagree"]


def generate(seed=1, weeks=40, error_rate=0.2):
    """Return (records, ref_date). Each record carries _truth: injected error or None."""
    rng = random.Random(seed)
    start = date(2026, 1, 5)
    records, rid = [], 0
    for market, county in MARKETS.items():
        base = rng.uniform(55, 75)
        for w in range(weeks):
            day = start + timedelta(weeks=w)
            true_price = base * (1 + 0.1 * sin(2 * pi * w / 52)) + rng.gauss(0, 1.5)
            for source in ("KAMIS", "KADIC"):
                price = true_price * (1 + rng.gauss(0, 0.02))
                records.append({
                    "id": rid, "source": source, "market": market,
                    "market_county": county, "county": county,
                    "product": "white maize", "date": day, "price": price, "_truth": None,
                })
                rid += 1

    last = {}  # previous record per (source, market), for the frozen-value error
    for r in records:
        key = (r["source"], r["market"])
        if rng.random() < error_rate:
            kind = rng.choice(ERROR_TYPES)
            if kind == "stale" and key in last:
                r["price"] = last[key]["price"]        # value not updated since last week
                r["_truth"] = "stale"
            elif kind == "unit":
                r["price"] *= 90                       # per-bag price labelled per kg
                r["_truth"] = "unit"
            elif kind == "county":
                r["county"] = rng.choice([c for c in COUNTIES if c != r["market_county"]])
                r["_truth"] = "county"
            elif kind == "outlier":
                r["price"] *= rng.choice([2.5, 0.4])
                r["_truth"] = "outlier"
            elif kind == "disagree" and r["source"] == "KADIC":
                r["price"] *= 1.6
                r["_truth"] = "disagree"
        last[key] = r

    # duplicates: copies of 5% of clean records, labelled as injected
    clean = [r for r in records if r["_truth"] is None]
    for r in rng.sample(clean, k=int(0.05 * len(clean))):
        dup = dict(r)
        dup["id"] = rid
        dup["_truth"] = "duplicate"
        rid += 1
        records.append(dup)

    for r in records:
        r["date"] = r["date"].isoformat()
    ref_date = start + timedelta(weeks=weeks - 1)
    return records, ref_date
