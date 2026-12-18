"""THE HEROES6 FILMS OF A HERO STANDING AND RUNNING (11 Dec 2026): his stance and his run at 30 frames a second, from in
front and from behind, big; and at the game's own size beside the Brawler on floor 1's tiles; and a strip of frames.

  python3 tools/heroes6_idle_film.py <frames dir> <out dir> <name> "<habit line>"

<frames dir> holds what tools/heroes6_gladiator_film.ts painted: idle_front/, idle_back/, run_front/, run_back/,
brawler_idle/ and brawler_run/, each f000.png on: one frame each, on the Brawler's own canvas (his feet at (110, 160)).
Writes <out dir>/<name>_idle.gif (both views side by side, four times as big), <name>_idle_game.gif (the game's own size
beside the Brawler's own stance, and the same twice as big), <name>_idle_frames.png (a strip of 8 frames, both views), and
<name>_walk.gif and <name>_walk_game.gif (the same for his run, beside the Brawler's run).

AT THE GAME'S OWN SIZE, as tools/heroes6_sheet.py lays it (floor 1's tiles as godot/scripts/iso.gd lays them, a hero's
picture at its own pixels, the friend's pool of light and a soft shadow under each). A RUN IS SHOWN AS THE GAME SHOWS IT: the
view goes with him and the floor goes back under him at the heroes' pace (4.6 tiles a second), so that a foot that is down
is seen to stay where it is on the floor. (So that the film comes round with no jump, it runs a whole number of his rounds,
and the floor's tiles are laid to come round with it: the pace is kept to within half a percent.)
30 FRAMES A SECOND: a GIF counts in hundredths, so its frames are held 3, 3 and 4 hundredths in turn (a third of a second
for every ten).
"""
import json
import math
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
FONT_B = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
AX, AY = 110, 160
CYAN = (0x5F, 0xF0, 0xFF)
BG = (16, 14, 26)
PANEL = (30, 27, 46)
PACE = 4.6 / 30  # tiles a frame


def floor_tiles():
    g = json.load(open(os.path.join(REPO, "godot/assets/floor1/ground.json")))
    im = Image.open(os.path.join(REPO, "godot/assets/floor1/ground.png")).convert("RGBA")
    tiles = {}
    for s in g["sprites"]:
        if s["name"].startswith("floor "):
            tiles[s["name"]] = im.crop((s["x"], s["y"], s["x"] + s["w"], s["y"] + s["h"]))
    return tiles, int(g["period"])


def frames(d):
    names = sorted(n for n in os.listdir(d) if n.endswith(".png"))
    return [Image.open(os.path.join(d, n)).convert("RGBA") for n in names]


def panel(figs, tiles, period, w, h, feet_y, gap, go=None, along=0.0, round_=0):
    """Figures side by side on floor 1 at one picture pixel to a pixel. `go`: the way the floor goes back under them, 'front'
    (they face down and to the right: along +tx) or 'back' (up and to the right: along -ty); `along`: tiles gone; `round_`:
    the tiles come round every so many along that way (so the film comes round with them)."""
    p = Image.new("RGBA", (w, h), (6, 5, 10, 255))
    whole = math.floor(along)
    frac = along - whole
    # (the floor's offset in pixels for the part of a tile; the whole tiles are counted into which tile is laid where)
    if go == "front":
        sx, sy = -frac * 32, -frac * 16
    elif go == "back":
        sx, sy = -frac * 32, frac * 16
    else:
        sx = sy = 0
    ox, oy = w // 2 + round(sx), -h * 2 + round(sy)
    for s in range(0, 80):
        for tx in range(-20, s + 1):
            ty = s - tx - 20
            x = (tx - ty) * 32 + ox - 32
            y = (tx + ty) * 16 + oy
            if x < -64 or x > w or y < -32 or y > h:
                continue
            ix, iy = tx, ty
            if go == "front":
                ix = tx + whole
            elif go == "back":
                iy = ty - whole
            if round_:
                if go == "front":
                    ix %= round_
                else:
                    iy %= round_
            t = tiles["floor %d,%d" % (ix % period, iy % period)]
            p.alpha_composite(t, (x, y))
    yy, xx = np.mgrid[0:h, 0:w]
    dist = np.sqrt(((xx - w / 2) / 1.25) ** 2 + ((yy - feet_y + 10) / 0.75) ** 2)
    dark = np.zeros((h, w, 4), dtype=np.uint8)
    dark[..., 3] = np.clip((dist - 46) * 2.6, 0, 170).astype(np.uint8)
    p.alpha_composite(Image.fromarray(dark, "RGBA"))
    n = len(figs)
    for i, fig in enumerate(figs):
        cx = int(w / 2 + (i - (n - 1) / 2) * gap)
        a = np.sqrt(((xx - (cx - 4)) ** 2 + (yy - (feet_y - 30)) ** 2)) / 46.0
        glow = np.zeros((h, w, 4), dtype=np.uint8)
        glow[..., 0], glow[..., 1], glow[..., 2] = 0x28, 0xDC, 0xF0
        glow[..., 3] = (np.clip(1 - a, 0, 1) ** 2 * 0.2 * 255).astype(np.uint8)
        p.alpha_composite(Image.fromarray(glow, "RGBA"))
        sh = np.sqrt(((xx - cx) / 13.0) ** 2 + ((yy - feet_y) / 4.5) ** 2)
        shadow = np.zeros((h, w, 4), dtype=np.uint8)
        shadow[..., 3] = (np.clip(1 - sh, 0, 1) ** 0.8 * 0.7 * 255).astype(np.uint8)
        p.alpha_composite(Image.fromarray(shadow, "RGBA"))
        p.alpha_composite(fig, (cx - AX, feet_y - AY))
    return p


def union_box(ims, pad=6):
    bb = None
    for im in ims:
        b = im.getbbox()
        if b:
            bb = b if bb is None else (min(bb[0], b[0]), min(bb[1], b[1]), max(bb[2], b[2]), max(bb[3], b[3]))
    return (bb[0] - pad, bb[1] - pad, bb[2] + pad, bb[3] + pad)


def save_gif(ims, out):
    """At 30 a second: held 3, 3 and 4 hundredths in turn; one palette for all, so nothing shimmers."""
    picks = list(range(0, len(ims), max(1, len(ims) // 24)))
    w, h = ims[0].size
    strip = Image.new("RGB", (w, h * len(picks)))
    for k, i in enumerate(picks):
        strip.paste(ims[i].convert("RGB"), (0, k * h))
    pal = strip.quantize(colors=255, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    q = [im.convert("RGB").quantize(palette=pal, dither=Image.Dither.NONE) for im in ims]
    dur = [30 if i % 3 != 2 else 40 for i in range(len(q))]
    q[0].save(out, save_all=True, append_images=q[1:], duration=dur, loop=0, optimize=False, disposal=1)
    print(out, (w, h), len(q), "frames", os.path.getsize(out) // 1024, "KB")


def title(c, text, sub, w):
    d = ImageDraw.Draw(c)
    d.text((14, 10), text, font=ImageFont.truetype(FONT_B, 22), fill=(240, 236, 226))
    f = ImageFont.truetype(FONT, 14)
    y = 40
    line = ""
    for wd in sub.split():
        t = (line + " " + wd).strip()
        if d.textlength(t, font=f) > w - 28:
            d.text((14, y), line, font=f, fill=(196, 192, 206))
            y += 18
            line = wd
        else:
            line = t
    if line:
        d.text((14, y), line, font=f, fill=(196, 192, 206))
        y += 18
    return y + 6


def big_views(front, back, tiles, period, go, n, big=4, head="", sub="", front_label="from in front"):
    """His two views side by side, each on its own floor (the floor going back under him if he runs), `big` times as big."""
    W, H, FY = 200, 150, 118
    # (the box round him over every frame, in the panel's pixels)
    def at(fig):
        return panel([fig], tiles, period, W, H, FY, 0)
    boxes = []
    for seq in (front, back):
        bb = union_box([seq[i] for i in range(0, len(seq), max(1, len(seq) // 12))], pad=10)
        boxes.append((bb[0] - AX + W // 2, bb[1] - AY + FY, bb[2] - AX + W // 2, min(H, bb[3] - AY + FY + 6)))
    rnd = round(n * PACE) if go else 0
    k = (rnd / (n * PACE)) if go else 1
    bw = [b[2] - b[0] for b in boxes]
    bh = max(b[3] - b[1] for b in boxes)
    cw = 14 + bw[0] * big + 14 + bw[1] * big + 14
    probe = Image.new("RGBA", (cw, 400))
    top = title(probe, head, sub, cw)
    out = []
    for i in range(n):
        c = Image.new("RGBA", (cw, top + bh * big + (44 if "\n" in front_label else 26)), PANEL + (255,))
        title(c, head, sub, cw)
        x = 14
        for v, (seq, bx) in enumerate(((front, boxes[0]), (back, boxes[1]))):
            fig = seq[i % len(seq)]
            if go:
                p = panel([fig], tiles, period, W, H, FY, 0, go=("front" if v == 0 else "back"), along=PACE * k * i, round_=rnd)
            else:
                p = at(fig)
            crop = p.crop(bx)
            c.alpha_composite(crop.resize((crop.width * big, crop.height * big), Image.NEAREST), (x, top))
            ImageDraw.Draw(c).text((x, top + bh * big + 6), front_label if v == 0 else "from behind", font=ImageFont.truetype(FONT, 13), fill=(150, 146, 172))
            x += bw[v] * big + 14
        out.append(c)
    return out


def game_views(mine, brawler, tiles, period, go, n, head="", sub="", gap=58, W=240):
    """At the game's own size beside the Brawler, and the same twice as big (`gap`: how far apart they stand)."""
    H, FY = 130, 104
    rnd = round(n * PACE) if go else 0
    k = (rnd / (n * PACE)) if go else 1
    cw = 14 + W * 2 + 14
    probe = Image.new("RGBA", (cw, 400))
    top = title(probe, head, sub, cw)
    out = []
    sm = ImageFont.truetype(FONT, 13)
    for i in range(n):
        p = panel([brawler[i % len(brawler)], mine[i % len(mine)]], tiles, period, W, H, FY, gap, go=go, along=PACE * k * i, round_=rnd)
        c = Image.new("RGBA", (cw, top + 18 + H + 10 + 18 + H * 2 + 14), PANEL + (255,))
        title(c, head, sub, cw)
        d = ImageDraw.Draw(c)
        d.text((14, top), "the game's own size (the Brawler left):", font=sm, fill=(150, 146, 172))
        c.alpha_composite(p, (14, top + 18))
        d.text((14, top + 18 + H + 10), "the same, twice as big:", font=sm, fill=(150, 146, 172))
        c.alpha_composite(p.resize((W * 2, H * 2), Image.NEAREST), (14, top + 18 + H + 28))
        out.append(c)
    return out


def strip(front, back, picks, out, head):
    """8 frames of his stance, from in front over from behind, three times as big, each numbered."""
    big = 3
    bb = union_box([front[i] for i in picks] + [back[i] for i in picks], pad=4)
    w, h = bb[2] - bb[0], bb[3] - bb[1]
    top = 44
    c = Image.new("RGB", (14 + len(picks) * (w * big + 8) + 6, top + 2 * (h * big + 24) + 10), PANEL)
    d = ImageDraw.Draw(c)
    d.text((14, 10), head, font=ImageFont.truetype(FONT_B, 20), fill=(240, 236, 226))
    for r, seq in enumerate((front, back)):
        for k, i in enumerate(picks):
            x = 14 + k * (w * big + 8)
            y = top + r * (h * big + 24)
            cell = Image.new("RGBA", (w, h), (22, 20, 34, 255))
            cell.alpha_composite(seq[i].crop(bb))
            c.paste(cell.convert("RGB").resize((w * big, h * big), Image.NEAREST), (x, y + 18))
            d.text((x + 2, y + 2), "frame %d (%.2f s)" % (i, i / 30) if r == 0 else "from behind", font=ImageFont.truetype(FONT, 12), fill=(255, 216, 102) if r == 0 else (150, 146, 172))
    c.save(out)
    print(out, c.size)


def lcm(a, b):
    return a * b // math.gcd(a, b)


def main():
    src, out, name, habit = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4]
    os.makedirs(out, exist_ok=True)
    tiles, period = floor_tiles()
    f = {k: frames(os.path.join(src, k)) for k in ("idle_front", "idle_back", "run_front", "run_back", "brawler_idle", "brawler_run")}
    nI = len(f["idle_front"])
    nR = len(f["run_front"])
    Name = name.capitalize()
    save_gif(big_views(f["idle_front"], f["idle_back"], tiles, period, None, nI, head="The %s standing, 30 frames a second" % Name, sub=habit), os.path.join(out, "%s_idle.gif" % name))
    save_gif(game_views(f["idle_front"], f["brawler_idle"], tiles, period, None, lcm(nI, len(f["brawler_idle"])), head="Standing, at the game's own size", sub="Beside the Brawler's own stance, on floor 1."), os.path.join(out, "%s_idle_game.gif" % name))
    picks = [int(x) for x in os.environ.get("PICKS", "0,13,19,28,36,50,60,66").split(",")]
    strip(f["idle_front"], f["idle_back"], picks, os.path.join(out, "%s_idle_frames.png" % name), "The %s standing: 8 frames of his %d" % (Name, nI))
    # (his run: a whole number of rounds, so that it and the floor come round together)
    nB = nR * 4
    save_gif(big_views(f["run_front"], f["run_back"], tiles, period, "go", nB, head="The %s running, 30 frames a second" % Name, sub=os.environ.get("RUN_LINE", "")), os.path.join(out, "%s_walk.gif" % name))
    save_gif(game_views(f["run_front"], f["brawler_run"], tiles, period, "front", lcm(nR, len(f["brawler_run"])), head="Running, at the game's own size", sub="Beside the Brawler's own run, on floor 1: the floor goes back under them at the heroes' pace, as the game carries them."), os.path.join(out, "%s_walk_game.gif" % name))


if __name__ == "__main__":
    main()
