# THE CANNONEER BAKED: every list in eight true sides, ONE BYTE A DOT (which colour of a list), his guns' four looks as four lists of colours.
# In the layout every hero's file has (godot/scripts/baked_hero.gd), its lists by name (heroes/six_art.gd; docs/audit/2026-12-24/swipe-hold/HOW.md):
#   cannoneer_anew.json          he, no keg on his back      cannoneer_anew-keg1.json, -keg2, -keg3    the same lists and numbers, on the same sheets: what each keg adds
#   cannoneer_anew-things.json   what he throws, puts down and leaves in the air, one list each
#   python3 tools/heroes6_cannoneer_bake.py <scratch dir>        read back and checked dot for dot
import json, os, subprocess, sys, glob
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image
from heroes6_cannoneer_fx import burst, muzzle, PAL
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); OUT = f'{ROOT}/godot/assets/heroes'; T = f'{sys.argv[1]}/bake'; os.makedirs(T, exist_ok=True)
NAMED = {'stand_hitch': 'stand2', 'stand_wipe': 'stand3'}
BY_SIDE = ('big', 'habits', 'fall', 'belly')   # (a sheet to each side: only the side that is seen need be held)
SIDES = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side']
PACKS = {'fight': ['stand', 'run', 'tap1', 'tap2', 'tap3', 'hold', 'roll', 'struck_f', 'struck_b'], 'town': ['town_stand', 'town_walk'], 'belly': ['cannonball'], 'big': ['big_in', 'big_1', 'big_2', 'big_3', 'big_go', 'big_end'], 'walk': ['big_walk', 'big_walk_2', 'big_walk_3', 'big_lift_0', 'big_lift_12', 'big_take', 'big_take_3', 'big_set_0', 'big_set_12', 'big_set_3_0', 'big_set_3_12', 'big_plant_0', 'big_plant_12'], 'habits': ['stand_hitch', 'stand_wipe'], 'fall': ['fall'], 'card': ['ready']}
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
        W = max(W, max(a.shape[1] for a in s.p)); s.where = [None] * len(s.p); x = y = row = 0; sheets = [0]
        for i in order:
            h, w = s.p[i].shape
            if x + w > W: x = 0; y += row; row = 0
            if y + h > 2048 and s.many: sheets.append(0); x = y = row = 0
            s.where[i] = (len(sheets) - 1, x, y); row = max(row, h); x += w; sheets[-1] = max(sheets[-1], y + h)
        s.sheets = []; s.held = 0; assert max(sheets) <= 4096, (s.name, sheets)
        for n, h in enumerate(sheets):
            a = np.zeros((h, W), np.uint8)
            for i, (sh, px, py) in enumerate(s.where):
                if sh == n: a[py:py + s.p[i].shape[0], px:px + s.p[i].shape[1]] = s.p[i]
            f = f'cannoneer_anew-{s.name}{f"-{n}" if s.many else ""}.png'; Image.fromarray(a, 'L').save(f'{OUT}/{f}', optimize=True); s.sheets.append(f); s.held += a.size
packs, wait = {}, []
CLEAR = np.zeros((1, 1), np.uint8)
def rect(pk, a, ox, oy): r = [pk, a.astype(np.uint8), ox, oy]; wait.append(r); return r
def cut(pk, c, b): return rect(pk, CLEAR, 0, 0) if c is None else rect(pk, number(b[c['at'] // 4:c['at'] // 4 + c['w'] * c['h']].copy()).reshape(c['h'], c['w']), c['x'], c['y'])
# he: name -> its numbers and, for each side, body and three kegs by picture
him = {}
for pk, ls in PACKS.items():
    for l in ls:
        e = him[NAMED.get(l, l)] = dict(sides=[None] * 8)
        for si, sd in enumerate(SIDES if pk != 'card' else ['front']):
            j = json.load(open(f'{T}/{l}-{sd}.json')); b = np.fromfile(f'{T}/{l}-{sd}.bin', np.uint8).reshape(-1, 4); q = f'{pk}_{sd}' if pk in BY_SIDE else pk
            if j.get('stands'): e.setdefault('stands', {})[si] = j['stands']
            e.update(pack=pk, n=len(j['frames']), fps=j['fps'], hit=j['hit'], chain=j['chain'], loop=j['loop'])
            e['sides'][si] = dict(pics=[[cut(q, f['body'], b), *[cut(q, k, b) for k in f['kegs']]] for f in j['frames']], mouth=[[*f['muzzle'], *f['way'], int(f['before'])] for f in j['frames']])
for new, old in (('card', 'town_stand'), ('doll', 'stand')):
    o = him[old]; him[new] = {**o, 'pack': 'card', 'sides': [dict(pics=[[rect('card', r[1], r[2], r[3]) for r in p] for p in o['sides'][0]['pics']], mouth=o['sides'][0]['mouth'])] + [None] * 7}
# ---- what he throws, puts down and leaves
t = json.load(open(f'{T}/things.json')); tb = np.fromfile(f'{T}/things.bin', np.uint8).reshape(-1, 4); things = {}
def thing(name, pk, pics, fps, loop=False, at=None, **more): things[name] = dict(pack=pk, n=len(pics), fps=fps, loop=loop, pics=pics, **({'times': at} if at else {}), **more)
O = t['out']; thing('keg', 'things', [cut('things', O['keg'][0], tb)], 1); thing('keg_lit', 'things', [cut('things', c, tb) for c in O['keg'][1:]], 8)
for k in ('ball', 'ball_big'): thing(k, 'things', [cut('things', c, tb) for c in O[k]], 15, True)
thing('gun_icon', 'things', [cut('things', O['gun'][0], tb)], 1); thing('gun_floor', 'things', [cut('things', O['gun'][1], tb)], 1)
def fx(pk, a, org):
    ys, xs = np.where(a > 0)
    if not len(ys): return rect(pk, CLEAR, 0, 0)
    c = a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; return rect(pk, number(PAL[c].copy()).reshape(c.shape), int(xs.min() - org[0]), int(ys.min() - org[1]))
for si, sd in enumerate(SIDES):
    w1, w2 = him['tap1']['sides'][si]['mouth'][him['tap1']['hit']], him['big_go']['sides'][si]['mouth'][him['big_go']['hit']]
    p, o = muzzle(w1[2], w1[3], .85, 3); thing(f'flash_{sd}', 'things', [fx('things', a, o) for a in p], 30)
    p, o = muzzle(w2[2], w2[3], 1.25, 3); thing(f'flash_big_{sd}', 'big_flash', [fx('big_flash', a, o) for a in p], 30)
def blast(name, pk, AT, *a, **k):
    p, o = burst(*a, **k); at = [round(i / 30, 3) for i in AT] + [round((AT[-1] + 3) / 30, 3)]
    thing(name, pk, [fx(pk, p[i][0], o) for i in AT], 0, at=at); thing(name + '_floor', pk, [fx(pk, p[i][1], o) for i in AT], 0, at=at)
A1, A2 = [0, 1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 18, 21], [0, 1, 2, 3, 4, 6, 8, 10, 13, 16, 19, 23]
blast('burst', 'burst', A1, 72, 5); blast('burst_keg', 'burst', A1 + [24, 27], 72, 8, 28, 9, 7, 1.4, 1.4, wreck=True)
for k, (R, sl, big) in {1: (90, 12, 9), 2: (136, 16, 11), 3: (181, 20, 13)}.items(): blast(f'burst_big_{k}', f'burst_big_{k}', A2, R, 11, 26, sl, big, 1.45, 1.3)
assert len(table) <= 256, f'{len(table)} colours'
# ---- laid. (`fight` and `things` are held; every other sheet is a pack, taken in when it is wanted and let go of again)
HELD = {'fight', 'things'}
for r in wait: P = packs.setdefault(r[0], Pack(r[0])); P.many = r[0] in HELD; r.append(P.add(r[1]))
for f in glob.glob(f'{OUT}/cannoneer_anew*'): os.remove(f)
for P in packs.values(): P.lay()
def spot(r): P = packs[r[0]]; s, x, y = P.where[r[4]]; h, w = r[1].shape; return s, x, y, w, h
cols = [f'#{(c & 255) << 16 | (c >> 8 & 255) << 8 | c >> 16 & 255:06x}{c >> 24:02x}' for c, _ in sorted(table.items(), key=lambda kv: kv[1])]; cols[0] = '#00000000'
# (each look: for a colour of the plain gun, that of its own at the same tone, the match's light on it or not: art/anew_solid.ts GLOW)
GLOW = ['0c3a62', '0e5678', '127c98', '1ea8c0', '48d4e0', '98f2f0']; hx = lambda c: [int(c[i:i + 2], 16) for i in (0, 2, 4)]; plain = {c[1:7]: i for i, c in enumerate(cols) if c[7:] == 'ff'}; looks = {'dockside': cols}
def tone(r, n, st): c, g = hx(r[n][1:]), hx(GLOW[min(5, n)]); k = (0, .5, .78)[st]; return ''.join(f'{int(np.floor(a + (b - a) * k + .5)):02x}' for a, b in zip(c, g))
for nm, L in t['looks'].items():
    if nm == 'dockside': continue
    looks[nm] = list(cols)
    for role in t['roles']:
        for n in range(7):
            for st in range(3):
                i = plain.get(tone(t['looks']['dockside'][role], n, st))
                if i is not None: looks[nm][i] = '#' + tone(L[role], n, st) + 'ff'
def write(group, held, keys, more):
    """`keys`: [(place, {list's number: [for each side its pictures or None]}, how many lists)]"""
    frames, parts, pk, seen = [], [], {}, {}; J = dict(mark=MARK, group=group, sheets=list(packs[held].sheets), keys=[])
    def part(r): 
        h, w = r[1].shape; p = (w / 2, h / 2, -r[2] / 2, -r[3] / 2)
        if p not in seen: seen[p] = len(parts); parts.append(dict(w=p[0], h=p[1], ax=p[2], ay=p[3], density=2))
        return seen[p]
    where = {}
    for ki, (place, ls, many, sides) in enumerate(keys):
        lens = [[0] * many for _ in range(sides)]; at = []
        for li, by in ls.items():
            for si, pics in enumerate(by):
                if pics is None: continue
                lens[si][li] = len(pics)
                for fi, r in enumerate(pics):
                    s, x, y, w, h = spot(r); k = (r[0], s, x, y, w, h, r[2], r[3])
                    if r[0] == held:
                        if k not in where: where[k] = len(frames); frames.append([s, x, y, w, h, part(r)])
                        at += [si, li, fi, where[k]]
                    else:
                        q = pk.setdefault(r[0], dict(name=r[0], sheet=packs[r[0]].sheets[0], frames=[], at=[]))
                        if k not in where: where[k] = len(q['frames']); q['frames'].append([x, y, w, h, part(r)])
                        q['at'] += [ki, si, li, fi, where[k]]
        J['keys'].append(dict(cls='cannoneer', place=place, vet=False, lens=lens, at=at))
    J.update(frames=frames, parts=parts, packs=list(pk.values()), inks=cols, **more); json.dump(J, open(f'{OUT}/{group}.json', 'w'), separators=(',', ':'))
order = list(him); num = {n: i for i, n in enumerate(order)}; front = ('card', 'ready', 'doll')
def told(e, tips=True):
    o = dict(at=num[e], n=him[e]['n'], fps=him[e]['fps']); E = him[e]
    if E['hit'] is not None and not e.startswith(('big_in', 'big_1', 'big_2')): o['hit'] = round(E['hit'] / E['fps'], 4)
    if E['chain'] is not None: o['next'] = round(E['chain'] / E['fps'], 4)
    o['loop'] = 0 if E['loop'] else None
    if 'stands' in E: o['stands'] = [E['stands'][i] for i in range(8)]
    if e in ('run', 'town_walk'): o['stride'] = round(4.6 * o['n'] / o['fps'], 3)
    if e.startswith('big_walk'): o['stride'] = round(4.6 * 2 / 3 * o['n'] / o['fps'], 4)
    if tips: o['tip'] = [[[m[0] / 2, m[1] / 2] for m in (s or E['sides'][0])['mouth']] for s in E['sides']]; o['way'] = [[m[2:] for m in (s or E['sides'][0])['mouth']] for s in E['sides']]
    return o
for k in range(4):
    of = lambda names: {num[n]: [None if s is None else [p[k] for p in s['pics']] for s in him[n]['sides']] for n in names}
    keys = [(pl, of([n for n in order if (n in front) == (pl == 'card')]), len(order), 8) for pl in ('dungeon', 'town', 'card')]
    write('cannoneer_anew' + (f'-keg{k}' if k else ''), 'fight', keys, dict(names=num, lists={n: told(n, k == 0) for n in order}, **({} if k else {'looks': looks})))
tn = {n: i for i, n in enumerate(things)}
write('cannoneer_anew-things', 'things', [('things', {tn[n]: [e['pics']] for n, e in things.items()}, len(things), 1)], dict(names=tn, looks=looks, lists={n: dict(at=tn[n], n=e['n'], fps=e['fps'], **({'times': e['times']} if 'times' in e else {}), **({'loop': 0} if e['loop'] else {})) for n, e in things.items()}))
# ---- READ BACK by the game's own way of finding a picture, dot for dot
SH = {}; bad = n = 0
def read(group):
    J = json.load(open(f'{OUT}/{group}.json')); got = {}
    def im(f):
        if f not in SH: SH[f] = np.asarray(Image.open(f'{OUT}/{f}'))
        return SH[f]
    for ki, k in enumerate(J['keys']):
        for i in range(0, len(k['at']), 4): si, li, fi, f = k['at'][i:i + 4]; s, x, y, w, h, p = J['frames'][f]; got[ki, si, li, fi] = (im(J['sheets'][s])[y:y + h, x:x + w], J['parts'][p])
    for P in J['packs']:
        for i in range(0, len(P['at']), 5): ki, si, li, fi, f = P['at'][i:i + 5]; x, y, w, h, p = P['frames'][f]; got[ki, si, li, fi] = (im(P['sheet'])[y:y + h, x:x + w], J['parts'][p])
    return got
def same(g, key, r):
    global n, bad
    n += 1; a, p = g[key]; bad += int(a.shape != r[1].shape or (a != r[1]).any() or (-p['ax'] * 2, -p['ay'] * 2) != (r[2], r[3]))
for k in range(4):
    g = read('cannoneer_anew' + (f'-keg{k}' if k else ''))
    for nm in order:
        for ki in ((2,) if nm in front else (0, 1)):
            for si, s in enumerate(him[nm]['sides']):
                for fi, p in enumerate(s['pics'] if s else []): same(g, (ki, si, num[nm], fi), p[k])
g = read('cannoneer_anew-things')
for nm, e in things.items():
    for fi, r in enumerate(e['pics']): same(g, (0, 0, tn[nm], fi), r)
fs = glob.glob(f'{OUT}/cannoneer_anew*'); disk = sum(os.path.getsize(f) for f in fs); H = {k: P.held / 1e6 for k, P in packs.items()}; top = lambda p: max([v for k, v in H.items() if k.startswith(p + '_') and not k.startswith(('big_flash', 'burst'))] or [0])
print(f'BAKED: {n} pictures found again, {bad} not as painted; {len(cols)} colours, four looks')
print('held always (MB): fight %.2f, things %.2f. Packs, taken in when wanted: town %.2f, card %.2f, big %.2f a side at most, habits %.2f, fall %.2f, walk %.2f, burst %.2f, big_flash %.2f, burst_big 1 to 3 %.2f %.2f %.2f' % (H['fight'], H['things'], H['town'], H['card'], top('big'), top('habits'), top('fall'), H['walk'], H['burst'], H['big_flash'], H['burst_big_1'], H['burst_big_2'], H['burst_big_3']))
print('the most at once in a dungeon, the greatest blast going off as he taps on: %.2f; on disk %.2f MB in %d files' % (H['fight'] + H['things'] + H['burst'] + top('big') + H['big_flash'] + H['burst_big_3'], disk / 1e6, len(fs)))
