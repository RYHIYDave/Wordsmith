#!/usr/bin/env python3
"""The pictures of tools/town_folk_bake.ts packed into one file as solid_place.gd `_open` and `_numbers` read it: 'SOLD', the head's length, its length unpacked, the head
(JSON, gzip), then a sheet to each person, a lossless WebP whose red is the dot's number."""
import base64, gzip, io, json, struct, sys
import numpy as np
from PIL import Image
tmp, out, more = sys.argv[1], sys.argv[2], json.loads(sys.argv[3])
H = [json.load(open(f'{tmp}/folk_{k}.json')) for k in range(4)]
blob, people, told = bytearray(), {}, []
for who in ['armourer', 'mystic', 'wordsmith', 'stranger']:
    colours, seen, frames, lists, pics = {}, {}, [], {}, []
    for h in H:
        for name, L in h.get(who, {}).items():
            ids = []
            for x, y, w, hh, b in L:
                a = np.frombuffer(base64.b64decode(b), dtype=np.uint8).reshape(hh, w, -1)
                key = (x, y, w, hh, a.tobytes())
                if key not in seen:
                    flat = a.reshape(-1, a.shape[2])
                    u, inv = np.unique(flat, axis=0, return_inverse=True)
                    n = np.zeros(len(u), dtype=np.uint8)
                    for i, c in enumerate(u):
                        t = tuple(int(v) for v in c)
                        if not t[3] and (len(t) == 4 or not t[7]): continue
                        if t not in colours: colours[t] = len(colours) + 1
                        if colours[t] > 255: raise SystemExit(f'{who}: too many colours')
                        n[i] = colours[t]
                    seen[key] = len(pics)
                    pics.append(((x, y), n[inv.reshape(-1)].reshape(hh, w)))
                ids.append(seen[key])
            lists[name] = ids
    order, W, X, Y, row = sorted(range(len(pics)), key=lambda i: (-pics[i][1].shape[0], -pics[i][1].shape[1])), 2048, 0, 0, 0
    at = {}
    for i in order:
        h, w = pics[i][1].shape
        if X + w > W: X, Y, row = 0, Y + row + 1, 0
        at[i] = (X, Y); X += w + 1; row = max(row, h)
    sheet = np.zeros((Y + row, W), dtype=np.uint8)
    for i, (x, y) in at.items():
        p = pics[i][1]; sheet[y:y + p.shape[0], x:x + p.shape[1]] = p
    frames = [[*at[i], pics[i][1].shape[1], pics[i][1].shape[0], *pics[i][0]] for i in range(len(pics))]
    f = io.BytesIO(); Image.fromarray(np.dstack([sheet] * 3)).save(f, 'WEBP', lossless=True, quality=90, method=4)
    pal = [[[0, 0, 0, 0]] + [list(c[:4]) for c in colours]]
    if len(next(iter(colours))) == 8: pal.append([[0, 0, 0, 0]] + [list(c[4:]) for c in colours])
    people[who] = {'at': [len(blob), len(f.getvalue())], 'frames': frames, 'lists': lists, 'pal': pal}
    blob.extend(f.getvalue())
    told.append(f'{who}: {sum(map(len, lists.values()))} shown, {len(pics)} pictures, {len(colours)} colours, sheet {W} x {sheet.shape[0]}')
head = json.dumps({'people': people, **more}, separators=(',', ':')).encode()
z = gzip.compress(head, 9, mtime=0)
open(out, 'wb').write(b'SOLD' + struct.pack('<II', len(z), len(head)) + z + blob)
print('\n'.join(told), f'\nfolk.solid {(12 + len(z) + len(blob)) / 1048576:.2f} MB')
