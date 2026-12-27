#!/usr/bin/env python3
"""Floor 18's proof of the scale: two places, each today, new as it was, new at today's size; then a wall and a floor from all three, four times enlarged beside a
ruler of ten dots a piece.   gallery_scale_sheet.py <shots of today and as it was: *_today_3.png, *_new_3.png> <shots now: *_new_3.png>"""
import sys
from PIL import Image, ImageDraw, ImageFont

was, now = sys.argv[1:3]
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 24)
W, H = 1266, 584
one = lambda d, v, t: Image.open(f'{d}/{v}_{t}_3.png').convert('RGB').crop((0, 0, W, H))
R = [('TODAY', was, 'today'), ('NEW AS IT WAS', was, 'new'), ("NEW AT TODAY'S SIZE", now, 'new')]
o = Image.new('RGB', (W * 2 + 12, 3 * (H + 40) + 2 * 620 + 200), (24, 22, 34)); d = ImageDraw.Draw(o)
for k, (name, at, t) in enumerate(R):
    for j, v in enumerate(['fight', 'glasses']):
        d.text((j * (W + 12) + 8, k * (H + 40) + 6), name, font=F, fill=(255, 240, 200)); o.paste(one(at, v, t), (j * (W + 12), k * (H + 40) + 40))
y0 = 3 * (H + 40)
for r, (what, v, x, y) in enumerate([('A WALL', 'fight', 700, 90), ('A FLOOR', 'glasses', 430, 180)]):
    for k, (name, at, t) in enumerate(R):
        c = one(at, v, t).crop((x, y, x + 205, y + 142)).resize((820, 568), 0); X = k * 856; Y = y0 + r * 620
        o.paste(c, (X + 12, Y + 40)); d.text((X + 12, Y + 6), f'{what}, {name}, x4', font=F, fill=(255, 240, 200))
        for q in range(15): d.rectangle((X, Y + 40 + q * 40, X + 8, min(Y + 608, Y + 79 + q * 40)), fill=(255, 0, 0) if q & 1 else (255, 255, 0))
T = ['In dots, today | was | now.   A block (today: the chapel): 10 high, 27 across | 25, 51 | 10, 26.   A paving stone: half a tile, 32 x 16 | three tiles, 192 x 96 | 32 x 16.',
     'The small dark squares: 18 | none | 18.   A great mirror with its frame: 68 wide, 115 high | 65, 146 | 61, 114.   A window: 33 wide, 90 high | 84, 133 | 25 each (two or three), 74 to 95.',
     'A candlestick: 79 high | 80 to 88 | 70 to 76.   A vase: 64 | 80 | 62 to 68.   A seat: 58 long | 32 | 45.   A statue on its block: no measure taken | 100 | 80.   The hero: 58.',
     'Today measured from its pictures by eye with a ruler, a dot or three either way; was and now reckoned from the painter.']
for i, t in enumerate(T): d.text((12, y0 + 1240 + 14 + i * 42), t, font=F, fill=(228, 226, 236))
import os
os.makedirs('docs/audit/2026-12-23/scale', exist_ok=True); o.save('docs/audit/2026-12-23/scale/floor18.png', optimize=True); print(o.size)
