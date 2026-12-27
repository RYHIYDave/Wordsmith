#!/usr/bin/env python3
"""A TRY'S GROUND put into a baked laying: the blocks tools/godot_solid.ts baked with WS_ONLY take the place of the laying's own; all else stays as it is.
   solid_patch.py <WS_TMP> <laying.solid> <out.solid>"""
import base64, gzip, io, json, struct, sys
import numpy as np
from PIL import Image
tmp, src, out = sys.argv[1:4]
name = src.split('/')[-1][:-6]
b = open(src, 'rb').read()
n = struct.unpack('<I', b[4:8])[0]
head, blob = json.loads(gzip.decompress(b[12:12 + n])), bytearray(b[12 + n:])
at = {(q[0], q[1]): q for q in head['blocks']}
new = 0
for k in range(4):
    for q in json.load(open(f'{tmp}/{name}_{k}.json'))['blocks']:
        a = np.frombuffer(base64.b64decode(q['c']), dtype=np.uint8).reshape(-1, 512)
        f = io.BytesIO()
        Image.fromarray(np.dstack([a, a, a])).save(f, 'WEBP', lossless=True, quality=90, method=5)
        w = f.getvalue()
        at[q['x'], q['y']] = [q['x'], q['y'], len(blob), len(w)]
        blob.extend(w)
        new += 1
head['blocks'] = list(at.values())
j = json.dumps(head, separators=(',', ':')).encode()
z = gzip.compress(j, 9)
open(out, 'wb').write(b'SOLD' + struct.pack('<II', len(z), len(j)) + z + bytes(blob))
print(f'{name}: {new} blocks of {len(at)} put in')
