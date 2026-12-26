#!/usr/bin/env python3
"""THE PAGE OF THE CARVED RUNES: python3 tools/runes_carved_board.py <folder with now.png, new.png> <out.png>
The bag's half of the gear screen, NOW and NEW, each dot twice as large, never smoothed; under them the runes four times as large with items of the live game beside
them, both from the game's own sheets. (The pictures: --only=runescarved, check_runes_carved.gd.)"""
import json, os, sys
from PIL import Image
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "godot", "assets")
kit, KIT = Image.open(A + "/menus/kit.png").convert("RGBA"), json.load(open(A + "/menus/kit.json"))
def text(im, x, y, s, n, c, k=1):
    f = KIT["fonts"][str(n)]
    for ch in s:
        g = f["glyphs"][str(ord(ch))]
        if g[1]:
            p = kit.crop((int(g[0]), int(f["y"] + g[3]), int(g[0] + g[1]), int(f["y"] + g[3] + f["h"]))); p = p.resize((p.width * k, p.height * k), 0); im.paste(Image.new("RGB", p.size, c), (int(x), y), p.getchannel("A"))
        x += (g[2] + n) * k
src, out = sys.argv[1:3]; W, H, BAR, CELL = 633, 584, 104, 232
sheet, at = Image.open(A + "/words/runes_carved_48.png").convert("RGBA"), json.load(open(A + "/words/runes_carved.json"))
big, ab = Image.open(A + "/loot/items_large.png").convert("RGBA"), json.load(open(A + "/loot/items_large.json"))
rune = lambda k: sheet.crop((at[k][0] * 49, at[k][1] * 49, at[k][0] * 49 + 48, at[k][1] * 49 + 48))
item = lambda k: big.crop((ab[k][0], ab[k][1], ab[k][0] + ab[k][2], ab[k][1] + ab[k][3]))
im = Image.new("RGB", (2 * W, 2 * (BAR + 2 * H) + 2 * CELL + 40), "#0b0a20"); y = 0
for k, c in (("now", "#a6a2e4"), ("new", "#7af8f0")):
    text(im, 40, y + 20, k.upper(), 5, c, 2); im.paste(Image.open(f"{src}/{k}.png").convert("RGB").crop((1266 - W, 0, 1266, H)).resize((2 * W, 2 * H), 0), (0, y + BAR)); y += BAR + 2 * H
y += 20
for row in (["power", "fire", "frost", "lightning", "helm:2", "ring:0"], ["poison", "swift", "eruption", "thunder", "greatsword:2", "amulet:1"]):
    for i, k in enumerate(row):
        p = item(k) if ":" in k else rune(k); p = p.resize((p.width * 4, p.height * 4), 0); im.paste(p, (round((i + 0.5) * 2 * W / 6 - p.width / 2), y + (CELL - p.height) // 2), p)
    y += CELL
os.makedirs(os.path.dirname(out) or ".", exist_ok=True); im.save(out, optimize=True); print(im.size, os.path.getsize(out))
