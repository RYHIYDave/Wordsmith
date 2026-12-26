#!/usr/bin/env python3
"""Floor 17's stills beside today's (check_masque_anew.gd), the three numbers under each; and the proof that no stone has grown:
   masque_sheet.py <today's shots> <the new ones> <the hall with the Prince's new figure>   ->  places/floor17_look.png, floor17_<view>.png, floor17_clock.png, scale/floor17.png"""
import os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
T, N, H = sys.argv[1:4]; P = 'docs/audit/2026-12-23/places/floor17_'; F = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', s)
W, C, INK = 1266, 584, (228, 226, 236)
pic = lambda f: Image.open(f).convert('RGB').crop((0, 0, W, C))
def told(f):
    a = np.asarray(Image.open(f).convert('RGB')).max(axis=2); return f'nearly black {(a < 16).mean() * 100:.1f}%   light {(a >= 128).mean() * 100:.1f}%   middle {int(np.median(a))}'
o = Image.new('RGB', (2544, 2512), (24, 22, 34)); d = ImageDraw.Draw(o)
for i, (v, name) in enumerate([('first', 'a. Where he comes in'), ('fight', 'b. A fight: a pack of eight'), ('clock', 'c. The clock strikes: the light stops'), ('hall', "d. The Prince's hall")]):
    for j, (tag, D) in enumerate([('today', T), ('new', H if v == 'hall' else N)]):
        f = f'{D}/chime_purple_{tag}_3.png' if v == 'clock' else f'{D}/{v}_{tag}_{14 if D == H else 3}.png'; b = f if v == 'clock' else f'{D}/{v}_{tag}_bare.png'
        p = pic(f); o.paste(p, (j * 1278, i * 628)); d.text((j * 1278 + 8, i * 628 + 592), (f'{name}, TODAY:   ' if j == 0 else 'NEW:   ') + told(b), font=F(20), fill=INK)
        if j: p.save(f'{P}{v}.png', optimize=True)
o.save(P + 'look.png', optimize=True)
# (the clock's stroke, by the seconds since)
o = Image.new('RGB', (2544, 1256), (24, 22, 34)); d = ImageDraw.Draw(o)
for i, (k, t) in enumerate([(0, '0 s: it strikes'), (3, '0.9 s: grey, still, they look at him'), (5, '1.55 s: the fires leap, the panes first'), (6, '1.8 s: the colour comes back')]):
    o.paste(pic(f'{N}/chime_purple_new_{k}.png'), (i % 2 * 1278, i // 2 * 628)); d.text((i % 2 * 1278 + 8, i // 2 * 628 + 592), t, font=F(20), fill=INK)
o.save(P + 'stroke.png', optimize=True)
# (the scale: the same places, then a wall and a floor four times as large beside a ruler of ten dots a piece)
o = Image.new('RGB', (2544, 2 * 620 + 2 * 436 + 120), (24, 22, 34)); d = ImageDraw.Draw(o); I = {}
for c, v in enumerate(['first', 'green']):
    for r, (tag, D) in enumerate([('today', T), ('new', N)]):
        I[c, r] = pic(f'{D}/{v}_{tag}_3.png'); o.paste(I[c, r], (c * 1278, r * 620 + 32)); d.text((c * 1278 + 8, r * 620 + 4), ['TODAY', 'NEW'][r], font=F(22), fill=(255, 236, 190))
for k, (c, name, at) in enumerate([(0, 'A WALL', [(560, 90), (590, 60)]), (1, 'A FLOOR', [(560, 330), (560, 400)])]):
    for r in range(2):
        x, y = r * 1278, 1240 + k * 436; q = I[c, r].crop((*at[r], at[r][0] + 312, at[r][1] + 98)).resize((1248, 392), 0); o.paste(q, (x + 14, y + 36)); d.text((x + 24, y + 6), f'{name}, {["TODAY", "NEW"][r]}: four times as large, a piece of the ruler is ten dots', font=F(20), fill=(255, 236, 190))
        for j in range(10): d.rectangle((x, y + 36 + j * 40, x + 11, min(y + 427, y + 75 + j * 40)), fill=(255, 0, 0) if j % 2 else (255, 240, 0))
for i, t in enumerate(["in dots, today | new:   a wall's block, high 10 | 10, long 26 | 26 (across the screen);   a paving stone 32 by 16 | 32 by 16;   a pane's light, wide 18 | 18, high 73 | 67 and 84 (three side by side for one)",
                       'a wall, high 128 | 129;   a doorway, wide 3 tiles | 3 tiles;   a chair, high 57 | 55;   a couch, across 61 | 48;   a mask on the floor, across 18 | 17;   a chandelier, across 61 | 45;   the clock, high 184 | 210: the one great thing']): d.text((10, 1240 + 880 + i * 34), t, font=F(19), fill=INK)
os.makedirs('docs/audit/2026-12-23/scale', exist_ok=True); o.save('docs/audit/2026-12-23/scale/floor17.png', optimize=True)
