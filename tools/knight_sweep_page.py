#!/usr/bin/env python3
"""THE KNIGHTS' SWEEP ON ONE PAGE: python3 tools/knight_sweep_page.py <stills folder of --only=knightsweep --part=sides> <x> <y> <out.jpg>
Above, the great moment from his eight sides, twice as large as the phone shows it; under it, the four moments of both looks and the cleave's two beside them, at one size."""
import sys
from PIL import Image, ImageDraw, ImageFont
src, cx, cy, out = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
f = ImageFont.load_default(26)
pic = lambda form, k, m: Image.open('%s/side_%d_%d_%d.png' % (src, form, k, m)).convert('RGB')
W, H = 390, 290
big = lambda im: im.crop((cx - W // 2, cy - 180, cx + W // 2, cy + 110)).resize((W * 2, H * 2), 0)
w, h = 330, 262
small = lambda im: im.crop((cx - w // 2, cy - 160, cx + w // 2, cy + 102))
TW = W * 8
rows = [(0, 0, 'he winds up'), (0, 1, 'the blade before him'), (0, 2, 'it runs on'), (0, 3, 'he catches it'), (1, 0, 'without his banner: he winds up'), (1, 1, 'the blade before him'), (1, 2, 'it runs on'), (1, 3, 'he catches it'), (0, 4, 'beside it the cleave: raised'), (0, 5, 'the cleave: down')]
sc = TW / (8 * w)
sh = round(h * sc)
page = Image.new('RGB', (TW, 60 + 2 * H * 2 + len(rows) * (sh + 34)), '#14121c')
d = ImageDraw.Draw(page)
d.text((16, 14), "The King's Knight: THE LOW SWEEP. The great moment from his eight sides, as the game shows it", fill='#e8e0d0', font=f)
for k in range(8):
    page.paste(big(pic(0, k, 1)), ((k % 4) * W * 2, 60 + (k // 4) * H * 2))
y = 60 + 4 * H
for form, m, name in rows:
    d.text((16, y + 2), name, fill='#c8b890', font=f)
    for k in range(8):
        page.paste(small(pic(form, k, m)).resize((round(w * sc), sh), 0), (round(k * w * sc), y + 34))
    y += sh + 34
page.save(out, quality=88)
print(page.size)
