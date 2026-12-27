#!/usr/bin/env python3
"""THE WARRIOR DRAWN ANEW: the page NOW | NEW, landscape (2556 x 1179), one scale for both halves, each figure on its soft shade.
   npx tsx tools/first/warrior_now.ts <cuts> > <cuts>/floor.txt;  npx tsx tools/first/warrior_cuts.ts <cuts> >> <cuts>/floor.txt;  python3 -I tools/first/warrior_page.py <cuts> <out.jpg>"""
import re, sys
from PIL import Image, ImageDraw, ImageFilter, ImageFont
cuts, out = sys.argv[1:3]
foot = {m[0]: (int(m[1]), int(m[2])) for m in re.findall(r'(\w+)\.png \d+ \d+ floor (-?\d+) (-?\d+)', open(cuts + '/floor.txt').read())}
W, H, K = 2556, 1179, 4
page = Image.new('RGB', (W, H), (74, 72, 84)); ImageDraw.Draw(page).rectangle((W // 2, 0, W, H), fill=(82, 80, 93))
ROWS = [(530, [('stand_frontL', 230), ('stand_front', 730), ('stand_backL', 1060)]), (1085, [('run_frontL', 190), ('run_sideL', 560), ('stand_sideL' if 'new_town_frontL' not in foot else 'town_frontL', 960)])]
for half, who in ((0, 'now'), (1, 'new')):
    for y, row in ROWS:
        for name, x in row:
            n = f'{who}_{name}'; im = Image.open(f'{cuts}/{n}.png').convert('RGBA'); fx, fy = foot[n]; X = half * W // 2 + x; wide = (27 if who == 'new' else 21) * K
            sh = Image.new('L', (W, H), 0); ImageDraw.Draw(sh).ellipse((X - wide, y - wide // 2, X + wide, y + wide // 2), fill=150)
            page.paste((30, 26, 44), (0, 0), sh.filter(ImageFilter.GaussianBlur(9)))
            im = im.resize((im.width * K, im.height * K), 0); page.paste(im, (X - fx * K, y - fy * K), im)
f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 84)
for half, t in ((0, 'NOW'), (1, 'NEW')): ImageDraw.Draw(page).text((half * W // 2 + 40, 26), t, font=f, fill=(240, 236, 226))
page.save(out, quality=94); print(page.size, out)
