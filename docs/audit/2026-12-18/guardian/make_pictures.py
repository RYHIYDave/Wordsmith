"""THE RED TROLL REDRAWN: the pictures for his yes, made from the baked figures exactly as the game holds them
(godot/assets/monsters/<figure>.json and its sheets). Run from the repository's root:

    python3 docs/audit/2026-12-18/guardian/make_pictures.py

before_after.png        the old red troll (`guardian`, two sides, the others its mirror, as the game shows him) and the new
                        (`guardian4`, four true sides), each side alone, beside the green troll (`brute4`) for size; at the
                        game's own size and at 4x
sheet_<list>.png        every frame of each of the new red troll's lists, his four sides one under another, at 3x
kilt_before_after.png   the green troll, his pack leader and the red troll from behind, the loin-hide before (brute4, chief4;
                        the red troll's as at 1a8b01e7) and mended (brute4k, chief4k, guardian4), at 4x, his stand's first
                        frame and every fourth frame of his walk
"""
import json
import os

from PIL import Image, ImageDraw, ImageFont, ImageOps

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..", ".."))
MON = os.path.join(ROOT, "godot", "assets", "monsters")
OUT = os.path.dirname(os.path.abspath(__file__))
BG = (30, 27, 38, 255)
FONT = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 15)
SIDES = ["toward you, facing right", "away, facing right", "toward you, facing left", "away, facing left"]
_cache = {}


# (the red troll's loin-hide before its mend of 18 Dec: his figure as at commit 1a8b01e7, put aside in OLD by the run below)
OLD = os.environ.get("GUARD_OLD", "")  # (a folder holding guardian4.json and its sheets from 1a8b01e7: git show 1a8b01e7:<file>)


def fig(name):
    if name not in _cache:
        at = OLD if name.endswith("@old") else MON
        name0 = name.split("@")[0]
        d = json.load(open(os.path.join(at, name0 + ".json")))
        d["_img"] = [Image.open(os.path.join(at, s)).convert("RGBA") for s in d["sheets"]]
        d["_lists"] = [l["name"] for l in json.load(open(os.path.join(MON, name0 + "_lists.json")))["lists"]] if os.path.exists(os.path.join(MON, name0 + "_lists.json")) else None
        if d["_lists"] is None:
            d["_lists"] = [l["name"] for l in json.load(open(os.path.join(MON, "lists.json")))[name0]["lists"]]
        d["_sides"] = len(d["lens"])
        _cache[name] = d
    return _cache[name]


def frame(name, side, lst, i):
    """One frame as the game shows it from `side` (0..3): its picture and its floor point (in picture pixels)."""
    d = fig(name)
    mirror = False
    v = side
    if d["_sides"] == 2 and side >= 2:
        v, mirror = side - 2, True
    l = d["_lists"].index(lst)
    i = i % d["lens"][v][l]
    at = d["at"]
    for k in range(0, len(at), 4):
        if at[k] == v and at[k + 1] == l and at[k + 2] == i:
            sh, x, y, w, h, pi = d["frames"][at[k + 3]]
            p = d["parts"][pi]
            im = d["_img"][sh].crop((x, y, x + w, y + h))
            ax, ay = p["ax"] * p["density"], p["ay"] * p["density"]
            if mirror:
                im = ImageOps.mirror(im)
                ax = w - ax
            return im, ax, ay
    raise KeyError((name, side, lst, i))


def count(name, lst, side=0):
    d = fig(name)
    v = side if d["_sides"] == 4 else side % 2
    return d["lens"][v][d["_lists"].index(lst)]


def row(items, S, gap=10, foot=40):
    """Figures stood on one floor line, each with its label under it, scaled S times."""
    top = max(ay for _, _, ay, _ in items)
    low = max(im.height - ay for im, _, ay, _ in items)
    W = sum(max(im.width, 60) * S + gap for im, _, _, _ in items) + gap
    H = (top + low) * S + foot
    c = Image.new("RGBA", (W, H), BG)
    d = ImageDraw.Draw(c)
    x = gap
    for im, ax, ay, lab in items:
        w = max(im.width, 60)
        c.alpha_composite(im.resize((im.width * S, im.height * S), Image.NEAREST), (x + (w - im.width) * S // 2, (top - ay) * S))
        d.text((x, (top + low) * S + 4), lab, font=FONT, fill=(220, 216, 226))
        x += w * S + gap
    return c


def stack(rows, titles, gap=14):
    W = max(r.width for r in rows) + 20
    H = sum(r.height + 30 for r in rows) + gap
    c = Image.new("RGBA", (W, H), BG)
    d = ImageDraw.Draw(c)
    y = 6
    for r, t in zip(rows, titles):
        d.text((10, y), t, font=FONT, fill=(240, 236, 226))
        c.alpha_composite(r, (10, y + 24))
        y += r.height + 30
    return c


def before_after():
    rows, titles = [], []
    for S in (1, 4):
        items = [(*frame("brute4", 0, "idle", 0), "green troll (size)")]
        items += [(*frame("guardian", s, "idle", 0), "old: " + ["toward R", "away R", "toward L (mirror)", "away L (mirror)"][s]) for s in range(4)]
        items += [(*frame("guardian4", s, "idle", 0), "new: " + ["toward R", "away R", "toward L", "away L"][s]) for s in range(4)]
        rows.append(row(items, S))
        titles.append("THE RED TROLL, OLD AND NEW, EACH SIDE ALONE, BESIDE THE GREEN TROLL" + (" (the game's own size)" if S == 1 else " (4x)"))
    stack(rows, titles).convert("RGB").save(os.path.join(OUT, "before_after.png"), optimize=True)


def sheets():
    for lst in fig("guardian4")["_lists"]:
        n = count("guardian4", lst)
        rows = [row([(*frame("guardian4", s, lst, i), str(i + 1)) for i in range(n)], 3, gap=4, foot=22) for s in range(4)]
        stack(rows, ["the red troll, `%s`, %d frames, from %s (3x)" % (lst, n, SIDES[s]) for s in range(4)]).convert("RGB").save(os.path.join(OUT, "sheet_%s.png" % lst), optimize=True)


def kilt():
    rows, titles = [], []
    trios = [("brute4", "brute4k", "the green troll"), ("chief4", "chief4k", "his pack leader")]
    if os.path.exists(os.path.join(OLD, "guardian4.json")):
        trios.append(("guardian4@old", "guardian4", "the red troll"))
    for old, new, who in trios:
        for name, lab in ((old, "as before (the red troll: as at 1a8b01e7)" if old.endswith("@old") else "as today"), (new, "mended")):
            n = count(name, "walk")
            items = [(*frame(name, s, "idle", 0), "%s stand" % ["", "away R", "", "away L"][s]) for s in (1, 3)]
            items += [(*frame(name, s, "walk", i), "%s %d" % (["", "away R", "", "away L"][s], i + 1)) for s in (1, 3) for i in range(0, n, 4)]
            rows.append(row(items, 4, gap=6, foot=22))
            titles.append("%s from behind, walking, his loin-hide %s (%s, 4x)" % (who, lab, name))
    stack(rows, titles).convert("RGB").save(os.path.join(OUT, "kilt_before_after.png"), optimize=True)


if __name__ == "__main__":
    before_after()
    sheets()
    if os.path.exists(os.path.join(MON, "brute4k.json")) and os.path.exists(os.path.join(MON, "chief4k.json")):
        kilt()
    print("pictures made in", OUT)
