#!/usr/bin/env python3
"""NO BACKGROUND UNDER A CLIFF: counts, in what tools/godot_solid.ts baked, the dots of the far picture that have rock above them in the phone's picture.
   The path is walked from where he comes in to the boss, a picture at every tile of it (`--all`: at every tile one can stand on); in each, a dot of the picture's column
   counts if nothing of the place covers it while its rock does higher up in that same picture (a rail or a banner against the sky is no rock). What the place covers is read
   from its own file: its ground and rock, what stands on it, what moves as it is at first.
     python3 tools/under_cliff.py <folder of the .solid files> <laying> ... [--all] [--view=1278x590] [--at=x,y --out=<png>]
   `--at`: one picture, the counted dots in red. The last line a laying: UNDERCLIFF <laying>: <dots> ... OK or WRONG; the program ends with 1 if any is WRONG."""
import gzip, io, json, os, struct, sys
from collections import deque
import numpy as np
from PIL import Image

args = [a for a in sys.argv[1:] if not a.startswith('--')]
opt = dict((a[2:].split('=') + ['1'])[:2] for a in sys.argv[1:] if a.startswith('--'))
where, names = args[0], args[1:]
VW, VH = map(int, opt.get('view', '1278x590').split('x'))
CAM = -24  # (hero.gd: he stands so many dots under the picture's middle)

def solid(path):
    b = open(path, 'rb').read()
    n = struct.unpack('<I', b[4:8])[0]
    head, base = json.loads(gzip.decompress(b[12:12 + n])), 12 + n
    return head, lambda at: np.asarray(Image.open(io.BytesIO(b[base + at[0]:base + at[0] + at[1]])).convert('RGB'))[:, :, 0]

def layout(name):
    f = f'godot/assets/{name}/layout.json'
    return json.load(open(f)) if os.path.exists(f) else json.loads(gzip.open(f + '.gz').read())

def cover(name):
    """What the place covers (1: a thing that stands on it, 2: its ground and its rock), its left, its top."""
    head, pic = solid(f'{where}/{name}.solid')
    B = head['blocks']
    x0, y0 = min(b[0] for b in B) - 1024, min(b[1] for b in B) - 512
    x1, y1 = max(b[0] for b in B) + 1536, max(b[1] for b in B) + 1536
    M = np.zeros((y1 - y0, x1 - x0), dtype=np.uint8)
    for b in B:
        M[b[1] - y0:b[1] - y0 + 512, b[0] - x0:b[0] - x0 + 512] = (pic(b[2:4])[:512] > 0) * 2
    sheet = pic(head['sheet']['at'])
    for p in head['pieces'] + [q for m in head['movers'] for q in (m['steps'][0]['pics'] if m['steps'] else [])]:
        a, t = sheet[p[1]:p[1] + p[3], p[0]:p[0] + p[2]], M[p[5] - y0:p[5] - y0 + p[3], p[4] - x0:p[4] - x0 + p[2]]
        if a.shape == t.shape:
            t[(a > 0) & (t == 0)] = 1
    return M, x0, y0

def way(L):
    at = lambda p: int(p['y']) * L['w'] + int(p['x'])
    a, b = at(L['start']), at(L['boss'])
    came, q = {a: a}, deque([a])
    while q:
        c = q.popleft()
        for d in (1, -1, L['w'], -L['w']):
            if 0 <= c + d < len(L['walk']) and L['walk'][c + d] and c + d not in came:
                came[c + d] = c
                q.append(c + d)
    if 'all' in opt:
        return [(c % L['w'] + .5, c // L['w'] + .5) for c in came]
    out, c = [], b
    while c in came and c != a:
        out.append((c % L['w'] + .5, c // L['w'] + .5))
        c = came[c]
    return out[::-1]

bad = False
for name in names:
    M, x0, y0 = cover(name)
    P = [tuple(map(float, opt['at'].split(',')))] if 'at' in opt else way(layout(name))
    most, worst, total, pictures = 0, None, 0, 0
    for x, y in P:
        cx, cy = round((x - y) * 32) - x0, round((x + y) * 16) + CAM - y0
        top = cy - VH // 2
        V = M[max(0, top):top + VH, max(0, cx - VW // 2):cx + VW // 2]
        under = (V == 0) & (np.maximum.accumulate(V, axis=0) == 2)
        n = int(under.sum())
        total += n
        pictures += n > 0
        if n > most:
            most, worst = n, (x, y)
        if 'out' in opt:
            o = np.zeros((*V.shape, 3), dtype=np.uint8)
            o[V == 2] = (120, 120, 130); o[V == 1] = (160, 150, 120); o[under] = (230, 30, 60)
            Image.fromarray(o).save(opt['out'])
    bad |= total > 0
    print(f"UNDERCLIFF {name}: {total} dots in {pictures} of {len(P)} pictures ({VW} x {VH}); the most {most} at {worst} {'WRONG' if total else 'OK'}")
sys.exit(1 if bad else 0)
