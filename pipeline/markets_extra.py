"""Three desk views built from official free data.

term_premium  Kim-Wright three-factor model (Federal Reserve Board, via FRED): each zero-coupon
              Treasury yield = expected average short rate + term premium.
vix_curve     Cboe VIX9D, VIX, VIX3M, VIX6M: the implied-volatility term structure. Inverted
              (short above long) is a classic stress signal.
auctions      Treasury coupon auction results (TreasuryDirect): high yield, bid-to-cover and who
              bought, compared with the average of recent auctions of the same security.
"""

from __future__ import annotations

import csv
import io
import json
from datetime import date, datetime, timedelta
from statistics import mean

# ---------------------------------------------------------------- term premium
TP_TENORS = (1, 2, 5, 10)


def tp_ids():
    return {f"tp{n}": f"THREEFYTP{n}" for n in TP_TENORS} | {f"fy{n}": f"THREEFY{n}" for n in TP_TENORS}


def _ago(obs, days):
    cut = (date.fromisoformat(obs[-1][0]) - timedelta(days=days)).isoformat()
    p = [v for d, v in obs if d <= cut]
    return p[-1] if p else None


def term_premium(data: dict) -> dict:
    tp10, fy10 = data.get("tp10") or [], data.get("fy10") or []
    if not tp10 or not fy10:
        raise ValueError("no 10y term premium data")
    fy = dict(fy10)
    common = [(d, v) for d, v in tp10 if d in fy]
    d, tp = common[-1]
    y = fy[d]
    curve = []
    for n in TP_TENORS:
        a, b = data.get(f"tp{n}"), data.get(f"fy{n}")
        if a and b:
            bb = dict(b)
            last = [(dd, v) for dd, v in a if dd in bb]
            if last:
                dd, v = last[-1]
                curve.append({"tenor": n, "yield": round(bb[dd], 3), "tp": round(v, 3), "exp": round(bb[dd] - v, 3)})
    month = {}
    for dd, v in common:
        month[dd[:7]] = (round(fy[dd], 3), round(v, 3), round(fy[dd] - v, 3))
    xs = [v for _, v in common]
    chg = {k: (round((tp - _ago(common, n)) * 100, 1) if _ago(common, n) is not None else None)
           for k, n in (("1m", 30), ("3m", 91), ("1y", 365))}
    yc = {k: (round((y - _ago([(dd, fy[dd]) for dd, _ in common], n)) * 100, 1)
              if _ago([(dd, fy[dd]) for dd, _ in common], n) is not None else None) for k, n in (("1m", 30), ("3m", 91), ("1y", 365))}
    return {"date": d, "yield10": round(y, 3), "tp10": round(tp, 3), "exp10": round(y - tp, 3),
            "tp_chg_bp": chg, "yield_chg_bp": yc,
            "pct": round(sum(1 for x in xs if x <= tp) / len(xs), 3), "since": common[0][0],
            "hi": round(max(xs), 3), "lo": round(min(xs), 3),
            "curve": curve, "monthly": [[k, *v] for k, v in sorted(month.items())]}


# ---------------------------------------------------------------- VIX term structure
VIX_URLS = {k: f"https://cdn.cboe.com/api/global/us_indices/daily_prices/{k}_History.csv"
            for k in ("VIX9D", "VIX", "VIX3M", "VIX6M")}
VIX_DAYS = {"VIX9D": 9, "VIX": 30, "VIX3M": 93, "VIX6M": 183}


def parse_cboe(text: str) -> list[tuple[str, float]]:
    """Cboe history CSV: DATE (MM/DD/YYYY) first, close last."""
    rows = list(csv.reader(io.StringIO(text.strip())))
    out = []
    for r in rows[1:]:
        if len(r) < 2 or not r[-1].strip():
            continue
        try:
            d = datetime.strptime(r[0].strip(), "%m/%d/%Y").date().isoformat()
            out.append((d, float(r[-1])))
        except ValueError:
            continue
    out.sort()
    return out


def vix_curve(series: dict) -> dict:
    need = [k for k in VIX_URLS if series.get(k)]
    if "VIX" not in need or "VIX3M" not in need:
        raise ValueError("need VIX and VIX3M")
    maps = {k: dict(series[k]) for k in need}
    days = sorted(set(maps["VIX"]) & set(maps["VIX3M"]))
    d = days[-1]
    now = [{"index": k, "days": VIX_DAYS[k], "level": maps[k].get(d)} for k in VIX_URLS if k in maps and maps[k].get(d) is not None]
    ratio = [(x, maps["VIX"][x] / maps["VIX3M"][x]) for x in days]
    r_now = ratio[-1][1]
    rs = [v for x, v in ratio if x >= "2008-01-01"]
    # how the S&P did after inversions is not computed here; the page reports frequency and episodes
    episodes, cur = [], None
    for x, v in ratio:
        if v > 1 and cur is None:
            cur = [x, x, v]
        elif v > 1:
            cur[1], cur[2] = x, max(cur[2], v)
        elif cur is not None:
            episodes.append(cur)
            cur = None
    if cur is not None:
        episodes.append(cur)
    big = [e for e in episodes if (date.fromisoformat(e[1]) - date.fromisoformat(e[0])).days >= 5]
    weekly, seen = [], set()
    for x, v in reversed(ratio):
        wk = date.fromisoformat(x).isocalendar()[:2]
        if wk in seen:
            continue
        seen.add(wk)
        weekly.append([x, round(v, 3), round(maps["VIX"][x], 2)])
    weekly = weekly[::-1][-520:]
    month_ago = [v for x, v in ratio if x <= (date.fromisoformat(d) - timedelta(days=30)).isoformat()]
    return {"date": d, "now": now, "ratio": round(r_now, 3), "ratio_1m": round(month_ago[-1], 3) if month_ago else None,
            "state": "backwardation" if r_now > 1 else "contango",
            "pct_inverted_since_2008": round(sum(1 for v in rs if v > 1) / len(rs), 3) if rs else None,
            "pct_rank": round(sum(1 for v in rs if v <= r_now) / len(rs), 3) if rs else None,
            "episodes": [{"start": a, "end": b, "peak": round(p, 3)} for a, b, p in big][-12:],
            "weekly": weekly}


# ---------------------------------------------------------------- Treasury auctions
AUCTION_URL = "https://www.treasurydirect.gov/TA_WS/securities/auctioned?format=json&type={t}&pagesize=250"
TERMS = ["2-Year", "3-Year", "5-Year", "7-Year", "10-Year", "20-Year", "30-Year"]


def _num(x):
    try:
        return float(str(x).replace(",", "")) if x not in (None, "") else None
    except ValueError:
        return None


def parse_auctions(rows: list[dict]) -> list[dict]:
    """TreasuryDirect auctioned-securities JSON. Shares are of competitive awards (dealers, direct
    bidders, indirect bidders such as foreign central banks via the New York Fed)."""
    out = []
    for r in rows:
        orig = (r.get("originalSecurityTerm") or r.get("securityTerm") or "").strip()
        if (r.get("securityType") or r.get("type")) not in ("Note", "Bond") or orig not in TERMS:
            continue
        if (r.get("inflationProtected") or r.get("tips") or "No") == "Yes" or (r.get("floatingRate") or "No") == "Yes":
            continue
        hy, btc = _num(r.get("highYield")), _num(r.get("bidToCoverRatio"))
        pd_ = _num(r.get("primaryDealersCompetitiveParAwarded", r.get("primaryDealerAccepted")))
        di = _num(r.get("directBiddersCompetitiveParAwarded", r.get("directBidderAccepted")))
        ind = _num(r.get("indirectBiddersCompetitiveParAwarded", r.get("indirectBidderAccepted")))
        comp = sum(v for v in (pd_, di, ind) if v) or None
        when = (r.get("competitiveAuctionCloseDate") or r.get("auctionDate") or "")[:10]
        if hy is None or btc is None or not comp or not when:
            continue
        out.append({"date": when, "term": orig, "cusip": r.get("cusip"),
                    "reopening": (r.get("reopening") or "No") == "Yes", "high_yield": hy, "btc": btc,
                    "size_bn": round(comp / 1e9, 1),
                    "dealer": round(pd_ / comp, 3) if pd_ is not None else None,
                    "direct": round(di / comp, 3) if di is not None else None,
                    "indirect": round(ind / comp, 3) if ind is not None else None})
    seen, uniq = set(), []
    for x in sorted(out, key=lambda x: x["date"]):
        k = (x["date"], x["term"], x["cusip"])
        if k not in seen:
            seen.add(k)
            uniq.append(x)
    return uniq


def auctions(rows: list[dict], lookback: int = 6) -> dict:
    """Latest auction of each tenor against the average of the previous `lookback` of the same tenor."""
    a = parse_auctions(rows)
    if not a:
        raise ValueError("no coupon auctions parsed")
    latest, recent = [], []
    for t in TERMS:
        xs = [x for x in a if x["term"] == t]
        if not xs:
            continue
        last, prev = xs[-1], xs[-1 - lookback:-1]
        avg = lambda k: round(mean(p[k] for p in prev if p[k] is not None), 3) if [p for p in prev if p[k] is not None] else None
        latest.append({**last, "avg_btc": avg("btc"), "avg_dealer": avg("dealer"), "avg_indirect": avg("indirect"),
                       "yield_chg_bp": round((last["high_yield"] - xs[-2]["high_yield"]) * 100, 1) if len(xs) > 1 else None,
                       "history": [[x["date"], x["btc"], x["dealer"], x["indirect"]] for x in xs[-24:]]})
    recent = a[-15:][::-1]
    return {"latest": latest, "recent": recent, "lookback": lookback, "count": len(a)}
