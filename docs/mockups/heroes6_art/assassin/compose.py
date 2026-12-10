"""THE ASSASSIN'S SHEET (heroes6, 10 Dec 2026): the ten looks painted by render.ts, laid out for the owner.

Each look numbered, named, one line; enlarged from in front (facing down and to the right, as the game shows him) and from
behind (truly turned); and at the game's own grain standing beside the Brawler (the measure: the rulebook's How art is made 10)
on floor 1's own tiles (godot/assets/floor1/ground.png), each with the soft shadow under him (Pixels 7) and the friend's glow
round him as the game gives a hero (the rulebook's numbers: #28dcf0, 46 picture pixels, 0.2), that scene drawn twice its size
so it can be seen. Also each look on its own (assassin/NN.png) and the whole line-up beside the Brawler at the game's grain.

    python3 docs/mockups/heroes6_art/assassin/compose.py <raw dir from render.ts> <out dir>
"""
import json
import math
import os
import sys

from PIL import Image, ImageDraw, ImageFilter, ImageFont

RAW, OUT = sys.argv[1], sys.argv[2]
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..", ".."))
os.makedirs(os.path.join(OUT, "assassin"), exist_ok=True)

BG = (24, 21, 34, 255)
CARD = (32, 28, 44, 255)
TEXT = (236, 232, 240)
DIM = (170, 164, 186)
CYAN = (95, 240, 255)
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
f_big = ImageFont.truetype(BOLD, 44)
f_name = ImageFont.truetype(BOLD, 30)
f_line = ImageFont.truetype(FONT, 19)
f_small = ImageFont.truetype(FONT, 16)
f_title = ImageFont.truetype(BOLD, 40)

anch = json.load(open(os.path.join(RAW, "anchors.json")))
AX, AY = anch["ax"], anch["ay"]
looks = json.load(open(os.path.join(RAW, "looks.json")))


def fig(name):
    return Image.open(os.path.join(RAW, name + ".png")).convert("RGBA")


# ---------------------------------------------------------------------------------------------
# floor 1's tiles

gj = json.load(open(os.path.join(ROOT, "godot/assets/floor1/ground.json")))
gpng = Image.open(os.path.join(ROOT, "godot/assets/floor1/ground.png")).convert("RGBA")
tiles = {}
for sp in gj["sprites"]:
    if sp["name"].startswith("floor "):
        i, j = (int(v) for v in sp["name"][6:].split(","))
        tiles[(i, j)] = (gpng.crop((sp["x"], sp["y"], sp["x"] + sp["w"], sp["y"] + sp["h"])), sp["ax"], sp["ay"])


def glow(size, cx, cy, r, color, a):
    """The friend's glow: a soft round light, strongest in its middle."""
    g = Image.new("RGBA", size, (0, 0, 0, 0))
    px = g.load()
    for y in range(max(0, int(cy - r)), min(size[1], int(cy + r) + 1)):
        for x in range(max(0, int(cx - r)), min(size[0], int(cx + r) + 1)):
            d = math.hypot(x - cx, y - cy) / r
            if d < 1:
                k = (1 - d) ** 2 * a
                px[x, y] = color + (int(255 * k),)
    return g


def shadow(size, cx, cy, w, h, a=0.7):
    """The soft dark oval under one who stands (the rulebook's Pixels 7: soft, never hard-edged)."""
    s = Image.new("L", size, 0)
    ImageDraw.Draw(s).ellipse((cx - w, cy - h, cx + w, cy + h), fill=int(255 * a))
    s = s.filter(ImageFilter.GaussianBlur(2.2))
    out = Image.new("RGBA", size, (6, 6, 14, 0))
    out.putalpha(s)
    return out


def scene(figs, cols=6, rows=5, spacing=1):
    """Figures standing on floor 1, each on a tile of its own along the screen's row, at the pictures' own grain."""
    W, H = 64 * (cols + 1), 32 * (rows + 3)
    im = Image.new("RGBA", (W, H + 60), (10, 10, 20, 255))
    ox, oy = W // 2, 40
    # (a diamond of tiles round the middle)
    n = max(cols, rows) + 2
    for i in range(-n, n + 1):
        for j in range(-n, n + 1):
            x = ox + (i - j) * 32
            y = oy + (i + j) * 16
            if -64 < x < W + 64 and -32 < y < H + 60:
                t, tax, tay = tiles[(i % 10, j % 10)]
                im.alpha_composite(t, (x - tax, y - tay))
    # (the dark at the edges, as a dungeon has it)
    vig = Image.new("L", im.size, 0)
    d = ImageDraw.Draw(vig)
    for k in range(40):
        d.rectangle((k, k, im.width - 1 - k, im.height - 1 - k), outline=int(150 * (1 - k / 40) ** 2))
    dark = Image.new("RGBA", im.size, (6, 8, 20, 255))
    dark.putalpha(vig)
    im.alpha_composite(dark)
    # (each on the middle of a tile, a row of them across the screen: tile (k, -k) steps 64 to the right)
    k0 = -(len(figs) - 1) * spacing / 2
    feet = []
    for n_, f in enumerate(figs):
        k = k0 + n_ * spacing
        cx = ox + k * 64
        cy = oy + rows * 32
        feet.append((cx, cy))
    for (cx, cy), f in zip(feet, figs):
        im.alpha_composite(shadow(im.size, cx, cy, 11, 4))
    for (cx, cy), f in zip(feet, figs):
        im.alpha_composite(glow(im.size, cx - 4, cy - 30, 46, (40, 220, 240), 0.2))
        im.alpha_composite(f, (int(cx - AX), int(cy - AY)))
    return im, oy + rows * 32


def crop_box(ims, pad=3):
    x0, y0, x1, y1 = 999, 999, 0, 0
    for im in ims:
        b = im.getbbox()
        x0, y0, x1, y1 = min(x0, b[0]), min(y0, b[1]), max(x1, b[2]), max(y1, b[3])
    return (x0 - pad, y0 - pad, x1 + pad, y1 + pad)


def big(im, box, k):
    c = im.crop(box)
    return c.resize((c.width * k, c.height * k), Image.NEAREST)


brawler_f = fig("brawler_front")
brawler_b = fig("brawler_back")
fronts = {lk["id"]: fig(lk["id"] + "_front") for lk in looks}
backs = {lk["id"]: fig(lk["id"] + "_back") for lk in looks}
box = crop_box([brawler_f, brawler_b] + list(fronts.values()) + list(backs.values()))
K = 4
FW, FH = (box[2] - box[0]) * K, (box[3] - box[1]) * K


def wrap(text, font, width, draw):
    words, lines, cur = text.split(), [], ""
    for w_ in words:
        t = (cur + " " + w_).strip()
        if draw.textlength(t, font=font) <= width:
            cur = t
        else:
            lines.append(cur)
            cur = w_
    lines.append(cur)
    return lines


def card(lk):
    front, back = fronts[lk["id"]], backs[lk["id"]]
    sc, fy = scene([brawler_f, front], cols=4, rows=4, spacing=1)
    sc = sc.crop((sc.width // 2 - 110, fy - 130, sc.width // 2 + 110, fy + 34))
    sc2 = sc.resize((sc.width * 2, sc.height * 2), Image.NEAREST)
    W = 40 + FW * 2 + 30 + sc2.width + 40
    H = 120 + max(FH, sc2.height + 30) + 30
    im = Image.new("RGBA", (W, H), CARD)
    d = ImageDraw.Draw(im)
    d.text((40, 24), lk["id"], font=f_big, fill=CYAN)
    d.text((120, 30), lk["name"], font=f_name, fill=TEXT)
    for n_, ln in enumerate(wrap(lk["line"], f_line, W - 160, d)):
        d.text((120, 72 + n_ * 24), ln, font=f_line, fill=DIM)
    top = 130
    im.alpha_composite(big(front, box, K), (40, top))
    im.alpha_composite(big(back, box, K), (40 + FW + 10, top))
    d.text((40, top + FH - 4), "front", font=f_small, fill=DIM)
    d.text((40 + FW + 10, top + FH - 4), "back", font=f_small, fill=DIM)
    sx = 40 + FW * 2 + 40
    im.alpha_composite(sc2, (sx, top + 20))
    d.text((sx, top + 20 + sc2.height + 6), "beside the Brawler, floor 1, at the game's grain (drawn 2x)", font=f_small, fill=DIM)
    return im


cards = []
for lk in looks:
    c = card(lk)
    c.save(os.path.join(OUT, "assassin", lk["id"] + ".png"))
    cards.append(c)

# the whole line-up beside the Brawler at the game's grain, 2x
line, fy = scene([brawler_f] + [fronts[lk["id"]] for lk in looks], cols=12, rows=4, spacing=1)
line = line.crop((0, fy - 130, line.width, fy + 34))
line2 = line.resize((line.width * 2, line.height * 2), Image.NEAREST)
line2.save(os.path.join(OUT, "assassin", "lineup.png"))

cw, ch = cards[0].size
GAP = 24
cols = 2
rows = (len(cards) + 1) // 2
SW = max(cols * cw + (cols + 1) * GAP, line2.width + 2 * GAP)
head = 150
SH = head + rows * (ch + GAP) + line2.height + 120
sheet = Image.new("RGBA", (SW, SH), BG)
d = ImageDraw.Draw(sheet)
d.text((GAP + 8, 30), "THE ASSASSIN: ten Porcelain Masks, drawn to the game's standard", font=f_title, fill=TEXT)
d.text((GAP + 8, 90), "Sculpted on the heroes' bones as the Brawler is, lit from the upper left, the friend's cyan edge; front, back, and beside the Brawler on floor 1.", font=f_line, fill=DIM)
for n_, c in enumerate(cards):
    x = GAP + (n_ % cols) * (cw + GAP)
    y = head + (n_ // cols) * (ch + GAP)
    sheet.alpha_composite(c, (x, y))
y = head + rows * (ch + GAP) + 20
d.text((GAP + 8, y), "All ten beside the Brawler (far left), floor 1, at the game's grain (drawn 2x)", font=f_name, fill=TEXT)
sheet.alpha_composite(line2, (GAP, y + 50))
sheet.convert("RGB").save(os.path.join(OUT, "assassin_sheet.png"))
print("sheet", sheet.size)
