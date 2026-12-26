#!/usr/bin/env python3
"""THE CARVED RUNES INTO THE GAME (godot/scripts/runes_carved.gd). First: node --import tsx tools/runes_carved_page.ts <raw> 36,48,60,144; then
  python3 tools/runes_carved_bake.py <raw>    -> godot/assets/words/runes_carved_<size>.png, runes_carved.json (word: its column and row, the same on every sheet)"""
import glob, json, os, struct, sys
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "godot", "assets", "words")
C = 24; keys = sorted(os.path.basename(f)[:-5] for f in glob.glob(sys.argv[1] + "/48/*.rgba"))
at = {k: [i % C, i // C] for i, k in enumerate(keys)}
for n in (36, 48, 60, 144):
    im = Image.new("RGBA", (min(C, len(keys)) * (n + 1), ((len(keys) - 1) // C + 1) * (n + 1)))
    for k, (x, y) in at.items():
        b = open(f"{sys.argv[1]}/{n}/{k}.rgba", "rb").read(); w, h = struct.unpack("II", b[:8]); assert (w, h) == (n, n); im.paste(Image.frombytes("RGBA", (w, h), b[8:]), (x * (n + 1), y * (n + 1)))
    im.save(f"{R}/runes_carved_{n}.png", optimize=True); print(n, im.size, os.path.getsize(f"{R}/runes_carved_{n}.png"))
json.dump(at, open(R + "/runes_carved.json", "w"), separators=(",", ":"))
