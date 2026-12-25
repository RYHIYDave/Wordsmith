#!/usr/bin/env python3
"""THE SIZE OF THINGS on floor 16, today and new (docs/audit/2026-12-23/scale/THE_SCALE.md): two places as the phone shows them, then pieces of each four times
   enlarged beside a ruler (each piece of it ten dots), and the numbers. garden_scale.py <today dir> <new dir> <out.png>"""
import sys
from PIL import Image, ImageDraw, ImageFont
T, N, out = sys.argv[1:]
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 22)
W, H = 1266, 584
pic = lambda d, v, t: Image.open(f'{d}/{v}_{t}.png').convert('RGB').crop((0, 0, W, H))
rows = [('great', 'The parterre'), ('fight', 'The rose terrace')]
# (what is enlarged: which picture and its corner, today and new)
parts = [("a terrace's wall, a lantern, the stair", ('great', (372, 296)), ('great', (372, 296))), ('the fountain', ('fight', (270, 24)), ('fight', (270, 24))),
         ('the ground, a gardener, a guard', ('fight', (680, 190)), ('fight', (680, 190))), ('a bay tree, nettles', ('fight', (760, 40)), ('fight', (760, 40)))]
words = sys.stdin.read().strip().split('\n')
c = 158
o = Image.new('RGB', (W * 2 + 12, len(rows) * (H + 36) + 2 * (c * 2 + 60) + 20 + 38 * len(words)), (24, 20, 38)); d = ImageDraw.Draw(o)
y = 0
for v, cap in rows:
    for k, (D, t) in enumerate(((T, 'today'), (N, 'new'))): o.paste(pic(D, v, t), (k * (W + 12), y))
    d.text((6, y + H + 4), f'{cap}: today | new', fill=(236, 230, 220), font=F); y += H + 36
for i, (cap, a, b) in enumerate(parts):
    X = (i % 2) * (W + 12); Y = y + (i // 2) * (c * 2 + 60)
    for k, (D, t, q) in enumerate(((T, 'today', a), (N, 'new', b))):
        v, q = q; o.paste(pic(D, v, t).crop((q[0], q[1], q[0] + 150, q[1] + 83)).resize((600, 332), 0), (X + 24 + k * 620, Y))
    for r in range(8): d.rectangle([X, Y + r * 40, X + 18, Y + r * 40 + 39], fill=(230, 180, 60) if r % 2 else (70, 130, 160))
    d.text((X + 24, Y + c * 2 + 22), f'{cap}, four times: today | new', fill=(236, 230, 220), font=F)
y += 2 * (c * 2 + 60)
for i, w in enumerate(words): d.text((6, y + 8 + i * 38), w, fill=(236, 230, 220), font=F)
o.save(out, optimize=True); print(o.size)
