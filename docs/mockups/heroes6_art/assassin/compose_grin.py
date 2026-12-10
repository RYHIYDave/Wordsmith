"""THE GRIN IN GREEN (heroes6, 10 Dec 2026): 04 The Grin in four green schemes, laid out for the owner.

His word on the ten: "I like the grin, but can he be more greenscale?" Each scheme (A our pick, B, C, D) named, one line, its
greens as swatches (the three lit tones of each cloth); enlarged from in front and from behind; and at the game's own grain
beside the Brawler on floor 1's tiles (drawn twice its size so it can be seen). At the foot, the line-up: the Brawler, The Grin
as it was (blue), and the four greens, at twice and at the game's own size. Each scheme also on its own (assassin_grin/04X.png).

    npx tsx docs/mockups/heroes6_art/assassin/render.ts <raw dir> grin
    python3 docs/mockups/heroes6_art/assassin/compose_grin.py <raw dir> <out dir>
"""
import json
import os
import sys

from PIL import Image, ImageDraw

RAW, OUT = sys.argv[1], sys.argv[2]
os.makedirs(os.path.join(OUT, "assassin_grin"), exist_ok=True)

# (the floor, the glow, the shadow and the layout are compose.py's own: the same scene the ten were shown in)
TEN = os.path.join(os.path.dirname(os.path.abspath(__file__)), "compose.py")

BG = (24, 21, 34, 255)
CARD = (32, 28, 44, 255)
TEXT = (236, 232, 240)
DIM = (170, 164, 186)
CYAN = (95, 240, 255)


def load_helpers():
    """compose.py's scene(), glow() and shadow() without running its sheet."""
    src = open(TEN).read()
    cut = src.index("def card(")
    ns = {"__file__": TEN}
    old = sys.argv
    sys.argv = [old[0], RAW, os.path.join(OUT, "_ten_unused")]
    try:
        exec(compile(src[:cut], TEN, "exec"), ns)
    finally:
        sys.argv = old
    try:
        os.rmdir(os.path.join(OUT, "_ten_unused", "assassin"))
        os.rmdir(os.path.join(OUT, "_ten_unused"))
    except OSError:
        pass
    return ns


H = load_helpers()
scene, fig, crop_box, big, wrap = H["scene"], H["fig"], H["crop_box"], H["big"], H["wrap"]
f_big, f_name, f_line, f_small, f_title = H["f_big"], H["f_name"], H["f_line"], H["f_small"], H["f_title"]
looks = json.load(open(os.path.join(RAW, "looks.json")))
greens = [lk for lk in looks if lk["id"] != "04"]
was = next(lk for lk in looks if lk["id"] == "04")

brawler_f = fig("brawler_front")
brawler_b = fig("brawler_back")
fronts = {lk["id"]: fig(lk["id"] + "_front") for lk in looks}
backs = {lk["id"]: fig(lk["id"] + "_back") for lk in looks}
box = crop_box([brawler_f, brawler_b] + list(fronts.values()) + list(backs.values()))
K = 4
FW, FH = (box[2] - box[0]) * K, (box[3] - box[1]) * K

PARTS = [("hood", "hood"), ("tunic", "tunic"), ("sleeves", "sleeves"), ("cape", "cape"), ("trousers", "trousers"), ("boots", "boots"), ("belt", "belt")]


def hexc(h):
    return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))


def swatches(d, x, y, lk):
    """Each cloth's three lit tones (the ramp's middle three), its name under it."""
    for n_, (key, label) in enumerate(PARTS):
        ramp = lk["ramps"][key]
        sx = x + n_ * 96
        for k, c in enumerate(ramp[1:4]):
            d.rectangle((sx + k * 26, y, sx + k * 26 + 24, y + 24), fill=hexc(c))
        d.text((sx, y + 28), label, font=f_small, fill=DIM)


def card(lk, w_min=0):
    front, back = fronts[lk["id"]], backs[lk["id"]]
    sc, fy = scene([brawler_f, front], cols=4, rows=4, spacing=1)
    sc = sc.crop((sc.width // 2 - 110, fy - 130, sc.width // 2 + 110, fy + 34))
    sc2 = sc.resize((sc.width * 2, sc.height * 2), Image.NEAREST)
    W = max(w_min, 40 + FW * 2 + 30 + sc2.width + 40)
    Hh = 190 + max(FH, sc2.height + 30) + 30
    im = Image.new("RGBA", (W, Hh), CARD)
    d = ImageDraw.Draw(im)
    d.text((40, 24), lk["id"][-1] if lk["id"] != "04" else "04", font=f_big, fill=CYAN)
    d.text((110, 30), lk["name"], font=f_name, fill=TEXT)
    for n_, ln in enumerate(wrap(lk["line"], f_line, W - 150, d)):
        d.text((110, 72 + n_ * 24), ln, font=f_line, fill=DIM)
    swatches(d, 110, 128, lk)
    top = 190
    im.alpha_composite(big(front, box, K), (40, top))
    im.alpha_composite(big(back, box, K), (40 + FW + 10, top))
    d.text((40, top + FH - 4), "front", font=f_small, fill=DIM)
    d.text((40 + FW + 10, top + FH - 4), "back", font=f_small, fill=DIM)
    sx = 40 + FW * 2 + 40
    im.alpha_composite(sc2, (sx, top + 20))
    d.text((sx, top + 20 + sc2.height + 6), "beside the Brawler, floor 1, at the game's grain (drawn 2x)", font=f_small, fill=DIM)
    return im


cards = []
for lk in greens:
    c = card(lk)
    c.save(os.path.join(OUT, "assassin_grin", lk["id"] + ".png"))
    cards.append(c)

# the line-up: the Brawler, The Grin as it was, the four greens
order = [brawler_f, fronts["04"]] + [fronts[lk["id"]] for lk in greens]
line, fy = scene(order, cols=8, rows=4, spacing=1)
line = line.crop((0, fy - 130, line.width, fy + 34))
line2 = line.resize((line.width * 2, line.height * 2), Image.NEAREST)
line2.save(os.path.join(OUT, "assassin_grin", "lineup.png"))
line.save(os.path.join(OUT, "assassin_grin", "lineup_1x.png"))

cw, ch = cards[0].size
GAP = 24
cols = 2
rows = (len(cards) + 1) // 2
SW = max(cols * cw + (cols + 1) * GAP, line2.width + 2 * GAP)
head = 150
labels = ["Brawler", "04 (blue)", "A", "B", "C", "D"]
SH = head + rows * (ch + GAP) + 60 + line2.height + 40 + 60 + line.height + 80
sheet = Image.new("RGBA", (SW, SH), BG)
d = ImageDraw.Draw(sheet)
d.text((GAP + 8, 30), "THE GRIN, IN GREEN: four schemes (A is our pick)", font=f_title, fill=TEXT)
d.text((GAP + 8, 90), "The same Grin: the white porcelain mask with its smile and cyan crescent eyes, silver stilettos and trim; his clothes moved into greens. Front, back, and beside the Brawler on floor 1.", font=f_line, fill=DIM)
for n_, c in enumerate(cards):
    x = GAP + (n_ % cols) * (cw + GAP)
    y = head + (n_ // cols) * (ch + GAP)
    sheet.alpha_composite(c, (x, y))
y = head + rows * (ch + GAP) + 10
d.text((GAP + 8, y), "All of them on floor 1, at the game's grain (drawn 2x): the Brawler, The Grin as it was, then A, B, C, D", font=f_name, fill=TEXT)
sheet.alpha_composite(line2, (GAP, y + 50))
# (each one's name under him: the figures stand a tile (64) apart, centred)
n = len(order)
for k, lab in enumerate(labels):
    cx = GAP + (line.width // 2 + (k - (n - 1) / 2) * 64) * 2
    fnt = f_name if k >= 2 else f_line
    tw = d.textlength(lab, font=fnt)
    d.text((cx - tw / 2, y + 50 + line2.height - 44), lab, font=fnt, fill=CYAN if k >= 2 else TEXT)
y2 = y + 50 + line2.height + 30
d.text((GAP + 8, y2), "And at the game's own size (1x), as a phone shows them", font=f_name, fill=TEXT)
sheet.alpha_composite(line, (GAP, y2 + 50))
sheet.convert("RGB").save(os.path.join(OUT, "assassin_grin_green.png"))
print("sheet", sheet.size)
