# THE TINKERER DRAWN LARGE, BAKED, step two: laid on sheets, one byte a dot on disk (a PNG with a list of colours).
#   python3 tools/first/tinkerer_pack.py <raw dir of tools/first/tinkerer_bake.ts> <fx dir of tools/first/tinkerer_fx.ts>
#   -> godot/assets/first/tinkerer/moves.json, moves-N.png: her body, as godot/scripts/baked_hero.gd reads a hero's file (names, sheets, frames, parts, keys; fps, hit, next in seconds)
#   -> godot/assets/first/tinkerer/air.json, air-N.png: what is not her body: the sweep of the wrench picture by picture, steam, the clang, the burst; and where the turret and her pipe are
import hashlib, json, os, sys
import numpy as np
from PIL import Image
RAW, FX = sys.argv[1:3]; ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); OUT = os.path.join(ROOT, 'godot/assets/first/tinkerer'); os.makedirs(OUT, exist_ok=True)
SIDES = [json.load(open(f'{RAW}/{v}.json')) for v in range(8)]; W, H, AX, AY = (SIDES[0][k] for k in ('w', 'h', 'ax', 'ay'))
raw = [np.fromfile(f'{RAW}/{v}.bin', np.uint8).reshape(-1, H, W, 4) for v in range(8)]
def png(path, a):
    f = np.where(a[..., 3:] > 0, a, 0).reshape(-1, 4).copy(); c, inv = np.unique(f.view(np.uint32).ravel(), return_inverse=True)
    if len(c) > 256: Image.fromarray(a, 'RGBA').save(path, optimize=True); return len(c)
    p = c.view(np.uint8).reshape(-1, 4); im = Image.fromarray(inv.reshape(a.shape[:2]).astype(np.uint8), 'P'); im.putpalette(p[:, :3].tobytes()); im.save(path, optimize=True, transparency=bytes(p[:, 3])); return len(c)
class Sheet:
    def __init__(s, w=2048, most=2048): s.w, s.most, s.its, s.seen = w, most, [], {}
    def add(s, a):
        k = hashlib.md5(a.tobytes() + str(a.shape).encode()).digest()
        if k not in s.seen: s.seen[k] = len(s.its); s.its.append(a)
        return s.seen[k]
    def lay(s):
        x = y = row = n = 0; at = {}; hs = []
        for i in sorted(range(len(s.its)), key=lambda i: (-s.its[i].shape[0], i)):
            h, w = s.its[i].shape[:2]
            if x + w > s.w: x = 0; y += row; row = 0
            if y + h > s.most: hs.append(y); n += 1; x = y = row = 0
            at[i] = [n, x, y, w, h]; x += w; row = max(row, h)
        hs.append(y + row); out = [np.zeros((h, s.w, 4), np.uint8) for h in hs]
        for i, (n, x, y, w, h) in at.items(): out[n][y:y + h, x:x + w] = s.its[i]
        return out, at
def trim(a, ax=AX, ay=AY):
    ys, xs = np.nonzero(a[..., 3])
    if not len(ys): return np.zeros((2, 2, 4), np.uint8), ax, ay
    x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1; return a[y0:y1, x0:x1].copy(), int(ax - x0), int(ay - y0)
for f in os.listdir(OUT):
    if f.startswith(('moves', 'air')) and not f.endswith('.import'): os.remove(f'{OUT}/{f}')
LISTS = list(dict.fromkeys(t['list'] for t in SIDES[0]['told'])); num = {n: sum(t['list'] == n for t in SIDES[0]['told']) for n in LISTS}
# her body
sh, parts, pat, info, at = Sheet(), [], {}, {}, []
for v in range(8):
    for t in SIDES[v]['told']:
        a, ax, ay = trim(raw[v][t['pic']]); i = sh.add(a); q = json.dumps([a.shape[1] / 2, a.shape[0] / 2, ax / 2, ay / 2])
        if q not in pat: pat[q] = len(parts); w, h, x, y = json.loads(q); parts.append({'w': w, 'h': h, 'ax': x, 'ay': y, 'density': 2})
        at += [v, LISTS.index(t['list']), t['i'], info.setdefault((i, pat[q]), len(info))]
out, where = sh.lay(); names = []
for n, o in enumerate(out): names.append(f'moves-{n}.png'); print(names[-1], o.shape, png(f'{OUT}/{names[-1]}', o), 'colours')
B = SIDES[0]['blows']
json.dump({'group': 'first-tinkerer_moves', 'names': {n: i for i, n in enumerate(LISTS)}, 'sheets': names, 'frames': [[*where[i], p] for i, p in info], 'parts': parts, 'packs': [],
    'keys': [{'cls': 'tinkerer', 'place': p, 'vet': False, 'lens': [[num[n] for n in LISTS]] * 8, 'at': at} for p in ('dungeon',)],
    'fps': {n: 30 for n in LISTS}, 'hit': {n: B[n]['hit'] / 30 for n in LISTS if n in B}, 'next': {n: B[n]['next'] / 30 for n in LISTS if n in B}}, open(f'{OUT}/moves.json', 'w'), separators=(',', ':'))
# the air
sh, its = Sheet(), {}
for v in range(8):
    for t in SIDES[v]['told']:
        for k in ('over', 'under'):
            if t[k] >= 0: a, ax, ay = trim(raw[v][t[k]]); its[f"{k}:{t['list']}:{v}:{t['i']}"] = (sh.add(a), ax, ay)
fx, fj = np.fromfile(f'{FX}/fx.bin', np.uint8), json.load(open(f'{FX}/fx.json')); ORD = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side']; many = {}
for n, (off, c, w, h, ax, ay) in fj.items():
    m = n
    for i, s in enumerate(ORD):
        if n.endswith('_' + s): m = f'{n[:-len(s) - 1]}:{i}'
    many[m] = c
    for i in range(c): a, x, y = trim(fx[off + i * w * h * 4:off + (i + 1) * w * h * 4].reshape(h, w, 4), ax, ay); its[f'{m}:{i}'] = (sh.add(a), x, y)
out, where = sh.lay(); names = []
for n, o in enumerate(out): names.append(f'air-{n}.png'); print(names[-1], o.shape, png(f'{OUT}/{names[-1]}', o), 'colours')
json.dump({'sheets': names, 'at': {n: [*where[i], ax, ay] for n, (i, ax, ay) in its.items()}, 'many': many, 'blows': B,
    'turret': {n: [[t['turret'] for t in S['told'] if t['list'] == n] for S in SIDES] for n in LISTS}, 'pipe': {n: [[t['pipe'] for t in S['told'] if t['list'] == n] for S in SIDES] for n in LISTS}}, open(f'{OUT}/air.json', 'w'), separators=(',', ':'))
print('on disk', sum(os.path.getsize(f'{OUT}/{f}') for f in os.listdir(OUT) if not f.endswith('.import')) // 1024, 'KB;', len(info), 'pictures of her,', len(its), 'of the air')
