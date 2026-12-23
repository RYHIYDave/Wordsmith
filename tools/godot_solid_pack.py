#!/usr/bin/env python3
"""What tools/godot_solid.ts baked, packed into one file: <out>/<name>.solid (the deep: shared.solid).
   'SOLD', the head's length (u32, little end first), the head (JSON, gzip), then its pictures one after another, each a lossless WebP
   whose red is the dot's number; the head says of each where it begins and how long it is ([from, long])."""
import base64, gzip, io, json, struct, sys
from multiprocessing import Pool
import numpy as np
from PIL import Image

tmp, name, out, layings = sys.argv[1:5]
import os
H = [json.load(open(f'{tmp}/{name}_{k}.json' if os.path.exists(f'{tmp}/{name}_{k}.json') else f'{tmp}/film_{k}.json')) for k in range(4)]
blob = bytearray()

def webp(a):
    b = io.BytesIO()
    Image.fromarray(np.dstack([a, a, a])).save(b, 'WEBP', lossless=True, quality=100, method=6)
    return b.getvalue()

def pic(a):
    """A picture of numbers put in the file: where."""
    return put(webp(np.asarray(a, dtype=np.uint8)))

def put(b):
    at = [len(blob), len(b)]
    blob.extend(b)
    return at

def raw(s, w):
    return np.frombuffer(base64.b64decode(s), dtype=np.uint8).reshape(-1, w)

def sheet(P, W=2560):
    """Pieces laid on one sheet in rows, each in the first row that has room for it; (sheet, where each is)."""
    rows, at, y = [], {}, 0  # (a row: how far it is filled, its top, its height)
    for i in sorted(range(len(P)), key=lambda i: -P[i].shape[0]):
        h, w = P[i].shape
        r = next((r for r in rows if r[0] + w <= W), None)
        if r is None:
            r = [0, y, h]
            rows.append(r)
            y += h + 1
        at[i] = (r[0], r[1])
        r[0] += w + 1
    if y > 4040 and W < 4096:  # (a place may lay some rows more under it: solid_place.gd _sheet_with)
        return sheet(P, W + 512)
    s = np.zeros((y, W), dtype=np.uint8)
    for i, (a, b) in at.items():
        h, w = P[i].shape
        s[b:b + h, a:a + w] = P[i]
    return s, at

if name == 'deep':
    head = {'layings': json.loads(layings)}
    # (an open place: its sky's pictures, closing on themselves or not, and their colours by night and by day)
    for f in H[0].get('pictures', {}):
        w, h = H[0]['pictures'][f]['w'], H[0]['pictures'][f]['h']
        a = np.zeros((h, w), dtype=np.uint8)
        for k in range(4):
            a[[y for y in range(h) if (y >> 3) % 4 == k]] = raw(H[k]['pictures'][f]['c'], w)
        head[f] = {'w': w, 'h': h, 'at': pic(a)}
    for f in ('sky', 'sky_more', 'cloud', 'cloud_day'):
        if f in H[0]:
            head[f] = H[0][f]
    for f in ('near', 'far') if 'near' in H[0] else ():
        a = np.zeros((768, 1536), dtype=np.uint8)
        for k in range(4):
            r = raw(H[k][f], 1536)
            a[[y for y in range(768) if (y >> 3) % 4 == k]] = r
        head[f] = {'w': 1536, 'h': 768, 'at': pic(a)}
    head['night'], head['day'] = H[0]['night'], H[0]['day']
    if 'rows' in H[0]:
        head['rows'] = H[0]['rows']
    if 'more' in H[0]:
        head['more'] = H[0]['more']
    if 'wheel' in H[0]:
        W = sorted((q for h in H for q in h['wheel']), key=lambda q: q['n'])
        head['wheel'] = {**{k: W[0][k] for k in 'xywh'}, 'steps': [pic(raw(q['c'], q['w'])) for q in W]}
    name = 'shared'
elif 'frames' in H[0]:
    # (a film: its pictures on one sheet; of each [sheet x, y, wide, high, and where its corner is from the thing's middle])
    F = sorted((f for h in H for f in h['frames']), key=lambda f: f['n'])
    P = [raw(f['c'], f['w']) for f in F]
    s, at = sheet(P)
    ox, oy = H[0]['at']
    head = {'sheet': {'w': s.shape[1], 'h': s.shape[0], 'at': pic(s)}, 'shade': {'w': 512, 'h': 512, 'at': pic(raw(H[0]['shade'], 512))},
            'frames': [[at[i][0], at[i][1], f['w'], f['h'], f['x'] - round(ox), f['y'] - round(oy)] for i, f in enumerate(F)]}
    print('film sheet', s.shape)
else:
    head = {k: H[0][k] for k in ('lamps', 'more')}
    L = [b for h in H for b in h['blocks']]
    with Pool(4) as pool:
        head['blocks'] = [[b['x'], b['y'], *put(q)] for b, q in zip(L, pool.map(webp, [raw(b['c'], 512) for b in L]))]
    # (a thing that lay across blocks two hands had is put together again)
    whole = {}
    for h in H:
        for p in h['pieces']:
            whole.setdefault(p['id'], []).append(p)
    P, info = [], []
    for L in whole.values():
        x0, y0 = min(p['x'] for p in L), min(p['y'] for p in L)
        a = np.zeros((max(p['y'] + p['h'] for p in L) - y0, max(p['x'] + p['w'] for p in L) - x0), dtype=np.uint8)
        for p in L:
            q = raw(p['c'], p['w'])
            t = a[p['y'] - y0:p['y'] - y0 + p['h'], p['x'] - x0:p['x'] - x0 + p['w']]
            t[q > 0] = q[q > 0]
        P.append(a)
        info.append((x0, y0, L[0]['d'], L[0].get('tag', 0)))
    n = len(P)
    movers = []
    for h in H:
        for m in h['movers']:
            steps = []
            for s in m['steps']:
                pics = []
                for p in s['pics']:
                    P.append(raw(p['c'], p['w']))
                    info.append((p['x'], p['y'], p['d'], 0))
                    pics.append(len(P) - 1)
                steps.append({'stand': s['stand'], 'pics': pics})
            movers.append({**{k: m[k] for k in ('kind', 'i', 'x', 'y')}, 'steps': steps})
    s, at = sheet(P)
    if s.shape[0] > 4096: # (a place with much that stands: a broader sheet)
        s, at = sheet(P, 4096)
    if s.shape[0] > 4096:
        sys.exit(f'{name}: the sheet of what stands is {s.shape[0]} high')
    where = lambda i: [at[i][0], at[i][1], P[i].shape[1], P[i].shape[0], info[i][0], info[i][1], round(info[i][2], 3)] + ([info[i][3]] if info[i][3] else [])
    head['sheet'] = {'w': s.shape[1], 'h': s.shape[0], 'at': pic(s)}
    head['pieces'] = [where(i) for i in range(n)]
    for m in movers:
        for q in m['steps']:
            q['pics'] = [where(i) for i in q['pics']]
    head['movers'] = movers
    f = next(h['floor'] for h in H if 'floor' in h)
    head['floor'] = {'w': f['w'], 'h': f['h'], 'at': pic(raw(f['c'], f['w']))}
z = gzip.compress(json.dumps(head, separators=(',', ':')).encode(), 9)
b = b'SOLD' + struct.pack('<II', len(z), len(json.dumps(head, separators=(',', ':')).encode())) + z + bytes(blob)
open(f'{out}/{name}.solid', 'wb').write(b)
print(f"{name}: {len(b) / 1048576:.2f} MB; " + (f"{len(head['blocks'])} blocks, {len(head['pieces'])} pieces, sheet {head['sheet']['w']} x {head['sheet']['h']}, {len(head['movers'])} that move" if 'blocks' in head else 'the colours and the deep'))
