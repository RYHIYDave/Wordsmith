"""THE HARBOUR BRUTE'S FILMS (heroes6, 11 Dec 2026): his stance and his walk at 30 frames a second, from the frames
tools/heroes6_cannoneer_idle.ts painted.

  python3 tools/heroes6_cannoneer_films.py <frames dir> <out dir>

Writes, in <out dir>:
  cannoneer_idle.gif        his stance facing you and facing away, side by side, four times the game's size, on floor 1
  cannoneer_idle_game.gif   at the game's own size (and three times it, pixel for pixel) beside the Brawler's own stance
  cannoneer_idle_frames.png a strip of 8 frames of it, both views
  cannoneer_walk.gif        his walk, both views, four times the game's size, the floor going by under him
  cannoneer_walk_game.gif   at the game's own size (and three times it) beside the Brawler's own run, the floor going by
  cannoneer_run.gif         his run at the game's hero pace, both views, four times the game's size
  cannoneer_run_game.gif    at the game's own size (and three times it) beside the Brawler's own run, both at the hero pace

THE FLOOR as the Godot game lays it (godot/assets/floor1, a tile 64 x 32 picture pixels), the friend's pool of cyan light
behind each hero and a soft shadow under him, as on his sheet (tools/heroes6_cannoneer_sheet.py). WALKING, the floor goes by
under each at his own pace, a whole pixel at a time, so that a foot on it is seen to stay where it is: the Cannoneer at his
walk's pace, the Brawler at the game's hero pace (4.6 tiles a second).

THIRTY A SECOND: a GIF counts in hundredths, so the frames are held 3, 3 and 4 hundredths in turn (ten in every three frames).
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
BG = (16, 14, 26)
TEXT = (226, 222, 236)
DIM = (150, 146, 170)
CYAN = (0x5F, 0xF0, 0xFF)
GRID = math.sqrt(2 / 3)
TILE = 32 / GRID
DUR = [30, 30, 40]

frames_dir, out_dir = sys.argv[1], sys.argv[2]
os.makedirs(out_dir, exist_ok=True)
info = json.load(open(os.path.join(frames_dir, "films.json")))


def load(name):
    d = os.path.join(frames_dir, name)
    return [Image.open(os.path.join(d, f)).convert("RGBA") for f in sorted(os.listdir(d)) if f.endswith(".png")]


def floor_tiles():
    g = json.load(open(os.path.join(REPO, "godot/assets/floor1/ground.json")))
    im = Image.open(os.path.join(REPO, "godot/assets/floor1/ground.png")).convert("RGBA")
    tiles = {}
    for s in g["sprites"]:
        if s["name"].startswith("floor "):
            tiles[s["name"]] = im.crop((s["x"], s["y"], s["x"] + s["w"], s["y"] + s["h"]))
    return tiles, int(g["period"])


TILES, PERIOD = floor_tiles()


def floor(w, h, sx=0.0, sy=0.0, oy=-120):
    """Floor 1's tiles over a w x h picture, moved (sx, sy) pixels (rounded to whole pixels: crisp)."""
    p = Image.new("RGBA", (w, h), (6, 5, 10, 255))
    ox = w // 2 + int(round(sx))
    oy = oy + int(round(sy))
    for s in range(-60, 60):
        for tx in range(-40, 41):
            ty = s - tx
            if ty < -40 or ty > 40:
                continue
            x = (tx - ty) * 32 + ox - 32
            y = (tx + ty) * 16 + oy
            if x < -64 or x > w or y < -32 or y > h:
                continue
            p.alpha_composite(TILES["floor %d,%d" % (tx % PERIOD, ty % PERIOD)], (x, y))
    return p


def glow_and_shadow(p, cx, feet_y):
    w, h = p.size
    yy, xx = np.mgrid[0:h, 0:w]
    a = np.sqrt(((xx - (cx - 4)) ** 2 + (yy - (feet_y - 30)) ** 2)) / 46.0
    glow = np.zeros((h, w, 4), dtype=np.uint8)
    glow[..., 0], glow[..., 1], glow[..., 2] = 0x28, 0xDC, 0xF0
    glow[..., 3] = (np.clip(1 - a, 0, 1) ** 2 * 0.2 * 255).astype(np.uint8)
    p.alpha_composite(Image.fromarray(glow, "RGBA"))
    sh = np.sqrt(((xx - cx) / 13.0) ** 2 + ((yy - feet_y) / 4.5) ** 2)
    shadow = np.zeros((h, w, 4), dtype=np.uint8)
    shadow[..., 3] = (np.clip(1 - sh, 0, 1) ** 0.8 * 0.7 * 255).astype(np.uint8)
    p.alpha_composite(Image.fromarray(shadow, "RGBA"))


def dungeon_dark(p, feet_y):
    w, h = p.size
    yy, xx = np.mgrid[0:h, 0:w]
    dist = np.sqrt(((xx - w / 2) / 1.25) ** 2 + ((yy - feet_y + 10) / 0.75) ** 2)
    dark = np.zeros((h, w, 4), dtype=np.uint8)
    dark[..., 3] = np.clip((dist - 46) * 2.6, 0, 170).astype(np.uint8)
    p.alpha_composite(Image.fromarray(dark, "RGBA"))


def scene(figs, w, h, feet_y, gap, shifts, dark=True):
    """Figures (each on the Brawler's canvas) side by side, each on its own strip of floor moved by its own shift."""
    n = len(figs)
    out = Image.new("RGBA", (w, h), (6, 5, 10, 255))
    # (one floor under them all when they go at one pace, or stand; a floor of his own under each when their paces differ)
    cell = w // n if n > 1 and any(s != shifts[0] for s in shifts) else None
    if cell is None:
        out.alpha_composite(floor(w, h, shifts[0][0], shifts[0][1]))
    for i, fig in enumerate(figs):
        cx = int(w / 2 + (i - (n - 1) / 2) * gap)
        if cell is not None:
            # (each on a floor of his own, going by at his own pace)
            x0 = i * cell
            strip = floor(cell, h, shifts[i][0], shifts[i][1])
            out.alpha_composite(strip, (x0, 0))
    if cell is not None:
        # (a seam between the two floors: each goes by at its own pace)
        ImageDraw.Draw(out).line([(cell, 0), (cell, h)], fill=(6, 5, 10, 255))
    if dark:
        dungeon_dark(out, feet_y)
    for i, fig in enumerate(figs):
        cx = int(w / 2 + (i - (n - 1) / 2) * gap)
        glow_and_shadow(out, cx, feet_y)
        out.alpha_composite(fig, (cx - AX, feet_y - AY))
    return out


def text(d, xy, s, size=15, bold=False, fill=TEXT):
    d.text(xy, s, font=ImageFont.truetype(FONT_B if bold else FONT, size), fill=fill)


def wrap(s, width, size, bold=False):
    f = ImageFont.truetype(FONT_B if bold else FONT, size)
    lines, cur = [], ""
    for w in s.split():
        t = (cur + " " + w).strip()
        if f.getlength(t) > width and cur:
            lines.append(cur)
            cur = w
        else:
            cur = t
    return lines + [cur]


def save_gif(frames, path):
    rgb = [f.convert("RGB") for f in frames]
    picks = sorted(set(round(k * (len(rgb) - 1) / 23) for k in range(24)))
    w, h = rgb[0].size
    strip = Image.new("RGB", (w, h * len(picks)))
    for k, i in enumerate(picks):
        strip.paste(rgb[i], (0, k * h))
    pal = strip.quantize(colors=255, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    q = [f.quantize(palette=pal, dither=Image.Dither.NONE) for f in rgb]
    q[0].save(path, save_all=True, append_images=q[1:], duration=[DUR[i % 3] for i in range(len(q))], loop=0, optimize=False, disposal=1)
    # (most of each frame is the one before: ImageMagick, where it is installed, keeps only what changed; its timings kept)
    import shutil
    import subprocess
    if shutil.which("convert"):
        small = path + ".small.gif"
        try:
            subprocess.run(["convert", path, "-layers", "Optimize", small], check=True, timeout=600)
            if os.path.getsize(small) < os.path.getsize(path):
                os.replace(small, path)
            elif os.path.exists(small):
                os.remove(small)
        except Exception:
            if os.path.exists(small):
                os.remove(small)
    print(path, len(q), "frames", os.path.getsize(path) // 1024, "KB")


# ---------------------------------------------------------------------------------------------
# Both views, big

BIG = 4
CROP = (48, 36, 192, 182)  # (on the Brawler's canvas: round him and the gun's reach, and the smoke over it; widened 18 Dec 2026, he is drawn 1.45 times bigger)


def shift_of(view, dist):
    """The floor's move under a figure that has gone `dist` of his measure forward: front, down the screen to the right; away,
    up it to the right (he is truly turned a quarter round)."""
    return (-dist * GRID, -dist * GRID / 2) if view == "front" else (-dist * GRID, dist * GRID / 2)


def big_film(name, title, line, n, step):
    fr = {v: load(f"{name}_{v}") for v in ("front", "back")}
    cw, ch = CROP[2] - CROP[0], CROP[3] - CROP[1]
    W = cw * BIG * 2 + 3 * 24
    H = ch * BIG + 128
    out = []
    for i in range(n):
        im = Image.new("RGBA", (W, H), BG + (255,))
        d = ImageDraw.Draw(im)
        text(d, (24, 14), title, 24, True)
        for j, ln in enumerate(wrap(line, W - 48, 15)):
            text(d, (24, 46 + j * 19), ln, 15, False, DIM)
        for k, v in enumerate(("front", "back")):
            # (the floor under him, gone by as far as he has walked: the frame's own lattice moved by his pace)
            sx, sy = shift_of(v, step * i)
            canvas = Image.new("RGBA", (220, 196), (6, 5, 10, 255))
            canvas.alpha_composite(floor(220, 196, sx, sy, oy=AY - 16 - 160 + 40))
            glow_and_shadow(canvas, AX, AY)
            canvas.alpha_composite(fr[v][i % len(fr[v])])
            c = canvas.crop(CROP).resize((cw * BIG, ch * BIG), Image.NEAREST)
            x = 24 + k * (cw * BIG + 24)
            im.alpha_composite(c, (x, 94))
            text(d, (x, 94 + ch * BIG + 8), "facing you" if v == "front" else "facing away", 15, False, DIM)
        text(d, (W - 150, 94 + ch * BIG + 8), f"frame {i + 1:>2} of {n}", 15, False, DIM)
        out.append(im)
    return out


def game_film(name, bname, n, bn, step, bstep, cap):
    can = load(f"{name}_front")
    bra = load(f"{bname}_front")
    L = n * bn // math.gcd(n, bn)
    w, h, feet = 240, 130, 104
    K = 3
    W = w * K + 48
    caps = wrap(cap, W - 48, 16, True)
    T = 16 + 22 * len(caps)
    H = T + h + 34 + h * K + 40
    out = []
    for i in range(L):
        sc = scene([bra[i % bn], can[i % n]], w, h, feet, 70, [shift_of("front", bstep * i), shift_of("front", step * i)])
        im = Image.new("RGBA", (W, H), BG + (255,))
        d = ImageDraw.Draw(im)
        for j, ln in enumerate(caps):
            text(d, (24, 12 + 22 * j), ln, 16, True)
        im.alpha_composite(sc, ((W - w) // 2, T))
        text(d, (24, T + h + 8), "the same, three times as big, pixel for pixel:", 14, False, DIM)
        big = sc.resize((w * K, h * K), Image.NEAREST)
        im.alpha_composite(big, (24, T + h + 34))
        y = T + h + 34 + h * K + 10
        text(d, (24 + w * K // 2 - 70 * K // 2 - 60, y), "the Brawler", 15, False, DIM)
        text(d, (24 + w * K // 2 + 70 * K // 2 - 50, y), "the Cannoneer", 15, True, CYAN)
        out.append(im)
    return out


step = info["walkPace"] * TILE / 30
rstep = info["runPace"] * TILE / 30
bstep = info["brawlerPace"] * TILE / 30

idle_big = big_film("idle", "The Cannoneer standing: 30 frames a second",
                    "The Harbour Brute, cannon carried low (C). Breathing hard, shifting his weight foot to foot; he drops into his knees and heaves the gun up, slams it back down, cyan smoke knocked from the bore; he cracks his neck.",
                    info["idle"], 0)
save_gif(idle_big, os.path.join(out_dir, "cannoneer_idle.gif"))

save_gif(game_film("idle", "brawler_stand", info["idle"], info["brawlerStand"], 0, 0,
                   "At the game's own size, floor 1: the Brawler's stance and the Cannoneer's"),
         os.path.join(out_dir, "cannoneer_idle_game.gif"))

walk_big = big_film("walk", "The Cannoneer walking: 30 frames a second",
                    "A dock-hand's rolling stride, with drive: leaning into it, heel down and off the ball, his hips swaying out over each foot and his trunk rolling with them; the gun hitched up in both fists, swinging a beat behind.",
                    info["walk"], step)
save_gif(walk_big, os.path.join(out_dir, "cannoneer_walk.gif"))
save_gif(game_film("walk", "brawler_run", info["walk"], info["brawlerRun"], step, bstep,
                   "At the game's own size, floor 1: the Brawler's run and the Cannoneer's walk"),
         os.path.join(out_dir, "cannoneer_walk_game.gif"))

run_big = big_film("run", "The Cannoneer running: 30 frames a second, at the game's hero pace",
                   "A charging bull: leaning hard into it, head up, each stride a heavy bound, off the floor between and landing hard into the knee; his trunk wrenching side to side, the gun high across his belly, pumping.",
                   info["run"], rstep)
save_gif(run_big, os.path.join(out_dir, "cannoneer_run.gif"))
save_gif(game_film("run", "brawler_run", info["run"], info["brawlerRun"], rstep, bstep,
                   "At the game's own size, floor 1: the Brawler's run and the Cannoneer's, at one pace"),
         os.path.join(out_dir, "cannoneer_run_game.gif"))

# ---------------------------------------------------------------------------------------------
# The strip: 8 frames of his stance, both views

PICK = [(0, "breathing out"), (9, "breathing in"), (40, "drops into his knees"), (48, "heaves it up"), (53, "slams it down: smoke"),
        (58, "smoke rolls up"), (70, "neck cracked"), (77, "and the other way")]
fr = {v: load(f"idle_{v}") for v in ("front", "back")}
cw, ch = CROP[2] - CROP[0], CROP[3] - CROP[1]
S = 3
W = 24 + len(PICK) * (cw * S + 10)
H = 60 + 2 * (ch * S + 30) + 10
im = Image.new("RGBA", (W, H), BG + (255,))
d = ImageDraw.Draw(im)
text(d, (24, 14), "The Cannoneer standing: 8 of its 90 frames (30 a second), facing you and facing away", 20, True)
for r, v in enumerate(("front", "back")):
    for k, (f, cap) in enumerate(PICK):
        canvas = Image.new("RGBA", (220, 196), (30, 27, 46, 255))
        canvas.alpha_composite(fr[v][f])
        c = canvas.crop(CROP).resize((cw * S, ch * S), Image.NEAREST)
        x = 24 + k * (cw * S + 10)
        y = 60 + r * (ch * S + 30)
        im.alpha_composite(c, (x, y))
        text(d, (x, y + ch * S + 4), f"{f + 1}: {cap}", 13, False, DIM)
p = os.path.join(out_dir, "cannoneer_idle_frames.png")
im.convert("RGB").save(p)
print(p)
