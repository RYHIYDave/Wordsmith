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


def force_side_by_side():
    """TODAY'S red troll (`guardian`, as the game has him) on the left and the REDRAWN one (`guardian4`) on the right, each blow in
    step, facing you turned right: at the game's own size above, at twice it below."""
    BLOWS = [("swing", "The swing"), ("attack", "The slam"), ("chargeWind", "The charge: the wind-up"), ("charge", "The charge: the run"), ("chargeStop", "The charge: the stop"), ("die", "The death")]
    BIG = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 22)
    frames_out = []
    for lst, title in BLOWS:
        figs = []
        for name in ("guardian", "guardian4"):
            d = fig(name)
            fps = [l["fps"] for l in json.load(open(os.path.join(MON, "lists.json")))["guardian"]["lists"] if l["name"] == lst][0] if name == "guardian" else [l["fps"] for l in json.load(open(os.path.join(MON, "guardian4_lists.json")))["lists"] if l["name"] == lst][0]
            figs.append((name, count(name, lst), fps))
        # (the run loops: shown three times over)
        long = max(n / f for _, n, f in figs) * (3 if lst == "charge" else 1) + 0.5
        # (each figure's box about its floor point over the whole blow, so that nothing is cut)
        box = [0, 0, 0, 0]
        for name, n, f in figs:
            for i in range(n):
                im, ax, ay = frame(name, 0, lst, i)
                box = [min(box[0], -ax), min(box[1], -ay), max(box[2], im.width - ax), max(box[3], im.height - ay)]
        bw, bh = int(box[2] - box[0]) + 8, int(box[3] - box[1]) + 8
        for k in range(int(long * 15)):
            t = k / 15
            W = 2 * (2 * bw + 20) + 20
            H = 40 + bh + 36 + bh * 2 + 20
            c = Image.new("RGBA", (W, H), BG)
            dr = ImageDraw.Draw(c)
            dr.text((W // 2 - dr.textlength(title, font=BIG) // 2, 6), title, font=BIG, fill=(255, 236, 200))
            for col, (name, n, f) in enumerate(figs):
                i = min(n - 1, int(t * f)) if lst != "charge" else int(t * f) % n
                im, ax, ay = frame(name, 0, lst, i)
                lab = "Today" if col == 0 else "Redrawn"
                # (the game's own size, above; twice it, below)
                x1 = 20 + col * (2 * bw + 20)
                c.alpha_composite(im, (int(x1 + bw // 2 - box[0] - ax), int(40 + -box[1] - ay)))
                im2 = im.resize((im.width * 2, im.height * 2), Image.NEAREST)
                c.alpha_composite(im2, (int(x1 + 2 * (-box[0] - ax)), int(76 + bh + 2 * (-box[1] - ay))))
                dr.text((x1 + 4, 40 + bh + 6), lab, font=FONT, fill=(240, 236, 226))
            frames_out.append(c.convert("RGB"))
    W = max(f.width for f in frames_out)
    H = max(f.height for f in frames_out)
    out = []
    for f in frames_out:
        g = Image.new("RGB", (W, H), BG[:3])
        g.paste(f, ((W - f.width) // 2, 0))
        out.append(g)
    pal = out[len(out) // 3].quantize(160)
    q = [f.quantize(palette=pal, dither=Image.Dither.NONE) for f in out]
    q[0].save(os.path.join(OUT, "force_side_by_side.gif"), save_all=True, append_images=q[1:], duration=67, loop=0, optimize=True)
    return len(q)


def three_strengths(folder, bare=False):
    """THE GUARDIAN'S SWING AT THREE STRENGTHS (the dispatcher's of 19 Dec 2026): four rows in step, today's swing as the game has it,
    then 1, 2 and 3 (tools/guardian_strengths.ts painted them into `folder`); in each, facing you on the left and from behind on the
    right; at twice the game's own size; the blow landing on the game's Brawler standing dead ahead, and what the game does as it
    lands, at the game's own numbers: today his flash (0.15 s) and the screen's kick (5, falling off 22 a second: hero.gd hurt_by,
    kick); with the switch on, the hold (0.1 s, the game slowed to 0.06 of its pace: fx.gd hold_for), the kick 5, the hero knocked
    12 game px over 0.12 s (brute2.gd FORCE, as the Foreman's third sweep); at 2 and 3 the throw and the kick raised with the
    drawing (18 and 24 game px, kick 6 and 7)."""
    import random
    meta = json.load(open(os.path.join(folder, "meta.json")))
    BIG = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 26)
    LAB = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 22)
    # (the Brawler standing, as the game has him: his baked figure, standing, the side that faces the troll)
    bd = json.load(open(os.path.join(ROOT, "godot", "assets", "heroes", "brawler.json")))
    bsh = [Image.open(os.path.join(ROOT, "godot", "assets", "heroes", x)).convert("RGBA") for x in bd["sheets"]]
    bat = bd["keys"][0]["at"]
    bidx = {(bat[i], bat[i + 1], bat[i + 2]): bat[i + 3] for i in range(0, len(bat), 4)}

    def brawler(v, i):
        f = bd["frames"][bidx[(v, 0, i % 60)]]
        p = bd["parts"][f[5]]
        return bsh[f[0]].crop((f[1], f[2], f[1] + f[3], f[2] + f[4])), p["ax"] * p["density"], p["ay"] * p["density"]
    # (each strength's numbers; today's: no hold, not thrown)
    rows = [("Today", None, {"hold": 0, "kick": 5.0, "throw": 0}), ("1", 1, {"hold": 3, "kick": 5.0, "throw": 12}), ("2", 2, {"hold": 3, "kick": 6.0, "throw": 18}), ("3", 3, {"hold": 3, "kick": 7.0, "throw": 24})]
    if bare:
        # (THE BARE FILM: every effect out, the game's too: no hold, no kick, no flash; only the figures moving and the hero thrown)
        rows = [(lab, K, {"hold": 0, "kick": 0.0, "throw": A["throw"], "noflash": True}) for lab, K, A in rows]
    FX, FY = meta["floor"]
    # (the cell: wide enough for the whole sweep and its burst, the same for every row)
    CL, CT, CR, CB = 30, 40, 370, 300
    cw, ch = CR - CL, CB - CT
    HIT = 18
    N = 35 + 3 + 30
    head = 56
    W = 2 * cw + 30
    H = head + 4 * (ch + 40) + 10
    hero_side = {0: 5, 1: 3}
    frames = []
    for k in range(N):
        canvas = Image.new("RGBA", (W, H), BG)
        dr = ImageDraw.Draw(canvas)
        t = "The Guardian's swing"
        dr.text((W // 2 - dr.textlength(t, font=BIG) // 2, 12), t, font=BIG, fill=(255, 236, 200))
        for r, (lab, K, A) in enumerate(rows):
            # (the game's moment k of the row: held still for `hold` frames from the blow)
            if A["hold"] and HIT < k <= HIT + A["hold"]:
                i = HIT
            else:
                i = k if (not A["hold"] or k <= HIT) else k - A["hold"]
            since = (i - HIT) if k >= HIT else -1
            y0 = head + r * (ch + 40)
            dr.text((12, y0 + 4), lab, font=LAB, fill=(255, 236, 200))
            for col, v in enumerate((0, 1)):
                # (the floor under them, the whole ground the cell shows, so that dust and cracks read on it)
                cell = Image.new("RGBA", (cw, ch), (58, 55, 68, 255))
                if K is None:
                    n = count("guardian", "swing")
                    im, ax, ay = frame("guardian", v, "swing", min(i, n - 1))
                    gim, gx, gy = im, FX - ax, FY - ay
                    fa = meta["strengths"]["1"]["floorAt"][str(v)]
                else:
                    gim = Image.open(os.path.join(folder, "k%d_s%d_%02d.png" % (K, v, min(i, 34)))).convert("RGBA")
                    gx, gy = 0, 0
                    fa = meta["strengths"][str(K)]["floorAt"][str(v)]
                # (the hero: dead ahead where the blow lands, knocked away along it over 0.12 s, flashing 0.15 s)
                dx, dy = fa[0] - FX, fa[1] - FY
                L = max(1.0, (dx * dx + dy * dy) ** 0.5)
                thrown = 0.0 if since < 0 else 2.0 * A["throw"] * min(1.0, since / 3.6)
                bim, bax, bay = brawler(hero_side[v], k)
                if 0 <= since < 4.5 and not A.get("noflash"):
                    px = bim.load()
                    bim = bim.copy()
                    p2 = bim.load()
                    for yy in range(bim.height):
                        for xx in range(bim.width):
                            c = p2[xx, yy]
                            if c[3]:
                                p2[xx, yy] = (min(255, c[0] * 2), int(c[1] * 0.7), int(c[2] * 0.7), c[3])
                hx = fa[0] + dx / L * thrown - bax
                hy = fa[1] + dy / L * thrown - bay
                # (drawn in the order the game draws them: the nearer last)
                behind = fa[1] < FY
                if behind:
                    cell.alpha_composite(bim, (int(hx - CL), int(hy - CT)))
                cell.alpha_composite(gim, (int(gx - CL), int(gy - CT)))
                if not behind:
                    cell.alpha_composite(bim, (int(hx - CL), int(hy - CT)))
                # (the screen's kick: the picture jolted so many game pixels, twice at this size, falling off 22 a second)
                kick = 0.0 if since < 0 else max(0.0, A["kick"] - (since if K is None else max(0, k - HIT - A["hold"])) / 30.0 * 22.0)
                random.seed(k * 7 + r)
                ox = round(random.uniform(-kick, kick)) * 2 if kick > 0.3 else 0
                oy = round(random.uniform(-kick, kick) * 0.6) * 2 if kick > 0.3 else 0
                canvas.alpha_composite(cell, (10 + col * (cw + 10) + ox, y0 + 34 + oy))
        frames.append(canvas.convert("RGB"))
    pal = frames[HIT + 2].quantize(200)
    q = [f.quantize(palette=pal, dither=Image.Dither.NONE) for f in frames]
    durs = [67] * (len(q) - 1) + [1000]
    q[0].save(os.path.join(OUT, "swing_three_strengths_bare.gif" if bare else "swing_three_strengths.gif"), save_all=True, append_images=q[1:], duration=durs, loop=0, optimize=True)
    return len(q)


def bare_moves(folder):
    """THE BARE TEST's other film: his slam, his charge with its stop and his death, every effect out, his four sides side by side,
    twice the game's own size (tools/guardian_bare.ts painted them into `folder`)."""
    meta = json.load(open(os.path.join(folder, "meta.json")))
    BIG = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 22)
    BLOWS = [("attack", "The slam", 1), ("chargeWind", "The charge: the wind-up", 1), ("charge", "The charge: the run", 3), ("chargeStop", "The charge: the stop", 1), ("die", "The death", 1)]
    # (the cell about his floor point (190, 230 on his canvas): wide enough for each move from every side)
    CL, CT, CR, CB = 20, 20, 360, 310
    cw, ch = CR - CL, CB - CT
    out = []
    for lst, title, times in BLOWS:
        n = meta[lst]
        for k in range(n * times + (6 if lst != "charge" else 0)):
            i = min(k % n if lst == "charge" else k, n - 1)
            c = Image.new("RGBA", (4 * cw + 50, ch + 50), BG)
            d = ImageDraw.Draw(c)
            d.text((c.width // 2 - d.textlength(title, font=BIG) // 2, 8), title, font=BIG, fill=(255, 236, 200))
            for v in range(4):
                cell = Image.new("RGBA", (cw, ch), (58, 55, 68, 255))
                im = Image.open(os.path.join(folder, "%s_s%d_%02d.png" % (lst, v, i))).convert("RGBA")
                cell.alpha_composite(im.crop((CL, CT, CR, CB)))
                c.alpha_composite(cell, (10 + v * (cw + 10), 42))
            out.append(c.convert("RGB"))
    out = [f.resize((f.width, f.height), Image.NEAREST) for f in out]
    pal = out[len(out) // 4].quantize(160)
    q = [f.quantize(palette=pal, dither=Image.Dither.NONE) for f in out]
    q[0].save(os.path.join(OUT, "film_moves_bare.gif"), save_all=True, append_images=q[1:], duration=67, loop=0, optimize=True)
    return len(q)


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
    if "--force" in sys.argv:
        print("force_side_by_side frames", force_side_by_side())
    if "--three" in sys.argv:
        print("swing_three_strengths frames", three_strengths(sys.argv[sys.argv.index("--three") + 1]))
    if "--three-bare" in sys.argv:
        print("swing_three_strengths_bare frames", three_strengths(sys.argv[sys.argv.index("--three-bare") + 1], bare=True))
    if "--bare-moves" in sys.argv:
        print("film_moves_bare frames", bare_moves(sys.argv[sys.argv.index("--bare-moves") + 1]))
    if "--kwalk" in sys.argv:
        print("kilt_walk_8x tiles", kilt_walk_8x())
    print("pictures made in", OUT)
