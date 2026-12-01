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
             ["LongTermDebtNoncurrent", "DebtCurrent"],
             ["LongTermDebtAndCapitalLeaseObligations", "LongTermDebtAndCapitalLeaseObligationsCurrent"],
             ["LongTermDebtAndCapitalLeaseObligations"], ["DebtLongtermAndShorttermCombinedAmount"],
             ["LongTermDebtNoncurrent"], ["SeniorNotes"], ["UnsecuredDebt"], ["SecuredDebt", "UnsecuredDebt"]]
STD_TAGS = ["ShortTermBorrowings", "CommercialPaper"]
CASH_TAGS = ["CashAndCashEquivalentsAtCarryingValue",
             "CashCashEquivalentsRestrictedCashAndRestrictedCashEquivalents"]
OPINC_TAGS = ["OperatingIncomeLoss"]
PRETAX_TAGS = ["IncomeLossFromContinuingOperationsBeforeIncomeTaxesExtraordinaryItemsNoncontrollingInterest",
               "IncomeLossFromContinuingOperationsBeforeIncomeTaxesMinorityInterestAndIncomeLossFromEquityMethodInvestments"]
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


def _best_ttm(doc, tags, on):
    """Largest TTM value across alternative tags (filers use different ones for the same line)."""
    best = (None, None)
    for t in tags:
        v, e = ttm(doc, [t], on)
        if v is not None and (best[0] is None or (e or "") > (best[1] or "") or (e == best[1] and v > best[0])):
            best = (v, e)
    return best


def metrics(doc: dict, on: str, liabilities: float | None = None) -> dict:
    """Debt, cash, TTM EBITDA and interest. Each figure must pass sanity checks or it is dropped:
    a wrong leverage number is worse than none."""
    # balance-sheet date: the latest date any debt tag reports
    cands = []
    for combo in DEBT_TAGS:
        vals = [instant(doc, [t], on) for t in combo]
        if all(v[0] is not None for v in vals) and len({v[1] for v in vals}) == 1:
            cands.append((vals[0][1], sum(v[0] for v in vals), combo))
    debt = debt_end = None
    if cands:
        latest = max(c[0] for c in cands)
        debt_end, debt, combo = max((c for c in cands if c[0] == latest), key=lambda c: c[1])
        if combo[0].startswith("LongTermDebt") and "DebtCurrent" not in combo:
            for t in STD_TAGS:
                v, e = instant(doc, [t], on)
                if v and e == debt_end:
                    debt += v
    cash, cash_end = instant(doc, CASH_TAGS, on)
    opi, opi_end = _best_ttm(doc, OPINC_TAGS, on)
    da, _ = _best_ttm(doc, DA_TAGS, on)
    intx, _ = _best_ttm(doc, INT_TAGS, on)
    if opi is None:
        pre, opi_end = _best_ttm(doc, PRETAX_TAGS, on)
        opi = pre + intx if pre is not None and intx is not None else None
    ebitda = opi + da if opi is not None and da is not None else None
    if debt is not None and liabilities and not (0.02 * liabilities <= debt <= liabilities):
        debt = None
    out = {"period_end": opi_end, "debt_date": debt_end}
    out["debt_bn"] = round(debt / 1e9, 2) if debt is not None else None
    out["cash_bn"] = round(cash / 1e9, 2) if cash is not None and cash_end == debt_end else None
    out["ebitda_bn"] = round(ebitda / 1e9, 2) if ebitda is not None else None
    out["interest_bn"] = round(intx / 1e9, 2) if intx is not None else None
    if debt is not None and ebitda and ebitda > 0:
        net = (debt - (cash or 0)) / ebitda
        if -3 <= net <= 25:
            out["gross_lev"] = round(debt / ebitda, 2)
            out["net_lev"] = round(net, 2)
    if ebitda and ebitda > 0 and intx and intx > 0 and debt and intx >= 0.005 * debt:
        cov = ebitda / intx
        if cov <= 100:
            out["coverage"] = round(cov, 1)
    return out
