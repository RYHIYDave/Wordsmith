#!/usr/bin/env python3
"""A BATCH OF THE THINGS PAINTED ANEW, in the bag's own slots: at one times (39 dots in a slot of 40, 54 in one of 56) and three times.
  python3 tools/items_anew_sheet.py <raw> <out.png> <key,key,...|all> [columns]      (raw: tools/items_anew_page.ts)"""
import glob, os, struct, sys
from PIL import Image, ImageDraw, ImageFont
raw, out, want = sys.argv[1:4]; cols = int(sys.argv[4]) if len(sys.argv) > 4 else 12
def pic(box, k):
    b = open(f"{raw}/{box}/{k}.rgba", "rb").read(); w, h = struct.unpack("II", b[:8]); return Image.frombytes("RGBA", (w, h), b[8:])
have = [os.path.basename(f)[:-5] for f in glob.glob(raw + "/39/*.rgba")]
keys = []
for w in (sorted(have) if want == "all" else want.split(",")): keys += [w] if w in have else [f"u:{w}"] if f"u:{w}" in have else sorted(k for k in have if k.startswith(w + ":"))
FR = {"0": "#8c8ab0", "1": "#6888f8", "2": "#f8d858", "3": "#f08030", "u": "#f08030"}
frame = lambda k: FR["u"] if k.startswith("u:") else "#5a5690" if k.split(":")[0] in ("gold", "trap", "quest", "card", "crest") else FR.get(k[-1], "#5a5690")
W, one = cols * 128 + 16, (cols * 128) // 42
r1 = (len(keys) - 1) // one + 1; two = (cols * 128) // 58; r2 = (len(keys) - 1) // two + 1; r3 = (len(keys) - 1) // cols + 1
im = Image.new("RGB", (W, 16 + r1 * 42 + 10 + r2 * 58 + 10 + r3 * 142), "#1b1848"); d = ImageDraw.Draw(im); f = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 11)
def slot(x, y, n, k, p, z=1):
    d.rectangle([x, y, x + n * z - 1, y + n * z - 1], fill="#15123a", outline=frame(k), width=z)
    p = p.resize((p.width * z, p.height * z), 0); im.paste(p, (x + (n * z - p.width) // 2, y + (n * z - p.height) // 2), p)
y = 8
for i, k in enumerate(keys): slot(8 + i % one * 42, y + i // one * 42, 40, k, pic(39, k))
y += r1 * 42 + 10
for i, k in enumerate(keys): slot(8 + i % two * 58, y + i // two * 58, 56, k, pic(54, k))
y += r2 * 58 + 10
for i, k in enumerate(keys):
    x, Y = 8 + i % cols * 128, y + i // cols * 142; slot(x, Y, 40, k, pic(39, k), 3); d.text((x + 2, Y + 122), k, font=f, fill="#e8e4ff")
im.save(out); print(out, im.size, len(keys), "largest", max(max(pic(39, k).size) for k in keys), max(max(pic(54, k).size) for k in keys))
