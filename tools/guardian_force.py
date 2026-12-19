"""THE RED TROLL'S FORCE, MEASURED from the baked sheets as the game holds them (the second checker's measures of 19 Dec 2026,
docs/audit/2026-12-18/guardian_review/guardian.md on review/heroes6-a): each figure facing you turned right (its first side),
in its sheets' own pixels.

    python3 tools/guardian_force.py <figure> [<folder>]

- height: his standing height (stand frame 1, floor point to his top);
- swing: how far the top of anything in the swing's wind-up rises over his standing top (the club over his head);
- slam: the same in the slam's wind-up, as a share of his height; the widest the slam's frames grow past his standing width
  after it lands (its burst), as a share of his height; how many frames he is held low after it lands (his top a quarter of his
  height or more below his standing top);
- charge: how far the run's top leads his standing top forward, as a share of his height (his lean); how far the stop's top
  goes back behind it (his rock-back);
- death: the widest of the death's last frames past his own lying length (its dust), in pixels.
"""
import json
import os
import sys

from PIL import Image

name = sys.argv[1]
at = sys.argv[2] if len(sys.argv) > 2 else os.path.join(os.path.dirname(__file__), "..", "godot", "assets", "monsters")
MON = os.path.join(os.path.dirname(__file__), "..", "godot", "assets", "monsters")
d = json.load(open(os.path.join(at, name + ".json")))
img = [Image.open(os.path.join(at, s)).convert("RGBA") for s in d["sheets"]]
lp = os.path.join(MON, name + "_lists.json")
lists = [l["name"] for l in json.load(open(lp))["lists"]] if os.path.exists(lp) else [l["name"] for l in json.load(open(os.path.join(MON, "lists.json")))[name]["lists"]]
idx = {}
a = d["at"]
for k in range(0, len(a), 4):
    idx[(a[k], a[k + 1], a[k + 2])] = a[k + 3]


def box(lst, i, side=0):
    """His picture's box about his floor point: left, top, right, bottom (sheet pixels, floor point at 0, 0)."""
    sh, x, y, w, h, pi = d["frames"][idx[(side, lists.index(lst), i)]]
    p = d["parts"][pi]
    ax, ay = p["ax"] * p["density"], p["ay"] * p["density"]
    bb = img[sh].crop((x, y, x + w, y + h)).getchannel("A").point(lambda v: 255 if v > 0 else 0).getbbox()
    return bb[0] - ax, bb[1] - ay, bb[2] - ax, bb[3] - ay


def n(lst, side=0):
    return d["lens"][side][lists.index(lst)]


L0, T0, R0, B0 = box("idle", 0)
H = -T0
out = {"height": H}
if "swing" in lists:
    out["swing rise over his head"] = max(T0 - box("swing", i)[1] for i in range(0, 18))
if "attack" in lists:
    m = n("attack")
    # (the green troll's `attack` is his whole rampage, two swings and a slam: his slam alone, from where he steps in and raises his
    # club over his head (frame 43) to the leap's landing and after, without the leap itself)
    first = 42 if name.startswith("brute") else 0
    tops = [box("attack", i)[1] for i in range(m)]
    low = max(range(first, m), key=lambda i: tops[i])
    wind = range(first, max(first + 1, low - 2))
    if name.startswith("brute"):
        wind = range(first, 57)
    out["slam wind-up share"] = round(max(T0 - tops[i] for i in wind) / H, 2)
    out["slam burst share"] = round(max((box("attack", i)[2] - box("attack", i)[0]) - (R0 - L0) for i in range(low - 2, m)) / H, 2)
    out["slam held low frames"] = sum(1 for i in range(first, m) if tops[i] - T0 >= 0.26 * H)
if "charge" in lists:
    out["charge lean share"] = round(max(box("charge", i)[2] - R0 for i in range(n("charge"))) / H, 2)
if "chargeStop" in lists:
    out["stop rock-back share"] = round(max(L0 - box("chargeStop", i)[0] for i in range(n("chargeStop"))) / H, 2)
if "die" in lists:
    m = n("die")
    w = [box("die", i)[2] - box("die", i)[0] for i in range(m)]
    out["death widest"] = max(w[m // 2:])
print(name, json.dumps(out))
