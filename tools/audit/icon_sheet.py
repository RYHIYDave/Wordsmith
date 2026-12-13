#!/usr/bin/env python3
"""Audit (art-heroes): a labelled contact sheet of every picture in an atlas (json list of {key|name,x,y,w,h} or dict name->rect).
python3 tools/audit/icon_sheet.py <atlas.png> <atlas.json> <out.png> [scale] [cols]"""
import sys, json
from PIL import Image, ImageDraw
png, js, out = sys.argv[1:4]
k = int(sys.argv[4]) if len(sys.argv) > 4 else 3
cols = int(sys.argv[5]) if len(sys.argv) > 5 else 12
im = Image.open(png).convert('RGBA')
d = json.load(open(js))
items = []
if isinstance(d, dict):
    for n, v in d.items():
        if isinstance(v, list) and len(v) >= 4: items.append((n, v[0], v[1], v[2], v[3]))
        elif isinstance(v, dict) and 'x' in v: items.append((n, v['x'], v['y'], v['w'], v['h']))
        elif isinstance(v, dict) and 'rect' in v: r = v['rect']; items.append((n, r[0], r[1], r[2], r[3]))
else:
    for v in d:
        n = v.get('key') or v.get('name') or v.get('id')
        items.append((n, v['x'], v['y'], v['w'], v['h']))
cw = max(max(w for _, _, _, w, _ in items) * k, 96) + 8
ch = max(h for _, _, _, _, h in items) * k + 24
rows = (len(items) + cols - 1) // cols
sheet = Image.new('RGBA', (cols * cw, rows * ch), (24, 22, 48, 255))
dr = ImageDraw.Draw(sheet)
for i, (n, x, y, w, h) in enumerate(items):
    c = im.crop((x, y, x + w, y + h)).resize((w * k, h * k), Image.NEAREST)
    cx, cy = (i % cols) * cw, (i // cols) * ch
    sheet.alpha_composite(c, (cx + (cw - w * k) // 2, cy + 2))
    dr.text((cx + 3, cy + ch - 18), str(n)[:18], fill=(230, 230, 230, 255))
sheet.save(out)
print(out, sheet.size, len(items))
