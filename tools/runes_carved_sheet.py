#!/usr/bin/env python3
"""EVERY RUNE ON ONE SHEET, as the bag shows it, its name under it, by its groups: python3 tools/runes_carved_sheet.py <out.png> [times larger]
(from the game's own files: assets/words/runes_carved.bin, words.json, melds52.json, class_melds.json, class_words.json)"""
import json, os, re, sys, zlib
from PIL import Image
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "godot", "assets"); W = A + "/words/"
J = lambda p: json.load(open(W + p + ".json")); T, D, M, C, K = J("runes_carved"), J("words"), J("melds52"), J("class_melds"), J("class_words")
raw = open(W + "runes_carved.bin", "rb").read(); i48 = T["sizes"].index(48)
def rune(k): o, n = T["at"][k][i48 * 2:i48 * 2 + 2]; return Image.frombytes("RGBA", (48, 48), zlib.decompress(raw[o:o + n]))
kit, KIT = Image.open(A + "/menus/kit.png").convert("RGBA"), json.load(open(A + "/menus/kit.json")); F = KIT["fonts"]["2"]
def wide(s): return sum(F["glyphs"][str(ord(c))][2] + 2 for c in s) - 2
def text(im, x, y, s, c):
    for ch in s:
        g = F["glyphs"][str(ord(ch))]
        if g[1]: p = kit.crop((int(g[0]), int(F["y"] + g[3]), int(g[0] + g[1]), int(F["y"] + g[3] + F["h"]))); im.paste(Image.new("RGB", p.size, c), (int(x), int(y)), p.getchannel("A"))
        x += g[2] + 2
names = {k: v["name"] for d in (D["words"], K["words"], M["words"], M["extra"], C["words"]) for k, v in d.items()}
colour = {**{k: "#d8d0f0" for k in names}, **D.get("color", {}), **M["color"], **C["color"], **K["color"]}
own = [k for k in T["at"] if k in {**D["words"], **K["words"]} and k not in D.get("melds", {}).get("of", {}) and D["words"].get(k, K["words"].get(k, {})).get("kind") not in ("meld", "rank")]
rank = [k for k in T["at"] if k.endswith("2")]; own = [k for k in own if k not in rank]; meld = [k for k in T["at"] if k not in own and k not in rank]
low = 90; order = lambda ks: sorted(ks, key=lambda k: names[k].lower())
COL, CW, CH = 16, 124, 82; rows = [("WORDS", order(own)), ("SECOND RANK", order(rank)), ("MELDS, AND THE FIVE KEPT BESIDE THEM", order(meld))]
H = sum(34 + ((len(ks) - 1) // COL + 1) * CH for _, ks in rows) + 12; im = Image.new("RGB", (COL * CW + 16, H), "#16143f"); y = 8
def lift(h):
    v = [int(h[i:i + 2], 16) for i in (1, 3, 5)]; l = v[0] * .3 + v[1] * .59 + v[2] * .11
    return h if l > low else "#%02x%02x%02x" % tuple(min(255, int(q + (low - l) * 1.1)) for q in v)
for title, ks in rows:
    text(im, 12, y + 8, f"{title}: {len(ks)}", "#7af8f0"); y += 34
    for i, k in enumerate(ks):
        x, Y = 8 + i % COL * CW, y + i // COL * CH; p = rune(k); im.paste(p, (x + (CW - 48) // 2, Y), p)
        s = names[k].upper(); ls = [s] if wide(s) <= CW - 4 else s.split(" ", 1) if " " in s else [s]
        for j, l in enumerate(ls): text(im, x + (CW - min(wide(l), 200)) / 2, Y + 52 + j * 15, l, lift(colour.get(k, "#d8d0f0")))
    y += ((len(ks) - 1) // COL + 1) * CH
z = int(sys.argv[2]) if len(sys.argv) > 2 else 1; im = im.resize((im.width * z, im.height * z), 0) if z > 1 else im; im.save(sys.argv[1], optimize=True); print(im.size, len(own), len(rank), len(meld))
