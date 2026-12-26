#!/usr/bin/env python3
"""Two states of the game side by side, a level and its boss each: sheet.py <dir before> <dir after> <out.jpg> [names: 3_furnace,7_ledge ...]
(the pictures of run.sh with PAINT=1 CHECK="--only=nothingold --portalrun=1 --spec=@s --lists=1 --pics=1": the same visit's number, so the same floor)"""
import glob, os, sys
from PIL import Image, ImageDraw
a, b, out = sys.argv[1:4]
names = sys.argv[4].split(",") if len(sys.argv) > 4 else sorted({os.path.basename(f)[:-9] for f in glob.glob(a + "/*_boss.jpg")}, key=lambda n: int(n.split("_")[0]))
W, H, T = 633, 292, 22
per = 2
rows = (len(names) + per - 1) // per
S = Image.new("RGB", (per * (2 * W + 12), rows * (H + T)), "#14121c")
D = ImageDraw.Draw(S)
for i, n in enumerate(names):
    x, y = (i % per) * (2 * W + 12), (i // per) * (H + T)
    for j, (d, w) in enumerate([(a, "before"), (b, "after")]):
        f = "%s/%s_boss.jpg" % (d, n)
        if os.path.exists(f):
            S.paste(Image.open(f).convert("RGB").resize((W, H), Image.LANCZOS), (x + j * (W + 4), y + T))
        D.text((x + j * (W + 4) + 6, y + 5), "%s, %s" % (n.replace("_", " "), w), fill="#e8e0f0")
S.save(out, quality=88)
print(out, S.size, len(names))
