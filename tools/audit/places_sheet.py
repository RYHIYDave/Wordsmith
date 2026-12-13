#!/usr/bin/env python3
"""Audit (art-places): contact sheets of the tour's pictures, one sheet a place (JPEG), each picture labelled.
Usage: python3 tools/audit/places_sheet.py <shots dir> <out dir> [width of a cell, default 633]"""
import os, sys, glob, collections
from PIL import Image, ImageDraw
src, out = sys.argv[1], sys.argv[2]
cw = int(sys.argv[3]) if len(sys.argv) > 3 else 633
os.makedirs(out, exist_ok=True)
by = collections.defaultdict(list)
for f in sorted(glob.glob(src + '/*__*.png')):
    nm, tag = os.path.basename(f)[:-4].split('__', 1)
    by[nm].append((tag, f))
for nm, fs in by.items():
    keep = os.environ.get('PASS_KEEP', '00,04,08').split(',')
    fs = [x for x in fs if not x[0].startswith('09_pass')] + [x for x in fs if x[0].startswith('09_pass') and x[0][-2:] in keep]
    cols = 4
    ims = []
    for tag, f in fs:
        im = Image.open(f).convert('RGB')
        ch = round(im.height * cw / im.width)
        ims.append((tag, im.resize((cw, ch), Image.LANCZOS)))
    ch = ims[0][1].height
    rows = (len(ims) + cols - 1) // cols
    sheet = Image.new('RGB', (cols * cw, rows * (ch + 18) + 24), (12, 12, 16))
    d = ImageDraw.Draw(sheet)
    d.text((6, 6), nm, fill=(255, 255, 0))
    for i, (tag, im) in enumerate(ims):
        x, y = (i % cols) * cw, 24 + (i // cols) * (ch + 18)
        sheet.paste(im, (x, y + 16))
        d.text((x + 4, y + 2), tag, fill=(230, 230, 230))
    sheet.save(f'{out}/{nm}.jpg', quality=80)
    print(nm, len(ims))
