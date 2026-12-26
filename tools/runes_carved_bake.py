#!/usr/bin/env python3
"""THE CARVED RUNES INTO THE GAME (godot/scripts/runes_carved.gd). First, four at once (two minutes): node --import tsx tools/runes_carved_page.ts <raw>
24,36,48,60,72,96,144 0/4 (to 3/4); then
  python3 tools/runes_carved_bake.py <raw>    -> godot/assets/words/
     runes_carved_24.png    the smallest, forty in a row: laid under the shared sheets (the ground, the monsters' marks, the notices)
     runes_carved.bin       every other size, each picture packed by itself: only what is shown is ever opened
     runes_carved.json      {"small": {word: [column, row]}, "at": {word: [where, how long, for each of "sizes"]}}"""
import glob, json, os, struct, sys, zlib
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "godot", "assets", "words"); raw, C = sys.argv[1], 40; SIZES = (36, 48, 60, 72, 96, 144)
keys = sorted(os.path.basename(f)[:-5] for f in glob.glob(raw + "/24/*.rgba"))
def dots(n, k): b = open(f"{raw}/{n}/{k}.rgba", "rb").read(); assert struct.unpack("II", b[:8]) == (n, n); return b[8:]
small = {k: [i % C, i // C] for i, k in enumerate(keys)}; im = Image.new("RGBA", (C * 25, ((len(keys) - 1) // C + 1) * 25))
for k, (x, y) in small.items(): im.paste(Image.frombytes("RGBA", (24, 24), dots(24, k)), (x * 25, y * 25))
im.save(R + "/runes_carved_24.png", optimize=True)
at, all_ = {}, bytearray()
for k in keys:
    at[k] = []
    for n in SIZES: b = zlib.compress(dots(n, k), 9); at[k] += [len(all_), len(b)]; all_ += b
open(R + "/runes_carved.bin", "wb").write(all_)
json.dump({"sizes": SIZES, "small": small, "at": at}, open(R + "/runes_carved.json", "w"), separators=(",", ":")); print(len(keys), "runes", im.size, len(all_) // 1024, "KB packed")
