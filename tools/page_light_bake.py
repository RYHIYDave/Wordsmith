# THE LIGHT OF THE PAGES, BAKED FOR THE GAME (godot/scripts/page_light.gd): what the Mage's and the Ranger's painters laid beside their figures on the pages the owner said yes to (tools/mage_moves_page.py
# class Fx, trench; src/art/ranger_moves_anew_fx.ts; tools/ranger_moves_page.py furrow), by their own code, one byte a dot: which of eight tones (sheet.gdshader reads it as every attack's picture).
#   python3 tools/page_light_bake.py <scratch>     -> godot/assets/attacks/page_mage.png/.json, page_ranger.png/.json
import json, math, os, random, re, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw
S = sys.argv[1]; ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); A = f'{ROOT}/godot/assets/attacks'; os.makedirs(S, exist_ok=True)
C = ((14, 74, 104), (20, 122, 156), (34, 188, 214), (104, 234, 240), (208, 255, 250), (255, 255, 255))
src = open(f'{ROOT}/tools/mage_moves_page.py').read(); env = {'math': math, 'random': random, 'np': np, 'Image': Image, 'ImageDraw': ImageDraw, 'C': C}
exec(re.search(r'^def nz\(.*$', src, re.M).group(0), env); exec(src[src.index('class Fx:'):src.index('def trench(')], env); Fx = env['Fx']
MAGE = {c: 6 - i for i, c in enumerate(C)}; MAGE[(12, 12, 40)] = MAGE[(14, 14, 44)] = 7
class Room:
    def __init__(s, w, h): s.W, s.H = w, h
def tones(im, table):
    a = np.asarray(im.convert('RGBA')); out = np.zeros(a.shape[:2], np.uint8)
    for c, t in table.items(): out[(a[..., 3] > 127) & (a[..., :3] == np.array(c)).all(-1)] = t
    lost = (a[..., 3] > 127) & (out == 0); assert not lost.any(), a[lost][:3]
    return out
class Book:
    """The pictures of one sheet: each list all of one size, cut to what is in any of them."""
    def __init__(b): b.lists = {}
    def add(b, name, pics, ax, ay, fps=30):
        P = np.stack(pics); ys, xs = np.where(P.any(0)); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1; b.lists[name] = (P[:, y0:y1, x0:x1], ax - x0, ay - y0, fps)
    def old(b, atlas):
        d = json.load(open(f'{A}/{atlas}.json')); a = np.asarray(Image.open(f'{A}/{atlas}.png').convert('L'))
        for n, p in d['pics'].items():
            if n[:5] in ('chips', 'nick0', 'nick1', 'nick2'): b.lists[n] = (np.stack([np.round(a[y:y + p['h'], x:x + p['w']] / 25).astype(np.uint8) for x, y in zip(p['at'][::2], p['at'][1::2])]), p['ax'], p['ay'], p['fps'])
    def save(b, name, wide=1024):
        x = y = low = 0; at = {}; put = []
        for n, (P, ax, ay, fps) in sorted(b.lists.items(), key=lambda q: -q[1][0].shape[1]):
            k, h, w = P.shape; at[n] = []
            for i in range(k):
                if x + w + 1 > wide: x, y, low = 0, y + low + 1, 0
                at[n] += [x, y]; put.append((x, y, P[i])); x += w + 1; low = max(low, h)
        H = y + low + 1; im = np.zeros((H, wide), np.uint8)
        for x, y, p in put: im[y:y + p.shape[0], x:x + p.shape[1]] = p * 25
        Image.fromarray(im).save(f'{A}/{name}.png', optimize=True)
        json.dump({'size': [wide, H], 'pics': {n: {'w': P.shape[2], 'h': P.shape[1], 'ax': int(ax), 'ay': int(ay), 'fps': fps, 'at': at[n]} for n, (P, ax, ay, fps) in b.lists.items()}}, open(f'{A}/{name}.json', 'w'), separators=(',', ':'))
        print(name, wide, 'x', H, round(wide * H / 1e6, 2), 'MB held', os.path.getsize(f'{A}/{name}.png') // 1024, 'KB on disk')

# --- HERS ---
b = Book(); b.old('light')
def drawn(w, h, seed, f): p = Fx(Room(w, h), seed); f(p); return tones(p.im, MAGE)
b.add('beam', [drawn(460, 110, 100 + i, lambda p: p.beam(40, 55, 402, 55, 1.25)) for i in range(6)], 40, 55)
for k, a in enumerate(range(-90, 91, 22)):   # (nine ways, the other half of them turned over)
    w = math.radians([-90, -67.5, -45, -22.5, 0, 22.5, 45, 67.5, 90][k])
    for z, n in enumerate((1.0, 0.62, 0.3)): b.add(f'wave{k}_{z}', [drawn(240, 240, 5 + i * 3, lambda p: p.wave(120, 120, w, 26 + 14 * min(1, n * 2), 28 * n + 3, 60 * n)) for i in range(2)], 120, 120)
b.add('orb', [drawn(80, 80, 7 + i, lambda p: p.orb(40, 40, 13)) for i in range(8)], 40, 40)
b.add('hit', [drawn(130, 130, 300 + i, lambda p, e=e: p.strike(65, 65, 0.0, e)) for i, e in enumerate((0.8, 0.95, 0.75, 0.5, 0.3))] , 65, 65, 24)
nz = env['nz']
def ring(r, seed, thin):
    yy, xx = np.mgrid[0:200, 0:400]; d = np.hypot(xx - 200, (yy - 100) * 2); a = np.arctan2((yy - 100) * 2, xx - 200); t = nz(a * 14, 0, seed); out = np.zeros((200, 400), np.uint8)
    for rr, c, q in ((r * 0.42, 6, 9), (r * 0.72, 4, 9), (r, 3, 9)): out[(np.abs(d - rr - 5 * (t - 0.5)) < 5 * thin * (0.3 + 0.5 * nz(a * 23, 1, seed))) & (nz(a * q, rr, seed) > 0.22)] = c
    return out
b.add('beat', [ring(20 + 66 * (i + 0.5) / 7 * 1.0, 3, 1.0 - 0.06 * i) for i in range(7)], 200, 100)
def trench(seed):
    im = Image.new('RGBA', (460, 70)); d = ImageDraw.Draw(im); R = random.Random(seed); x0 = 40; l = 0.0
    while l < 362:
        n = R.uniform(6, 15); o = R.uniform(-3, 3); p, q = (x0 + l, 35 + o), (x0 + l + n, 35 + o * 0.3); d.line((p, q), fill=(12, 12, 40, 255), width=3 if R.random() < 0.6 else 2); d.line((p, q), fill=C[2 if R.random() < 0.7 else 4] + (255,), width=1)
        if R.random() < 0.55: t = R.choice((-1, 1)) * R.uniform(0.5, 1.2); m = R.uniform(6, 18); d.line((q, (q[0] + math.cos(t) * m, q[1] + math.sin(t) * m * 0.6)), fill=(14, 14, 44, 255), width=2)
        l += n
    return tones(im, MAGE)
b.add('trench', [trench(21 + i) for i in range(3)], 40, 35)
b.save('page_mage')

# --- HIS ---
b = Book(); b.old('light')
hexed = lambda c: tuple(int(c[i:i + 2], 16) for i in (1, 3, 5))
RMC = ['#0f5a74', '#1688a4', '#24bcd2', '#62e8ee', '#c6fffa', '#ffffff']; HIS = {hexed(c): 6 - i for i, c in enumerate(RMC)}; HIS |= {hexed('#dfe5ee'): 1, hexed('#e2b06c'): 7, hexed('#b67c4a'): 8}
want = [f'fx:shot:0:{i}' for i in range(3)] + [f'fx:snap:0:{i}' for i in range(2)] + [f'fx:strike:0:{i}' for i in range(5)] + [f'fx:lane:0:{L}:{i}' for L in (180, 360, 543) for i in range(6)]
subprocess.run(['node', '--import', 'tsx', 'tools/ranger_moves_pics.ts', f'{S}/page_his'] + want, cwd=ROOT, check=True)
T = json.load(open(f'{S}/page_his/told.json')); P = {t['w']: (tones(Image.open(f'{S}/page_his/{n:03d}.png'), HIS), t) for n, t in enumerate(T)}
def his(name, keys, fps=30): b.add(name, [P[k][0] for k in keys], P[keys[0]][1]['ax'], P[keys[0]][1]['ay'], fps)
his('flight', want[:3]); his('snap', want[3:5]); his('hit', want[5:10], 24)
for j, L in enumerate((180, 360, 543)): his(f'lane{j}', want[10 + 6 * j:16 + 6 * j])
def furrow(L, seed, up):
    """tools/ranger_moves_page.py furrow, told in light and shade over whatever floor it is (the row `grit`: 5 its lit faces, 6 a breath of shade, 8 the dark under them); `up`: how far they still stand."""
    g = np.random.default_rng(seed); im = Image.new('P', (L + 90, 90)); d = ImageDraw.Draw(im); x0, x1, y0 = 40, 40 + L, 45; top, low = [], []; u = 0
    while u < L: w = (1.5 + 6.5 * u / L) * g.uniform(.45, 1.25); q = g.uniform(-2, 2); top.append((x0 + u, y0 + q - w * .7 * up)); low.append((x0 + u + g.uniform(-3, 3), y0 + q + w * up)); u += g.uniform(6, 19)
    d.polygon([(x0 - 14, y0)] + top + [(x1 + 16, y0)] + low[::-1], fill=8)
    for i, (X, Y) in enumerate(top + low):
        if g.uniform() < .35: continue
        back = i < len(top); k = (.5 + .9 * (X - x0) / L) * g.uniform(.55, 1.2); v = -1 if back else 1; q = g.uniform(-.5, .5); Y += v * g.uniform(0, 4 * k); k *= up
        B = [(X + math.cos(q + a) * 7.5 * k * g.uniform(.7, 1.25), Y + math.sin(q + a) * 5 * k * g.uniform(.7, 1.2)) for a in (3.3, 4.5, 5.6, .5, 1.9)]
        d.polygon([(x_, y_ + 2.6 * k + 1) for x_, y_ in B], fill=7); d.polygon(B, fill=3 if back else 2)
        if i % 2: d.polygon([B[1], B[2], (X, Y)], fill=4 if back else 3)
    return np.asarray(im).astype(np.uint8)
for j, L in enumerate((180, 360, 543)): b.add(f'furrow{j}', [furrow(L, 3 + j, u) for u in (1.0, 0.8, 0.55, 0.3)], 40, 45)
b.save('page_ranger')

# --- THE BRAWLER'S: the sheet his fist, elbow or foot has swept, the torn tongue a straight blow drives on, the floor a great blow breaks (tools/brawler_moves_fx.py) ---
sys.path.insert(0, f'{ROOT}/tools'); import brawler_moves_fx as BF, tinkerer_moves_fx as TF
r = b.lists["hit"]
b = Book(); b.old('light'); b.lists['hit'] = r
W = json.loads(subprocess.run(['node', '--import', 'tsx', 'tools/brawler_sweeps.ts'], cwd=ROOT, check=True, capture_output=True, text=True).stdout)
def room(pieces):
    """Pictures each with its own place, on one canvas: (pictures, foot)."""
    x0, y0 = min(p[1][0] for p in pieces), min(p[1][1] for p in pieces); x1, y1 = max(p[1][0] + p[0].shape[1] for p in pieces), max(p[1][1] + p[0].shape[0] for p in pieces); out = []
    for a, (x, y) in pieces: q = np.zeros((y1 - y0, x1 - x0), np.uint8); q[y - y0:y - y0 + a.shape[0], x - x0:x - x0 + a.shape[1]] = a; out.append(q)
    return out, -x0, -y0
SIDES = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side']
for m, w in W.items():
    for s, side in enumerate(SIDES):
        P = [BF.swept(p, 3 + len(m), 1.0 + 0.3 * max(0, int(f) - w['hit'] - 2)) for f, p in sorted(w['sides'][side].items(), key=lambda q: int(q[0]))]
        P, ax, ay = room([(a, (int(o[0]), int(o[1]))) for a, o in P])
        if np.stack(P).any(): b.add(f'sw_{m}_{s}', P, ax, ay)
T, o = BF.muzzle(1, 0, 0.62, 2, 6); b.add('tongue', [np.where(t > 8, 0, t).astype(np.uint8) for t in T], *o)
FLOOR = np.array([0] * 9 + [8, 7, 7, 7, 7, 2, 3, 4, 8, 6, 5, 5], np.uint8)   # (told in the row `grit`)
for n, R in (('1', 40), ('2', 66)):
    K, o = BF.crack(R)
    for q, k in (('o', 0), ('u', 1)): b.add(f'crack{n}{q}', [FLOOR[t[k]] for t in K], *o, 24)
b.save('page_brawler')

# --- EVERYBODY'S: the splinters where a plain blow goes in, the tongue of a stab, and THE ASSASSIN'S CUTS: six, no two as long (0.4 to 1.2 tiles), bent, broad at the body, torn to nothing outward ---
keep = {n: b.lists[n] for n in ('hit', 'tongue')}; b = Book(); b.old('light'); b.lists.update(keep)
def cut(long, wide, bend, seed, i, n=7):
    H, W2 = 76, 76; Y, X = np.mgrid[0:H, 0:W2].astype(float); x, y = X - 8, Y - H / 2; g = (i + 1) / n; out = np.zeros((H, W2), np.uint8)
    head = long * min(1.0, 0.45 + g * 1.1); tail = long * max(0.0, g - 0.45) * 1.7; k = np.clip(x / long, -0.2, 1.2); mid = bend * (k * k)
    half = wide * np.clip(1 - k, 0, 1) ** 0.75 * np.clip(0.45 + 4 * k, 0, 1) * (1 - 0.55 * max(0, g - 0.5)); q = np.abs(y - mid) / np.maximum(half, 0.3)
    a, c = BF.two(x / 9 + 20, y / 2.2 + 20, seed), BF.two(x / 4 + 20, y / 1.4 + 20, seed + 5); on = (x >= tail - 2) & (x <= head) & (q < 1) & (q + (a * 0.9 + c * 0.45) * (k * 0.85 + max(0, g - 0.35) * 0.9) < 1.15)
    heat = q * 0.55 + k * 0.5 + g * 0.45 - (a - 0.5) * 0.3; out[on] = np.clip(1 + heat[on] * 4.2, 1, 5).astype(np.uint8); out[on & (q > 0.82)] = 5; return BF.crumbs(out, 3)
for j, (long, wide, bend) in enumerate(((54, 4.6, 24), (24, 3.4, -9), (42, 4.2, -20), (18, 3.0, 6), (48, 3.8, 17), (31, 3.6, -13))): b.add(f'cut{j}', [cut(long, wide, bend, 31 + j * 7, i) for i in range(7)], 8, 38, 28)
b.save('page_own')

# --- THE TINKERER'S ROCKETS: how one goes off, the rack's own fire, what hangs behind each (tools/tinkerer_moves_fx.py); the attacks' eight tones of fire ---
b = Book(); b.old('light')
FIRE = np.array([0, 1, 2, 3, 4, 5, 6, 7, 8, 7, 7, 7, 7, 6] + [0] * 7, np.uint8)
T, o = TF.burst(52, 5, 22, slabs=0); b.add('burst', [FIRE[T[i][0]] for i in (0, 1, 2, 3, 4, 5, 6, 8, 10, 12, 14, 16, 18, 20)], *o, 22)
T, o = TF.muzzle(1, 0, 0.8); b.add('muzzle', [FIRE[t] for t in T], *o)
P = []
for i in range(4): t, (x, y) = TF.trail([(260 - k * 8, 60 + 3 * math.sin(k * 0.5 + i)) for k in range(24)], 11 + i, 6.0, 400, 120); P.append((FIRE[t], (x - 260, y - 60)))
P, ax, ay = room(P); b.add('trail', P, ax, ay)
b.save('page_tinkerer')

# --- THE DEMON'S GATE (demon_moves_things: demon/BAKED.md), as it is, in one byte a dot in place of four: its colours by number (heroes/big/demon.gd) ---
import glob
D = json.load(open(f'{ROOT}/godot/assets/heroes/demon_moves_things.json')); PALS, cells, out = [(0, 0, 0, 0)], [], {}
for q in D['packs']:
    im = np.asarray(Image.open(f"{ROOT}/godot/assets/heroes/{q['sheet']}").convert('RGBA')).copy(); im[im[..., 3] == 0] = 0; n = np.zeros(im.shape[:2], np.uint8)
    for c in {tuple(int(v) for v in c) for c in np.unique(im.reshape(-1, 4), axis=0)}:
        if c not in PALS: PALS.append(c)
        n[(im == c).all(2)] = PALS.index(c)
    for x, y, w, h, part in q['frames']: P = D['parts'][part]; d = P['density']; cells.append((q['name'].split(':')[0], n[y:y + h, x:x + w], P['ax'] * d, P['ay'] * d, 2.0 / d))
x = y = row = 0; sheet = np.zeros((2048, 1024), np.uint8)
for name, a, ax, ay, k in sorted(cells, key=lambda c: -c[1].shape[0]):   # (stable: a list's pictures stay in their order)
    h, w = a.shape
    if x + w > 1024: x, y, row = 0, y + row, 0
    sheet[y:y + h, x:x + w] = a; out.setdefault(name, []).append([x, y, w, h, ax, ay, k]); x += w; row = max(row, h)
sheet = sheet[:y + row]; Image.fromarray(sheet * 10).save(f'{ROOT}/godot/assets/attacks/demon_gate.png', optimize=True)
json.dump({'colours': ['%02x%02x%02x%02x' % c for c in PALS], 'pics': out}, open(f'{ROOT}/godot/assets/attacks/demon_gate.json', 'w'), separators=(',', ':'))
print('demon_gate', sheet.shape, len(PALS), 'colours', round(sheet.size / 1e6, 2), 'MB held')
