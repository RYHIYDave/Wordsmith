#!/usr/bin/env python3
"""Audit (art-heroes, second pass): for each word, its biggest film's peak frame beside the plain film's same frame, cut close and
named; sheets of 7 words. python3 fx2_stills.py <fx2w dir> <out prefix>   (reads each word's fx2.tsv written by fx2_measure.py)"""
import sys, glob, os, csv
from PIL import Image, ImageDraw
D, OUT = sys.argv[1], sys.argv[2]
rows = []
for d in sorted(glob.glob(f'{D}/auditfx2_--cases_*')):
    w = d.rsplit('_', 1)[1]
    t = [r for r in csv.reader(open(f'{d}/fx2.tsv'), delimiter='\t') if r and not r[0].startswith('#') and r[0] != 'film']
    if not t: continue
    best = max(t, key=lambda r: int(r[1]))
    rows.append((w, best))
rows.sort(key=lambda r: int(r[1][1]))
CW, CH = 360, 250
for s in range(0, len(rows), 7):
    part = rows[s:s + 7]
    sheet = Image.new('RGB', (CW * 2, len(part) * (CH + 22)), (12, 12, 24)); dr = ImageDraw.Draw(sheet)
    for i, (w, r) in enumerate(part):
        film = r[0]; kind = film.rsplit('_', 1)[1]; k = int(round(float(r[3]) * 15))
        bx = [int(v) for v in r[6:10]]
        cx = (bx[0] + bx[2]) // 2 if bx[2] > bx[0] else 650; cy = (bx[1] + bx[3]) // 2 if bx[3] > bx[1] else 330
        box = (cx - CW // 2, cy - CH // 2, cx + CW // 2, cy + CH // 2)
        y = i * (CH + 22)
        a = Image.open(f'{D}/auditfx2_--cases_{w}/fx2/none_{kind}_{k:02d}.jpg').crop(box)
        b = Image.open(f'{D}/auditfx2_--cases_{w}/fx2/{film}_{k:02d}.jpg').crop(box)
        sheet.paste(a, (0, y + 22)); sheet.paste(b, (CW, y + 22))
        dr.text((4, y + 5), f'PLAIN STRIKE ({kind}, {float(r[3]):.2f} s)', fill='white')
        dr.text((CW + 4, y + 5), f'{w.upper()}  ({film}, {r[2]} hero figures)', fill=(255, 230, 120))
    sheet = sheet.resize((sheet.width * 2, sheet.height * 2), Image.NEAREST)
    sheet.save(f'{OUT}_{s // 7 + 1}.jpg', quality=85); print(f'{OUT}_{s // 7 + 1}.jpg', [w for w, _ in part])
