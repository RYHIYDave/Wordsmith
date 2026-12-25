#!/usr/bin/env python3
"""FLOOR 11'S SIZES (docs/audit/2026-12-23/scale/THE_SCALE.md): today | new, two places, then a front, a street and a roof of each four times enlarged beside
   a ruler (each piece of it ten dots), and the sizes in dots. ward_scale.py <today dir> <new dir> <out.png>"""
import sys
from PIL import Image, ImageDraw, ImageFont
today, new, out = sys.argv[1:]
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 22)
W, H, B = 1266, 584, 158
cut = {'first': [('a front', 820, 215, 838, 215), ('a roof', 560, 380, 560, 380)], 'great': [('the street', 640, 340, 560, 380)]}
rows = ['                              today            new         (dots, on the screen; today measured on the enlarged pictures, new reckoned from its measures and held against them)',
        "a wall's block, high          10 to 11         10.6",
        "a wall's block, long          20 to 32         16 and 27",
        'a paving stone, across        about 50         34 and 46; the Crier\'s square 28 to 40',
        'a window, wide x high         about 12 x 28    15 x 25 with its frame',
        'a front to its eaves, high    150 (its code)   118 to 135 (the roof goes on above it)',
        'a chimney, wide               21               24, its cap 31',
        'the hero                      58               58']
o = Image.new('RGB', (W * 2 + 12, H * 2 + 12 + B * 4 + 60 + 34 * len(rows)), (24, 20, 38)); d = ImageDraw.Draw(o)
im = {(v, k): Image.open(f'{D}/{v}_{t}.png').convert('RGB').crop((0, 0, W, H)) for k, (D, t) in enumerate(((today, 'today'), (new, 'new'))) for v in cut}
for i, v in enumerate(cut):
    for k in (0, 1):
        o.paste(im[v, k], (k * (W + 12), i * (H + 12))); d.text((k * (W + 12) + W // 2 - 40, i * (H + 12) + 8), 'NEW' if k else 'TODAY', fill=(255, 240, 200), font=F)
y = H * 2 + 30; x = 0
for v in cut:
    for name, a, b, a2, b2 in cut[v]:
        for k, (p, q) in enumerate(((a, b), (a2, b2))):
            w = (W * 2 + 12) // 6 - 8
            o.paste(im[v, k].crop((p, q, p + w // 4, q + B - 4)).resize((w // 4 * 4, (B - 4) * 4), Image.NEAREST), (x, y))
            for r in range(10):
                d.rectangle((x + 6 + r * 40, y + (B - 4) * 4 - 14, x + 6 + r * 40 + 39, y + (B - 4) * 4 - 6), fill=((240, 200, 90), (60, 60, 90))[r & 1])
            d.text((x + 8, y + 6), f"{name}, {'new' if k else 'today'}, x4", fill=(255, 240, 200), font=F, stroke_width=3, stroke_fill=(20, 16, 30))
            x += w + 8
y += B * 4 + 10
M = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf', 21)
for i, t in enumerate(rows): d.text((12, y + i * 34), t, fill=(236, 230, 220), font=M)
o.save(out, optimize=True)
