# THE TINKERER'S NEW MOVES, BAKED, step two: laid on sheets the game's own baked_hero.gd reads, one byte a dot on disk (a PNG with a list of colours).
#   python3 tools/tinkerer_moves_pack.py <raw dir of tools/tinkerer_moves_bake.ts> <things dir>    -> godot/assets/heroes/tinkerer_moves*.png, .json; the table; <raw dir>/expect.json
# HER without her wrench is `tinkerer_moves`; each wrench alone is `tinkerer_moves-<wrench>`, the same lists, the same pictures, laid over her: together they are, dot for
# dot, the picture painted with that wrench. Everyday lists are held; SALVO's and her fall's are packs, one a side, let go of when not wanted.
import hashlib, json, os, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from tinkerer_moves_fx import *
RAW, THINGS = sys.argv[1:3]; OUT = os.path.join(ROOT, 'godot/assets/heroes'); DOC = os.path.join(ROOT, 'docs/audit/2026-12-24/heroes6/tinkerer')
sides = [json.load(open(f'{RAW}/{v}.json')) for v in range(8)]; W, H, AX, AY = (sides[0][k] for k in ('w', 'h', 'ax', 'ay')); raw = [np.memmap(f'{RAW}/{v}.bin', np.uint8, 'r').reshape(-1, H, W, 4) for v in range(8)]
LISTS = list(dict.fromkeys(t['list'] for t in sides[0]['told'])); LISTS.sort(key=lambda n: (n.startswith('big'), n == 'fall')); HELD = [n for n in LISTS if not n.startswith('big') and n != 'fall']
FPS = {'big_1': 15, 'big_2': 15, 'fall': 15}; HIT = {'tap1': (7, 15), 'tap2': (7, 15), 'tap3': (7, 16), 'hold': (8, 16), 'big_go': (2, None)}; ROUND = ('big_1', 'big_2', 'big_3', 'big_walk', 'big_walk_2', 'big_walk_3')
num = lambda n: len([1 for t in sides[0]['told'] if t['list'] == n])
def png(path, a):
    """One byte a dot where 256 colours do."""
    f = np.where(a[..., 3:] > 0, a, 0).reshape(-1, 4).copy(); k = f.view(np.uint32).ravel(); c, inv = np.unique(k, return_inverse=True)
    if len(c) > 256: Image.fromarray(a, 'RGBA').save(path, optimize=True); return len(c), False
    p = c.view(np.uint8).reshape(-1, 4); im = Image.fromarray(inv.reshape(a.shape[:2]).astype(np.uint8), 'P'); im.putpalette(p[:, :3].tobytes()); im.save(path, optimize=True, transparency=bytes(p[:, 3].tolist())); return len(c), True
class Sheet:
    def __init__(s, w=1024, most=2048): s.w, s.most, s.its = w, most, []
    def lay(s):
        order = sorted(range(len(s.its)), key=lambda i: (-(s.its[i].shape[0] >> 2), i)); x = y = row = 0; at = {}; n = 0; hs = []
        for i in order:
            h, w = s.its[i].shape[:2]
            if x + w > s.w: x = 0; y += row; row = 0
            if y + h > s.most: hs.append(y); n += 1; x = y = row = 0
            at[i] = (n, x, y, w, h); x += w; row = max(row, h)
        hs.append(y + row); out = [np.zeros((h, s.w, 4), np.uint8) for h in hs]
        for i, (n, x, y, w, h) in at.items(): out[n][y:y + h, x:x + w] = s.its[i]
        return out, at
def trim(a):
    ys, xs = np.nonzero(a[..., 3])
    if not len(ys): return np.zeros((2, 2, 4), np.uint8), AX, AY
    x0, x1, y0, y1 = xs.min() & ~1, (xs.max() + 2) & ~1, ys.min() & ~1, (ys.max() + 2) & ~1; return np.asarray(a[y0:y1, x0:x1]).copy(), int(x0), int(y0)
EXPECT, SUM = {}, {}
for f in os.listdir(OUT):
    if f.startswith('tinkerer_moves') and f.endswith(('.png', '.json')): os.remove(f'{OUT}/{f}')
def group(name, pic, aura):
    parts, pat, frames, at, packs, seen, held, disk, moved = [], {}, [], [], [], {}, 0, 0, {}
    def part(w, h, x0, y0):
        q = {'w': w / 2, 'h': h / 2, 'ax': (AX - x0) / 2, 'ay': (AY - y0) / 2, 'density': 2}
        if aura: q['aura'] = {'x': (AX - 4 - x0) / 2, 'y': (AY - 30 - y0) / 2, 'r': 23, 'color': '#28dcf0', 'a': 0.2}
        k = json.dumps(q); 
        if k not in pat: pat[k] = len(parts); parts.append(q)
        return pat[k]
    main = Sheet(); info = []; pk = {}
    for v in range(8):
        for t in sides[v]['told']:
            a, x0, y0 = trim(pic(v, t)); L, i = LISTS.index(t['list']), t['i']; p = part(a.shape[1], a.shape[0], x0, y0); key = hashlib.md5(a.tobytes() + bytes([p & 255, p >> 8])).digest()
            EXPECT[f'{name}|{v}|{L}|{i}'] = hashlib.md5(np.where(a[..., 3:] > 0, a, 0).tobytes()).hexdigest()
            if t['list'] in HELD:
                if key not in seen: seen[key] = len(info); info.append(p); main.its.append(a)
                at += [v, L, i, seen[key]]
            else:
                s = pk.setdefault(('fall' if t['list'] == 'fall' else 'big', v), {'sh': Sheet(512), 'p': [], 'at': [], 'seen': {}})
                if key not in s['seen']: s['seen'][key] = len(s['p']); s['p'].append(p); s['sh'].its.append(a)
                s['at'] += [0, v, L, i, s['seen'][key]]
    out, where = main.lay(); names = []; cols = 0
    for n, o in enumerate(out): f = f'{name}-{n}.png'; names.append(f); cols = max(cols, png(f'{OUT}/{f}', o)[0]); held += o.shape[0] * o.shape[1]; disk += os.path.getsize(f'{OUT}/{f}')
    frames = [[*where[i], info[i]] for i in range(len(info))]; most = 0
    for (kind, v), s in sorted(pk.items()):
        o, wh = s['sh'].lay(); assert len(o) == 1, (kind, v, len(o)); f = f'{name}-{kind}-{v}.png'; cols = max(cols, png(f'{OUT}/{f}', o[0])[0]); disk += os.path.getsize(f'{OUT}/{f}'); moved[kind] = moved.get(kind, []) + [o[0].shape[0] * o[0].shape[1]]
        packs.append({'name': f'{kind}-{v}', 'sheet': f, 'frames': [[*wh[i][1:], s['p'][i]] for i in range(len(s['p']))], 'at': s['at']})
    lens = [[num(n) for n in LISTS]] * 8; roll = LISTS.index('roll'); town = [[num(n) if n == 'roll' else 0 for n in LISTS]] * 8
    d = {'mark': 'moves', 'group': name, 'names': {n: i for i, n in enumerate(LISTS)}, 'sheets': names, 'frames': frames, 'parts': parts, 'packs': packs,
         'keys': [{'cls': 'tinkerer', 'place': 'dungeon', 'vet': False, 'lens': lens, 'at': at}, {'cls': 'tinkerer', 'place': 'town', 'vet': False, 'lens': town, 'at': [q for i in range(0, len(at), 4) if at[i + 1] == roll for q in at[i:i + 4]]}]}
    if aura:
        d['fps'] = {n: FPS.get(n, 30) for n in LISTS}; d['hit'] = {n: h / FPS.get(n, 30) for n, (h, _) in HIT.items()}; d['next'] = {n: k / 30 for n, (_, k) in HIT.items() if k}
        d['points'] = {k: {n: [[t[k] for t in sides[v]['told'] if t['list'] == n] for v in range(8)] for n in (('tap1', 'tap2', 'tap3') if k == 'hand' else [m for m in LISTS if m.startswith('big')])} for k in ('hand', 'mouth', 'butt')}
    json.dump(d, open(f'{OUT}/{name}.json', 'w'), separators=(',', ':')); disk += os.path.getsize(f'{OUT}/{name}.json')
    SUM[name] = {'held': held, 'disk': disk, 'big': max(moved['big']), 'fall': max(moved['fall']), 'colours': cols, 'pictures': len(info) + sum(len(s['p']) for s in pk.values())}; print(name, SUM[name], flush=True)
group('tinkerer_moves', lambda v, t: raw[v][t['pics'][0]], True)
gone = 0
for k, skin in enumerate(sides[0]['skins'][1:], 1):
    def layer(v, t):
        global gone
        b, f = raw[v][t['pics'][0]], raw[v][t['pics'][k]]; m = (b != f).any(-1); gone += int((m & (f[..., 3] == 0)).sum()); return np.where(m[..., None], f, 0)
    group(f'tinkerer_moves-{skin}', layer, False)
print('dots a wrench would have to rub out:', gone)
# WHAT FLIES: her vial turned (8), her rocket every 15 degrees in two sizes, a vial breaking (16, over and under the figures), the rack's mouth in eight ways
its, at = [], {}
def add(n, a, ax, ay):
    ys, xs = np.nonzero(a[..., 3]); 
    if not len(ys): return
    q = a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; at[n] = [len(its), q.shape[1], q.shape[0], int(ax - xs.min()), int(ay - ys.min())]; its.append(q)
for f in sorted(os.listdir(THINGS)):
    if f.startswith(('vial_', 'rocket')): add(f[:-4], np.asarray(Image.open(f'{THINGS}/{f}').convert('RGBA')), 24, 24)
V, VO = vialburst(44, 9)
for i, (o, u) in enumerate(V): add(f'break_over_{i}', PAL_VIAL[o], *VO); add(f'break_under_{i}', PAL_VIAL[u], *VO)
for v, (n, dx, dy) in enumerate((('front', .9, .45), ('back', .9, -.45), ('toward', 0, .6), ('frontL', -.9, .45), ('sideL', -1, 0), ('backL', -.9, -.45), ('away', 0, -.6), ('side', 1, 0))):
    M, MO = muzzle(dx, dy, .75, 3 + v, 7)
    for i, m in enumerate(M): add(f'mouth_{n}_{i}', PAL[m], *MO)
s = Sheet(512, 4096); s.its = its; o, wh = s.lay(); png(f'{OUT}/tinkerer_moves_things.png', o[0]); json.dump({'at': {n: [*wh[i][1:], ax, ay] for n, (i, w, h, ax, ay) in at.items()}}, open(f'{OUT}/tinkerer_moves_things.json', 'w'), separators=(',', ':'))
SUM['things'] = {'held': o[0].shape[0] * o[0].shape[1], 'disk': sum(os.path.getsize(f'{OUT}/tinkerer_moves_things.{e}') for e in ('png', 'json'))}; print('things', SUM['things'])
json.dump(EXPECT, open(f'{RAW}/expect.json', 'w')); json.dump(SUM, open(f'{RAW}/sum.json', 'w'))
MB = lambda b: f'{b / 1e6:.2f}'; layers = [k for k in SUM if k.startswith('tinkerer_moves-')]
print('ON DISK', MB(sum(x['disk'] for x in SUM.values())), 'HELD', MB(SUM['tinkerer_moves']['held'] + max(SUM[k]['held'] for k in layers) + SUM['things']['held']), 'BIG besides, one side', MB(SUM['tinkerer_moves']['big'] + max(SUM[k]['big'] for k in layers)), 'FALL', MB(SUM['tinkerer_moves']['fall'] + max(SUM[k]['fall'] for k in layers)))
rows = []
P7 = {(t['list'], t['i']): t for t in sides[7]['told']}
for n in LISTS:
    fps, h = FPS.get(n, 30), HIT.get(n); pt = ''
    if h: t = P7[(n, h[0])]; q = t['mouth'] if n == 'big_go' else t['hand']; pt = f"{q[0]:g}, {q[1]:g}"
    rows.append(f"| {LISTS.index(n)} | `{n}` | {num(n)} | {fps} | {num(n) / fps:.2f}{', round' if n in ROUND else ''} | {h[0] if h else ''} | {f'{h[0] / fps:.3f}' if h else ''} | {h[1] if h and h[1] else ''} | {pt} | {'held' if n in HELD else 'pack'} |")
open(f'{RAW}/table.md', 'w').write('\n'.join(rows) + '\n')
