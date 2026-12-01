"""Credit market structure from official data: the rating ladder, the spread curve, regions,
quality cliffs and the credit cycle.

Sources (all free):
  ICE BofA option-adjusted spreads and yields via FRED (FRED carries a limited window of
  ICE history; percentiles are measured over whatever history FRED returns, and say so)
  Moody's Baa and Aaa yields since 1986 (FRED DBAA, DAAA)
  Gilchrist-Zakrajsek spread and excess bond premium (Federal Reserve Board, monthly CSV)
  Senior Loan Officer Survey, bank delinquency rates, Chicago Fed NFCI credit subindex (FRED)
"""

from __future__ import annotations

import csv
import io
from datetime import date, timedelta

LADDER = [("AAA", "BAMLC0A1CAAA"), ("AA", "BAMLC0A2CAA"), ("A", "BAMLC0A3CA"), ("BBB", "BAMLC0A4CBBB"),
          ("BB", "BAMLH0A1HYBB"), ("B", "BAMLH0A2HYB"), ("CCC & below", "BAMLH0A3HYC")]
INDICES = [("US investment grade", "BAMLC0A0CM"), ("US high yield", "BAMLH0A0HYM2"),
           ("Euro high yield", "BAMLHE00EHYIOAS"), ("EM corporates", "BAMLEMCBPIOAS"),
           ("EM high yield", "BAMLEMHBHYCRPIOAS"), ("EM investment grade", "BAMLEMIBHGCRPIOAS")]
MATURITY = [("1-3y", "BAMLC1A0C13Y"), ("3-5y", "BAMLC2A0C35Y"), ("5-7y", "BAMLC3A0C57Y"),
            ("7-10y", "BAMLC4A0C710Y"), ("10-15y", "BAMLC7A0C1015Y"), ("15y+", "BAMLC8A0C15PY")]
YIELDS = [("IG yield", "BAMLC0A0CMEY"), ("HY yield", "BAMLH0A0HYM2EY")]
CYCLE = [("sloos", "DRTSCILM", "Banks tightening C&I lending standards (net %)"),
         ("dq_business", "DRBLACBS", "Business loan delinquency rate (%)"),
         ("dq_cards", "DRCCLACBS", "Credit card delinquency rate (%)"),
         ("nfci_credit", "NFCICREDIT", "Chicago Fed NFCI credit subindex"),
         ("baa", "DBAA", "Moody's Baa yield (%)"), ("aaa", "DAAA", "Moody's Aaa yield (%)")]
EBP_URL = "https://www.federalreserve.gov/econres/notes/feds-notes/ebp_csv.csv"
HY_RECOVERY = 0.40


def all_ids():
    return [s for _, s in LADDER + INDICES + MATURITY + YIELDS] + [s for _, s, _ in CYCLE]


def parse_ebp(text: str) -> list[dict]:
    """Fed CSV: date, gz_spread, ebp, est_prob (percentages; est_prob = 12m recession probability)."""
    rows = list(csv.DictReader(io.StringIO(text.strip())))
    out = []
    for r in rows:
        d = (r.get("date") or "").strip()
        try:
            out.append({"date": d[:10], "gz": float(r["gz_spread"]), "ebp": float(r["ebp"]),
                        "prob": float(r["est_prob"]) if r.get("est_prob") not in (None, "", "NA") else None})
        except (KeyError, ValueError):
            continue
    return out


# ---------------------------------------------------------------- helpers
def _ago(obs, days):
    """Value on the last observation at least `days` calendar days before the latest."""
    if not obs:
        return None
    cut = (date.fromisoformat(obs[-1][0]) - timedelta(days=days)).isoformat()
    prior = [v for d, v in obs if d <= cut]
    return prior[-1] if prior else None


def _pct_rank(obs, v):
    xs = [x for _, x in obs]
    return round(sum(1 for x in xs if x <= v) / len(xs), 3) if xs else None


def snap(obs, bp=True):
    """Latest level and changes; spreads in per cent on FRED are converted to basis points."""
    if not obs:
        return None
    k = 100 if bp else 1
    last = obs[-1][1]
    ch = {}
    for lab, days in (("1d", 1), ("1w", 7), ("1m", 30), ("3m", 91), ("1y", 365)):
        p = _ago(obs, days) if days > 1 else (obs[-2][1] if len(obs) > 1 else None)
        ch[lab] = round((last - p) * k, 1) if p is not None else None
    return {"date": obs[-1][0], "level": round(last * k, 1), "chg": ch,
            "pct": _pct_rank(obs, last), "since": obs[0][0],
            "lo": round(min(v for _, v in obs) * k, 1), "hi": round(max(v for _, v in obs) * k, 1)}


def monthly(obs, k=100.0):
    """Last observation of each month."""
    m = {}
    for d, v in obs:
        m[d[:7]] = round(v * k, 2)
    return [[d, v] for d, v in sorted(m.items())]


def weekly(obs, k=100.0, n=160):
    out, seen = [], set()
    for d, v in reversed(obs):
        wk = date.fromisoformat(d).isocalendar()[:2]
        if wk in seen:
            continue
        seen.add(wk)
        out.append([d, round(v * k, 2)])
        if len(out) >= n:
            break
    return out[::-1]


def build(data: dict, ebp: list[dict] | None) -> dict:
    """data: FRED id -> [(date, value)], spreads/yields in per cent."""
    g = lambda sid: data.get(sid) or []
    out = {"ladder": [], "indices": [], "maturity": [], "yields": [], "spreads": {}, "cycle": {}}
    for name, sid in LADDER:
        s = snap(g(sid))
        if s:
            out["ladder"].append({"rating": name, "id": sid, **s, "weekly": weekly(g(sid))})
    for name, sid in INDICES:
        s = snap(g(sid))
        if s:
            out["indices"].append({"name": name, "id": sid, **s, "monthly": monthly(g(sid))})
    for name, sid in MATURITY:
        o = g(sid)
        if o:
            out["maturity"].append({"bucket": name, "id": sid, "now": round(o[-1][1] * 100, 1),
                                    "m1": round((_ago(o, 30) or o[-1][1]) * 100, 1),
                                    "y1": round((_ago(o, 365) or o[0][1]) * 100, 1)})
    for name, sid in YIELDS:
        s = snap(g(sid), bp=False)
        if s:
            out["yields"].append({"name": name, "id": sid, **s})

    # quality cliffs: spread between adjacent buckets, on common dates
    def diff(a, b):
        da, db = dict(g(a)), dict(g(b))
        return [(d, da[d] - db[d]) for d in sorted(set(da) & set(db))]
    for key, a, b, lab in (("bbb_a", "BAMLC0A4CBBB", "BAMLC0A3CA", "BBB minus A"),
                           ("bb_bbb", "BAMLH0A1HYBB", "BAMLC0A4CBBB", "BB minus BBB (the crossover cliff)"),
                           ("ccc_b", "BAMLH0A3HYC", "BAMLH0A2HYB", "CCC minus B (distress)"),
                           ("hy_ig", "BAMLH0A0HYM2", "BAMLC0A0CM", "High yield minus investment grade")):
        o = diff(a, b)
        s = snap(o)
        if s:
            out["spreads"][key] = {"label": lab, **s, "weekly": weekly(o)}
    hy = g("BAMLH0A0HYM2")
    if hy:
        # spread-implied annual default rate under the credit triangle, s = lambda (1 - R)
        out["hy_implied_default"] = round(hy[-1][1] / 100 / (1 - HY_RECOVERY), 4)
    baa, aaa = g("DBAA"), g("DAAA")
    if baa and aaa:
        o = diff("DBAA", "DAAA")
        out["baa_aaa"] = {**snap(o), "monthly": monthly(o)}
    for key, sid, lab in CYCLE:
        o = g(sid)
        if not o or key in ("baa", "aaa"):
            continue
        out["cycle"][key] = {"label": lab, "id": sid, "date": o[-1][0], "level": o[-1][1],
                             "series": monthly(o, 1.0) if key == "nfci_credit" else [[d, v] for d, v in o]}
    if ebp:
        e = ebp[-1]
        out["ebp"] = {"date": e["date"], "gz": e["gz"], "ebp": e["ebp"], "prob": e["prob"],
                      "pct": _pct_rank([(x["date"], x["ebp"]) for x in ebp], e["ebp"]), "since": ebp[0]["date"],
                      "series": [[x["date"][:7], x["gz"], x["ebp"]] for x in ebp]}
    return out
