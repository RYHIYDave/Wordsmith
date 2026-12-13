#!/usr/bin/env python3
"""Audit (art-heroes, second pass): check_auditpeople.gd's stills cut close. For each person: the eight stills (the hero on each
side of him), cut round his place on the screen; and from the 60-frame film, how many different pictures of him (his box) and
how many picture changes a second. python3 people_sheet.py <dir> <out.jpg> > people.tsv"""
import sys, json, hashlib
import numpy as np
from PIL import Image, ImageDraw
d, outp = sys.argv[1], sys.argv[2]
rec = json.load(open(f'{d}/people.json'))
CW, CH = 120, 150
rows = []
print('person\tpictures_in_2s\tchanges_a_second\tsides_that_differ')
for k, v in rec.items():
    place, who = k.split(':')
    if 'sides' not in v: continue
    x, y = v['film_at']
    box = (int(x - 40), int(y - 110), int(x + 40), int(y + 10))
    fr = [np.array(Image.open(f'{d}/{place}_{who}_film{i:02d}.png').convert('RGB').crop(box)) for i in range(60)]
    hs = [hashlib.md5(f.tobytes()).hexdigest() for f in fr]
    ch = sum(1 for i in range(1, 60) if hs[i] != hs[i - 1])
    cuts = []
    for s in v['sides']:
        sx, sy = s['at']
        im = Image.open(f'{d}/{place}_{who}_side{s["k"]}.png').convert('RGB').crop((int(sx - 50), int(sy - 120), int(sx + 50), int(sy + 20)))
        cuts.append(im)
    # sides that differ: compare the person's middle (hero excluded as much as possible: the top half of the box)
    tops = [np.array(c)[10:80, 25:75].astype(int) for c in cuts]
    distinct = 1 + sum(1 for i in range(1, 8) if np.abs(tops[i] - tops[0]).sum(2).__gt__(120).mean() > 0.15)
    rows.append((k, cuts))
    print(f'{k}\t{len(set(hs))}\t{ch * 30 / 59:.1f}\t{distinct}')
sheet = Image.new('RGB', (170 + 8 * 100, len(rows) * 150), (16, 16, 32)); dr = ImageDraw.Draw(sheet)
for r, (k, cuts) in enumerate(rows):
    dr.text((4, r * 150 + 60), k, fill='white')
    for i, c in enumerate(cuts): sheet.paste(c, (170 + i * 100, r * 150 + 5))
sheet = sheet.resize((sheet.width * 2, sheet.height * 2), Image.NEAREST)
sheet.save(outp, quality=85)
