"""Credit fundamentals from SEC company facts (XBRL), point-in-time by filing date.

For the latest 10-K/10-Q public on a date:
  gross debt   long-term debt incl. current portion (+ short-term borrowings)
  cash         cash and cash equivalents
  EBITDA TTM   operating income + depreciation & amortisation, trailing twelve months
  interest TTM interest expense, trailing twelve months
TTM = latest fiscal year + current year-to-date - prior year's same year-to-date, the standard
way to roll quarterly filings forward. Values are as reported (no analyst adjustments: leases,
pensions and captive finance debt are not added or removed).
"""

from __future__ import annotations

from datetime import date

DEBT_TAGS = [["LongTermDebt"], ["LongTermDebtNoncurrent", "LongTermDebtCurrent"],
             ["LongTermDebtNoncurrent"]]
STD_TAGS = ["ShortTermBorrowings", "CommercialPaper"]
CASH_TAGS = ["CashAndCashEquivalentsAtCarryingValue",
             "CashCashEquivalentsRestrictedCashAndRestrictedCashEquivalents"]
OPINC_TAGS = ["OperatingIncomeLoss"]
DA_TAGS = ["DepreciationDepletionAndAmortization", "DepreciationAndAmortization",
           "DepreciationAmortizationAndAccretionNet", "Depreciation"]
INT_TAGS = ["InterestExpense", "InterestExpenseNonoperating", "InterestExpenseDebt",
            "InterestPaidNet"]
FORMS = ("10-K", "10-Q", "10-K/A", "10-Q/A")


def _units(doc, tag, unit="USD"):
    try:
        return [r for r in doc["facts"]["us-gaap"][tag]["units"][unit] if r.get("form") in FORMS]
    except KeyError:
        return []


def _days(r):
    return (date.fromisoformat(r["end"]) - date.fromisoformat(r["start"])).days if r.get("start") else 0


def instant(doc, tags, on):
    """Latest balance-sheet value filed on or before `on` (first tag with data wins)."""
    for t in tags:
        rows = [r for r in _units(doc, t) if r["filed"] <= on and "start" not in r]
        if rows:
            r = max(rows, key=lambda r: (r["end"], r["filed"]))
            return r["val"], r["end"]
    return None, None


def ttm(doc, tags, on):
    """Trailing-twelve-month flow value public by `on`: FY + YTD - prior-year YTD."""
    for t in tags:
        rows = [r for r in _units(doc, t) if r["filed"] <= on and "start" in r]
        if not rows:
            continue
        annual = [r for r in rows if 350 <= _days(r) <= 380]
        if not annual:
            continue
        fy = max(annual, key=lambda r: (r["end"], r["filed"]))
        later = [r for r in rows if r["end"] > fy["end"] and 80 <= _days(r) <= 300 and r["start"] == _next(fy["end"])]
        if not later:
            return fy["val"], fy["end"]
        ytd = max(later, key=lambda r: (r["end"], r["filed"]))
        # same-length period one year earlier
        prior = [r for r in rows if abs(_days(r) - _days(ytd)) <= 7 and
                 abs((date.fromisoformat(ytd["end"]) - date.fromisoformat(r["end"])).days - 365) <= 10]
        if not prior:
            return fy["val"], fy["end"]
        p = max(prior, key=lambda r: r["filed"])
        return fy["val"] + ytd["val"] - p["val"], ytd["end"]
    return None, None


def _next(d):
    from datetime import timedelta
    return (date.fromisoformat(d) + timedelta(days=1)).isoformat()


def metrics(doc: dict, on: str) -> dict:
    debt = None
    for combo in DEBT_TAGS:
        vals = [instant(doc, [t], on) for t in combo]
        if all(v[0] is not None for v in vals) and len({v[1] for v in vals}) == 1:
            debt = sum(v[0] for v in vals)
            debt_end = vals[0][1]
            break
    std = sum(v for v, e in (instant(doc, [t], on) for t in STD_TAGS) if v is not None and debt is not None and e == debt_end) if debt is not None else 0
    cash, _ = instant(doc, CASH_TAGS, on)
    opi, opi_end = ttm(doc, OPINC_TAGS, on)
    da, _ = ttm(doc, DA_TAGS, on)
    intx, _ = ttm(doc, INT_TAGS, on)
    out = {"period_end": opi_end}
    gross = debt + std if debt is not None else None
    ebitda = opi + da if opi is not None and da is not None else None
    out["debt_bn"] = round(gross / 1e9, 2) if gross is not None else None
    out["cash_bn"] = round(cash / 1e9, 2) if cash is not None else None
    out["ebitda_bn"] = round(ebitda / 1e9, 2) if ebitda is not None else None
    out["interest_bn"] = round(intx / 1e9, 2) if intx is not None else None
    if gross is not None and ebitda and ebitda > 0:
        out["gross_lev"] = round(gross / ebitda, 2)
        out["net_lev"] = round((gross - (cash or 0)) / ebitda, 2)
    if ebitda and intx and intx > 0:
        out["coverage"] = round(ebitda / intx, 1)
    return out
