#!/usr/bin/env python3
"""THE PLAINER THINGS AND THE CUT RUNES, INTO THE GAME (godot/scripts/items_plain.gd). First: node --import tsx tools/items_plain_page.ts <raw>; then
  python3 tools/items_plain_bake.py <raw>      -> godot/assets/loot/items_plain.png, .json (key: its place; each eighteen dots square)"""
import glob, json, os, struct, sys
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "godot", "assets", "loot")
fs = sorted(glob.glob(sys.argv[1] + "/*.rgba")); N, C = 19, 16
im = Image.new("RGBA", (C * N, ((len(fs) - 1) // C + 1) * N)); at = {}
for i, f in enumerate(fs):
    b = open(f, "rb").read(); w, h = struct.unpack("II", b[:8]); assert (w, h) == (18, 18), f
    at[os.path.basename(f)[:-5]] = [i % C * N, i // C * N]; im.paste(Image.frombytes("RGBA", (w, h), b[8:]), (i % C * N, i // C * N))
im.save(R + "/items_plain.png", optimize=True); json.dump(at, open(R + "/items_plain.json", "w"), separators=(",", ":")); print(len(at), "pictures", im.size)
