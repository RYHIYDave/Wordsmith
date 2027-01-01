#!/usr/bin/env python3
"""A FEW RUNES MORE INTO THE GAME, every other left as it lies (tools/runes_carved_bake.py lays them all anew): node --import tsx tools/runes_carved_page.ts <raw>
24,36,48,60,72,96,144 <word,word>; then  python3 tools/runes_carved_add.py <raw>  (a word that is there already is painted over in its place)."""
import glob, json, os, struct, sys, zlib
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "godot", "assets", "words"); raw, C = sys.argv[1], 40
def dots(n, k): b = open(f"{raw}/{n}/{k}.rgba", "rb").read(); assert struct.unpack("II", b[:8]) == (n, n); return b[8:]
T = json.load(open(R + "/runes_carved.json")); old = open(R + "/runes_carved.bin", "rb").read(); im = Image.open(R + "/runes_carved_24.png").convert("RGBA")
new = sorted(os.path.basename(f)[:-5] for f in glob.glob(raw + "/24/*.rgba"))
for k in new:
    i = T["small"][k][0] + T["small"][k][1] * C if k in T["small"] else len(T["small"]); T["small"][k] = [i % C, i // C]
    if (i // C + 1) * 25 > im.height: im2 = Image.new("RGBA", (im.width, (i // C + 1) * 25)); im2.paste(im, (0, 0)); im = im2
    im.paste(Image.frombytes("RGBA", (24, 24), dots(24, k)), (i % C * 25, i // C * 25))
im.save(R + "/runes_carved_24.png", optimize=True)
at, all_ = {}, bytearray()
for k in T["small"]:
    at[k] = []
    for j, n in enumerate(T["sizes"]):
        b = zlib.compress(dots(n, k), 9) if k in new else old[T["at"][k][j * 2]:T["at"][k][j * 2] + T["at"][k][j * 2 + 1]]
        at[k] += [len(all_), len(b)]; all_ += b
open(R + "/runes_carved.bin", "wb").write(all_)
json.dump({"sizes": T["sizes"], "small": T["small"], "at": at}, open(R + "/runes_carved.json", "w"), separators=(",", ":")); print(len(at), "runes", im.size, len(all_) // 1024, "KB packed")
