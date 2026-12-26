#!/usr/bin/env python3
"""THE NECROMANCER, NUMBER TWO, PAINTED LIKE THE REST (src/art/heroes6/queen_painted.ts): her still laid out beside what she was and beside the others.
  npx tsx tools/heroes6_queen_painted.ts pictures <dir>                               old and new, each from eight sides, one dot a dot
  python3 tools/heroes6_queen_painted_page.py <dir of those> <out dir> [<prison.png> <gallery.png>]"""
import os, sys
import numpy as np
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import heroes6_raven_page as P
src, out, *game = sys.argv[1:]; os.makedirs(out, exist_ok=True)
AX, AY, BG = 120, 142, (100, 92, 100)
def her(how, side): return np.array(Image.open(os.path.join(src, f'{how}_{side}.png')).convert('RGBA'))
def cell(how, side, w, h, foot, dx=0): c = P.ground(w, h, BG); P.paste(c, her(how, side), w // 2 + dx - AX, h - foot - AY); return c
# what she was and what she is, from before and from behind, eight times
W, H = 88, 124
rows = [np.concatenate([cell(how, side, W, H, 14, dx) for side, dx in (('front', -10), ('back', -14))], 1) for how in ('old', 'new')]
can = P.big(np.concatenate(rows, 1), 8); head = Image.new('RGB', (can.width, 110), (28, 26, 36)); d = ImageDraw.Draw(head)
for i, t in enumerate(('2', '2, updated')): d.text((can.width // 4 + i * can.width // 2, 56), t, font=P.font(72), fill=(250, 238, 214), anchor='mm')
P.saved(P.stacked([head, can]), out, 'before_and_after.jpg')
# four sides, six times
P.saved(P.big(np.concatenate([cell('new', s, 92, 124, 14, dx) for s, dx in (('toward', 6), ('sideL', 16), ('back', -14), ('side', -16))], 1), 6), out, 'four_sides.jpg')
# in the row, five times; under it at one time
O = {n: (b, l) for n, b, l in P.others() if n != 'NECROMANCER'}
ims = []
for side in ('front', 'back'):
    c = P.ground(460, 124, BG)
    for i, n in enumerate(('Cannoneer', 'Gladiator', None, 'Cleric', 'Assassin')):
        if n is None: P.paste(c, her('new', side), i * 92 + 46 - 12 - AX, 110 - AY)
        else: b, l = O[n]; a, ax, ay = b.frame(side, l, 0); P.paste(c, a, i * 92 + 46 - ax, 110 - ay)
    ims.append(P.big(c, 5))
P.saved(P.stacked(ims), out, 'in_the_row.jpg')
if game: P.saved(P.stacked([Image.open(g).convert('RGB') for g in game]), out, 'in_the_game.jpg')
