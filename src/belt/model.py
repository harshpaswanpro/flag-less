"""A camera flags parts, a person checks the flags, and there is only one of them."""

import numpy as np
from scipy.stats import norm


def rates(c, t):
    """At threshold t: the share of faulty parts flagged, and the share of good parts flagged."""
    return float(norm.sf(t - c["sep"])), float(norm.sf(t))


def threshold(c, catch):
    """The threshold that flags this share of the faulty parts."""
    return float(norm.isf(catch) + c["sep"])


def shift(c, t, two=False):
    """One shift at this threshold. Returns what reaches the customer and what it costs."""
    hit, false = rates(c, t)
    if two:
        hit, false = hit * (1 - c["secondMiss"]), false * (1 - c["second"])
    parts = c["rate"] * c["shift"]
    faulty = parts * c["bad"]
    flags = faulty * hit + (parts - faulty) * false
    right = faulty * hit / max(flags, 1e-9)                      # share of flags that are really faulty
    looks = c["tired"] + (1 - c["tired"]) * right ** (1 / c["firm"])   # how often the person bothers to look
    can = c["people"] * c["shift"] * 3600 / c["checkMin"]         # checks a person can do in the shift
    seen = min(1.0, can / max(flags * looks, 1e-9)) * looks       # share of flags actually checked
    caught = faulty * hit * seen * (1 - c["missed"])
    out = faulty - caught
    checks = flags * seen
    return {"t": t, "flags": flags, "right": 100 * right, "seen": 100 * seen, "checks": checks,
            "caught": 100 * caught / faulty, "out": out, "per10k": 10000 * out / parts,
            "cost": out * c["escape"] + c["people"] * c["shift"] * c["hour"], "busy": 100 * min(1.5, checks * c["checkMin"] / (c["people"] * c["shift"] * 3600))}


def sweep(c, two=False, n=61):
    """Every threshold from loud to quiet."""
    return [shift(c, t, two) for t in np.linspace(-0.6, c["sep"] + 2.4, n)]


def best(c, two=False):
    """The threshold that lets the fewest faulty parts out."""
    rows = sweep(c, two, 121)
    return min(rows, key=lambda r: r["out"])


def half_right(c):
    """The threshold at which half the flags are really faulty."""
    rows = sweep(c, False, 241)
    ok = [r for r in rows if r["right"] >= 50]
    return ok[0] if ok else rows[-1]


def balanced(c):
    """The threshold that balances the two errors (Youden's J), which is what a model is usually tuned to."""
    rows = sweep(c, False, 241)
    return max(rows, key=lambda r: norm.sf(r["t"] - c["sep"]) - norm.sf(r["t"]))


def table(c):
    out = {}
    for k, p in c["plans"].items():
        if k == "mid":
            r = balanced(c)
        elif k == "quiet":
            r = half_right(c)
        else:
            r = shift(c, threshold(c, p["catch"]), bool(p["two"]))
        out[k] = r
    return out
