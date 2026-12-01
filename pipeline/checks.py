"""Validation. Errors stop a series being published; warnings are reported.

Checks:
  empty        no observations at all                       (error)
  order        dates not strictly increasing                (error)
  range        a value outside the plausible range          (error)
  jump         a one-day move bigger than max_move          (warning: real crashes happen)
  future       an observation dated after today              (error)
  stale        latest observation older than stale_days     (warning)
"""

from dataclasses import dataclass, field
from datetime import date


@dataclass
class Report:
    key: str
    errors: list[str] = field(default_factory=list)
    warnings: list[str] = field(default_factory=list)

    @property
    def ok(self) -> bool:
        return not self.errors

    def as_dict(self) -> dict:
        return {"key": self.key, "ok": self.ok, "errors": self.errors, "warnings": self.warnings}


def move(kind: str, prev: float, cur: float) -> float:
    """One-day move: per cent for levels, percentage points for rates."""
    if kind == "rate":
        return cur - prev
    return (cur / prev - 1) * 100 if prev else 0.0


def validate(spec, obs: list[tuple[str, float]], today: date | None = None) -> Report:
    rep = Report(spec.key)
    if not obs:
        rep.errors.append("no observations")
        return rep
    dates = [d for d, _ in obs]
    if any(a >= b for a, b in zip(dates, dates[1:])):
        rep.errors.append("dates are not strictly increasing")
    bad = [(d, v) for d, v in obs if not (spec.lo <= v <= spec.hi)]
    if bad:
        d, v = bad[0]
        rep.errors.append(f"{len(bad)} value(s) outside {spec.lo}–{spec.hi}, first {v} on {d}")
    for (d0, v0), (d1, v1) in zip(obs, obs[1:]):
        m = move(spec.kind, v0, v1)
        if abs(m) > spec.max_move:
            unit = "pp" if spec.kind == "rate" else "%"
            rep.warnings.append(f"large move {m:+.2f}{unit} on {d1}")
    today = today or date.today()
    if dates[-1] > today.isoformat():
        rep.errors.append(f"observation dated in the future ({dates[-1]})")
    age = (today - date.fromisoformat(dates[-1])).days
    if age > spec.stale_days:
        rep.warnings.append(f"latest observation is {age} days old ({dates[-1]})")
    return rep
