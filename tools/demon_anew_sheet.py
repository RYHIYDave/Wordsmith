#!/usr/bin/env python3
"""THE DEMON PAINTED ANEW, one sheet: TODAY above, NEW below; his eight sides at six times, one at twelve (tools/demon_anew_pics.ts made the pictures).
  python3 tools/demon_anew_sheet.py <dir> <out.png>"""
import sys
from PIL import Image, ImageDraw, ImageFont
d, out = sys.argv[1:3]
BG = (38, 36, 52, 255)
W, H, Z = 176, 214, 6
font = ImageFont.load_default(64)
sheet = Image.new("RGBA", (4 * W * Z + W * 12 + 40, 2 * (2 * H * Z + 110)), BG)
for r, who in enumerate(("today", "new")):
    y0 = r * (2 * H * Z + 110)
    ImageDraw.Draw(sheet).text((30, y0 + 20), who.upper(), font=font, fill=(240, 240, 255, 255))
    for n in range(8):
        p = Image.open(f"{d}/{who}_{n:02d}.png").crop((180 - W // 2, 276 - H + 36, 180 + W // 2, 276 + 36))
        sheet.alpha_composite(p.resize((W * Z, H * Z), 0), (n % 4 * W * Z, y0 + 100 + n // 4 * H * Z))
        if n == 0:
            sheet.alpha_composite(p.resize((W * 12, H * 12), 0), (4 * W * Z + 40, y0 + 100))
sheet.convert("RGB").quantize(200).save(out, optimize=True)
print(sheet.size)
