#!/usr/bin/env python3
"""What tools/troll_way_pictures.ts wrote (<dir>/head.json, <name>.raw), packed into godot/assets/troll_city/way.solid as tools/godot_solid_pack.py packs a place: 'SOLD', the head (JSON, gzip), then
   its pictures one after another, each a lossless WebP whose red is the dot's number; the head says of each where it begins and how long it is."""
import gzip, io, json, struct, sys
import numpy as np
from PIL import Image
d, out = sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else 'godot/assets/troll_city/way.solid'
head, blob = json.load(open(f'{d}/head.json')), bytearray()
for k, q in head.items():
    if isinstance(q, dict) and set(q) == {'w', 'h'}:
        a = np.fromfile(f'{d}/{k}.raw', dtype=np.uint8).reshape(q['h'], q['w'])
        b = io.BytesIO(); Image.fromarray(np.dstack([a, a, a])).save(b, 'WEBP', lossless=True, quality=100, method=6)
        q['at'] = [len(blob), len(b.getvalue())]; blob.extend(b.getvalue())
j = json.dumps(head).encode(); z = gzip.compress(j)
open(out, 'wb').write(b'SOLD' + struct.pack('<II', len(z), len(j)) + z + bytes(blob))
print(f'{out}: {(12 + len(z) + len(blob)) / 1e6:.2f} MB; ' + ', '.join(f"{k} {q['w']}x{q['h']} {q['at'][1] // 1024} KB" for k, q in head.items() if isinstance(q, dict) and 'at' in q))
