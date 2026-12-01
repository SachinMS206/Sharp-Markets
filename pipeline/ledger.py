"""Mark the registered trade pitches to market every day.

ledger/ideas.json is the register: each pitch's direction, entry, target and stop,
the commit that first published it, and a SHA-256 hash of those terms (a test fails
if data.js stops matching). This module marks every pitch whose level can be built
from pipeline series, from the first close after the pitch date.

P&L is reported in R: the gain or loss divided by the risk taken at entry (entry to
stop; for option spreads, the premium paid). +1R means the pitch made what it risked.
"""

import json
import sys
from datetime import datetime
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "python"))
from quant import black_scholes  # noqa: E402


def iso(d: str) -> str:
    return datetime.strptime(d, "%d %b %Y").date().isoformat()


def level_series(expr: dict, series: dict) -> list[tuple[str, float]]:
    a = dict(map(tuple, series[expr["a"]]["obs"]))
    if "b" not in expr:
        return sorted(a.items())
    b = dict(map(tuple, series[expr["b"]]["obs"]))
    m = expr.get("mult", 1)
    op = expr["op"]
    out = []
    for d in sorted(set(a) & set(b)):
        v = a[d] - b[d] if op == "-" else a[d] / b[d]
        out.append((d, v * m))
    return out


def spread_value(o: dict, S: float, T: float) -> float:
    T = max(T, 1e-6)
    c = lambda K: black_scholes(S, K, T, o["rd"] / 100, o["vol"] / 100, o["rf"] / 100)["call"]
    return c(o["K1"]) - c(o["K2"])


def sign(direction: str) -> int:
    return -1 if "short" in direction.lower() else 1


def mark(idea: dict, series: dict) -> dict:
    base = {"id": idea["id"], "marked_by": "pipeline" if idea["expr"] else "site"}
    if not idea["expr"]:
        return base
    start = iso(idea["date"])
    lv = [(d, v) for d, v in level_series(idea["expr"], series) if d > start]
    base["entry_date"] = start
    if not lv:
        base["status"] = "Awaiting first close after the pitch"
        return base
    o, sg = idea.get("option"), sign(idea["dir"])
    pts = []
    if o:
        prem = spread_value(o, idea["entry"], o["T"])
        d0 = datetime.fromisoformat(start)
        for d, v in lv:
            T = o["T"] - (datetime.fromisoformat(d) - d0).days / 365
            pts.append((d, v, (spread_value(o, v, T) - prem) / prem))
    else:
        risk = abs(idea["entry"] - idea["stop"])
        pts = [(d, v, sg * (v - idea["entry"]) / risk) for d, v in lv]
    status = "Open"
    for d, v, r in pts:
        if idea.get("target") is not None and sg * (v - idea["target"]) >= 0 and not o:
            status = f"Target hit {d}"
            break
        if idea.get("stop") is not None and sg * (v - idea["stop"]) <= 0:
            status = f"Stopped {d}"
            break
    if o and pts and pts[-1][2] <= -0.999:
        status = "Premium lost"
    base.update({"status": status, "marks": [[d, round(v, 6), round(r, 3)] for d, v, r in pts],
                 "last": pts[-1][0], "level": pts[-1][1], "r": pts[-1][2],
                 "mae_r": min(r for _, _, r in pts), "mfe_r": max(r for _, _, r in pts)})
    return base


def build(ledger_path: Path, series: dict) -> dict:
    reg = json.loads(ledger_path.read_text())["ideas"]
    marks = [mark(i, series) for i in reg]
    by = {m["id"]: m for m in marks}
    return {"ideas": [{**{k: i[k] for k in ("id", "short", "dir", "date", "entry", "target", "stop",
                                            "first_commit", "first_committed", "hash")}, **by[i["id"]]} for i in reg]}
