"""
PRICE-AUDIT — rule-based quality checks for food-price records.

Original code, Python standard library only (no third-party licences to manage).
Each rule returns a flag; a record can carry several flags.

Thresholds are ASSUMPTIONS to be calibrated on real, verified data before
the KSEF entry. They are named constants so the judges can see them.
"""
from datetime import date, timedelta
from statistics import median

PLAUSIBLE_KG = (20.0, 200.0)   # KSh per kg, assumed plausible range for maize
STALE_DAYS = 45                # feed silent for this long vs the reference date
ROBUST_Z = 3.5                 # modified z-score cut-off (Iglewicz & Hoaglin)
SOURCE_GAP = 0.40              # relative gap from the other source's consensus
CONSENSUS_WINDOW = 21          # days either side used to build that consensus


def audit(records, ref_date):
    """Return {record_id: set(rule names)} for records that fail at least one rule."""
    flags = {r["id"]: set() for r in records}
    by_id = {r["id"]: r for r in records}

    # stale (a): the feed's newest observation is too old for the reference date
    series = {}
    for r in records:
        key = (r["source"], r["market"], r["product"])
        series.setdefault(key, []).append(r)
    for key, rs in series.items():
        newest = max(date.fromisoformat(r["date"]) for r in rs)
        if (ref_date - newest).days > STALE_DAYS:
            for r in rs:
                flags[r["id"]].add("stale")

    # stale (b): the feed repeats the previous price exactly (value not updated)
    for key, rs in series.items():
        rs_sorted = sorted(rs, key=lambda r: r["date"])
        for prev, cur in zip(rs_sorted, rs_sorted[1:]):
            if cur["price"] == prev["price"]:
                flags[cur["id"]].add("stale")

    for r in records:
        # unit: price outside the plausible per-kg range (e.g. a per-bag price labelled per kg)
        lo, hi = PLAUSIBLE_KG
        if not lo <= r["price"] <= hi:
            flags[r["id"]].add("unit")
        # county: recorded county does not match the market's registered county
        if r["county"] != r["market_county"]:
            flags[r["id"]].add("county")

    # duplicate: same source, market, product and date seen before (keep the first)
    seen = set()
    for r in records:
        key = (r["source"], r["market"], r["product"], r["date"])
        if key in seen:
            flags[r["id"]].add("duplicate")
        seen.add(key)

    # outlier: robust z-score within each market-product series
    mp = {}
    for r in records:
        mp.setdefault((r["market"], r["product"]), []).append(r)
    for rs in mp.values():
        xs = [r["price"] for r in rs]
        med = median(xs)
        mad = median(abs(x - med) for x in xs)
        if mad == 0:
            continue
        for r in rs:
            z = 0.6745 * (r["price"] - med) / mad
            if abs(z) > ROBUST_Z:
                flags[r["id"]].add("outlier")

    # disagree: the record deviates from the OTHER source's consensus for the same
    # market and product within a window (robust to one bad value)
    for r in records:
        d = date.fromisoformat(r["date"])
        others = [
            o["price"] for o in mp[(r["market"], r["product"])]
            if o["source"] != r["source"]
            and abs((date.fromisoformat(o["date"]) - d).days) <= CONSENSUS_WINDOW
        ]
        if not others:
            continue
        cons = median(others)
        if cons and abs(r["price"] - cons) / cons > SOURCE_GAP:
            flags[r["id"]].add("disagree")

    return {rid: names for rid, names in flags.items() if names}


def baseline(records):
    """Naive comparison: range check and a 0.5x-2x check against the series median."""
    series = {}
    for r in records:
        series.setdefault((r["market"], r["product"]), []).append(r["price"])
    med = {k: median(v) for k, v in series.items()}
    flagged = set()
    for r in records:
        m = med[(r["market"], r["product"])]
        lo, hi = PLAUSIBLE_KG
        if not lo <= r["price"] <= hi or not (0.5 * m <= r["price"] <= 2 * m):
            flagged.add(r["id"])
    return flagged
