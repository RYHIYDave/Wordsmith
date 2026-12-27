#!/usr/bin/env python3
"""What tools/stronghold_gates.ts made of one laying, packed for the game: godot/assets/stronghold/<laying>.solid, written as tools/godot_solid_pack.py writes its files
   ('SOLD', the head, its pictures as lossless WebPs). Three sheets: `num` (the place's own numbers: the leaves, the ground mended), `glow` (colours: the hallway, the
   lit edges, the seal), `lit` (red how light the dot is, green how strong the light, blue how far the leaves must be open for it).
     python3 tools/stronghold_gates.py <in.json> <laying> [out folder]"""
import base64, gzip, io, json, os, struct, sys
import numpy as np
from PIL import Image

G = json.load(open(sys.argv[1]))
out = sys.argv[3] if len(sys.argv) > 3 else 'godot/assets/stronghold'
os.makedirs(out, exist_ok=True)
P = {'num': [], 'glow': [], 'lit': []}

def put(sheet, s, w, h, deep, x, y):
    """One picture, cut to what is in it: its place among the sheet's."""
    a = np.frombuffer(base64.b64decode(s), np.uint8).reshape(h, w, deep)
    on = a[:, :, 0] > 0 if deep == 1 else a[:, :, 3] > 0 if deep == 4 else a[:, :, 1] > 0
    r, c = np.nonzero(on.any(axis=1))[0], np.nonzero(on.any(axis=0))[0]
    if not len(r):
        return None
    P[sheet].append(a[r[0]:r[-1] + 1, c[0]:c[-1] + 1])
    return [sheet, len(P[sheet]) - 1, x + int(c[0]), y + int(r[0])]

gates = []
for g in G:
    d = g['door']
    q = {k: g[k] for k in ('n', 'x', 'y', 'leaf', 'half', 'd', 'altar')}
    q['steps'] = [[put('num', s['num'], d['w'], d['h'], 1, d['x'], d['y']), put('glow', s['glow'], d['w'], d['h'], 4, d['x'], d['y'])] for s in d['steps']]
    q['seal'] = put('glow', d['seal'], d['w'], d['h'], 4, d['x'], d['y'])
    q['lights'] = [[put('lit', l['c'], l['w'], l['h'], 3, l['x'], l['y']), l['d'] if l['stand'] else None] for l in g['lights']]
    q['lights'] = [l for l in q['lights'] if l[0]]
    for k in ('fix', 'clear'):
        q[k] = put('num', g[k]['c'], g[k]['w'], g[k]['h'], 1, g[k]['x'], g[k]['y']) if g[k] else None
    gates.append(q)

blob, head, at = bytearray(), {}, {}
for name, L in P.items():
    W = max([256] + [a.shape[1] + 1 for a in L])
    x = y = high = 0
    at[name] = []
    for i in sorted(range(len(L)), key=lambda i: -L[i].shape[0]):
        h, w = L[i].shape[:2]
        if x + w + 1 > W:
            x, y, high = 0, y + high + 1, 0
        at[name].append((i, x, y))
        x, high = x + w + 1, max(high, h)
    s = np.zeros((y + high, W, L[0].shape[2]), np.uint8)
    for i, a, b in at[name]:
        s[b:b + L[i].shape[0], a:a + L[i].shape[1]] = L[i]
    at[name] = {i: (a, b) for i, a, b in at[name]}
    b = io.BytesIO()
    Image.fromarray(np.dstack([s[:, :, 0]] * 3) if s.shape[2] == 1 else s).save(b, 'WEBP', lossless=True, quality=100, method=6, exact=True)
    head[name] = [len(blob), len(b.getvalue())]
    blob.extend(b.getvalue())
    print(name, s.shape, end='  ')

def told(p):
    """[sheet x, y, wide, high, where it lies on the screen's own dots x, y]"""
    if p is None:
        return None
    a = P[p[0]][p[1]]
    return [*at[p[0]][p[1]], a.shape[1], a.shape[0], p[2], p[3]]

for q in gates:
    q['steps'] = [[told(a), told(b)] for a, b in q['steps']]
    q['lights'] = [[told(a), d] for a, d in q['lights']]
    for k in ('seal', 'fix', 'clear'):
        q[k] = told(q[k])
head['gates'] = gates
j = json.dumps(head, separators=(',', ':')).encode()
z = gzip.compress(j, 9, mtime=0)
b = b'SOLD' + struct.pack('<II', len(z), len(j)) + z + bytes(blob)
open(f'{out}/{sys.argv[2]}.solid', 'wb').write(b)
print(f'{sys.argv[2]}: {len(b) / 1024:.0f} KB')
