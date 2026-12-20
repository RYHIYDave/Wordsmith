"""THE RED TROLL'S ATTACKS, THE PICTURES HANDED OVER (docs/art/ATTACK_STANDARD.md section 6), into
docs/art/attacks/guardian/<move>/. Run from the repository's root, after painting the frames:

  npx esbuild tools/guardian_attack_frames.ts --bundle --platform=node --format=esm --outfile=<tmp>/af.mjs
  BARE=1 node <tmp>/af.mjs swing <bare>          (and without BARE=1 into <full>)
  npx esbuild tools/guardian_strengths.ts ... ; node <tmp>/gs.mjs <three>  and  BARE=1 node <tmp>/gs.mjs <three_bare>
  godot ... -- --only=guardian2 --shots=<shots> ...    (the game's check, which films every frame with the switch on)

  python3 docs/audit/../make_attack_pictures.py --strip <bare>      strip_bare.png  every frame of the card's view at 4x
  ... --bare <bare>                                                bare.gif        the bare film, four sides, 1x and 4x
  ... --full <shots> <frame>                                       full.gif        shot in the game, the swing landing on
                                                                                   the hero at film frame <frame> (the log)
  ... --beside <shots> <frame>                                     beside_measure.gif  beside the Foreman's third sweep
  ... --three <three> / --three-bare <three_bare>                  three_strengths.gif, three_strengths_bare.gif
"""
import json
import os
import subprocess
import sys

from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "docs", "audit", "2026-12-18", "guardian"))
import make_pictures as mp  # noqa: E402  (today's figure from the game's own files: fig, frame, count)

MOVE = os.environ.get("MOVE", "swing")  # (swing or slam)
OUT = os.path.join(HERE, MOVE)
TITLE = {"swing": "The Guardian's swing", "slam": "The Guardian's slam"}[MOVE]
BG = (30, 27, 38, 255)
FONT = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 15)
BOLD = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 20)
SMALL = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 11)
SIDES = ["facing you, turned right", "from behind, turned right", "facing you, turned left", "from behind, turned left"]
FEET = 247  # (the lowest pixel of his feet in his stand, on his canvas: tools/guardian_force_points.ts prints it)
FLOOR = (190, 230)  # (his floor point on his canvas; the canvas is 2 sheet px a game px)


def force():
    f = os.path.join(OUT, "force_1.json" if MOVE == "swing" else "force.json")
    a = json.load(open(f))
    return a[0] if isinstance(a, list) else a


def img(folder, v, i):
    return Image.open(os.path.join(folder, "s%d_%02d.png" % (v, i))).convert("RGBA")


def union_box(folder, sides, n, pad=6):
    box = [10 ** 9, 10 ** 9, -1, -1]
    for v in sides:
        for i in range(n):
            b = img(folder, v, i).getchannel("A").getbbox()
            if b:
                box = [min(box[0], b[0]), min(box[1], b[1]), max(box[2], b[2]), max(box[3], b[3])]
    return [box[0] - pad, box[1] - pad, box[2] + pad, box[3] + pad]


def save_gif(frames, path, ms=33, last=1000):
    pal = frames[len(frames) // 2].convert("RGB").quantize(200)
    q = [f.convert("RGB").quantize(palette=pal, dither=Image.Dither.NONE) for f in frames]
    q[0].save(path, save_all=True, append_images=q[1:], duration=[ms] * (len(q) - 1) + [last], loop=0, optimize=True)


def strip(folder):
    """Every frame of the card's view (facing you, turned right), bare, at four times the game's size (twice the sheet), in rows of
    five; each frame numbered, the beats named; the weapon point (the middle of the club's head) and the chest point marked, as the
    card reads them (force.json); the floor point and his standing height's line."""
    a = force()
    n = len(a["weapon"])
    top = json.loads(subprocess.check_output(["node", "tools/force_card.mjs", "--numbers", os.path.join(OUT, "force_1.json" if MOVE == "swing" else "force.json")], cwd=ROOT).decode().strip().splitlines()[-1])["top"]
    beats = {a["beats"]["start"]: "READY", top: "TOP (the tool's)", a["beats"]["contact"]: "CONTACT (the game's hit)", a["beats"]["end"]: "END (back to READY)"}
    box = union_box(folder, [0], n)
    S = 2
    w, h = (box[2] - box[0]) * S, (box[3] - box[1]) * S
    cols = 5
    rows = (n + cols - 1) // cols
    head = 70
    c = Image.new("RGBA", (cols * (w + 8) + 8, head + rows * (h + 34)), BG)
    d = ImageDraw.Draw(c)
    d.text((10, 8), TITLE + (", strength 1" if MOVE == "swing" else "") + ", BARE: every frame, facing you turned right, at 4x the game's size", font=BOLD, fill=(255, 236, 200))
    d.text((10, 36), "yellow: the club's head (the card's weapon point); cyan: his chest; white lines: his height (H %.1f game px) from his feet up; red cross: the target" % a["H"], font=FONT, fill=(220, 216, 226))
    for i in range(n):
        r, k = divmod(i, cols)
        x0, y0 = 8 + k * (w + 8), head + r * (h + 34)
        fr = img(folder, 0, i).crop(box).resize((w, h), Image.NEAREST)
        cell = Image.new("RGBA", (w, h), (58, 55, 68, 255))
        cell.alpha_composite(fr)
        cd = ImageDraw.Draw(cell)
        fx, fy = (FLOOR[0] - box[0]) * S, (FLOOR[1] - box[1]) * S
        # (his height as the card takes it: from the lowest pixel of his feet as he stands, FEET, to the top of his skull)
        feet = (FEET - box[1]) * S
        top = feet - a["H"] * 2 * S
        cd.line([(fx - 30, top), (fx + 30, top)], fill=(255, 255, 255, 140))
        cd.line([(fx - 30, feet), (fx + 30, feet)], fill=(255, 255, 255, 140))
        for pt, col in ((a["weapon"][i], (255, 230, 40, 255)), (a["chest"][i], (80, 230, 255, 255))):
            px, py = fx + pt[0] * 2 * S, fy + pt[1] * 2 * S
            cd.ellipse([px - 4, py - 4, px + 4, py + 4], outline=col, width=2)
        if i == a["beats"]["contact"]:
            tx, ty = fx + a["target"][0] * 2 * S, fy + a["target"][1] * 2 * S
            cd.line([(tx - 7, ty - 7), (tx + 7, ty + 7)], fill=(255, 90, 90, 255), width=2)
            cd.line([(tx - 7, ty + 7), (tx + 7, ty - 7)], fill=(255, 90, 90, 255), width=2)
        c.alpha_composite(cell, (x0, y0 + 26))
        lab = "%d" % i + ("  " + beats[i] if i in beats else "")
        d.text((x0 + 2, y0 + 4), lab, font=FONT, fill=(255, 236, 120) if i in beats else (220, 216, 226))
    c.save(os.path.join(OUT, "strip_bare.png"))
    return n


def bare_film(folder):
    """The bare film (step 4): his four sides, every frame, nothing but his own painted frames; at the game's size above, at four
    times below."""
    n = len(force()["weapon"])
    boxes = [union_box(folder, [v], n) for v in range(4)]
    big = [((b[2] - b[0]) * 2, (b[3] - b[1]) * 2) for b in boxes]
    small = [((b[2] - b[0]) // 2, (b[3] - b[1]) // 2) for b in boxes]
    title = TITLE + ", BARE (no effect, no hold, no kick), frame %d" % (n - 1)
    W = max(sum(s[0] for s in small) + 50, sum(b[0] for b in big[:2]) + 30, int(ImageDraw.Draw(Image.new("RGB", (1, 1))).textlength(title, font=BOLD)) + 30)
    H = 40 + max(s[1] for s in small) + 30 + 2 * (max(b[1] for b in big) + 26) + 10
    frames = []
    for i in range(n + 15):
        j = min(i, n - 1)
        c = Image.new("RGBA", (W, H), BG)
        d = ImageDraw.Draw(c)
        d.text((10, 8), TITLE + ", BARE (no effect, no hold, no kick), frame %d" % j, font=BOLD, fill=(255, 236, 200))
        x = 10
        y0 = 40
        for v in range(4):
            fr = img(folder, v, j).crop(boxes[v])
            c.alpha_composite(fr.resize(small[v], Image.BOX), (x, y0))
            x += small[v][0] + 10
        y = y0 + max(s[1] for s in small) + 20
        for r in range(2):
            x = 10
            for v in (2 * r, 2 * r + 1):
                fr = img(folder, v, j).crop(boxes[v]).resize(big[v], Image.NEAREST)
                d.text((x, y), SIDES[v] + ", 4x", font=FONT, fill=(220, 216, 226))
                c.alpha_composite(fr, (x, y + 20))
                x += big[v][0] + 10
            y += max(b[1] for b in big) + 26
        frames.append(c)
    save_gif(frames, os.path.join(OUT, "bare.gif"))
    return len(frames)


def game_frames(shots, hit, before=22, after=26):
    """The swing as the game showed it, cut round him and the hero from the check's film (every frame, the switch on), at the game's
    own size (the canvas's zoom taken out) and at twice it."""
    where = {w["k"]: w for w in json.load(open(os.path.join(shots, "film_on.json")))}
    ks = [k for k in range(hit - before, hit + after) if k in where and os.path.exists(os.path.join(shots, "film_on_%04d.png" % k))]
    w0 = where[hit]
    z = w0["zoom"]
    cx = (w0["troll"][0] + w0["hero"][0]) / 2
    cy = (w0["troll"][1] + w0["hero"][1]) / 2 - 40 * z
    # (as the measure's films, film_measure.gd: 460 by 340 of the screen's pixels round the fight, two to a game px, so 230 by 170
    # game px)
    CW, CH = 460 * z, 340 * z
    out = []
    for k in ks:
        im = Image.open(os.path.join(shots, "film_on_%04d.png" % k)).convert("RGBA")
        cut = im.crop((int(cx - CW / 2), int(cy - CH / 2), int(cx + CW / 2), int(cy + CH / 2)))
        out.append((k, cut.resize((230, 170), Image.BOX), where[k]))
    return out


def full_film(shots, hit):
    fr = game_frames(shots, hit)
    frames = []
    for k, im, w in fr:
        c = Image.new("RGBA", (230 * 3 + 30, 170 * 2 + 60), BG)
        d = ImageDraw.Draw(c)
        d.text((10, 6), TITLE + ", everything on, shot in the game (the switch on), 1x and 2x", font=FONT, fill=(255, 236, 200))
        d.text((10, 24), "film frame %d%s" % (k, "  HIT" if k == hit else ("  held %.2f s" % w["freeze"] if w["freeze"] > 0 else "")), font=FONT, fill=(220, 216, 226))
        c.alpha_composite(im, (10, 50 + 85))
        c.alpha_composite(im.resize((460, 340), Image.NEAREST), (250, 50))
        frames.append(c)
    save_gif(frames, os.path.join(OUT, "full.gif"))
    return len(frames)


def label(d, xy, text, width, size=15):
    """A label kept inside its panel (the main chat's of 19 Dec 2026: the right panel's ran off the picture): on one line if it fits
    at `size`, else on two, the font made smaller until each line fits `width`."""
    words = text.split()
    for sz in range(size, 8, -1):
        f = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", sz)
        if d.textlength(text, font=f) <= width:
            d.text(xy, text, font=f, fill=(255, 236, 200))
            return
        for k in range(len(words) - 1, 0, -1):
            a, b = " ".join(words[:k]), " ".join(words[k:])
            if d.textlength(a, font=f) <= width and d.textlength(b, font=f) <= width:
                d.text(xy, a, font=f, fill=(255, 236, 200))
                d.text((xy[0], xy[1] + sz + 2), b, font=f, fill=(255, 236, 200))
                return
    d.text(xy, text, font=f, fill=(255, 236, 200))


def beside(shots, hit):
    """The full film beside its measure's (the Foreman's roughing-out smash, third sweep: docs/art/measure/rough_1x.gif on the branch
    rules/force-measure), both at the game's own size, their hits on the same frame."""
    tmp = os.path.join(OUT, "_rough_1x.gif")
    with open(tmp, "wb") as f:
        f.write(subprocess.check_output(["git", "show", "origin/rules/force-measure:docs/art/measure/rough_1x.gif"], cwd=ROOT))
    m = Image.open(tmp)
    meas = []
    for i in range(m.n_frames):
        m.seek(i)
        meas.append(m.convert("RGBA").copy())
    os.remove(tmp)
    # (the measure's hit: its film's frame where the hold begins, read in its log on that branch; by eye, the frame the hero is
    # thrown: given here as MEAS_HIT)
    ours = game_frames(shots, hit)
    oh = [k for k, _, _ in ours].index(hit)
    lead = max(oh, MEAS_HIT)
    n = lead + max(len(ours) - oh, len(meas) - MEAS_HIT)
    frames = []
    for i in range(n):
        c = Image.new("RGBA", (230 * 2 + 30, 170 + 50), BG)
        d = ImageDraw.Draw(c)
        label(d, (10, 4), TITLE, 230)
        label(d, (250, 4), "its measure: the Foreman's third sweep", 230)
        a = i - lead + oh
        b = i - lead + MEAS_HIT
        if 0 <= a < len(ours):
            c.alpha_composite(ours[a][1], (10, 40))
        elif a >= len(ours):
            c.alpha_composite(ours[-1][1], (10, 40))
        else:
            c.alpha_composite(ours[0][1], (10, 40))
        bb = meas[min(max(b, 0), len(meas) - 1)]
        c.alpha_composite(bb.resize((230, 170)), (250, 40))
        frames.append(c)
    save_gif(frames, os.path.join(OUT, "beside_measure.gif"))
    return len(frames)


MEAS_HIT = int(os.environ.get("MEAS_HIT", "68"))  # (the rough film's third sweep lands on its frame 68: the cracks and the number appear, the hero flashes)


def three(folder, bare=False, sides=(0, 1), name=None):
    """THE SWING AT THREE STRENGTHS (4.6), the rows marked 1, 2, 3 with today's above them: as make_pictures.three_strengths, with
    the game's answer as the game gives it now (act1/brute2.gd FORCE, SWING_THROW: held 0.1 s, kicked 5, the hero thrown 12, 14.4
    and 17.4 game px; the check's log)."""
    src = mp.three_strengths.__code__
    rows_old = '("1", 1, {"hold": 3, "kick": 5.0, "throw": 12}), ("2", 2, {"hold": 3, "kick": 6.0, "throw": 18}), ("3", 3, {"hold": 3, "kick": 7.0, "throw": 24})'
    text = open(os.path.join(ROOT, "docs", "audit", "2026-12-18", "guardian", "make_pictures.py")).read()
    a = text.index("def three_strengths(")
    b = text.index("\ndef ", a + 10)
    body = text[a:b]
    assert rows_old in body
    body = body.replace(rows_old, '("1", 1, {"hold": 3, "kick": 5.0, "throw": 12}), ("2", 2, {"hold": 3, "kick": 5.0, "throw": 14.4}), ("3", 3, {"hold": 3, "kick": 5.0, "throw": 17.4})')
    body = body.replace('"swing_three_strengths_bare.gif" if bare else "swing_three_strengths.gif"', 'NAME or ("three_strengths_bare.gif" if bare else "three_strengths.gif")')
    # (one side alone, for the films from each other side: the main chat's of 19 Dec 2026; the same canvas and pace, the side's
    #  column in the middle, the hero standing where the blow lands, facing him from that side)
    for a_, b_ in [("for col, v in enumerate((0, 1)):", "for col, v in enumerate(SIDESEL):"), ("hero_side = {0: 5, 1: 3}", "hero_side = {0: 5, 1: 3, 2: 7, 3: 1}"),
                   ("canvas.alpha_composite(cell, (10 + col * (cw + 10) + ox", "canvas.alpha_composite(cell, ((10 if len(SIDESEL) > 1 else (W - cw) // 2) + col * (cw + 10) + ox"),
                   ('t = "The Guardian\'s swing"', 't = "The Guardian\'s swing" + SUFFIX')]:
        assert a_ in body, a_
        body = body.replace(a_, b_)
    env = dict(vars(mp))
    env["OUT"] = OUT
    env["SIDESEL"] = tuple(sides)
    env["NAME"] = name
    env["SUFFIX"] = "" if len(sides) > 1 else ", " + SIDES[sides[0]]
    del src
    exec(body, env)
    return env["three_strengths"](folder, bare=bare)


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    av = sys.argv
    if "--strip" in av:
        print("strip_bare.png frames", strip(av[av.index("--strip") + 1]))
    if "--bare" in av:
        print("bare.gif frames", bare_film(av[av.index("--bare") + 1]))
    if "--full" in av:
        i = av.index("--full")
        print("full.gif frames", full_film(av[i + 1], int(av[i + 2])))
    if "--beside" in av:
        i = av.index("--beside")
        print("beside_measure.gif frames", beside(av[i + 1], int(av[i + 2])))
    if "--three" in av:
        print("three_strengths.gif frames", three(av[av.index("--three") + 1]))
    if "--three-bare" in av:
        print("three_strengths_bare.gif frames", three(av[av.index("--three-bare") + 1], bare=True))


def side_sheets(folders):
    """FOR THE MAIN CHAT'S LOOK (its message of 19 Dec 2026): every frame of each strength from each of his four sides, each side on
    its own sheet: 35 frames at twice the sheet's size (four times the game's), in rows of seven, nothing drawn over the figure but
    a small frame number in the corner. `folders`: the bare frames of strengths 1, 2, 3 (tools/guardian_attack_frames.ts)."""
    out = []
    for k, folder in enumerate(folders, 1):
        n = len([f for f in os.listdir(folder) if f.startswith("s0_")])
        for v in range(4):
            box = union_box(folder, [v], n)
            w, h = (box[2] - box[0]) * 2, (box[3] - box[1]) * 2
            cols = 7
            rows = (n + cols - 1) // cols
            c = Image.new("RGBA", (cols * (w + 4) + 4, 30 + rows * (h + 4)), BG)
            d = ImageDraw.Draw(c)
            d.text((6, 6), "%s, strength %d, %s, bare, every frame, 2x the sheet (4x the game)" % (TITLE, k, SIDES[v]), font=FONT, fill=(255, 236, 200))
            for i in range(n):
                r, q = divmod(i, cols)
                x0, y0 = 4 + q * (w + 4), 30 + r * (h + 4)
                cell = Image.new("RGBA", (w, h), (58, 55, 68, 255))
                cell.alpha_composite(img(folder, v, i).crop(box).resize((w, h), Image.NEAREST))
                c.alpha_composite(cell, (x0, y0))
                d.text((x0 + 3, y0 + 2), str(i), font=SMALL, fill=(230, 226, 236))
            name = "sheet_strength%d_side%d.png" % (k, v)
            c.save(os.path.join(OUT, name))
            out.append(name)
    return out


def strengths_bare_game(folders):
    """The three strengths bare, side by side, at the game's own size (and below at twice it), his four sides in rows, in step."""
    n = len([f for f in os.listdir(folders[0]) if f.startswith("s0_")])
    boxes = []
    for v in range(4):
        b = [10 ** 9, 10 ** 9, -1, -1]
        for f in folders:
            bb = union_box(f, [v], n)
            b = [min(b[0], bb[0]), min(b[1], bb[1]), max(b[2], bb[2]), max(b[3], bb[3])]
        boxes.append(b)
    frames = []
    for i in range(n + 15):
        j = min(i, n - 1)
        cw = [((b[2] - b[0]) // 2, (b[3] - b[1]) // 2) for b in boxes]
        W = 10 + 3 * (max(c[0] for c in cw) + 10) + 3 * (max(c[0] for c in cw) * 2 + 10)
        H = 40 + sum(max(c[1], 0) * 2 + 10 for c in cw)
        c = Image.new("RGBA", (W, H), BG)
        d = ImageDraw.Draw(c)
        d.text((10, 8), "%s, bare: strengths 1, 2, 3 at the game's size, then at 2x; frame %d" % (TITLE, j), font=FONT, fill=(255, 236, 200))
        y = 36
        for v in range(4):
            x = 10
            for k, f in enumerate(folders):
                im = img(f, v, j).crop(boxes[v])
                c.alpha_composite(im.resize(cw[v], Image.BOX), (x, y))
                d.text((x, y), str(k + 1), font=SMALL, fill=(255, 236, 120))
                x += max(cc[0] for cc in cw) + 10
            for k, f in enumerate(folders):
                im = img(f, v, j).crop(boxes[v])
                c.alpha_composite(im, (x, y))
                d.text((x, y), str(k + 1), font=SMALL, fill=(255, 236, 120))
                x += max(cc[0] for cc in cw) * 2 + 10
            y += cw[v][1] * 2 + 10
        frames.append(c)
    save_gif(frames, os.path.join(OUT, "three_strengths_bare_game_size.gif"))
    return len(frames)


def faces(folder, sides=(0, 2), first=1, last=25):
    """HIS FACE, FRAME BY FRAME (the main chat's look at the slam, 19 Dec 2026): from each front side, on a sheet of its own, his head
    cut out round the middle of his eyes at eight times the sheet's size (sixteen times the game's), frames `first` to `last`, a
    frame number only; and the same frames of the whole figure at the game's own size, on a sheet beside."""
    meta = json.load(open(os.path.join(folder, "meta.json")))
    out = []
    R = 26
    for v in sides:
        S8 = 8
        cols = 5
        fr = list(range(first, last + 1))
        rows = (len(fr) + cols - 1) // cols
        cw = 2 * R * S8
        c = Image.new("RGBA", (cols * (cw + 6) + 6, 34 + rows * (cw + 6)), BG)
        d = ImageDraw.Draw(c)
        d.text((8, 8), "%s: his face, %s, bare, frames %d to %d, 8x the sheet" % (TITLE, SIDES[v], first, last), font=FONT, fill=(255, 236, 200))
        for k, i in enumerate(fr):
            ex, ey = meta["eyes"][v][i]
            box = (int(round(ex)) - R, int(round(ey)) - R, int(round(ex)) + R, int(round(ey)) + R)
            cell = Image.new("RGBA", (2 * R, 2 * R), (58, 55, 68, 255))
            cell.alpha_composite(img(folder, v, i).crop(box))
            r, q = divmod(k, cols)
            c.alpha_composite(cell.resize((cw, cw), Image.NEAREST), (6 + q * (cw + 6), 34 + r * (cw + 6)))
            d.text((10 + q * (cw + 6), 36 + r * (cw + 6)), str(i), font=FONT, fill=(255, 236, 120))
        name = "face_side%d.png" % v
        c.save(os.path.join(OUT, name))
        out.append(name)
        # (the same frames, the whole of him, at the game's own size)
        box = union_box(folder, [v], meta["frames"])
        gw, gh = (box[2] - box[0]) // 2, (box[3] - box[1]) // 2
        cols = 9
        rows = (len(fr) + cols - 1) // cols
        g = Image.new("RGBA", (cols * (gw + 4) + 4, 30 + rows * (gh + 14)), BG)
        gd = ImageDraw.Draw(g)
        gd.text((6, 6), "%s, %s, bare, frames %d to %d, at the game's size" % (TITLE, SIDES[v], first, last), font=SMALL, fill=(255, 236, 200))
        for k, i in enumerate(fr):
            r, q = divmod(k, cols)
            cell = Image.new("RGBA", (gw, gh), (58, 55, 68, 255))
            cell.alpha_composite(img(folder, v, i).crop(box).resize((gw, gh), Image.BOX))
            g.alpha_composite(cell, (4 + q * (gw + 4), 30 + r * (gh + 14)))
            gd.text((4 + q * (gw + 4), 30 + r * (gh + 14) + gh), str(i), font=SMALL, fill=(230, 226, 236))
        name = "face_side%d_game_size.png" % v
        g.save(os.path.join(OUT, name))
        out.append(name)
    return out


def hands(folder, frames=(6, 8, 11, 16, 23, 24, 25)):
    """HIS HANDS ON THE HAFT (the main chat's fault C, 19 Dec 2026): frames 6, 8, 11, 16, 23, 24 and 25 from each of his four sides,
    one sheet a side, cut round his two fists at four times the game's size (twice the sheet's), bare, a frame number only."""
    meta = json.load(open(os.path.join(folder, "meta.json")))
    out = []
    R = 52
    for v in range(4):
        cw = 2 * R * 2
        c = Image.new("RGBA", (len(frames) * (cw + 6) + 6, 40 + cw), BG)
        d = ImageDraw.Draw(c)
        d.text((8, 8), "%s: his hands, %s, bare, 4x the game" % (TITLE, SIDES[v]), font=FONT, fill=(255, 236, 200))
        for k, i in enumerate(frames):
            (rx, ry), (lx, ly) = meta["fists"][v][i]
            mx, my = int(round((rx + lx) / 2)), int(round((ry + ly) / 2))
            cell = Image.new("RGBA", (2 * R, 2 * R), (58, 55, 68, 255))
            cell.alpha_composite(img(folder, v, i).crop((mx - R, my - R, mx + R, my + R)))
            c.alpha_composite(cell.resize((cw, cw), Image.NEAREST), (6 + k * (cw + 6), 34))
            d.text((10 + k * (cw + 6), 36), str(i), font=FONT, fill=(255, 236, 120))
        name = "hands_side%d.png" % v
        c.save(os.path.join(OUT, name))
        out.append(name)
    return out


def poses_sheet(folders, v, frames, name, what):
    """FOR THE CHECKER TO JUDGE (the main chat's of 19 Dec 2026): `frames` of each strength (a row each) from side `v`, bare, at four
    times the game's size (twice the sheet's), and beneath the same at the game's own size. `folders`: strengths 1, 2, 3."""
    n = len([f for f in os.listdir(folders[0]) if f.startswith("s0_")])
    box = [10 ** 9, 10 ** 9, -1, -1]
    for f in folders:
        b = union_box(f, [v], n)
        box = [min(box[0], b[0]), min(box[1], b[1]), max(box[2], b[2]), max(box[3], b[3])]
    w, h = box[2] - box[0], box[3] - box[1]
    W4, H4, Wg, Hg = w * 2, h * 2, w // 2, h // 2
    c = Image.new("RGBA", (60 + len(frames) * (W4 + 6), 40 + 3 * (H4 + 24) + 30 + 3 * (Hg + 20)), BG)
    d = ImageDraw.Draw(c)
    d.text((8, 8), "%s: %s, %s, bare, strengths 1 to 3: 4x the game, then at the game's size" % (TITLE, what, SIDES[v]), font=FONT, fill=(255, 236, 200))
    y = 36
    for k, f in enumerate(folders):
        d.text((10, y + 4), str(k + 1), font=BOLD, fill=(255, 236, 200))
        for j, i in enumerate(frames):
            cell = Image.new("RGBA", (W4, H4), (58, 55, 68, 255))
            cell.alpha_composite(img(f, v, i).crop(box).resize((W4, H4), Image.NEAREST))
            c.alpha_composite(cell, (60 + j * (W4 + 6), y + 20))
            d.text((64 + j * (W4 + 6), y + 2), "frame %d" % i, font=FONT, fill=(255, 236, 120))
        y += H4 + 24
    y += 10
    for k, f in enumerate(folders):
        d.text((10, y + 2), str(k + 1), font=FONT, fill=(255, 236, 200))
        for j, i in enumerate(frames):
            cell = Image.new("RGBA", (Wg, Hg), (58, 55, 68, 255))
            cell.alpha_composite(img(f, v, i).crop(box).resize((Wg, Hg), Image.BOX))
            c.alpha_composite(cell, (60 + j * (W4 + 6), y))
        y += Hg + 20
    c.save(os.path.join(OUT, name))
    return name


def clip_crops(folder, k, sides, frames, R=40, S=8):
    """THE CLIPPING LOOK FOR THE SWING (the main chat's of 19 Dec 2026), by eye, each side alone: `frames` of strength `k` cut round
    his right fist (the hand, the club's grip and what lies near them: his head, chest, plate and the other arm) at eight times the
    sheet's size, one sheet a side, bare, a frame number only. Written to the scratch `folder`'s look/ (for the maker's eye, not kept)."""
    meta = json.load(open(os.path.join(folder, "meta.json")))
    out = []
    for v in sides:
        cw = 2 * R * S // 2
        cols = 6
        rows = (len(frames) + cols - 1) // cols
        c = Image.new("RGBA", (cols * (cw + 6) + 6, 34 + rows * (cw + 6)), BG)
        d = ImageDraw.Draw(c)
        d.text((8, 8), "%s, strength %d, %s: round his right fist, bare, 8x the sheet (shown at half)" % (TITLE, k, SIDES[v]), font=FONT, fill=(255, 236, 200))
        for j, i in enumerate(frames):
            (rx, ry), _ = meta["fists"][v][i]
            rx, ry = int(round(rx)), int(round(ry))
            cell = Image.new("RGBA", (2 * R, 2 * R), (58, 55, 68, 255))
            cell.alpha_composite(img(folder, v, i).crop((rx - R, ry - R, rx + R, ry + R)))
            big = cell.resize((2 * R * S, 2 * R * S), Image.NEAREST)
            os.makedirs(os.path.join(folder, "look"), exist_ok=True)
            big.save(os.path.join(folder, "look", "k%d_s%d_%02d.png" % (k, v, i)))
            r, q = divmod(j, cols)
            c.alpha_composite(big.resize((cw, cw), Image.NEAREST), (6 + q * (cw + 6), 34 + r * (cw + 6)))
            d.text((10 + q * (cw + 6), 36 + r * (cw + 6)), str(i), font=FONT, fill=(255, 236, 120))
        name = os.path.join(folder, "look", "clip_k%d_side%d.png" % (k, v))
        c.save(name)
        out.append(name)
    return out


if "--hands" in sys.argv:
    print("hands", hands(sys.argv[sys.argv.index("--hands") + 1]))
if "--coil-carry" in sys.argv:
    i = sys.argv.index("--coil-carry")
    fs_ = sys.argv[i + 1:i + 4]
    print(poses_sheet(fs_, 2, [12], "coil_front_left.png", "the held coil, frame 12"))
    print(poses_sheet(fs_, 0, [19, 20, 21, 22, 23, 24], "carry_front_right.png", "the carry, frames 19 to 24"))
if "--clip-look" in sys.argv:
    i = sys.argv.index("--clip-look")
    fs_ = sys.argv[i + 1:i + 4]
    print(clip_crops(fs_[2], 3, range(4), [4, 8, 12, 17, 18, 19, 20, 21, 22, 24, 27, 30]))
    for k in (1, 2):
        print(clip_crops(fs_[k - 1], k, (0, 2), list(range(17, 25))))
if "--three-sides" in sys.argv:
    i = sys.argv.index("--three-sides")
    for v in (1, 2, 3):
        print("three_strengths_bare_side%d.gif frames" % v, three(sys.argv[i + v], bare=True, sides=(v,), name="three_strengths_bare_side%d.gif" % v))
if "--faces" in sys.argv:
    print("faces", faces(sys.argv[sys.argv.index("--faces") + 1]))
if "--sheets" in sys.argv:
    i = sys.argv.index("--sheets")
    print("side sheets", side_sheets(sys.argv[i + 1:i + 4]))
if "--strengths-game" in sys.argv:
    i = sys.argv.index("--strengths-game")
    print("three_strengths_bare_game_size.gif frames", strengths_bare_game(sys.argv[i + 1:i + 4]))
