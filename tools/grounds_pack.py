#!/usr/bin/env python3
"""What tools/grounds_bake.ts baked, in one file: 'SOLD', the head (JSON, gzip), the picture (lossless WebP, its red the dot's number), as the towns' own files are."""
import base64, gzip, io, json, struct, sys
import numpy as np
from PIL import Image
tmp, who, out = sys.argv[1:4]
H = json.load(open(f'{tmp}/gb_{who}.json'))
a = np.zeros((H['h'], H['w']), 'uint8')
for k in range(4):
    a[[y for y in range(H['h']) if (y >> 3) % 4 == k]] = np.fromfile(f'{tmp}/gb_{who}_{k}', 'uint8').reshape(-1, H['w'])
b = io.BytesIO()
Image.fromarray(np.dstack([a, a, a])).save(b, 'WEBP', lossless=True, quality=100, method=6)
H['at'] = [0, len(b.getvalue())]
# what changes: every step's difference on one sheet, 1024 wide: patches[key][step] = [sheet x, y, w, h, x, y] or [] where nothing differs
Q = sorted((p for k in range(4) for p in json.load(open(f'{tmp}/gb_{who}_p{k}.json'))), key=lambda p: -p['h'])
sheet = b''
if Q:
    X = Y = row = 0
    for p in Q:
        if X + p['w'] > 1024: X, Y, row = 0, Y + row + 1, 0
        p['s'] = [X, Y]; X += p['w'] + 1; row = max(row, p['h'])
    s = np.zeros((Y + row, 1024), 'uint8'); H['patches'] = {}
    for p in Q:
        if p['w']: s[p['s'][1]:p['s'][1] + p['h'], p['s'][0]:p['s'][0] + p['w']] = np.frombuffer(base64.b64decode(p['c']), 'uint8').reshape(p['h'], p['w'])
        H['patches'].setdefault(p['key'], {})[p['k']] = [*p['s'], p['w'], p['h'], p['x'], p['y']] if p['w'] else []
    H['patches'] = {k: [v[i] for i in range(len(v))] for k, v in H['patches'].items()}
    f = io.BytesIO(); Image.fromarray(np.dstack([s, s, s])).save(f, 'WEBP', lossless=True, quality=100, method=6); sheet = f.getvalue()
    H['patches_at'] = [len(b.getvalue()), len(sheet)]
    print('what changes:', s.shape[1], 'x', s.shape[0], len(sheet), 'bytes')
j = json.dumps(H, separators=(',', ':')).encode()
z = gzip.compress(j, 9)
open(f'{out}/grounds.solid', 'wb').write(b'SOLD' + struct.pack('<II', len(z), len(j)) + z + b.getvalue() + sheet)
print(f"{out}/grounds.solid {a.shape[1]} x {a.shape[0]}, {len(z) + len(b.getvalue()) + len(sheet)} bytes, {len(H['night'])} colours")
