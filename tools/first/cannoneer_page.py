#!/usr/bin/env python3
"""THE CANNONEER DRAWN ANEW: the page NOW | NEW, landscape, one scale for both halves, each figure on its soft shade.
   npx tsx tools/first/cannoneer_cuts.ts <cuts> now:... new:... | tee <cuts>/floor.txt;   python3 -I tools/first/cannoneer_page.py <cuts> <out.jpg>"""
import sys, re
from PIL import Image, ImageDraw, ImageFilter, ImageFont
cuts, out = sys.argv[1:3]
foot = {m[0]: (int(m[1]), int(m[2])) for m in re.findall(r'([a-z0-9_A-Z]+)\.png \d+ \d+ floor (-?\d+) (-?\d+)', open(cuts + '/floor.txt').read())}
W, H, K = 2556, 1179, 4
page = Image.new('RGB', (W, H), (74, 72, 84))
dr = ImageDraw.Draw(page)
dr.rectangle((W // 2, 0, W, H), fill=(82, 80, 93))
ROWS = [(520, [('stand_frontL_0', 270), ('stand_front_0', 700), ('stand_backL_0', 1070)]), (1070, [('run_frontL_0', 270), ('run_sideL_0', 700), ('town_stand_frontL_0', 1070)])]
for half, who in ((0, 'now'), (1, 'new')):
    for y, row in ROWS:
        for name, x in row:
            n = f'{who}_{name}'; im = Image.open(f'{cuts}/{n}.png').convert('RGBA'); fx, fy = foot[n]
            X, Y = half * W // 2 + x, y
            wide = (30 if who == 'new' else 21) * K
            sh = Image.new('L', (W, H), 0); ImageDraw.Draw(sh).ellipse((X - wide, Y - wide // 2, X + wide, Y + wide // 2), fill=150)
            page.paste((30, 26, 44), (0, 0), sh.filter(ImageFilter.GaussianBlur(9)))
            im = im.resize((im.width * K, im.height * K), Image.NEAREST)
            page.paste(im, (X - fx * K, Y - fy * K), im)
f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 84)
for half, t in ((0, 'NOW'), (1, 'NEW')):
    ImageDraw.Draw(page).text((half * W // 2 + 40, 26), t, font=f, fill=(240, 236, 226))
page.save(out, quality=94)
