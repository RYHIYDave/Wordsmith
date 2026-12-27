#!/usr/bin/env python3
"""THE DEMON AS A PHONE SHOWS HIM, one times: floors 3, 5 and 8, today beside new, his ring small and at its widest.
  python3 tools/demon_anew_phone.py <the snapshots of check_demon_hero.gd --part=anew> <out.png>"""
import sys
from PIL import Image, ImageDraw, ImageFont
d, out = sys.argv[1:3]
W, H = 760, 560
font = ImageFont.load_default(34)
sheet = Image.new("RGB", (4 * W + 30, 3 * H), (20, 18, 30))
for r, f in enumerate((3, 5, 8)):
    for c, (what, who) in enumerate((("least", "today"), ("least", "new"), ("hot", "today"), ("hot", "new"))):
        p = Image.open(f"{d}/f{f}_{who}_{what}.png").convert("RGB")
        x, y = p.width // 2 - W // 2, p.height // 2 - H // 2 - 60
        sheet.paste(p.crop((x, y, x + W, y + H)), (c * W + (30 if c > 1 else 0), r * H))
        ImageDraw.Draw(sheet).text((c * W + (30 if c > 1 else 0) + 14, r * H + 10), f"{who.upper()}, floor {f}", font=font, fill=(255, 255, 255), stroke_width=3, stroke_fill=(0, 0, 0))
sheet.save(out, optimize=True)
