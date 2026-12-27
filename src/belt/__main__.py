"""python -m belt : writes reports/, assets/plans.png and web/data.json"""

import json
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import yaml

from .model import balanced, best, half_right, shift, sweep, table, threshold

ROOT = Path(__file__).resolve().parents[2]
ROUNDS = [{"name": "An ordinary shift", "rate": 900, "people": 1,
           "note": "900 parts an hour, and one person at the table. About 15 in a thousand are faulty. Set how hard the camera looks."},
          {"name": "The line is turned up to 1,500 an hour", "rate": 1500, "people": 1,
           "note": "Same camera, same one person. More parts an hour means more flags an hour."},
          {"name": "A second person joins the table", "rate": 1500, "people": 2,
           "note": "Two people can check twice as many flags. Now how hard should the camera look?"}]


def main() -> None:
    c = yaml.safe_load((ROOT / "config.yml").read_text())
    t = {k: {a: round(float(v), 2) for a, v in r.items()} for k, r in table(c).items()}
    for k, q in c["plans"].items():
        print(f"{q['name']:44}", t[k])
    curves = {}
    for lab, cfg, two in (("one", c, False), ("two", c, True), ("fast", {**c, "rate": 1500}, False), ("pair", {**c, "rate": 1500, "people": 2}, False)):
        curves[lab] = [{a: round(float(v), 3) for a, v in r.items()} for r in sweep(cfg, two, 41)]
    bests = {lab: {a: round(float(v), 2) for a, v in best(cfg, two).items()} for lab, cfg, two in (("one", c, False), ("two", c, True), ("fast", {**c, "rate": 1500}, False), ("pair", {**c, "rate": 1500, "people": 2}, False))}
    (ROOT / "reports/results.json").write_text(json.dumps({"plans": t, "best": bests}, indent=1))
    (ROOT / "web/data.json").write_text(json.dumps({"config": c, "plans": t, "rounds": ROUNDS, "best": bests, "curves": curves}))

    fig, (a, b) = plt.subplots(1, 2, figsize=(10.4, 3.8), width_ratios=[1, 1.08])
    names = ["loud", "quiet", "mid", "two"]
    short = {"loud": "Flag anything\n(99% of faults)", "quiet": "Only when half\nthe flags are right", "mid": "The balanced\nsetting", "two": "A second look\nby the computer"}
    v = [t[n]["caught"] for n in names]
    a.barh(range(4), v, color=["#2f7fd0" if n == "two" else "#d7dee6" for n in names], height=0.6)
    for i, q in enumerate(v):
        a.text(q + 1.6, i, f"{q:.0f}%", va="center", fontsize=11)
    a.set_yticks(range(4), [short[n] for n in names])
    a.set(xlim=(0, 100), xticks=[])
    a.invert_yaxis()
    a.set_title("Faulty parts caught", loc="left", fontsize=11, x=-0.33)
    a.spines[["top", "right", "bottom", "left"]].set_visible(False)
    a.tick_params(left=False, labelsize=9.5)

    for lab, col, name in (("one", "#5b6b7a", "900 parts/h, one person"), ("fast", "#e2664a", "1,500 parts/h, one person"), ("pair", "#2f7fd0", "1,500 parts/h, two people")):
        q = curves[lab]
        b.plot([r["flags"] for r in q], [r["caught"] for r in q], color=col, lw=2.3, label=name)
        m = max(q, key=lambda r: r["caught"])
        b.plot([m["flags"]], [m["caught"]], "o", color=col, ms=7)
    b.set(xlabel="flags the camera raises in a shift", ylabel="faulty parts caught, %", xscale="log", ylim=(0, 100))
    b.set_title("More flags is not more caught", loc="left", fontsize=11)
    b.legend(loc="lower left", frameon=False, fontsize=9.5)
    b.spines[["top", "right"]].set_visible(False)
    fig.tight_layout(w_pad=2.2)
    fig.savefig(ROOT / "assets/plans.png", dpi=130)


if __name__ == "__main__":
    main()
