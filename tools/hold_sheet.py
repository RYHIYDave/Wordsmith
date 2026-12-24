#!/usr/bin/env python3
"""THE HOLD LIST SEEN: tools/hold_sheet.py <dir> <out.jpg>: the pictures `--only=lineup --part=floor --who=held --shots=<dir>` left in <dir>/floor, the middle of each, four to a row."""
import glob, os, sys
from PIL import Image, ImageDraw, ImageFont
fs = sorted(glob.glob(sys.argv[1] + "/floor/*.png")); W, H, N, Z = 600, 440, 4, 1.5
page = Image.new("RGB", (W * N, H * ((len(fs) + N - 1) // N)), (20, 18, 28)); d = ImageDraw.Draw(page); f = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 22)
for i, p in enumerate(fs):
    im = Image.open(p).convert("RGB"); s = im.width / 1266 / Z
    c = im.crop((int(im.width / 2 - W / 2 * s / 1.0), int(im.height / 2 - H * 0.55 * s), int(im.width / 2 + W / 2 * s), int(im.height / 2 + H * 0.45 * s))).resize((W, H), Image.LANCZOS)
    x, y = W * (i % N), H * (i // N); page.paste(c, (x, y))
    fl, k = os.path.basename(p)[:-4].split("_", 1); t = "%s, floor %d" % (k, int(fl)); d.rectangle((x, y, x + 14 + d.textlength(t, f), y + 32), fill=(20, 18, 28)); d.text((x + 7, y + 3), t, (240, 236, 226), f)
page.save(sys.argv[2], quality=88); print(page.size, len(fs))
