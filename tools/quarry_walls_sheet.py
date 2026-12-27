#!/usr/bin/env python3
"""THE QUARRY'S WALLS, TODAY, ROUND AND CUT: two places side by side, three rows, then a corner of each four times enlarged.
   quarry_walls_sheet.py <today dir> <new dir> <cut dir> <out dir>   (the pictures of check_places.gd --at=43.5,96.5;66.8,33.5)"""
import shutil, sys
from PIL import Image, ImageDraw, ImageFont
today, new, cut, out = sys.argv[1:]
F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', n)
PL = ['43.5_96.5', '66.8_33.5']
ROWS = [(today, 'today', 'TODAY'), (new, 'new', 'NEW'), (cut, 'new', 'NEW WITH CUT WALLS')]
P = [[Image.open(f'{d}/at_{p}_{t}.png').convert('RGB') for p in PL] for d, t, _ in ROWS]
W, H = P[0][0].size
CORNER = [[(700, 300), (840, 60)], [(700, 300), (840, 60)], [(700, 300), (840, 60)]]  # (each 316 by 150)
cw, ch, z = 316, 150, 4
o = Image.new('RGB', (W * 2 + 12, (H + 40) * 3 + (ch * z + 40) * 3), (24, 20, 38)); d = ImageDraw.Draw(o)
for k in range(3):
    for i in range(2):
        x, y = i * (W + 12), k * (H + 40)
        d.text((x + 8, y + 5), ROWS[k][2], fill=(255, 226, 160), font=F(24)); o.paste(P[k][i], (x, y + 38))
        y = 3 * (H + 40) + k * (ch * z + 40); a, b = CORNER[k][i]
        d.text((x + 8, y + 5), ROWS[k][2] + ', a corner four times enlarged', fill=(255, 226, 160), font=F(24)); o.paste(P[k][i].crop((a, b, a + cw, b + ch)).resize((cw * z, ch * z), 0), (x, y + 38))
o.save(f'{out}/quarry_walls.png', optimize=True)
for i, n in enumerate('ab'):
    for k, dd in ((1, new), (2, cut)): shutil.copyfile(f'{dd}/at_{PL[i]}_new.png', f'{out}/quarry_walls_{n}{k}.png')
print(W, H, o.size)
