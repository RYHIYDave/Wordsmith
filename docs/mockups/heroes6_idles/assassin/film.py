"""THE ASSASSIN'S IDLE AND RUN, AS FILMS (heroes6, 11 Dec 2026): the frames film.ts painted, made into what the owner sees.

    assassin_idle.gif          his idle, from in front and from behind, side by side, four times the pictures' grain
    assassin_idle_game.gif     at the game's grain beside the Brawler's own stand (ten a second, as the game plays it) on floor 1's
                               tiles (godot/assets/floor1/ground.png), with the soft shadow and the friend's glow; drawn twice
                               its size so it can be seen on a phone
    assassin_idle_frames.png   eight frames of the idle, in front and behind
    assassin_walk.gif          his run, both views side by side
    assassin_walk_game.gif     his run beside the Brawler's, the floor going by under them at the game's own speed (a foot on
                               the floor stays where it is set down: the rulebook's Movement 8)
    assassin_walk_frames.png   every frame of the run, in front and behind

    npx tsx docs/mockups/heroes6_idles/assassin/film.ts <raw dir>
    python3 docs/mockups/heroes6_idles/assassin/film.py <raw dir> <out dir>
"""
import json
import math
import os
import sys

from PIL import Image, ImageDraw, ImageFilter, ImageFont

RAW, OUT = sys.argv[1], sys.argv[2]
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..", ".."))
os.makedirs(OUT, exist_ok=True)

BG = (24, 21, 34, 255)
TEXT = (236, 232, 240)
DIM = (170, 164, 186)
CYAN = (95, 240, 255)
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
f_title = ImageFont.truetype(BOLD, 22)
f_lab = ImageFont.truetype(FONT, 16)
f_small = ImageFont.truetype(FONT, 13)

meta = json.load(open(os.path.join(RAW, "meta.json")))
AX, AY = meta["ax"], meta["ay"]
GRID = math.sqrt(2 / 3)


def frames(series):
    d = os.path.join(RAW, series)
    return [Image.open(os.path.join(d, f)).convert("RGBA") for f in sorted(os.listdir(d))]


A_IDLE = {v: frames("a_idle_" + v) for v in ("front", "back")}
A_RUN = {v: frames("a_run_" + v) for v in ("front", "back")}
B_IDLE = {v: frames("b_idle_" + v) for v in ("front", "back")}
B_RUN = {v: frames("b_run_" + v) for v in ("front", "back")}

# ---------------------------------------------------------------------------------------------
# floor 1's tiles, the shadow and the glow (as the Assassin's sheet had them: heroes6_art/assassin/compose.py)

gj = json.load(open(os.path.join(ROOT, "godot/assets/floor1/ground.json")))
gpng = Image.open(os.path.join(ROOT, "godot/assets/floor1/ground.png")).convert("RGBA")
TILES = {}
for sp in gj["sprites"]:
    if sp["name"].startswith("floor "):
        i, j = (int(v) for v in sp["name"][6:].split(","))
        TILES[(i, j)] = (gpng.crop((sp["x"], sp["y"], sp["x"] + sp["w"], sp["y"] + sp["h"])), sp["ax"], sp["ay"])


def glow(size, cx, cy, r, color, a):
    g = Image.new("RGBA", size, (0, 0, 0, 0))
    px = g.load()
    for y in range(max(0, int(cy - r)), min(size[1], int(cy + r) + 1)):
        for x in range(max(0, int(cx - r)), min(size[0], int(cx + r) + 1)):
            d = math.hypot(x - cx, y - cy) / r
            if d < 1:
                px[x, y] = color + (int(255 * (1 - d) ** 2 * a),)
    return g


def shadow(size, cx, cy, w, h, a=0.7):
    s = Image.new("L", size, 0)
    ImageDraw.Draw(s).ellipse((cx - w, cy - h, cx + w, cy + h), fill=int(255 * a))
    s = s.filter(ImageFilter.GaussianBlur(2.2))
    out = Image.new("RGBA", size, (6, 6, 14, 0))
    out.putalpha(s)
    return out


def floor(W, H, ox, oy, di=0, dj=0):
    """Floor 1 at the pictures' grain, the grid's point (0, 0) at (ox, oy), and that point's tile (di, dj) of the floor's own."""
    im = Image.new("RGBA", (W, H), (10, 10, 20, 255))
    for i in range(-14, 15):
        for j in range(-14, 15):
            x = ox + (i - j) * 32
            y = oy + (i + j) * 16
            if -64 < x < W + 64 and -32 < y < H + 32:
                t, tax, tay = TILES[((i + di) % 10, (j + dj) % 10)]
                im.alpha_composite(t, (x - tax, y - tay))
    vig = Image.new("L", im.size, 0)
    d = ImageDraw.Draw(vig)
    for k in range(36):
        d.rectangle((k, k, W - 1 - k, H - 1 - k), outline=int(160 * (1 - k / 36) ** 2))
    dark = Image.new("RGBA", im.size, (6, 8, 20, 255))
    dark.putalpha(vig)
    im.alpha_composite(dark)
    return im


PW, PH = 240, 150


def panel(figs, shift=(0, 0), tile=(0, 0)):
    """Figures on floor 1 at the pictures' grain, side by side; the floor moved by `shift` (and whole tiles `tile`) under them."""
    feet = [(PW // 2 - 40 + 80 * n, 118) for n in range(len(figs))]
    im = floor(PW, PH, feet[0][0] + round(shift[0]), feet[0][1] + round(shift[1]), *tile)
    for cx, cy in feet:
        im.alpha_composite(shadow(im.size, cx, cy, 11, 4))
    for (cx, cy), f in zip(feet, figs):
        im.alpha_composite(GLOW, (cx - 4 - 46, cy - 30 - 46))
        im.alpha_composite(f, (cx - AX, cy - AY))
    return im


GLOW = glow((93, 93), 46, 46, 46, (40, 220, 240), 0.2)


def crop_box(ims, pad=4):
    x0, y0, x1, y1 = 9999, 9999, 0, 0
    for im in ims:
        b = im.getbbox()
        x0, y0, x1, y1 = min(x0, b[0]), min(y0, b[1]), max(x1, b[2]), max(y1, b[3])
    return (x0 - pad, y0 - pad, x1 + pad, y1 + pad + 3)


def big(im, box, k):
    c = im.crop(box)
    return c.resize((c.width * k, c.height * k), Image.NEAREST)


def header(img, title, sub):
    d = ImageDraw.Draw(img)
    d.text((16, 10), title, font=f_title, fill=TEXT)
    d.text((16, 40), sub, font=f_small, fill=DIM)


def save_gif(ims, path):
    """A GIF at thirty frames a second (a GIF counts hundredths: 3, 3, 4), one palette for all its frames, no dithering."""
    rgb = [im.convert("RGB") for im in ims]
    step = max(1, len(rgb) // 24)
    sample = Image.new("RGB", (rgb[0].width, rgb[0].height * len(rgb[::step])))
    for n, im in enumerate(rgb[::step]):
        sample.paste(im, (0, n * im.height))
    colours = sample.getcolors(1 << 16)
    if colours is not None and len(colours) <= 256:
        pal = Image.new("P", (1, 1))
        flat = [c for _, rgb_ in colours for c in rgb_]
        pal.putpalette(flat + [0] * (768 - len(flat)))
    else:
        pal = sample.quantize(256, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    out = [im.quantize(palette=pal, dither=Image.Dither.NONE) for im in rgb]
    dur = [(30, 30, 40)[i % 3] for i in range(len(out))]
    out[0].save(path, save_all=True, append_images=out[1:], duration=dur, loop=0, optimize=False, disposal=1)
    print(path, len(out), "frames", "palette:", "exact" if colours is not None and len(colours) <= 256 else "quantized")


def side_by_side(sets, box, k, title, sub, labels):
    """Each frame: the views side by side, k times the grain, each labelled."""
    cw, ch = (box[2] - box[0]) * k, (box[3] - box[1]) * k
    top, gap = 64, 12
    W = len(sets) * cw + (len(sets) + 1) * gap
    H = top + 24 + ch + gap
    n = max(len(s) for s in sets)
    out = []
    for i in range(n):
        im = Image.new("RGBA", (W, H), BG)
        header(im, title, sub)
        d = ImageDraw.Draw(im)
        for c, s in enumerate(sets):
            x = gap + c * (cw + gap)
            d.text((x + 4, top), labels[c], font=f_lab, fill=CYAN)
            cell = Image.new("RGBA", (cw, ch), (30, 27, 42, 255))
            # (his shadow on the floor under him)
            fx, fy = (AX - box[0]) * k, (AY - box[1]) * k
            cell.alpha_composite(shadow((cw, ch), fx, fy, 11 * k, 4 * k, 0.5))
            cell.alpha_composite(big(s[i % len(s)], box, k))
            im.alpha_composite(cell, (x, top + 24))
        out.append(im)
    return out


# ---------------------------------------------------------------------------------------------
# THE IDLE

N = meta["nIdle"]
box = crop_box(A_IDLE["front"] + A_IDLE["back"])
save_gif(
    side_by_side([A_IDLE["front"], A_IDLE["back"]], box, 4, "The Assassin: standing ready",
                 "30 frames a second, %.1f s round. The Grin, Black-green and Jade." % (N / 30), ["facing you", "facing away"]),
    os.path.join(OUT, "assassin_idle.gif"),
)

# (at the game's grain beside the Brawler: two of his rounds are one of the Brawler's, 5.2 s; the Brawler's stand at ten a second)
NB = meta["nB"]
L = 2 * N
game = []
for i in range(L):
    rows = []
    for v in ("front", "back"):
        b = B_IDLE[v][(i // 3) % NB]
        a = A_IDLE[v][i % N]
        rows.append(panel([b, a]))
    k = 2
    W, H = PW * k + 24, 70 + 2 * (PH * k + 30)
    im = Image.new("RGBA", (W, H), BG)
    header(im, "At the game's size, beside the Brawler", "Floor 1. Drawn twice its size to be seen. Brawler left, Assassin right.")
    d = ImageDraw.Draw(im)
    for r, (v, p) in enumerate(zip(("facing you", "facing away"), rows)):
        y = 70 + r * (PH * k + 30)
        d.text((12, y), v, font=f_lab, fill=CYAN)
        im.alpha_composite(p.resize((PW * k, PH * k), Image.NEAREST), (12, y + 22))
    game.append(im)
save_gif(game, os.path.join(OUT, "assassin_idle_game.gif"))

# (eight frames, in front and behind)
# (still; the flip cocked; the blade in the air, rising, turning, coming down; crossed by his grin; the scrape and its glint;
# back in his guard)
pick = [0, 17, 22, 26, 29, 42, 46, 52]
k = 3
cw, ch = (box[2] - box[0]) * k, (box[3] - box[1]) * k
gap = 8
S = Image.new("RGBA", (8 * cw + 9 * gap, 64 + 2 * (ch + 22) + gap), BG)
header(S, "The Assassin: standing ready, eight frames", "Frame number and time; facing you above, facing away below. The flip, the catch, the cross and the scrape: 0.4 s to 1.8 s.")
d = ImageDraw.Draw(S)
for r, v in enumerate(("front", "back")):
    for c, i in enumerate(pick):
        x = gap + c * (cw + gap)
        y = 64 + r * (ch + 22)
        d.text((x + 2, y), "%02d  %.2f s" % (i, i / 30), font=f_small, fill=DIM)
        cell = Image.new("RGBA", (cw, ch), (30, 27, 42, 255))
        cell.alpha_composite(big(A_IDLE[v][i], box, k))
        S.alpha_composite(cell, (x, y + 18))
S.convert("RGB").save(os.path.join(OUT, "assassin_idle_frames.png"))
print(os.path.join(OUT, "assassin_idle_frames.png"), S.size)

# ---------------------------------------------------------------------------------------------
# THE RUN

NR, NBR = meta["nRun"], meta["nBRun"]
rbox = crop_box(A_RUN["front"] + A_RUN["back"])
save_gif(
    side_by_side([A_RUN["front"], A_RUN["back"]], rbox, 4, "The Assassin: running",
                 "30 frames a second, %d frames a round (two steps)." % NR, ["facing you", "facing away"]),
    os.path.join(OUT, "assassin_walk.gif"),
)
# (the floor going by at the game's speed: a unit forward is (GRID, GRID/2) across and down the picture from in front, and
# (GRID, -GRID/2) from behind (he is turned to face up the screen and to the right))
carry = meta["carry"]
LR = NR * NBR // math.gcd(NR, NBR)
game = []
for i in range(LR):
    rows = []
    for v, way in (("front", (GRID, GRID / 2)), ("back", (GRID, -GRID / 2))):
        # (the floor carried back under them: what is less than a tile as a shift, each whole tile as the next tile's picture
        # under the same place; a tile along the way he faces is 32 / GRID of his units, (32, 16) from in front, (32, -16) behind)
        gone = carry * i
        tiles = math.floor(gone / (32 / GRID))
        rest = gone - tiles * 32 / GRID
        shift = (-way[0] * rest, -way[1] * rest)
        rows.append(panel([B_RUN[v][i % NBR], A_RUN[v][i % NR]], shift, (tiles, 0) if v == "front" else (0, -tiles)))
    k = 2
    W, H = PW * k + 24, 70 + 2 * (PH * k + 30)
    im = Image.new("RGBA", (W, H), BG)
    header(im, "Running at game size, by the Brawler", "Floor 1 going by at a hero's speed. Brawler left, Assassin right.")
    d = ImageDraw.Draw(im)
    for r, (v, p) in enumerate(zip(("facing you", "facing away"), rows)):
        y = 70 + r * (PH * k + 30)
        d.text((12, y), v, font=f_lab, fill=CYAN)
        im.alpha_composite(p.resize((PW * k, PH * k), Image.NEAREST), (12, y + 22))
    game.append(im)
save_gif(game, os.path.join(OUT, "assassin_walk_game.gif"))

k = 3
cw, ch = (rbox[2] - rbox[0]) * k, (rbox[3] - rbox[1]) * k
S = Image.new("RGBA", (NR * cw + (NR + 1) * gap, 64 + 2 * (ch + 22) + gap), BG)
header(S, "The Assassin: running, every frame", "A round is two steps; facing you above, facing away below.")
d = ImageDraw.Draw(S)
for r, v in enumerate(("front", "back")):
    for i in range(NR):
        x = gap + i * (cw + gap)
        y = 64 + r * (ch + 22)
        d.text((x + 2, y), "%02d" % i, font=f_small, fill=DIM)
        cell = Image.new("RGBA", (cw, ch), (30, 27, 42, 255))
        cell.alpha_composite(big(A_RUN[v][i], rbox, k))
        S.alpha_composite(cell, (x, y + 18))
S.convert("RGB").save(os.path.join(OUT, "assassin_walk_frames.png"))
print(os.path.join(OUT, "assassin_walk_frames.png"), S.size)
