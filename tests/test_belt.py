import json
import subprocess
from pathlib import Path

import numpy as np
import pytest
import yaml
from scipy.stats import norm

from belt.model import balanced, best, half_right, rates, shift, sweep, table, threshold

ROOT = Path(__file__).resolve().parents[1]
C = yaml.safe_load((ROOT / "config.yml").read_text())


def test_one_shift_worked_out_by_hand():
    t = C["sep"]
    hit, false = rates(C, t)
    assert hit == pytest.approx(0.5)
    r = shift(C, t)
    parts = C["rate"] * C["shift"]
    faulty = parts * C["bad"]
    assert r["flags"] == pytest.approx(faulty * 0.5 + (parts - faulty) * norm.sf(t))
    assert r["right"] == pytest.approx(100 * faulty * 0.5 / r["flags"])


def test_the_threshold_flags_the_share_asked_for():
    for want in (0.5, 0.8, 0.99):
        assert rates(C, threshold(C, want))[0] == pytest.approx(want)


def test_flagging_more_always_means_more_flags_and_more_false_ones():
    rows = [shift(C, t) for t in (0.5, 1.2, 2.0, 2.8)]
    assert [r["flags"] for r in rows] == sorted([r["flags"] for r in rows], reverse=True)
    assert [r["right"] for r in rows] == sorted([r["right"] for r in rows])


def test_a_faster_line_catches_less_at_the_same_setting():
    t = threshold(C, 0.99)
    slow = shift(C, t)
    fast = shift({**C, "rate": 1500}, t)
    assert fast["caught"] < slow["caught"]
    assert fast["flags"] > slow["flags"]


def test_a_second_person_helps_only_when_the_queue_is_full():
    t_busy, t_calm = threshold(C, 0.99), threshold(C, 0.8)
    busy = {**C, "rate": 1500}
    assert shift({**busy, "people": 2}, t_busy)["caught"] > shift(busy, t_busy)["caught"] + 5
    assert shift({**busy, "people": 2}, t_calm)["caught"] == pytest.approx(shift(busy, t_calm)["caught"])


def test_the_second_look_cuts_the_work_and_keeps_the_catch():
    t = threshold(C, 0.99)
    one, two = shift(C, t), shift(C, t, True)
    assert two["checks"] < one["checks"] / 2
    assert two["right"] > one["right"] * 3
    assert two["caught"] > one["caught"]


def test_flagging_everything_catches_fewer_than_a_lower_setting():
    t = table(C)
    assert t["loud"]["caught"] < t["mid"]["caught"] - 15
    assert t["loud"]["flags"] > 2 * t["mid"]["flags"]
    assert t["two"]["caught"] > t["mid"]["caught"] > t["quiet"]["caught"]
    assert t["loud"]["busy"] >= 100 > t["mid"]["busy"]


def test_the_best_setting_is_never_the_loudest_one():
    for cfg in (C, {**C, "rate": 1500}, {**C, "rate": 1500, "people": 2}):
        assert best(cfg)["t"] > threshold(C, 0.99) + 0.2
    assert best({**C, "rate": 1500})["t"] > best(C)["t"]


def test_nothing_goes_out_of_range():
    for r in sweep(C, False, 25) + sweep(C, True, 25):
        assert 0 <= r["caught"] <= 100 and 0 <= r["right"] <= 100 and 0 <= r["seen"] <= 100
        assert r["out"] >= 0 and r["checks"] <= C["people"] * C["shift"] * 3600 / C["checkMin"] + 1e-6


def test_web_page_does_the_same_sums():
    rng = np.random.default_rng(3)
    q = np.column_stack([rng.uniform(-0.5, 5.0, 50), rng.integers(0, 2, 50)])
    js = "import{shift}from'./web/model.js';import{readFileSync}from'node:fs';const[c,L]=JSON.parse(readFileSync('/dev/stdin'));console.log(JSON.stringify(L.map(([t,k])=>{const r=shift(c,t,!!k);return[r.flags,r.right,r.caught,r.out]})))"
    out = json.loads(subprocess.run(["node", "--input-type=module", "-e", js], cwd=ROOT, input=json.dumps([C, q.tolist()]), capture_output=True, text=True, check=True).stdout)
    want = [[shift(C, t, bool(k))[a] for a in ("flags", "right", "caught", "out")] for t, k in q]
    assert np.array(out) == pytest.approx(np.array(want), rel=2e-4, abs=2e-4)
