"""Derived figures: latest value, daily change, month-to-date change."""

from .checks import move


def month_to_date(kind: str, obs: list[tuple[str, float]]) -> float | None:
    """Change since the last observation of the previous calendar month.
    None if there is no observation in an earlier month."""
    if not obs:
        return None
    last_d, last_v = obs[-1]
    month = last_d[:7]
    base = next((v for d, v in reversed(obs) if d[:7] < month), None)
    return None if base is None else round(move(kind, base, last_v), 4)


def latest(spec, obs: list[tuple[str, float]]) -> dict:
    d, v = obs[-1]
    prev = obs[-2] if len(obs) > 1 else None
    return {
        "date": d,
        "value": v,
        "prev_date": prev[0] if prev else None,
        "day": round(move(spec.kind, prev[1], v), 4) if prev else None,
        "mtd": month_to_date(spec.kind, obs),
        "kind": spec.kind,
    }


def compact(obs: list[tuple[str, float]]) -> list[list]:
    """[[date, value], ...] with values rounded sensibly for the browser."""
    out = []
    for d, v in obs:
        r = 6 if abs(v) < 10 else 4 if abs(v) < 1000 else 2
        out.append([d, round(v, r)])
    return out
