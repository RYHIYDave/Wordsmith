#!/usr/bin/env python3
"""ALL THE NEW MELDS ON ONE SHEET, as large as the bag shows them (48 dots), their names under them, out of the game's own file: python3 tools/runes_names_all.py <out.png>"""
import json, os, sys, zlib
from PIL import Image
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "godot", "assets"); W = A + "/words/"
T, H, raw = json.load(open(W + "runes_carved.json")), json.load(open(W + "hero_melds.json")), open(W + "runes_carved.bin", "rb").read(); j = T["sizes"].index(48) * 2
def rune(k): o, n = T["at"][k][j:j + 2]; return Image.frombytes("RGBA", (48, 48), zlib.decompress(raw[o:o + n]))
kit, KIT = Image.open(A + "/menus/kit.png").convert("RGBA"), json.load(open(A + "/menus/kit.json")); F = KIT["fonts"]["2"]
def wide(s): return sum(F["glyphs"][str(ord(c))][2] + 2 for c in s) - 2
def text(im, x, y, s, c):
    for ch in s:
        g = F["glyphs"][str(ord(ch))]
        if g[1]: p = kit.crop((int(g[0]), int(F["y"] + g[3]), int(g[0] + g[1]), int(F["y"] + g[3] + F["h"]))); im.paste(Image.new("RGB", p.size, c), (int(x), int(y)), p.getchannel("A"))
        x += g[2] + 2
COL, CW, CH = 14, 158, 86; ks = H["order"]; im = Image.new("RGB", (COL * CW + 16, ((len(ks) - 1) // COL + 1) * CH + 16), "#16143f")
for i, k in enumerate(ks):
    x, y = 8 + i % COL * CW, 10 + i // COL * CH; p = rune(k); im.paste(p, (x + (CW - 48) // 2, y), p); s = H["words"][k]["name"].upper()
    ls = [s] if wide(s) <= CW - 2 else s.replace("-", "- ").split(" ", 1)
    for n, l in enumerate(ls): text(im, x + (CW - wide(l)) // 2, y + 52 + n * 15, l, "#d8d0f0")
im.save(sys.argv[1], optimize=True); print(im.size, len(ks))
