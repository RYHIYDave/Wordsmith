#!/usr/bin/env python3
"""THE SCALE'S PROOF for floor 6 (docs/audit/2026-12-23/scale/THE_SCALE.md): two places, each TODAY, NEW AS IT WAS, NEW AT TODAY'S SIZE, under one another;
   then a piece of wall and one of floor from all three, four times enlarged beside a ruler (each coloured piece ten dots); under it sizes in dots.
   places_scale.py <today dir> <was dir> <now dir> <out.png>"""
import sys
from PIL import Image, ImageDraw, ImageFont
today, was, now, out = sys.argv[1:]
F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', n)
W, H = 1266, 584
D = [(today, 'today', 'TODAY'), (was, 'new', 'NEW AS IT WAS'), (now, 'new', "NEW, AT TODAY'S SIZE")]
P = {(k, v): Image.open(f'{d}/{v}_{t}.png').convert('RGB').crop((0, 0, W, H)) for k, (d, t, _) in enumerate(D) for v in ('great', 'fight')}
# (a piece 150 by 90 of a cliff's face, and one of the floor; where each lies on the picture, today and new)
CUT = {'WALL': [(760, 440), (985, 395), (985, 395)], 'FLOOR': [(330, 330), (330, 330), (330, 330)]}
cw, ch, z = 200, 100, 4
o = Image.new('RGB', (W * 2 + 12, (H + 40) * 3 + (ch * z + 46) * 3 + 230), (24, 20, 38)); d = ImageDraw.Draw(o)
for k in range(3):
    for i, v in enumerate(('great', 'fight')):
        x, y = i * (W + 12), k * (H + 40)
        d.text((x + 8, y + 6), D[k][2], fill=(255, 226, 160), font=F(24)); o.paste(P[k, v], (x, y + 38))
y = (H + 40) * 3 + 6
for k in range(3):
    d.text((8, y), D[k][2] + ', four times enlarged: a cliff, the floor', fill=(255, 226, 160), font=F(24))
    for i, n in enumerate(CUT):
        a, b = CUT[n][k]; x = i * (W + 12)
        o.paste(P[k, 'fight'].crop((a, b, a + cw, b + ch)).resize((cw * z, ch * z), 0), (x + 30, y + 36))
        for q in range(ch // 10): d.rectangle((x + 6, y + 36 + q * 40, x + 24, y + 36 + q * 40 + 39), fill=[(240, 90, 90), (250, 240, 220)][q & 1])
        for q in range(cw // 10): d.rectangle((x + 30 + q * 40, y + 36 + ch * z, x + 30 + q * 40 + 39, y + 36 + ch * z + 8), fill=[(240, 90, 90), (250, 240, 220)][q & 1])
    y += ch * z + 46
for t in ["Sizes in dots, today | was | now (today's props: their pictures' own size, some empty edge in it; mine reckoned from their measures):",
          "a cliff's bed, high (today's measured on the picture): 27 | 57 | 11      its block, long: 14 to 50 | 48 to 77 | 19 to 30      a paving slab, long: 1 to 2 tiles | 1.6 to 6 | 0.7 to 2",
          "the hoist on the floor: 196 | 215 | 185      the hoist at the edge: none today | 290 | 215      a tent, wide: 116 | 134 | 113      a pine, high: 83 to 129 | to 141 | to 113",
          "the scaffold: 128 | 121 | 121      a ladder: 132 | 85 | 85      a barrel: 54 | 48 | 48      cut blocks, two on one another: 92 | 77 | 77      the traps: today's own pictures"]:
    d.text((8, y + 4), t, fill=(236, 230, 220), font=F(21)); y += 40
o.save(out, optimize=True)
