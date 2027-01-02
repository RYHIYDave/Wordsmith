#!/usr/bin/env python3
"""THE SMALL FLAME ON WHOEVER BURNS (godot/scripts/burn_marks.gd): the Demon's own small tongue (demon_fire.png, `f1`), eight pictures, each standing on its foot in the middle of a
cell of 14 x 22 dots, in three rows: warm, the cyan of the Demon and the Warlock, the green of fire and poison. Its heart is the brightest and no dot of it is white.
And burn_large.png, for a large one: three such tongues of uneven height torn from one foot, a cell of 28 x 34 dots.
   python3 tools/burn_small.py"""
import json, os
from PIL import Image
G = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "godot", "assets", "heroes")
src = Image.open(os.path.join(G, "demon_fire.png")).convert("RGBA")
P = json.load(open(os.path.join(G, "demon_fire.json")))["pics"]
TONES = [(12, 106, 128), (34, 208, 224), (184, 255, 248), (255, 255, 255)]
ROWS = [["8a2a12", "d2581c", "f4932e", "ffd468"], ["0b5a70", "1796ac", "22d0e0", "9af4ee"], ["2f4d14", "5f8c20", "98c034", "deea78"]]


def laid(out, key, x0, foot, r):
    """one tongue in the colours of row r, its foot's middle at x0; the brighter of two tones is kept"""
    x, y, w, h = P[key][:4]
    row = [tuple(int(k[j:j + 2], 16) for j in (0, 2, 4)) + (255,) for k in ROWS[r]]
    for a in range(w):
        for b in range(h):
            c = src.getpixel((x + a, y + b))
            at = ((2 * x0 - w) // 2 + a, foot - h + b)
            if c[3] == 0 or not (0 <= at[0] < out.width and 0 <= at[1] < out.height):
                continue
            new, old = TONES.index(c[:3]), out.getpixel(at)
            if old[3] == 0 or row.index(old) < new:
                out.putpixel(at, row[new])


W, H = 14, 22
out = Image.new("RGBA", (W * 8, H * len(ROWS)))
for r in range(len(ROWS)):
    for i in range(8):
        cell = Image.new("RGBA", (W, H))
        laid(cell, "f1:%d" % i, W // 2, H, r)
        out.paste(cell, (i * W, r * H))
out.save(os.path.join(G, "burn_small.png"), optimize=True)

W, H = 28, 34
out = Image.new("RGBA", (W * 8, H * len(ROWS)))
for r in range(len(ROWS)):
    for i in range(8):
        cell = Image.new("RGBA", (W, H))
        # (the tall one, a middling one leaning off it, a low one on its other side; each at its own beat, and the low one is now and then not there)
        laid(cell, "f1:%d" % ((i + 3) % 8), 19, H - 1 - (i % 4 == 1), r)
        if i not in (2, 6):
            laid(cell, "f0:%d" % ((i * 3 + 1) % 8), 5, H - 2, r)
        laid(cell, "f2:%d" % i, 12, H, r)
        out.paste(cell, (i * W, r * H))
out.save(os.path.join(G, "burn_large.png"), optimize=True)
