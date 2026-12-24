# THE BRAWLER ANEW BAKED: every list of his in eight true sides, ONE BYTE A DOT (which colour of a list), laid out as every hero's file is (godot/scripts/baked_hero.gd), today's
# lists under today's numbers and the new ones after them, by name (docs/audit/2026-12-24/swipe-hold/HOW.md of feat/swipe-hold-all).
#   godot/assets/heroes/brawler_moves.json              he, in his own wraps          brawler_moves-<wraps>.json      a unique's: the same lists and numbers, only the dots it changes: laid over him
#   python3 tools/brawler_moves_bake.py <scratch dir> [paint]     paints what is missing (four at once; about a quarter of an hour), packs, reads back dot for dot, writes BAKED.md
import json, os, subprocess, sys, glob, hashlib
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); OUT = f'{ROOT}/godot/assets/heroes'; T = f'{sys.argv[1]}/bake'; os.makedirs(T, exist_ok=True); DOC = f'{ROOT}/docs/audit/2026-12-24/heroes6/brawler'
SIDES = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side']
if 'paint' in sys.argv:
    subprocess.run(['npx', 'esbuild', 'tools/brawler_moves_bake.ts', '--bundle', '--platform=node', '--format=esm', f'--outfile={T}/paint.mjs', '--log-level=error'], cwd=ROOT, check=True)
    with ThreadPoolExecutor(4) as ex: assert not any(ex.map(lambda v: subprocess.run(['node', '--max-old-space-size=2500', f'{T}/paint.mjs', T, str(v)], cwd=ROOT).returncode, (7, 0, 1, 2, 3, 4, 5, 6)))
VET = ['jab', 'cross', 'hook', 'roundkick', 'dodge', 'push', 'elbow', 'uppercut', 'knee', 'spinkick', 'spinkickClose', 'hammerfist', 'flyknee']   # (art/veteran_art.ts VET_LISTS)
NEW = ['roll', 'big_in', 'big_on', 'big_walk', 'big_end', 'kicks_on', 'struck_f', 'struck_b', 'fall']
MANY, FIRST = 139, 139
NUM = {'stand': [0], 'run': [2], **{m: [58 + i] for i, m in enumerate(VET)}, **{f'{m}_half': [71 + i] for i, m in enumerate(VET) if m != 'dodge'}}
NUM['jab'].append(14); NUM['roundkick'].append(20)
for i, n in enumerate(NEW): NUM[n] = [FIRST + i]
NUM['struck_f'].append(46); NUM['fall'].append(57); ALL = FIRST + len(NEW)
PACK = {**{n: 'held' for n in ('stand', 'run', 'roll', 'struck_f', 'struck_b')}, **{n: 'big' for n in ('big_in', 'big_on', 'big_walk', 'big_end', 'kicks_on')}, 'fall': 'fall'}
for p, ls in {'punch': ('jab', 'cross', 'hook', 'uppercut'), 'kick': ('roundkick', 'push', 'spinkick'), 'air': ('elbow', 'knee', 'spinkickClose', 'hammerfist', 'flyknee', 'dodge')}.items():
    for m in ls: PACK[m] = p; PACK[f'{m}_half'] = p
FPS = {'fall': 30}
J = {(n, s): json.load(open(f'{T}/{n}-{s}.json')) for n in NUM for s in SIDES}; B = {k: np.fromfile(f'{T}/{k[0]}-{k[1]}.bin', np.uint8) for k in J}
WRAPS = J['stand', 'front']['wraps']; edge = sum(j['edge'] for j in J.values()); lost = sum(j['lost'] for j in J.values())
for f in glob.glob(f'{OUT}/brawler_moves*'): 
    if not f.endswith('.import'): os.remove(f)
class Sheet:
    def __init__(s, name): s.name = name; s.p = []; s.at = {}
    def add(s, a):
        k = (a.shape, a.tobytes())
        if k not in s.at: s.at[k] = len(s.p); s.p.append(a)
        return s.at[k]
    def lay(s):
        area = sum(a.size for a in s.p); W = max(1024 if area < 900000 else 2048, max(a.shape[1] for a in s.p)); x = y = row = 0; s.where = [None] * len(s.p)
        for i in sorted(range(len(s.p)), key=lambda i: (-s.p[i].shape[0], -s.p[i].shape[1])):
            h, w = s.p[i].shape
            if x + w > W: x = 0; y += row; row = 0
            s.where[i] = (x, y, w, h); x += w; row = max(row, h)
        H = y + row; assert H <= 4096, (s.name, H); o = np.zeros((H, W), np.uint8)
        for a, (x, y, w, h) in zip(s.p, s.where): o[y:y + h, x:x + w] = a
        Image.fromarray(o, 'L').save(f'{OUT}/{s.name}.png', optimize=True); s.size = o.size
report = {}; proof = {}
for wi, wrap in enumerate(WRAPS):
    group = 'brawler_moves' + (f'-{wrap}' if wi else ''); table = {0: 0}; sheets = {}; pic = {}
    def number(a):
        v = a.reshape(-1, 4).copy().view('<u4').ravel(); v[a.reshape(-1, 4)[:, 3] == 0] = 0; u, inv = np.unique(v, return_inverse=True); return np.array([table.setdefault(int(c), len(table)) for c in u])[inv]
    for n in NUM:
        for si, s in enumerate(SIDES):
            p = PACK[n]; q = group + ('-held' if p == 'held' else f'-{p}-{s}'); sh = sheets.setdefault(q, Sheet(q))
            for fi, f in enumerate(J[n, s]['frames']):
                c = f['cuts'][wi]
                if c is None: a, x, y = np.zeros((1, 1), np.uint8), 0, 0
                else: a = number(B[n, s][c['at']:c['at'] + c['w'] * c['h'] * 4]).reshape(c['h'], c['w']).astype(np.int32); x, y = c['x'], c['y']; assert a.max() < 256, (group, len(table)); a = a.astype(np.uint8)
                pic[n, si, fi] = (q, sh.add(a), x, y, a)
    for sh in sheets.values(): sh.lay()
    parts, pat, frames, fat, packs = [], {}, [], {}, {}; lens = [[0] * ALL for _ in SIDES]; at = []; pats = {}
    def part(w, h, x, y):
        k = (w, h, x, y)
        # (the pool of light behind him, where it always was: a friend's cyan)
        if k not in pat: pat[k] = len(parts); parts.append({**({} if wi else {'w': w / 2, 'h': h / 2}), 'ax': -x / 2, 'ay': -y / 2, 'density': 2, **({} if wi else {'aura': {'x': -x / 2 - 2, 'y': -y / 2 - 15, 'r': 23, 'color': '#28dcf0', 'a': 0.2}})})
        return pat[k]
    for (n, si, fi), (q, i, x, y, a) in pic.items():
        X, Y, w, h = sheets[q].where[i]; pt = part(w, h, x, y)
        for li in NUM[n]:
            lens[si][li] = max(lens[si][li], fi + 1)
            if q.endswith('-held'):
                k = (X, Y, pt)
                if k not in fat: fat[k] = len(frames); frames.append([0, X, Y, w, h, pt])
                at += [si, li, fi, fat[k]]
            else:
                P = packs.setdefault(q, {'name': q[len(group) + 1:].replace('-', ':'), 'sheet': q + '.png', 'frames': [], 'at': []}); k = (q, X, Y, pt)
                if k not in pats: pats[k] = len(P['frames']); P['frames'].append([X, Y, w, h, pt])
                for ki in (0, 1): P['at'] += [ki, si, li, fi, pats[k]]
            if li == NUM[n][0]: proof[f'{group}|{si}|{li}|{fi}'] = [hashlib.md5(a.tobytes()).hexdigest(), w, h, x, y]
    cols = [f'#{c & 255:02x}{c >> 8 & 255:02x}{c >> 16 & 255:02x}{c >> 24:02x}' for c, _ in sorted(table.items(), key=lambda kv: kv[1])]
    lists = {}
    for n in NUM:
        j = J[n, 'side']; e = {'at': NUM[n][0], 'n': len(j['frames']), 'fps': FPS.get(n, 30)}
        if j['hit'] is not None and not n.endswith('_half'): e['hit'] = round(j['hit'] / 30, 4)
        if j['loop']: e['loop'] = 0
        if j['stride']: e['stride'] = j['stride']
        if n == 'run': e['stride'] = round(4.6 * e['n'] / 30, 3)
        if not wi and j['frames'][0].get('tip'): e['tip'] = [[f['tip'] for f in J[n, s]['frames']] for s in SIDES]; e['root'] = [[f['root'] for f in J[n, s]['frames']] for s in SIDES]
        lists[n] = e
    json.dump({**({'over': 'brawler_moves'} if wi else {}), 'mark': 'moves', 'group': group, 'sheets': [group + '-held.png'], 'frames': frames, 'parts': parts, 'keys': [{'cls': 'brawler', 'place': pl, 'vet': False, 'lens': lens, 'at': at} for pl in ('dungeon', 'town')], 'packs': list(packs.values()), 'names': {n: NUM[n][0] for n in NUM}, 'lists': lists, 'inks': cols}, open(f'{OUT}/{group}.json', 'w'), separators=(',', ':'))
    hold = {}
    for q, sh in sheets.items(): k = q[len(group) + 1:].split('-')[0]; hold.setdefault(k, []).append(sh.size / 1e6)
    disk = sum(os.path.getsize(f) for f in glob.glob(f'{OUT}/{group}[-.]*') if not f.endswith('.import') and (wi or not any(f'-{w}' in f for w in WRAPS[1:]))); report[wrap] = (hold, disk / 1e6, len(cols))
json.dump(proof, open(f'{T}/proof.json', 'w'))
a = report['plain'][0]; line = lambda h: ', '.join(f'{k} {max(v):.2f}' + (f' a side ({sum(v):.1f} all eight)' if len(v) > 1 else '') for k, v in h.items())
print(f'PACKED: {len(proof)} pictures; {edge} cut by their canvas; {lost} dots of his own wraps that a unique leaves bare ({lost / max(1, len(proof)):.2f} a picture)')
for w, (h, d, c) in report.items(): print(f'{w}: {c} colours, {d:.2f} MB on disk; in memory MB: {line(h)}')
one = lambda h: h['held'][0] + max(h['punch']) + max(h['kick']) + max(h['big']); allp = lambda h: sum(sum(v) for v in h.values()); worst = max(report[w][0] for w in WRAPS[1:]) if False else max((report[w][0] for w in WRAPS[1:]), key=allp)
print(f'IN A DUNGEON: held, and one side of punches, kicks and the big move: {one(a):.1f} MB, with a unique on his fists {one(a) + one(worst):.1f}; every side of everything at once (cannot be): {allp(a):.1f} and {allp(a) + allp(worst):.1f}. ON DISK {sum(r[1] for r in report.values()):.2f} MB')
rows = [f"| {n} | {NUM[n][0]}{' and ' + str(NUM[n][1]) if len(NUM[n]) > 1 else ''} | {len(J[n, 'side']['frames'])} | {len(J[n, 'side']['frames']) / 30:.2f} | " + ('round | ' if J[n, 'side']['loop'] else ' | ') + ((lambda h: f"{h} ({h / 30:.2f}) | " + ', '.join(str(v) for v in J[n, 'side']['frames'][h]['tip']) + ' | ' + ', '.join(str(v) for v in J[n, 'front']['frames'][h]['tip']) + ' |')(J[n, 'side']['hit']) if J[n, 'side']['hit'] is not None and J[n, 'side']['frames'][0].get('tip') else ' | | |') for n in NUM if not n.endswith('_half')]
open(f'{T}/table.md', 'w').write('| list | number | pictures | seconds | | the blow in picture (s) | fist or foot there, seen from the side | from in front |\n|---|---|---|---|---|---|---|---|\n' + '\n'.join(rows) + '\n')
