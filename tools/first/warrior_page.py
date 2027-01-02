#!/usr/bin/env python3
"""THE WARRIOR DRAWN ANEW: the page NOW | NEW, landscape (2556 x 1179), as large as four of him fit (six dots to one), one scale for both halves: standing from the front right and from behind,
running from the side, in town; each figure on its soft shade, the figures of a row evenly apart.
   npx tsx tools/first/warrior_now.ts <cuts> > <cuts>/floor.txt;  npx tsx tools/first/warrior_cuts.ts <cuts> stand:front:0,stand:backL:6,run:sideL:6,town:frontL:60 >> <cuts>/floor.txt;
   python3 -I tools/first/warrior_page.py <cuts> <out.jpg>"""
import re, sys
from PIL import Image, ImageDraw, ImageFilter, ImageFont
cuts, out = sys.argv[1:3]
foot = {m[0]: (int(m[1]), int(m[2])) for m in re.findall(r'(\w+)\.png \d+ \d+ floor (-?\d+) (-?\d+)', open(cuts + '/floor.txt').read())}
# (where the new half begins: his scarf is as long as he is, it needs the room)
W, H, K, MID = 2556, 1179, 6, 950
page = Image.new('RGB', (W, H), (74, 72, 84)); ImageDraw.Draw(page).rectangle((MID, 0, W, H), fill=(82, 80, 93))
ROWS = [(486, ['stand_front', 'stand_backL']), (1072, ['run_sideL', 'town_frontL'])]
f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 76)
for x0, x1, who in ((0, MID, 'now'), (MID, W, 'new')):
    for y, row in ROWS:
        ims = [Image.open(f'{cuts}/{who}_{name}.png').convert('RGBA') for name in row]
        gap = (x1 - x0 - sum(i.width for i in ims) * K) / (len(ims) + 1); x = x0 + gap; at = []
        for name, im in zip(row, ims):
            fx, fy = foot[f'{who}_{name}']; X = round(x) + fx * K; at.append(X); wide = (27 if who == 'new' else 21) * K
            sh = Image.new('L', (W, H), 0); ImageDraw.Draw(sh).ellipse((X - wide, y - wide // 2, X + wide, y + wide // 2), fill=150)
            page.paste((30, 26, 44), (0, 0), sh.filter(ImageFilter.GaussianBlur(12)))
            big = im.resize((im.width * K, im.height * K), 0); page.paste(big, (round(x), y - fy * K), big); x += im.width * K + gap
        # (its name at the top, between the two heads)
        if y == ROWS[0][0]: ImageDraw.Draw(page).text((sum(at) // 2 + (20 if who == 'new' else 0), 14), who.upper(), font=f, fill=(240, 236, 226), anchor='ma')
page.save(out, quality=94); print(page.size, out)
