#!/usr/bin/env python3
"""What tools/grounds_bake.ts baked, in one file: 'SOLD', the head (JSON, gzip), the picture (lossless WebP, its red the dot's number), as the towns' own files are."""
import gzip, io, json, struct, sys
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
j = json.dumps(H, separators=(',', ':')).encode()
z = gzip.compress(j, 9)
open(f'{out}/grounds.solid', 'wb').write(b'SOLD' + struct.pack('<II', len(z), len(j)) + z + b.getvalue())
print(f"{out}/grounds.solid {a.shape[1]} x {a.shape[0]}, {len(z) + len(b.getvalue())} bytes, {len(H['night'])} colours")
