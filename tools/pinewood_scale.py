#!/usr/bin/env python3
"""THE SIZE OF THINGS on floor 9, today and new (docs/audit/2026-12-23/scale/THE_SCALE.md): two places as the phone shows them, then pieces of each four times
   enlarged beside a ruler (each piece of it ten dots), and the numbers. pinewood_scale.py <today dir> <new dir> <out.png>"""
import sys
from PIL import Image, ImageDraw, ImageFont
T, N, out = sys.argv[1:]
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 22)
W, H = 1266, 584
pic = lambda d, v, t: Image.open(f'{d}/{v}_{t}.png').convert('RGB').crop((0, 0, W, H))
rows = [('camp', 'The camp'), ('bridge', 'The stream')]
# (what is enlarged: which picture and its corner, today and new)
parts = [('the palisade', ('camp', (610, 62)), ('camp', (765, 85))), ('the bridge and its water', ('bridge', (640, 270)), ('bridge', (640, 270))), ('a standing stone', ('glade', (500, 145)), ('glade', (500, 145))), ('old pines, bare below', ('first', (690, 105)), ('great', (180, 95)))]
words = ['Dots, today | new.   The hero 58 | 58.   An old pine 150 to 222 | 153 to 204.   A young pine 64 to 92 | 69 to 82.   A palisade 60 high | 45 to 61.   A standing stone 56 | 52 to 60.',
         'The siege tent 75 with its pole | 79.   A cask 33 | 28.   A chest 40 wide | 40.   A lean-to 65 wide | 70.   The stream 53 wide | 56.',
         'A bridge: the same place, length and breadth; its planks 5 to 7 | 5 to 6.   The gate towers 250 with their roofs | 161.']
Z, c = 4, 158
o = Image.new('RGB', (W * 2 + 12, len(rows) * (H + 36) + 2 * (c * 2 + 60) + 130), (24, 20, 38)); d = ImageDraw.Draw(o)
y = 0
for v, cap in rows:
    for k, (D, t) in enumerate(((T, 'today'), (N, 'new'))): o.paste(pic(D, v, t), (k * (W + 12), y))
    d.text((6, y + H + 4), f'{cap}: today | new', fill=(236, 230, 220), font=F); y += H + 36
for i, (cap, a, b) in enumerate(parts):
    X = (i % 2) * (W + 12); Y = y + (i // 2) * (c * 2 + 60)
    for k, (D, t, q) in enumerate(((T, 'today', a), (N, 'new', b))):
        v, q = q; im = pic(D, v, t).crop((q[0], q[1], q[0] + 150, q[1] + 94)).resize((600, 376), 0); o.paste(im.crop((0, 0, 600, c * 2 + 14)), (X + 24 + k * 620, Y))
    for r in range(33): d.rectangle([X, Y + r * 10 * 1, X + 18, Y + r * 10 + 9], fill=(230, 180, 60) if (r // 4) % 2 else (70, 130, 160))
    d.text((X + 24, Y + c * 2 + 18), f'{cap}, four times: today | new', fill=(236, 230, 220), font=F)
y += 2 * (c * 2 + 60)
for i, w in enumerate(words): d.text((6, y + 8 + i * 38), w, fill=(236, 230, 220), font=F)
o.save(out, optimize=True); print(o.size)
