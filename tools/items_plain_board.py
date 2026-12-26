#!/usr/bin/env python3
"""THE PAGE OF THE PLAINER THINGS AND THE CUT RUNES: python3 tools/items_plain_board.py <now.png> <new.png> <out folder>
The gear screen now and new, each the phone's own 1266 x 584, and under them in one row, every one at three dots to one (the hero's on his stand): a hero, two
monsters, five things, five runes, taken from the game's own sheets. -> page.png, page_twice.png (each dot twice as large, never smoothed)."""
import json, os, sys
from PIL import Image
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "godot", "assets")
now, new, out = sys.argv[1:4]; NIGHT, STRIP = "#16143f", "#211f4c"
kit, KIT = Image.open(A + "/menus/kit.png").convert("RGBA"), json.load(open(A + "/menus/kit.json"))
def text(im, x, y, s, n, c):
    f = KIT["fonts"][str(n)]
    for ch in s:
        g = f["glyphs"][str(ord(ch))]
        if g[1]:
            p = kit.crop((int(g[0]), int(f["y"] + g[3]), int(g[0] + g[1]), int(f["y"] + g[3] + f["h"]))); im.paste(Image.new("RGB", p.size, c), (int(x), y), p.getchannel("A"))
        x += g[2] + n
def figure(path, i, pal=None):
    """One picture of a figure's sheet at its own dots; where the sheet is numbers, in the colours that go with it."""
    d = json.load(open(f"{A}/{path}.json")); f = d["frames"][i]; q = d["parts"][f[5]]
    im = Image.open(f"{A}/{os.path.dirname(path)}/{d['sheets'][f[0]]}").crop((f[1], f[2], f[1] + f[3], f[2] + f[4]))
    if pal:
        P = Image.open(f"{A}/{pal}").convert("RGBA"); im = im.convert("L"); o = Image.new("RGBA", im.size); o.putdata([P.getpixel((v, 0)) for v in im.tobytes()]); im = o
    return im.convert("RGBA"), q["ay"] * q["density"]
sheet, at = Image.open(A + "/loot/items_plain.png"), json.load(open(A + "/loot/items_plain.json"))
thing = lambda k: sheet.crop((at[k][0], at[k][1], at[k][0] + 18, at[k][1] + 18))
W, H, BAR, ROW = 1266, 584, 46, 262
im = Image.new("RGB", (W, 2 * (BAR + H) + BAR + ROW), NIGHT)
for i, (name, f, c) in enumerate([("NOW", now, "#a6a2e4"), ("NEW", new, "#7af8f0")]):
    y = i * (BAR + H); text(im, 40, y + 12, name, 3, c); im.paste(Image.open(f).convert("RGB").crop((0, 0, W, H)), (0, y + BAR))
y = 2 * (BAR + H); text(im, 40, y + 12, "ONE BRUSH", 3, "#7af8f0"); im.paste(STRIP, (0, y + BAR, W, y + BAR + ROW))
x, foot = 26, y + BAR + 214
for path, i, pal in (("heroes/warrior-anew", 0, None), ("dead/dead_skeleton_0", 0, "dead/pal.png"), ("cult/cult_cultist0", 0, "cult/cult_cultist0-pal.png")):
    if path.startswith("heroes"): d = json.load(open(f"{A}/{path}.json")); i = 5 * max(1, len(d["frames"]) // 22)
    p, ay = figure(path, i, pal); p = p.resize((p.width * 3, p.height * 3), 0)
    for j in range(-4, 5): h = round((1 - (j / 4.6) ** 2) ** 0.5 * p.width / 6) * 3; im.paste("#0d0b28", (x + p.width // 2 - h, foot - 6 + j * 3, x + p.width // 2 + h, foot - 3 + j * 3))
    im.paste(p, (x, round(foot - ay * 3)), p); x += p.width + 14
print("figures end at", x)
KS = ["greatsword:2", "helm:2", "battleaxe:0", "armor:0", "staff:2", "word:power", "word:fire", "word:frost", "word:poison", "word:eruption"]
step = (W - 24 - x) // len(KS) if (W - 24 - x) // len(KS) < 74 else 74
for i, k in enumerate(KS):
    p = thing(k).resize((54, 54), 0); im.paste(p, (x + 8 + i * step + (step - 54) // 2, foot - 100), p)
os.makedirs(out, exist_ok=True)
im.save(out + "/page.png", optimize=True); im.resize((W * 2, im.height * 2), 0).save(out + "/page_twice.png", optimize=True); print(im.size)
