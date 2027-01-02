#!/usr/bin/env python3
"""THE SMALL FLAME ON WHOEVER BURNS (godot/scripts/burn_marks.gd): the Demon's own small tongue (demon_fire.png, `f1`), eight pictures, each standing on its foot in the middle of a
cell of 14 x 22 dots, in three rows: warm, the cyan of the Demon and the Warlock, the green of fire and poison. Its heart is the brightest and no dot of it is white.
   python3 tools/burn_small.py"""
import json, os
from PIL import Image
G = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "godot", "assets", "heroes")
src = Image.open(os.path.join(G, "demon_fire.png")).convert("RGBA")
P = json.load(open(os.path.join(G, "demon_fire.json")))["pics"]
TONES = [(12, 106, 128), (34, 208, 224), (184, 255, 248), (255, 255, 255)]
ROWS = [["8a2a12", "d2581c", "f4932e", "ffd468"], ["0b5a70", "1796ac", "22d0e0", "9af4ee"], ["2f4d14", "5f8c20", "98c034", "deea78"]]
W, H = 14, 22
out = Image.new("RGBA", (W * 8, H * len(ROWS)))
for i in range(8):
    x, y, w, h = P["f1:%d" % i][:4]
    im = src.crop((x, y, x + w, y + h))
    for r, row in enumerate(ROWS):
        for a in range(w):
            for b in range(h):
                c = im.getpixel((a, b))
                if c[3] > 0:
                    k = row[TONES.index(c[:3])]
                    out.putpixel((i * W + (W - w) // 2 + a, r * H + H - h + b), tuple(int(k[j:j + 2], 16) for j in (0, 2, 4)) + (255,))
out.save(os.path.join(G, "burn_small.png"), optimize=True)
