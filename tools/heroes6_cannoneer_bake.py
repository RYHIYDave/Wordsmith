# THE CANNONEER BAKED: every list in eight true sides, ONE BYTE A DOT (which colour of a list), his guns' four looks as four lists of colours.
#   python3 tools/heroes6_cannoneer_bake.py <scratch dir>        -> godot/assets/heroes/cannoneer_anew.json and cannoneer_anew-<pack>-<n>.png; read back and checked dot for dot
import json, os, subprocess, sys, glob
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image
from heroes6_cannoneer_fx import blast, muzzle, PAL
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); OUT = f'{ROOT}/godot/assets/heroes'; T = f'{sys.argv[1]}/bake'; os.makedirs(T, exist_ok=True)
BY_SIDE = ('big', 'habits', 'fall')   # (a sheet to each side: only the side that is seen need be held)
SIDES = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side']
PACKS = {'fight': ['stand', 'run', 'tap1', 'tap2', 'tap3', 'hold', 'roll', 'struck_f', 'struck_b'], 'town': ['town_stand', 'town_walk'], 'big': ['big_in', 'big_1', 'big_2', 'big_3', 'big_go', 'big_end'], 'habits': ['stand_hitch', 'stand_wipe'], 'fall': ['fall'], 'card': ['ready']}
subprocess.run(['npx', 'esbuild', 'tools/heroes6_cannoneer_bake.ts', '--bundle', '--platform=node', '--format=esm', f'--outfile={T}/paint.mjs', '--log-level=error'], cwd=ROOT, check=True)
jobs = [['things']] + [[l, s] for p, ls in PACKS.items() for l in ls for s in (SIDES if p != 'card' else ['front'])]
# (painted once for one state of the painter: run again to pack anew, and only what is missing is painted)
import hashlib
MARK = hashlib.sha256(open(f'{T}/paint.mjs', 'rb').read()).hexdigest()[:12]
def paint(j):
    ok = f"{T}/{'-'.join(j)}.{MARK}"
    if os.path.exists(ok): return 0
    r = subprocess.run(['node', f'{T}/paint.mjs', T, *j], cwd=ROOT, capture_output=True, text=True)
    if r.returncode or r.stdout.strip(): print(j, r.stdout.strip(), r.stderr[-400:])
    if not r.returncode: open(ok, 'w').close()
    return r.returncode
with ThreadPoolExecutor(4) as ex: assert not any(ex.map(paint, jobs)), 'a job failed'
# ---- the colours
table = {0: 0}
def number(rgba):
    v = rgba.view('<u4').reshape(-1); u, inv = np.unique(v, return_inverse=True)
    return np.array([table.setdefault(int(c) if (int(c) >> 24) else 0, len(table)) for c in u], np.uint16)[inv]
class Pack:
    def __init__(s, name): s.name, s.p, s.seen = name, [], {}
    def add(s, a):
        k = (a.shape, a.tobytes())
        if k not in s.seen: s.seen[k] = len(s.p); s.p.append(a)
        return s.seen[k]
    def lay(s):
        order = sorted(range(len(s.p)), key=lambda i: (-s.p[i].shape[0], -s.p[i].shape[1])); area = sum(a.size for a in s.p); W = 2048 if area > 900000 else 1024 if area > 200000 else 512
        s.where = [None] * len(s.p); sheet = x = y = row = 0; tall = [0]
        for i in order:
            h, w = s.p[i].shape
            if x + w > W: x = 0; y += row; row = 0
            if y + h > 2048: sheet += 1; tall.append(0); x = y = row = 0
            s.where[i] = (sheet, x, y); row = max(row, h); x += w; tall[sheet] = max(tall[sheet], y + h)
        s.sheets = []; s.held = 0
        for n, h in enumerate(tall):
            a = np.zeros((h, W), np.uint8)
            for i, (sh, px, py) in enumerate(s.where):
                if sh == n: a[py:py + s.p[i].shape[0], px:px + s.p[i].shape[1]] = s.p[i]
            f = f'cannoneer_anew-{s.name}-{n}.png'; Image.fromarray(a, 'L').save(f'{OUT}/{f}', optimize=True); s.sheets.append(f); s.held += a.size
packs, lists, wait = {}, {}, []
def rect(pk, cut, b):
    if cut is None: return 0
    a = number(b[cut['at'] // 4:cut['at'] // 4 + cut['w'] * cut['h']].copy()).reshape(cut['h'], cut['w'])
    r = [pk, a, cut['x'], cut['y']]; wait.append(r); return r
for pk, ls in PACKS.items():
    for l in ls:
        for sd in (SIDES if pk != 'card' else ['front']):
            j = json.load(open(f'{T}/{l}-{sd}.json')); b = np.fromfile(f'{T}/{l}-{sd}.bin', np.uint8).reshape(-1, 4)
            e = lists.setdefault(l, dict(pack=pk, fps=j['fps'], n=len(j['frames']), loop=j['loop'], hit=j['hit'], chain=j['chain'], sides={}))
            if pk in BY_SIDE: e['by_side'] = True
            q = f'{pk}_{sd}' if pk in BY_SIDE else pk
            e['sides'][sd] = [[rect(q, f['body'], b), [rect(q, k, b) for k in f['kegs']], [*f['muzzle'], *f['way'], int(f['before'])]] for f in j['frames']]
# (the card: him in town, then the gun taken down; the bag's figure: him standing; both from the front, in a small pack of their own)
for new, old in (('card', 'town_stand'), ('doll', 'stand')):
    o = lists[old]; again = lambda r: r and (wait.append(q := ['card', *r[1:]]) or q)
    lists[new] = {**o, 'pack': 'card', 'sides': {'front': [[again(b), [again(k) for k in ks], m] for b, ks, m in o['sides']['front']]}}
# ---- what he throws, puts down and leaves in the air
t = json.load(open(f'{T}/things.json')); tb = np.fromfile(f'{T}/things.bin', np.uint8).reshape(-1, 4); things = {}
def thing(name, pk, pics, fps, loop=False, at=None): things[name] = dict(pack=pk, n=len(pics), loop=loop, pics=pics, **({'at': at} if at else {'fps': fps}))
O = t['out']; thing('keg', 'things', [rect('things', O['keg'][0], tb)], 1); thing('keg_lit', 'things', [rect('things', c, tb) for c in O['keg'][1:]], 8)
for k in ('ball', 'ball_big'): thing(k, 'things', [rect('things', c, tb) for c in O[k]], 15, True)
thing('gun_icon', 'card', [rect('card', O['gun'][0], tb)], 1); thing('gun_floor', 'things', [rect('things', O['gun'][1], tb)], 1)
def fx(pk, a, org):
    ys, xs = np.where(a > 0)
    if not len(ys): return 0
    c = a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; r = [pk, number(PAL[c].copy()).reshape(c.shape), int(xs.min() - org[0]), int(ys.min() - org[1])]; wait.append(r); return r
for sd in SIDES:
    w1, w2 = lists['tap1']['sides'][sd][lists['tap1']['hit']][2], lists['big_go']['sides'][sd][lists['big_go']['hit']][2]
    p, o = muzzle(w1[2], w1[3], .85, 3); thing(f'flash_{sd}', 'things', [fx('things', a, o) for a in p[:11]], 30)
    p, o = muzzle(w2[2], w2[3], 1.25, 3); thing(f'flash_big_{sd}', 'blast', [fx('blast', a, o) for a in p[:11]], 30)
p, o = blast(55, seed=5, last=16); thing('burst', 'things', [fx('things', a, o) for a in p], 30)
p, o = blast(58, seed=8, last=16, big=4); thing('burst_keg', 'things', [fx('things', a, o) for a in p], 30)
AT = [0, 1, 2, 3, 5, 8, 11, 15, 19]
for k, r, n, rocks in ((1, 72, 11, 24), (2, 108, 13, 34), (3, 142, 16, 50)): p, o = blast(r, 1.2, seed=11, last=24, n=n, rocks=rocks, big=3 + k); thing(f'burst_big_{k}', 'blast', [fx('blast', p[a], o) for a in AT], 0, at=[round(a / 30, 3) for a in AT] + [round(24 / 30, 3)])
assert len(table) <= 256, f'{len(table)} colours'
# ---- laid
for r in wait: P = packs.setdefault(r[0], Pack(r[0])); r.append(P.add(r[1].astype(np.uint8)))
for f in glob.glob(f'{OUT}/cannoneer_anew-*.png'): os.remove(f)
for P in packs.values(): P.lay()
def done(r):
    if not r: return 0
    P = packs[r[0]]; s, x, y = P.where[r[4]]; h, w = r[1].shape; return [s, x, y, w, h, r[2], r[3]]
cols = [f'{(c & 255) << 16 | (c >> 8 & 255) << 8 | c >> 16 & 255:06x}{c >> 24:02x}' for c, _ in sorted(table.items(), key=lambda kv: kv[1])]; cols[0] = '00000000'
# (each look: for a colour of the plain gun, that of its own at the same tone, the match's light on it or not: art/anew_solid.ts GLOW)
GLOW = ['0c3a62', '0e5678', '127c98', '1ea8c0', '48d4e0', '98f2f0']; hx = lambda c: [int(c[i:i + 2], 16) for i in (0, 2, 4)]; plain = {c[:6]: i for i, c in enumerate(cols) if c[6:] == 'ff'}; looks = {'dockside': {}}
def tone(r, n, st): c, g = hx(r[n][1:]), hx(GLOW[min(5, n)]); k = (0, .5, .78)[st]; return ''.join(f'{int(np.floor(a + (b - a) * k + .5)):02x}' for a, b in zip(c, g))
for nm, L in t['looks'].items():
    if nm == 'dockside': continue
    ch = looks[nm] = {}
    for role in t['roles']:
        for n in range(7):
            for st in range(3):
                i = plain.get(tone(t['looks']['dockside'][role], n, st))
                if i is not None: ch[str(i)] = tone(L[role], n, st) + 'ff'
J = dict(id='cannoneer', what='tools/heroes6_cannoneer_bake.py; docs/audit/2026-12-24/heroes6/cannoneer/BAKED.md says how to read it', density=2, order=SIDES, colours=cols, looks=looks, packs={k: P.sheets for k, P in packs.items()},
    lists={k: {**e, 'sides': {s: [[done(b), [done(q) for q in ks], m] for b, ks, m in fs] for s, fs in e['sides'].items()}} for k, e in lists.items()}, things={k: {**e, 'pics': [done(p) for p in e['pics']]} for k, e in things.items()})
json.dump(J, open(f'{OUT}/cannoneer_anew.json', 'w'), separators=(',', ':'))
# ---- READ BACK: every picture out of its sheet, dot for dot
J = json.load(open(f'{OUT}/cannoneer_anew.json')); sh = {f: np.asarray(Image.open(f'{OUT}/{f}')) for P in J['packs'].values() for f in P}; bad = n = 0
for r in wait:
    s, x, y, w, h, ox, oy = done(r); a = sh[J['packs'][r[0]][s]][y:y + h, x:x + w]; n += 1; bad += int((a != r[1]).any())
disk = sum(os.path.getsize(f'{OUT}/{f}') for f in sh) + os.path.getsize(f'{OUT}/cannoneer_anew.json')
print(f'BAKED: {n} pictures cut, {sum(len(P.p) for P in packs.values())} different, {bad} not as painted; {len(cols)} colours; looks change ' + ', '.join(f'{k} {len(v)}' for k, v in looks.items()))
g = {}
for k, P in packs.items(): g.setdefault(k.split('_')[0], []).append(P.held / 1e6)
print('held (MB): ' + ', '.join(f'{k} {sum(v):.2f}' + (f' (a side {max(v):.2f} at most)' if len(v) > 1 else '') for k, v in g.items()))
m = {k: max(v) for k, v in g.items()}; fight = m['fight'] + m['things'] + m['blast'] + m['big'] + max(m['habits'], m['fall'])
print(f"at once in a dungeon, the big blast and one side of the big move and of a habit or his fall with it: {fight:.2f}; in town {m['town']:.2f}; on his card {m['card']:.2f}")
print(f'on disk {disk / 1e6:.2f} MB, {len(sh)} sheets, the json {os.path.getsize(OUT + "/cannoneer_anew.json") / 1e6:.2f}')
