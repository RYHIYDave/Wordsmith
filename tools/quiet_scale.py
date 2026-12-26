#!/usr/bin/env python3
"""Floor 20's proof of scale: two places, each today, new as it was, new at today's size; then a piece of wall and of floor of each, four times
enlarged beside a ruler (each coloured piece ten dots): quiet_scale.py <today dir> <was dir> <now dir> <out.png>  (check_quiet_anew.gd's pictures)"""
import sys
from PIL import Image, ImageDraw, ImageFont
D = sys.argv[1:4]; F = ImageFont.load_default(24); T = ['TODAY', 'NEW, AS IT WAS', "NEW, AT TODAY'S SIZE"]
P = [('first', 'today', 'new'), ('fight', 'today', 'new')]
W, H = 1266, 584; o = Image.new('RGB', (W * 2 + 12, (H + 36) * 3 + 2 * 436 + 90), (24, 20, 32)); d = ImageDraw.Draw(o); I = {}
for c, (v, a, b) in enumerate(P):
    for r in range(3):
        I[c, r] = Image.open(f'{D[r]}/{v}_{a if r == 0 else b}_2.png').convert('RGB').crop((0, 0, W, H))
        d.text((c * (W + 12) + 8, r * (H + 36) + 4), T[r], fill=(255, 236, 190), font=F); o.paste(I[c, r], (c * (W + 12), r * (H + 36) + 36))
y = (H + 36) * 3
for k, (c, x0, y0) in enumerate([(0, 640, 100), (1, 560, 330)]):
    for r in range(3):
        q = I[c, r].crop((x0, y0, x0 + 205, y0 + 98)).resize((820, 392), 0); X = r * 850
        d.text((X + 24, y + k * 436 + 4), T[r] + (': a wall' if k == 0 else ': a floor'), fill=(255, 236, 190), font=F); o.paste(q, (X + 14, y + k * 436 + 36))
        for j in range(10): d.rectangle((X, y + k * 436 + 36 + j * 40, X + 11, min(y + k * 436 + 427, y + k * 436 + 75 + j * 40)), fill=(255, 0, 0) if j % 2 else (255, 240, 0))
N = ["in dots, today | was | now:   a wall's block, high 9 to 11 | 20 | 11, across 20 to 32 | 40 | 24;   under the edge, high - | 20 | 13;   a paving stone, across 32 | 70 to 80 | 32;   a plank, wide 9 | 20 | 9",
     "a window, wide 24 (with its frame), high 65 | 59, 115 | 25, 62;   a door, high 70 | 125 | 72;   a loom, high (today a desk) 60 | 68 to 98 | 44 to 58;   the bell frame, high (today not measured) | 129 | 98;   battlements, high - | 45 | 34"]
for i, n in enumerate(N): d.text((10, y + 2 * 436 + 8 + i * 38), n, fill=(220, 220, 214), font=ImageFont.load_default(21))
o.save(sys.argv[4], optimize=True)
