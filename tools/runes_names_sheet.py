#!/usr/bin/env python3
"""THE NEW MELDS' PICTURES ON A SHEET, each at 144 dots and at 24 (as large as it lies on the ground), its name under it:
python3 tools/runes_names_sheet.py <raw folder of tools/runes_carved_page.ts> <out.png> <columns> <times> <word,word,...> [older,older]"""
import json, os, sys
from PIL import Image
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "godot", "assets"); raw, out, cols, z, ks = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), sys.argv[5].split(",")
old = sys.argv[6].split(",") if len(sys.argv) > 6 else []; ks = ks + old
kit, KIT = Image.open(A + "/menus/kit.png").convert("RGBA"), json.load(open(A + "/menus/kit.json")); F = KIT["fonts"]["2"]
def rune(k, n): return Image.frombytes("RGBA", (n, n), open(f"{raw}/{n}/{k}.rgba", "rb").read()[8:])
def wide(s): return sum(F["glyphs"][str(ord(c))][2] + 2 for c in s) - 2
def text(im, x, y, s, c):
    for ch in s:
        g = F["glyphs"][str(ord(ch))]
        if g[1]: p = kit.crop((int(g[0]), int(F["y"] + g[3]), int(g[0] + g[1]), int(F["y"] + g[3] + F["h"]))); im.paste(Image.new("RGB", p.size, c), (int(x), int(y)), p.getchannel("A"))
        x += g[2] + 2
N = {}
for f in ("words", "melds52", "class_melds", "class_words", "hero_melds"):
    for part in json.load(open(f"{A}/words/{f}.json")).items():
        if part[0] in ("words", "extra"): N.update({k: v["name"] for k, v in part[1].items() if isinstance(v, dict) and "name" in v})
big = 144 if os.path.isdir(raw + "/144") and "small" not in sys.argv else 72
CW, CH = big + 44, big + 34; rows = (len(ks) - 1) // cols + 1; im = Image.new("RGB", (cols * CW + 12, rows * CH + 12), "#16143f")
for i, k in enumerate(ks):
    x, y = 12 + i % cols * CW, 12 + i // cols * CH; p = rune(k, big); im.paste(p, (x, y), p); q = rune(k, 24); im.paste(q, (x + big + 6, y + big - 24), q)
    s = N.get(k, k).upper(); text(im, x + max(0, (big - wide(s)) // 2), y + big + 8, s, "#8f8ab8" if k in old else "#e8e0ff")
im = im.resize((im.width * z, im.height * z), 0) if z > 1 else im; im.save(out, optimize=True); print(im.size)
