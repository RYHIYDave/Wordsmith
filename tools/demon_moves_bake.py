# THE DEMON'S NEW MOVES, BAKED for godot/scripts/baked_hero.gd.   python3 tools/demon_moves_bake.py <scratch: d/ and w/ out of demon_moves_all.ts, lists.json out of demon_moves_paths.ts> [moves big walk warlock things]
#   godot/assets/heroes/demon_moves.json        taps, hold, dodge, struck, fall      (each list from each side a sheet of its own: only what is seen is in memory)
#   godot/assets/heroes/demon_moves_walk.json   the taps made walking: in place of today's walkL, walkR
#   godot/assets/heroes/demon_moves_big.json    HELLGATE, a pack of its own that can be let go of
#   godot/assets/heroes/demon_moves_warlock.json   the Warlock's roll and his Hellgate, in colours
#   godot/assets/heroes/demon_moves_things.json    the floor gone soft, the gate held at its three sizes, the gate open; in colours
# The Demon's sheets are as demon-anew's are (tools/demon_anew_bake.ts): of each dot the number of its colour in THAT file's list, and how solid it is; so heroes/demon_inks.gd lights them by his ring
# and gives them each kind of talon as they are.
import sys, os, json, gzip, base64, glob, zlib, struct
import numpy as np
from PIL import Image
from demon_moves_fx import gate, rgba
S = sys.argv[1]; ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D = f'{ROOT}/godot/assets/heroes'
T = json.load(open(f'{S}/lists.json')); INKS = json.load(open(f'{D}/demon-anew.json'))['inks']['low']
LIST = np.array([[int(c[i:i + 2], 16) for i in (0, 2, 4, 6)] for c in INKS], np.int32); USED = np.array([c != '00000000' for c in INKS]); AT = {tuple(c): i for i, c in enumerate(LIST.tolist()) if USED[i]}
near = {}; far = [0, 0]
def inked(a):
    """Of each dot which of his colours it is; one that is none of them takes the nearest as solid as it is."""
    u, inv = np.unique(np.ascontiguousarray(a).reshape(-1, 4).copy().view(np.uint32).ravel(), return_inverse=True); u = u.view(np.uint8).reshape(-1, 4); out = np.zeros((len(u), 2), np.uint8)
    for i, c in enumerate(u.tolist()):
        if c[3] == 0: continue
        c = tuple(c)
        if c not in AT and c not in near:
            d = ((LIST[:, :3] - np.array(c[:3])) ** 2).sum(1) + ((LIST[:, 3] - c[3]) ** 2) * 4 + (~USED) * 10 ** 8; near[c] = int(d.argmin()); far[0] += 1; far[1] = max(far[1], int(np.abs(LIST[near[c]] - np.array(c)).max()))
        n = AT.get(c, near.get(c)); out[i] = (n, LIST[n][3])
    return out[inv.reshape(-1)].reshape(a.shape[0], a.shape[1], 2)
def raw(d):
    one_ = lambda f: json.loads(gzip.open(f).read()) if os.path.exists(f) else []
    return [one_(f'{S}/{d}/{s}.json.gz') + one_(f'{S}/{d}/{s}-more.json.gz') for s in range(8)]
def sheet(pics):
    WIDE = 1024; by = sorted(range(len(pics)), key=lambda i: -pics[i]['a'].shape[0]); pos = {}; x = y = tall = wide = 0
    for i in by:
        h, w = pics[i]['a'].shape[:2]
        if x + w > WIDE: x = 0; y += tall; tall = 0
        pos[i] = (x, y); x += w; tall = max(tall, h); wide = max(wide, x)
    out = np.zeros((y + tall, wide, pics[0]['a'].shape[2]), np.uint8)
    for i, p in enumerate(pics): h, w = p['a'].shape[:2]; out[pos[i][1]:pos[i][1] + h, pos[i][0]:pos[i][0] + w] = p['a']
    return out, pos
def png(path, im):
    """The smaller of two plain ways of writing it (no filter, or each row less the one over it): numbers of colours are no gradient, a filter a row makes them larger."""
    h, w, n = im.shape; best = None
    for f in (0, 2):
        d = im if f == 0 else im - np.concatenate([np.zeros((1, w, n), np.uint8), im[:-1]]); raw_ = np.concatenate([np.full((h, 1), f, np.uint8), d.reshape(h, w * n)], 1).tobytes()
        for st in (zlib.Z_DEFAULT_STRATEGY, zlib.Z_FILTERED):
            c = zlib.compressobj(9, zlib.DEFLATED, 15, 9, st); b = c.compress(raw_) + c.flush(); best = b if best is None or len(b) < len(best) else best
    part = lambda t, b: struct.pack('>I', len(b)) + t + b + struct.pack('>I', zlib.crc32(t + b))
    open(path, 'wb').write(b'\x89PNG\r\n\x1a\n' + part(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, {2: 4, 4: 6}[n], 0, 0, 0)) + part(b'IDAT', best) + part(b'IEND', b''))
SUM = {}
def bake(group, sides, lists, places, first, ink, cls):
    """`lists`: [(name, pictures, which is shown as which)]; `places`: {place: the lists it has}."""
    for n, _, _ in lists:
        for f in glob.glob(f'{D}/{group}-{n}-[0-7].png'): os.remove(f)
    names = {n: first + i for i, (n, _, _) in enumerate(lists)}; parts, packs = [], []; lens = {p: [[0] * 129 for _ in sides] for p in places}; tot = [0, 0, {}]
    for s, all_ in enumerate(sides):
        have = {}
        for p in all_: have.setdefault(p['list'], {})[p['i']] = p
        for n, count, shown in lists:
            own = sorted(set(shown)); pics, frames, at = [], [], []
            for i in own:
                p = have[n][i]; a = np.frombuffer(base64.b64decode(p['d']), np.uint8).reshape(p['h'], p['w'], 4); l, t = p['ax'] % 2, p['ay'] % 2
                a = np.pad(a, ((t, (p['h'] + t) % 2), (l, (p['w'] + l) % 2), (0, 0))); pics.append({'a': inked(a) if ink else a, 'ax': p['ax'] + l, 'ay': p['ay'] + t})
            im, pos = sheet(pics); f = f'{group}-{n}-{s}.png'
            png(f'{D}/{f}', im)
            for i, p in enumerate(pics): h, w = p['a'].shape[:2]; frames.append([*pos[i], w, h, len(parts)]); parts.append({'w': w / 2, 'h': h / 2, 'ax': p['ax'] / 2, 'ay': p['ay'] / 2, 'density': 2, 'aura': {'x': p['ax'] / 2, 'y': p['ay'] / 2 - 28, 'r': 40, 'color': '#28dcf0', 'a': 0.18}})
            for k, (pl, which) in enumerate(places.items()):
                if which is not None and n not in which: continue
                lens[pl][s][names[n]] = count
                for i in range(count): at += [k, s, names[n], i, own.index(shown[i])]
            packs.append({'name': f'{n}:{s}', 'sheet': f, 'frames': frames, 'at': at}); b = im.size; tot[0] += os.path.getsize(f'{D}/{f}'); tot[1] += b; tot[2][n] = max(tot[2].get(n, 0), b)
    j = {'group': group, 'sheets': [], 'frames': [], 'parts': parts, 'keys': [{'cls': cls, 'place': p, 'vet': False, 'lens': lens[p], 'at': []} for p in places], 'packs': packs, 'names': names}
    open(f'{D}/{group}.json', 'w').write(json.dumps(j, separators=(',', ':'))); tot[0] += os.path.getsize(f'{D}/{group}.json')
    SUM[group] = {'names': names, 'disk': tot[0], 'memory if all': tot[1], 'most of one sheet': tot[2]}; print(group, f'{len(parts)} pictures, {len(packs)} sheets, {tot[0] / 1048576:.2f} MB on disk')
L = lambda ns: [(n, T[n]['n'], T[n]['shown']) for n in ns]
one = lambda t: [n for n in T if n.startswith(t)]
def things():
    """What the gate does to the floor: one side. (a tile is 45.25 dots across: a gate `r` tiles round is r * 45.25 to each side)"""
    TILE = 45.2548; G = []; cnt = {}
    def thing(n, i, g): a, o = g; ys, xs = np.nonzero(a); a = a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; G.append({'list': n, 'i': i, 'w': a.shape[1], 'h': a.shape[0], 'ax': o[0] - int(xs.min()), 'ay': o[1] - int(ys.min()), 'd': base64.b64encode(np.asarray(rgba(a)).tobytes())}); cnt[n] = cnt.get(n, 0) + 1
    for i in range(8): thing('soft_in', i, gate(8 + i * 5.5, 3, i * .12, 5, 0, .35, min(1, i / 4)))
    for i in range(6): thing('soft', i, gate(50, 3, i * .16, 5, 4, .35, 1))
    for k, r in enumerate((.75, 1.25, 1.75)):
        for i in range(6): thing(f'gate_{k + 1}', i, gate(r * TILE, 2 if k == 0 else 4, i * .16, 4, 7, .35 + k * .1, .7))
        for i in range(6): thing(f'open_{k + 1}', i, gate(r * TILE * 1.15, [8, 11, 14][k], i * .16, 3, 11, .7 - i * .05))
    bake('demon_moves_things', [G], [(n, c, list(range(c))) for n, c in cnt.items()], {'dungeon': None}, 60, False, 'demon')
# (his other books at his hip, each a file of its own, by the names of today's warlock-<book>)
BOOKS = ['ledgerofdebts', 'restlesstome', 'burningverse', 'hornbook', 'pennydreadful', 'bloodstainedprimer']
JOBS = {
    'moves': lambda: bake('demon_moves', raw('d'), L(['tap1', 'tap2', 'tap3', 'hold', 'roll', 'struck_f', 'struck_b', 'fall']), {'dungeon': None, 'demon': None, 'town': ['roll']}, 60, True, 'demon'),
    'big': lambda: bake('demon_moves_big', raw('d'), L(['big_in', 'big_1', 'big_2', 'big_3', 'big_go', 'big_end', 'big_drop_1', 'big_drop_2']), {'dungeon': None, 'demon': None}, 70, True, 'demon'),
    'walk': lambda: bake('demon_moves_walk', raw('d'), L([n for n in T if '_walk' in n and not n.startswith('w_')]), {'dungeon': None, 'demon': None}, 80, True, 'demon'),
    'warlock': lambda: bake('demon_moves_warlock', raw('w'), [(n[2:], T[n]['n'], list(range(T[n]['n']))) for n in one('w_')], {'dungeon': None, 'town': ['roll']}, 60, False, 'warlock'),
    'things': things,
    **{b: (lambda b=b: bake(f'demon_moves_warlock-{b}', raw(f'w-{b}'), [(n[2:], T[n]['n'], list(range(T[n]['n']))) for n in one('w_')], {'dungeon': None, 'town': ['roll']}, 60, False, 'warlock')) for b in BOOKS},
}
for j in sys.argv[2:] or JOBS: JOBS[j](); json.dump(SUM, open(f'{S}/baked_{j}.json', 'w')); SUM.clear()
print(f'colours that are none of his: {far[0]}, the furthest {far[1]} off')
