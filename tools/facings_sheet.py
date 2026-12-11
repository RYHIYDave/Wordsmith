#!/usr/bin/env python3
# THE MONSTERS' TRUE FACINGS: A FIGURE'S SIDES ON ONE SHEET, AT GAME SIZE (docs/art/facings.md), from its bake in godot/assets/monsters:
#   python3 tools/facings_sheet.py <figure> <out.png>
# One row a side (0 front, 1 back, 2 frontL, 3 backL; or the eight, in the heroes' order), each standing, walking, striking and falling
# (a few frames of each of idle, walk, attack, die that it has), every picture as baked, hung from its floor point; and <out>_x2.png,
# twice as big, to look at closely. Read it yourself before anyone else sees it.
import json
import sys
from PIL import Image, ImageDraw

name, out_path = sys.argv[1], sys.argv[2]
d = json.load(open(f'godot/assets/monsters/{name}.json'))
sheets = [Image.open(f'godot/assets/monsters/{s}').convert('RGBA') for s in d['sheets']]
lists = [l['name'] for l in json.load(open('godot/assets/monsters/lists.json'))[name]['lists']]
pos = {}
at = d['at']
for i in range(0, len(at), 4):
    pos[tuple(at[i:i + 3])] = at[i + 3]
SIDES = {2: ['front', 'back'], 4: ['front', 'back', 'frontL', 'backL'], 8: ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side']}
sides = SIDES.get(len(d['lens']), [str(v) for v in range(len(d['lens']))])
cols = []
for ln, at_ in [('idle', [0]), ('walk', [0.15, 0.4, 0.65, 0.9]), ('attack', [0.2, 0.45, 0.6, 0.85]), ('die', [0.5, 1.0])]:
    if ln not in lists:
        continue
    n = d['lens'][0][lists.index(ln)]
    for u in at_:
        cols.append((ln, min(n - 1, int(round(u * (n - 1))))))
# (each cell as big as the biggest frame, in sheet pixels: the game's size, two sheet pixels a game pixel at density 2)
fw = max(f[3] for f in d['frames'])
fh = max(f[4] for f in d['frames'])
CW, RH, LW, TOP = fw + 8, fh + 8, 70, 16
out = Image.new('RGBA', (LW + CW * len(cols), TOP + RH * len(sides)), (42, 40, 56, 255))
dr = ImageDraw.Draw(out)
for c, (ln, k) in enumerate(cols):
    dr.text((LW + c * CW + 2, 2), f'{ln} {k}', fill=(200, 200, 200, 255))
for v, lab in enumerate(sides):
    dr.text((4, TOP + v * RH + RH // 2), f'{v} {lab}', fill=(220, 220, 220, 255))
    for c, (ln, k) in enumerate(cols):
        key = (v, lists.index(ln), k)
        if key not in pos:
            continue
        f = d['frames'][pos[key]]
        p = d['parts'][f[5]]
        den = p.get('density', 1)
        pic = sheets[f[0]].crop((f[1], f[2], f[1] + f[3], f[2] + f[4]))
        x0 = LW + c * CW + CW // 2
        y0 = TOP + v * RH + int(RH * 0.85)
        out.alpha_composite(pic, (max(0, int(x0 - p['ax'] * den)), max(0, int(y0 - p['ay'] * den))))
out.save(out_path)
out.resize((out.width * 2, out.height * 2), Image.NEAREST).save(out_path.replace('.png', '_x2.png'))
print(f'{name}: {len(sides)} sides, {len(cols)} frames each: {out_path} ({out.width}x{out.height})')
