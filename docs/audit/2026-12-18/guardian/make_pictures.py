"""THE RED TROLL REDRAWN: the pictures for his yes, made from the baked figures exactly as the game holds them
(godot/assets/monsters/<figure>.json and its sheets). Run from the repository's root:

    python3 docs/audit/2026-12-18/guardian/make_pictures.py

before_after.png        the old red troll (`guardian`, two sides, the others its mirror, as the game shows him) and the new
                        (`guardian4`, four true sides), each side alone, beside the green troll (`brute4`) for size; at the
                        game's own size and at 4x
sheet_<list>.png        every frame of each of the new red troll's lists, his four sides one under another, at 3x
kilt_before_after.png   the green troll, his pack leader and the red troll from behind, the loin-hide before (brute4, chief4;
                        the red troll's as at 1a8b01e7) and mended (brute4k, chief4k, guardian4), at 4x, his stand's first
                        frame and every fourth frame of his walk (KILT_OLD: before is the three as at 0db5fea1)
kilt_walk_8x.png        (--kwalk) the red troll's and his pack leader's hips in every walk frame from behind, both turns, at
                        the game's size, 2x and 8x
"""
import json
import os
import sys

from PIL import Image, ImageDraw, ImageFont, ImageOps

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..", ".."))
MON = os.path.join(ROOT, "godot", "assets", "monsters")
OUT = os.path.dirname(os.path.abspath(__file__))
BG = (30, 27, 38, 255)
FONT = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 15)
SMALL = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 12)
SIDES = ["toward you, facing right", "away, facing right", "toward you, facing left", "away, facing left"]
# (each list by its plain name)
PLAIN = {"idle": "standing", "walk": "walking", "attack": "slam", "die": "death", "swing": "swing", "chargeWind": "charge, the wind-up", "charge": "charge, the run", "chargeStop": "charge, the stop"}
_cache = {}


# (the red troll's loin-hide before its mend of 18 Dec: his figure as at commit 1a8b01e7, put aside in OLD by the run below)
OLD = os.environ.get("GUARD_OLD", "")  # (a folder holding guardian4.json and its sheets from 1a8b01e7: git show 1a8b01e7:<file>)
# (the three trolls' figures as the second checker saw them, at 0db5fea1, for the hide's before and after: git show 0db5fea1:<file>)
KOLD = os.environ.get("KILT_OLD", "")


def fig(name):
    if name not in _cache:
        at = OLD if name.endswith("@old") else KOLD if name.endswith("@kold") else MON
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
        items += [(*frame("guardian", s, "idle", 0), "old: " + ["facing you, right", "behind, right", "facing you, left (mirrored)", "behind, left (mirrored)"][s]) for s in range(4)]
        items += [(*frame("guardian4", s, "idle", 0), "new: " + ["facing you, right", "behind, right", "facing you, left", "behind, left"][s]) for s in range(4)]
        rows.append(row(items, S))
        titles.append("THE RED TROLL, OLD AND NEW, EACH SIDE ALONE, BESIDE THE GREEN TROLL" + (" (the game's own size)" if S == 1 else " (4 times the game's size)"))
    stack(rows, titles).convert("RGB").save(os.path.join(OUT, "before_after.png"), optimize=True)


def sheets():
    for lst in fig("guardian4")["_lists"]:
        n = count("guardian4", lst)
        rows = [row([(*frame("guardian4", s, lst, i), str(i + 1)) for i in range(n)], 3, gap=4, foot=22) for s in range(4)]
        stack(rows, ["the red troll, %s, %d frames, %s (3 times the game's size)" % (PLAIN.get(lst, lst), n, SIDES[s]) for s in range(4)]).convert("RGB").save(os.path.join(OUT, "sheet_%s.png" % lst), optimize=True)


def kilt():
    rows, titles = [], []
    # (the hide as the second checker saw it, KILT_OLD: the three figures at 0db5fea1; else the green troll's and his leader's
    # hide as the game has it today, unmended)
    if KOLD:
        trios = [("brute4k@kold", "brute4k", "the green troll"), ("chief4k@kold", "chief4k", "his pack leader"), ("guardian4@kold", "guardian4", "the red troll")]
    else:
        trios = [("brute4", "brute4k", "the green troll"), ("chief4", "chief4k", "his pack leader")]
        if os.path.exists(os.path.join(OLD, "guardian4.json")):
            trios.append(("guardian4@old", "guardian4", "the red troll"))
    for old, new, who in trios:
        for name, lab in ((old, "before this mend" if "@" in old else "as today"), (new, "mended")):
            n = count(name, "walk")
            items = [(*frame(name, s, "idle", 0), "%s stand" % ["", "from behind, right", "", "from behind, left"][s]) for s in (1, 3)]
            items += [(*frame(name, s, "walk", i), "%s %d" % (["", "from behind, right", "", "from behind, left"][s], i + 1)) for s in (1, 3) for i in range(0, n, 4)]
            rows.append(row(items, 4, gap=6, foot=22))
            titles.append("%s from behind, standing and walking, his loin-hide %s (4 times the game's size)" % (who, lab))
    stack(rows, titles).convert("RGB").save(os.path.join(OUT, "kilt_before_after.png"), optimize=True)


# (tools/guardian_hands.ts's picks, in its order: each row one pick, the four sides, each the right fist then the left)
HAND_PICKS = [("idle", 0), ("swing", 12), ("swing", 18), ("attack", 14), ("attack", 25), ("chargeWind", 20)]
# (in plain words: whoever sees a picture reads them, the owner among them)
HAND_SIDES = ["facing you, turned right", "from behind, turned right", "facing you, turned left", "from behind, turned left"]
MOVE_NAME = {"idle": "stand", "swing": "swing", "attack": "slam", "chargeWind": "charge"}


def hands_labelled():
    """hands_8x.png (made by tools/guardian_hands.ts) with every cell named: move, frame, side, which fist."""
    path = os.path.join(OUT, "hands_8x.png")
    im = Image.open(path).convert("RGB")
    T = 176 + 4
    band = 44
    out = Image.new("RGB", (im.width, im.height + band * len(HAND_PICKS)), (24, 22, 30))
    d = ImageDraw.Draw(out)
    for r, (lst, i) in enumerate(HAND_PICKS):
        out.paste(im.crop((0, r * T, im.width, (r + 1) * T)), (0, r * (T + band) + band))
        for c in range(8):
            side, fist = HAND_SIDES[c // 2], ["right fist", "left fist"][c % 2]
            d.text((c * T + 4, r * (T + band) + 2), "%s %d, %s" % (MOVE_NAME[lst], i + 1, fist), font=SMALL, fill=(240, 236, 226))
            d.text((c * T + 4, r * (T + band) + 21), side, font=SMALL, fill=(200, 196, 210))
    out.save(path, optimize=True)


def film_moves_big():
    """film_moves_big.gif: the redrawn red troll alone, his four sides at once (2 by 2) at 3x, his feet held on one point, each
    move at its own speed in turn, each twice (his death once, its last frame held half a second), its name at the top."""
    S = 3
    name = "guardian4"
    d = fig(name)
    lists = d["_lists"]
    L = R = U = D = 0
    for lst in lists:
        for v in range(4):
            for i in range(count(name, lst, v)):
                im, ax, ay = frame(name, v, lst, i)
                L, R, U, D = max(L, ax), max(R, im.width - ax), max(U, ay), max(D, im.height - ay)
    cw, ch = int(L + R) * S, int(U + D) * S
    cap = 56
    W, H = cw * 2, ch * 2 + cap
    fps = {l["name"]: l["fps"] for l in json.load(open(os.path.join(MON, name + "_lists.json")))["lists"]}
    big = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 34)

    def one(lst, i, words):
        c = Image.new("RGBA", (W, H), BG)
        dr = ImageDraw.Draw(c)
        dr.text((16, 10), words, font=big, fill=(244, 240, 230))
        for v in range(4):
            im, ax, ay = frame(name, v, lst, i)
            ox, oy = (v % 2) * cw, cap + (v // 2) * ch
            dr.text((ox + 10, oy + 6), HAND_SIDES[v], font=FONT, fill=(180, 176, 190))
            c.alpha_composite(im.resize((im.width * S, im.height * S), Image.NEAREST), (int(ox + (L - ax) * S), int(oy + (U - ay) * S)))
        return c.convert("RGB")

    frames, times = [], []
    plan = [("Standing", [("idle", 2)]), ("Walking", [("walk", 2)]), ("Swing", [("swing", 1)]), ("Swing", [("swing", 1)]),
            ("Slam", [("attack", 1)]), ("Slam", [("attack", 1)]),
            ("Charge", [("chargeWind", 1), ("charge", 3), ("chargeStop", 1)]), ("Charge", [("chargeWind", 1), ("charge", 3), ("chargeStop", 1)]),
            ("Death", [("die", 1)])]
    for words, parts in plan:
        for lst, times_n in parts:
            n = count(name, lst)
            for _ in range(times_n):
                for i in range(n):
                    frames.append(one(lst, i, words))
                    times.append(int(round(1000 / fps[lst])))
    times[-1] += 500
    pal = frames[0].quantize(colors=200, method=Image.Quantize.MEDIANCUT)
    q = [f.quantize(palette=pal, dither=Image.Dither.NONE) for f in frames]
    q[0].save(os.path.join(OUT, "film_moves_big.gif"), save_all=True, append_images=q[1:], duration=times, loop=0, optimize=True)
    return len(frames)


# (the clipping look's verdicts by eye: "<key>_<list>_<frame>_<side>" -> what is wrong; every other crop PASSES on all three
# questions: (1) anything through anything? (2) does it follow the body and the limb? (3) any stray piece?)
CLIP_FAILS = {}
LIST_NAME = {"idle": "stand", "walk": "walk", "charge": "charge run", "swing": "swing", "attack": "slam", "die": "death"}


def clipping_8x(folder):
    tiles = json.load(open(os.path.join(folder, "tiles.json")))
    small = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 13)
    groups = []
    for t in tiles:
        key = (t["place"], t["list"], t["side"])
        if not groups or groups[-1][0] != key:
            groups.append((key, []))
        groups[-1][1].append(t)
    COLS = 10
    lines = []
    for (place, lst, side), ts in groups:
        for k in range(0, len(ts), COLS):
            lines.append(("%s: %s, %s" % (place, LIST_NAME.get(lst, lst), HAND_SIDES[side]) if k == 0 else "", ts[k:k + COLS]))
    cells = []
    n = ok = 0
    W = 0
    H = 0
    for title, ts in lines:
        row = []
        for t in ts:
            im = Image.open(os.path.join(folder, t["file"])).convert("RGB")
            w = max(im.width, 250)
            c = Image.new("RGB", (w, im.height + 40), (24, 22, 30))
            c.paste(im, (0, 0))
            d = ImageDraw.Draw(c)
            fid = "%s_%s_%d_%d" % (t["key"], t["list"], t["frame"], t["side"])
            bad = CLIP_FAILS.get(fid)
            n += 1
            ok += 0 if bad else 1
            d.text((4, im.height + 3), "%s %d, %s (%d times)" % (LIST_NAME.get(t["list"], t["list"]), t["frame"], HAND_SIDES[t["side"]], t["scale"]), font=small, fill=(236, 232, 222))
            d.text((4, im.height + 21), ("FAIL: " + bad) if bad else "1 PASS  2 PASS  3 PASS", font=small, fill=(255, 120, 110) if bad else (150, 236, 150))
            row.append(c)
        rw = sum(c.width + 4 for c in row) + 6
        rh = max(c.height for c in row) + (24 if title else 0) + 6
        cells.append((title, row, rh))
        W, H = max(W, rw), H + rh
    out = Image.new("RGB", (W, H + 40), (12, 12, 16))
    d = ImageDraw.Draw(out)
    d.text((6, 6), "THE RED TROLL, THE CLIPPING LOOK, BY EYE: %d places, %d pass. (1) anything through anything? (2) does it follow the body and the limb? (3) any stray piece?" % (n, ok), font=FONT, fill=(255, 236, 200))
    y = 40
    for title, row, rh in cells:
        if title:
            d.text((6, y + 3), title, font=FONT, fill=(255, 216, 150))
        x = 6
        for c in row:
            out.paste(c, (x, y + (24 if title else 0)))
            x += c.width + 4
        y += rh
    out.save(os.path.join(OUT, "clipping_8x.png"), optimize=True)
    return n, ok


def kilt_walk_8x():
    """The red troll's and the pack leader's hips in every frame of the walk from behind, both turns: at the game's own size,
    at 2x and at 8x, side by side."""
    tiles = []
    for name, who in (("guardian4", "the red troll"), ("chief4k", "his pack leader")):
        n = count(name, "walk")
        for s in (1, 3):
            for i in range(n):
                im, ax, ay = frame(name, s, "walk", i)
                ax, ay = int(round(ax)), int(round(ay))
                box = (ax - 58, ay - 50, ax + 58, ay + 10)
                c = Image.new("RGBA", (box[2] - box[0], box[3] - box[1]), BG)
                c.alpha_composite(im, (-box[0], -box[1]))
                w, h = c.size
                t = Image.new("RGBA", (w + 2 * w + w * 8 + 40, h * 8 + 28), BG)
                t.alpha_composite(c, (6, 28))
                t.alpha_composite(c.resize((w * 2, h * 2), Image.NEAREST), (w + 14, 28))
                t.alpha_composite(c.resize((w * 8, h * 8), Image.NEAREST), (3 * w + 26, 28))
                ImageDraw.Draw(t).text((6, 5), "%s, from behind, %s, walking %d of %d" % (who, ["", "turned right", "", "turned left"][s], i + 1, n), font=FONT, fill=(240, 236, 226))
                tiles.append(t)
    per = 3
    tw, th = tiles[0].size
    W = per * (tw + 10) + 10
    rows = (len(tiles) + per - 1) // per
    head = 60
    c = Image.new("RGBA", (W, head + rows * (th + 10)), BG)
    d = ImageDraw.Draw(c)
    d.text((10, 8), "THE LOIN-HIDE IN EVERY FRAME OF THE WALK, FROM BEHIND, BOTH TURNS: the red troll, then his pack leader.", font=FONT, fill=(255, 236, 200))
    d.text((10, 30), "In each: the game's own size, twice it, and 8 times it. Each tongue should hang from the belt and lie on him.", font=FONT, fill=(255, 236, 200))
    for k, t in enumerate(tiles):
        c.alpha_composite(t, (10 + (k % per) * (tw + 10), head + (k // per) * (th + 10)))
    c.convert("RGB").save(os.path.join(OUT, "kilt_walk_8x.png"), optimize=True)
    return len(tiles)


if __name__ == "__main__":
    before_after()
    sheets()
    if os.path.exists(os.path.join(MON, "brute4k.json")) and os.path.exists(os.path.join(MON, "chief4k.json")):
        kilt()
    if "--big" in sys.argv:
        print("film_moves_big frames", film_moves_big())
    if "--clip" in sys.argv:
        print("clipping look: %d places, %d pass" % clipping_8x(sys.argv[sys.argv.index("--clip") + 1]))
    if "--hands" in sys.argv:
        hands_labelled()
    if "--kwalk" in sys.argv:
        print("kilt_walk_8x tiles", kilt_walk_8x())
    print("pictures made in", OUT)
