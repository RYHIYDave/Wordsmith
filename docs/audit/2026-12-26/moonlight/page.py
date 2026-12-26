#!/usr/bin/env python3
"""THE PAGE: now and new from the same place, the new one once larger, the fight's darkest and lightest moment. page.py <now.png> <new.png> <new2.png> <dark.png> <light.png> <out.jpg>"""
import sys
from PIL import Image, ImageDraw, ImageFont
now, new, two, dark, light, out = sys.argv[1:7]
F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
W, G = 1266 * 2 + 30, 30
def pic(p, w):
    i = Image.open(p).convert('RGB'); return i.resize((w, round(i.height * w / i.width)), Image.LANCZOS if w < i.width else Image.NEAREST)
rows = [[('NOW', pic(now, 1266)), ('NEW', pic(new, 1266))], [('NEW, LARGER', pic(two, W))], [('THE FIGHT, ITS DARKEST MOMENT', pic(dark, 1266)), ('THE FIGHT, ITS LIGHTEST MOMENT', pic(light, 1266))]]
H = sum(r[0][1].height + 60 for r in rows) + G
o = Image.new('RGB', (W, H), (14, 14, 26)); d = ImageDraw.Draw(o); y = 0
for r in rows:
    x = 0
    for t, i in r:
        d.text((x + 10, y + 12), t, font=F(30), fill=(214, 222, 240)); o.paste(i, (x, y + 56)); x += i.width + 30
    y += r[0][1].height + 60
o.save(out, quality=90); print(out, o.size)
