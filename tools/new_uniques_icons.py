#!/usr/bin/env python3
"""THE PICTURES OF THE NEW UNIQUES, INTO THE GAME (godot/scripts/heroes/new_uniques.gd): tools/new_uniques_icons.ts first, then
  python3 tools/new_uniques_icons.py <raw dir> [<sheet.png> to look at]   -> godot/assets/loot/new_uniques.png: a row of 40 dots a slot, under it a row of 56."""
import json, os, struct, sys
from PIL import Image, ImageDraw, ImageFont
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "godot")
d = sys.argv[1]
ids = json.load(open(d + "/order.json"))
def raw(k, box):
    b = open(f"{d}/{k}.{box}.rgba", "rb").read(); w, h = struct.unpack("II", b[:8]); return Image.frombytes("RGBA", (w, h), b[8:])
out = Image.new("RGBA", (56 * len(ids), 96))
for i, k in enumerate(ids):
    for box, side, y in ((39, 40, 0), (54, 56, 40)):
        im = raw(k, box); out.alpha_composite(im, (i * side + (side - im.width) // 2, y + (side - im.height) // 2))
out.save(R + "/assets/loot/" + os.environ.get("OUT", "new_uniques.png"))
if len(sys.argv) > 2:
    # (the sheet to look at: each large, its name under it, beside today's of its kind for its level)
    names = json.loads(os.environ.get("NAMES", "{}")); want = [k for k in ids if not names or k in names]
    z = 4; w, h = 56 * z + 40, 56 * z + 70; cols = int(os.environ.get('COLS', 4)); rows = -(-len(want) // cols)
    S = Image.new("RGB", (cols * w + 40, rows * h + 30), "#15121f"); D = ImageDraw.Draw(S); F = ImageFont.truetype(R + "/fonts/" + os.environ["FONT"], 26) if "FONT" in os.environ else ImageFont.load_default(24)
    for n, k in enumerate(want):
        x, y = 20 + (n % cols) * w + 20, 20 + (n // cols) * h; i = ids.index(k)
        D.rectangle([x - 4, y - 4, x + 56 * z + 3, y + 56 * z + 3], fill="#221d33", outline="#3d3557", width=3)
        big = out.crop((i * 56, 40, i * 56 + 56, 96)).resize((56 * z, 56 * z), 0); S.paste(big, (x, y), big)
        t = names.get(k, k); D.text((x + 28 * z - D.textlength(t, F) / 2, y + 56 * z + 10), t, font=F, fill="#f2e6cc")
    S.save(sys.argv[2])
