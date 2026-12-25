#!/usr/bin/env python3
"""The talent trees' things, a sheet a class: python3 tools/menus_anew/trees.py <raw> <godot/assets/menus/trees> [<trees.json> <look.png>]
parts: [x, y, w, h on the sheet, the way it belongs to, where it stands on the page (dots of 574 by 437; a dot of the sheet is two)]"""
import glob, json, os, struct, sys
import numpy as np
from PIL import Image, ImageDraw
raw, out = sys.argv[1:3]; OX, OY = 2, 36
os.makedirs(out, exist_ok=True); by = {}
for f in sorted(glob.glob(raw + '/*.rgba')):
    b = open(f, 'rb').read(); w, h = struct.unpack('<II', b[:8]); im = Image.fromarray(np.frombuffer(b[8:8 + w * h * 4], np.uint8).reshape(h, w, 4).copy(), 'RGBA')
    c, i, p = os.path.basename(f)[:-5].split('~'); by.setdefault(c, []).append((int(i), p, im))
for c, ts in by.items():
    x = y = row = 0; W = 512; parts = []; put = []
    for i, p, im in sorted(ts, key=lambda t: t[0]):
        bb = im.getbbox(); q = im.crop(bb)
        if x + q.width > W: x, y, row = 0, y + row + 1, 0
        parts.append([x, y, q.width, q.height, p, (bb[0] - OX) * 2, (bb[1] - OY) * 2]); put.append((q, (x, y))); x += q.width + 1; row = max(row, q.height)
    s = Image.new('RGBA', (max(p[0] + p[2] for p in parts), y + row))
    for q, at in put: s.paste(q, at)
    s.save(f'{out}/{c}.png', optimize=True); json.dump({'parts': parts}, open(f'{out}/{c}.json', 'w'))
    print(c, s.size, len(parts))
if len(sys.argv) > 4:
    t = json.load(open(sys.argv[3])); cs = [c for c in t if c in by]; look = Image.new('RGB', (4 * 590, (len(cs) + 3) // 4 * 470), '#16143f'); d = ImageDraw.Draw(look)
    for n, c in enumerate(cs):
        o = (n % 4 * 590 + 8, n // 4 * 470 + 18); s = Image.open(f'{out}/{c}.png').convert('RGBA')
        for p in json.load(open(f'{out}/{c}.json'))['parts']:
            q = s.crop((p[0], p[1], p[0] + p[2], p[1] + p[3])); q = q.resize((q.width * 2, q.height * 2), 0); look.paste(q, (o[0] + p[5], o[1] + p[6]), q)
        for m in t[c]['nodes']:
            z = 29 if m['big'] else 23; x, y = m['p']; d.ellipse([o[0] + x - z, o[1] + y - z, o[0] + x + z, o[1] + y + z], outline='#7af8f0', width=3)
        d.text((o[0], o[1] - 14), c, fill='white')
    look.save(sys.argv[4])
