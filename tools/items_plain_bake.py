#!/usr/bin/env python3
"""THE PLAINER THINGS AND THE CUT RUNES, BOTH CHOICES, INTO THE GAME (godot/scripts/items_plain.gd). First: node --import tsx tools/items_plain_page.ts <raw>; then
  python3 tools/items_plain_bake.py <raw>      -> godot/assets/loot/items_plain_18.png, _27.png and their .json (key: its place on the sheet)"""
import glob, json, os, struct, sys
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "godot", "assets", "loot")
for D in (18, 27):
    fs = sorted(glob.glob(f"{sys.argv[1]}/{D}/*.rgba")); N, C = D + 1, 12
    im = Image.new("RGBA", (C * N, ((len(fs) - 1) // C + 1) * N)); at = {}
    for i, f in enumerate(fs):
        b = open(f, "rb").read(); w, h = struct.unpack("II", b[:8]); assert (w, h) == (D, D), f
        at[os.path.basename(f)[:-5]] = [i % C * N, i // C * N]; im.paste(Image.frombytes("RGBA", (w, h), b[8:]), (i % C * N, i // C * N))
    im.save(f"{R}/items_plain_{D}.png", optimize=True); json.dump(at, open(f"{R}/items_plain_{D}.json", "w"), separators=(",", ":")); print(D, len(at), "pictures", im.size)
