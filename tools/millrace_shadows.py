#!/usr/bin/env python3
"""THE TWO BEHIND THE WASHING (floor 13, godot/scripts/millrace_anew.gd): the Scraper's and the Quill's outlines, out of their own pictures, small.
   1. the game writes them down:  godot ... -- --only=places --part=shadows --floor=13 --shots=<dir>   (check_places.gd)
   2. python3 tools/millrace_shadows.py <dir>   ->  godot/assets/millrace_anew/shadows.solid (one sheet, 255 where they are; of each its place on it and its foot)"""
import glob, gzip, io, json, struct, sys
import numpy as np
from PIL import Image
D = sys.argv[1]
T = json.load(open(D + '/shadows.json'))
P, L = [], {}
for n in sorted(T):
    kind, way, what, i = n.split('_')
    if what == 'idle' and int(i) % 6:
        continue
    P.append((n, (np.asarray(Image.open(f'{D}/{n}.png').convert('RGBA'))[:, :, 3] > 127).astype(np.uint8) * 255))
W, x, y, row = 1024, 0, 0, 0
at = {}
for n, a in sorted(P, key=lambda q: -q[1].shape[0]):
    h, w = a.shape
    if x + w > W:
        x, y, row = 0, y + row + 1, 0
    at[n] = (x, y)
    x, row = x + w + 1, max(row, h)
s = np.zeros((y + row, W), np.uint8)
for n, a in P:
    X, Y = at[n]
    s[Y:Y + a.shape[0], X:X + a.shape[1]] = a
    kind, way, what, _ = n.split('_')
    ox, oy, k, fps, _n = T[n]
    L.setdefault(kind, {}).setdefault(f'{way}_{what}', []).append([X, Y, a.shape[1], a.shape[0], ox, oy, k])
b = io.BytesIO()
Image.fromarray(np.dstack([s] * 3)).save(b, 'WEBP', lossless=True, quality=100, method=6)
j = json.dumps({'at': [0, len(b.getvalue())], 'figures': L}, separators=(',', ':')).encode()
z = gzip.compress(j, 9)
open('godot/assets/millrace_anew/shadows.solid', 'wb').write(b'SOLD' + struct.pack('<II', len(z), len(j)) + z + b.getvalue())
print(s.shape, len(P), 'pictures', len(b.getvalue()) + len(z), 'bytes')
