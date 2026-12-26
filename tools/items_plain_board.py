#!/usr/bin/env python3
"""THE PAGE OF THE TWO CHOICES: python3 tools/items_plain_board.py <folder with now.png, a.png, b.png> <out.png>
Three rows, NOW, A, B: the bag's half of the gear screen, each dot twice as large, never smoothed; under them the same three at the phone's true size, each new one
beside NOW. (The pictures: --only=itemsplain, check_items_plain.gd.)"""
import json, os, sys
from PIL import Image
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "godot", "assets", "menus")
kit, KIT = Image.open(A + "/kit.png").convert("RGBA"), json.load(open(A + "/kit.json"))
def text(im, x, y, s, n, c, k=1):
    f = KIT["fonts"][str(n)]
    for ch in s:
        g = f["glyphs"][str(ord(ch))]
        if g[1]:
            p = kit.crop((int(g[0]), int(f["y"] + g[3]), int(g[0] + g[1]), int(f["y"] + g[3] + f["h"]))); p = p.resize((p.width * k, p.height * k), 0); im.paste(Image.new("RGB", p.size, c), (int(x), y), p.getchannel("A"))
        x += (g[2] + n) * k
src, out = sys.argv[1:3]; W, H = 633, 584; BAR, LOW = 104, 60
half = {k: Image.open(f"{src}/{k}.png").convert("RGB").crop((1266 - W, 0, 1266, H)) for k in ("now", "a", "b")}
im = Image.new("RGB", (2 * W, 3 * (BAR + 2 * H) + 2 * (LOW + H)), "#0b0a20"); y = 0
for k, c in (("now", "#a6a2e4"), ("a", "#7af8f0"), ("b", "#ffe070")):
    text(im, 40, y + 20, k.upper(), 5, c, 2); im.paste(half[k].resize((2 * W, 2 * H), 0), (0, y + BAR)); y += BAR + 2 * H
for k, c in (("a", "#7af8f0"), ("b", "#ffe070")):
    text(im, 20, y + 18, "NOW", 3, "#a6a2e4"); text(im, W + 20, y + 18, k.upper(), 3, c); im.paste(half["now"], (0, y + LOW)); im.paste(half[k], (W, y + LOW)); y += LOW + H
im.save(out, optimize=True); print(im.size, os.path.getsize(out))
