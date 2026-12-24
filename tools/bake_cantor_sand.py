# THE CANTOR'S SAND FOR THE GAME (act1/cantor_fight_fx.gd): what his voice throws up, as the drawn plan has it (cantor_fight_drawn_kit.py paints both), in few small pictures; and the
# patterns it runs together into, each a small map of how high the sand lies, over the ground round the middle of his place.
#   python3 tools/bake_cantor_sand.py        writes godot/assets/act1/cantor_sand.png, .json, cantor_plates.png
import json, math, random, sys, types
import numpy as np
from PIL import Image
sys.path.insert(0, 'tools'); src = open('tools/cantor_fight_drawn_kit.py').read()
# (the kit without the plan's own actors and hero)
src = src.replace("S = sys.argv[1]\nA = json.load(open(f'{S}/act/actors.json'))", 'A = {}'); kit = types.ModuleType('kit'); exec(compile(src, 'kit', 'exec'), kit.__dict__)
W, H = 220, 200
def panel(seed): p = kit.Panel.__new__(kit.Panel); p.k = 1; p.W, p.H, p.w, p.h = W, H, W, H; p.R = random.Random(seed); p.seed = seed; p.dusk = 0; p.yy, p.xx = np.mgrid[0:H, 0:W].astype(np.float32); p.floor = np.ones((H, W), np.float32); p.lit = np.ones((H, W, 3), np.float32); p.H_ = np.zeros((H, W), np.float32); p.shade = np.zeros((H, W), np.float32); p.items = []; return p
pics = {}
def keep(name, im, ax, ay):
    a = np.asarray(im).copy(); r, g, b = (a[..., i].astype(int) for i in range(3)); pk = (r > 170) & (g < 150) & (b > g - 25) & (r - g > 90); lum = np.clip((r + g + b) / 3 / 150, 0, 1.15)[..., None]; a[..., :3] = np.where(pk[..., None], np.clip(np.array([206, 158, 104]) * lum, 0, 255), a[..., :3]).astype(np.uint8)  # (its feet are sand too: no pink)
    a[..., 3] = np.where(a[..., 3] > 200, 255, np.where(a[..., 3] > 90, 170, 0)); im = Image.fromarray(a); bb = im.getchannel('A').getbbox() or (0, 0, 2, 2); bb = (bb[0] // 2 * 2, bb[1] // 2 * 2, (bb[2] + 1) // 2 * 2, (bb[3] + 1) // 2 * 2); pics.setdefault(name, []).append((im.crop(bb), ax - bb[0], ay - bb[1]))
def dust(p): im = Image.new('RGBA', (W, H)); [im.alpha_composite(a[0]) for _, k, a in sorted(p.items, key=lambda q: q[0]) if k == 'im' and a[0].size == (W, H)]; return im
X, Y = 110, 170
# THE GROUND BURSTS: up in a tenth, hanging, falling out of itself; three of them, nine moments each (18 a second)
for v in range(3):
    for i in range(9):
        u = i / 8; up = [0.42, 0.82, 1.0, 1.04, 1.0, 0.9, 0.74, 0.55, 0.36][i]; p = panel(40 + v); hi = (74 + 12 * v) * up; w = 27 * (0.72 + 0.5 * u)
        real = kit.Panel._dust
        def thin(self, f, order, tones=(2, 3, 4, 5, 6), glow=None, thin=1.0, seed=0, _u=u): return real(self, f - max(0, _u - 0.3) * 0.95 * (0.7 + 0.8 * kit.nz(self.xx / 3, self.yy / 3, 5)), order, tones, glow, 1.0, seed)
        p._dust = types.MethodType(thin, p); p._throw([(X + 3 * (v - 1), Y, hi, w * 0.95, 0.1 * (v - 1)), (X - w * 0.42, Y + 1, hi * (0.74 - 0.1 * v), w * 0.8, -0.16), (X + w * 0.46, Y - 1, hi * (0.52 + 0.12 * v), w * 0.8, 0.2)], 0, 7 * v + 3, max(0, 1.1 - 1.5 * u)); keep(f'burst{v}', dust(p), X, Y)
# THE FRONT OF HIS VOICE, a piece of it: leaning the way it runs on the screen (to the left, neither, to the right); two of each, five moments, round and round
for li, lean in enumerate((-0.42, 0.0, 0.42)):
    for v in range(2):
        for i in range(5):
            p = panel(60 + li * 5 + v); a = i / 5 * math.tau; p._throw([(X, Y, 58 + 7 * math.sin(a + v), 19, lean), (X + 9, Y + 1, 44 + 9 * math.sin(a + 2.1 + v), 15, lean), (X - 10, Y - 1, 46 + 9 * math.sin(a + 4.2 + v), 15, lean)], 0, li * 11 + v * 5 + i * 0.35, 0.95); keep(f'front{li}{v}', dust(p), X, Y)
def stone(name, w, h, seed, lean=0.0):
    p = panel(seed); p.stone(X, Y, w, h, seed, lean, up=1); im = Image.new('RGBA', (W, H)); s, x, y = p.items[-1][2]; im.paste(s, (int(x), int(y) + 1), s); keep(name, im, X, Y)
for i, (w, h, s) in enumerate(((58, 44, 3), (52, 46, 8), (60, 38, 12), (50, 42, 21))): stone('stone', w, h, s, 0.05)
for i in range(4): stone('perch', 46, 20, 40 + i)
for i in range(6): stone('bit', 8 + i % 3 * 4, 7 + i % 3 * 3, 60 + i)
# laid on one sheet
allp = [(n, i, *q) for n, L in pics.items() for i, q in enumerate(L)]; allp.sort(key=lambda q: -q[2].height); SW = 1024; x = y = row = 0; at = {}; place = []
for n, i, im, ax, ay in allp:
    if x + im.width > SW: x, y, row = 0, y + row + 2, 0
    place.append((im, x, y)); at.setdefault(n, {})[i] = [x, y, im.width, im.height, ax, ay]; x += im.width + 2; row = max(row, im.height)
sheet = Image.new('RGBA', (SW, y + row)); [sheet.paste(im, (a, b)) for im, a, b in place]
# ---- the plates: R, the sand's height; the middle of the picture the middle of his ground; `SPAN` tiles across ----
N, SPAN, UNIT = 256, 21.0, 10.4
yy, xx = np.mgrid[0:N, 0:N]; tx, ty = (xx + 0.5) / N * SPAN - SPAN / 2, (yy + 0.5) / N * SPAN - SPAN / 2
# (on the screen: x across, y down, so that a pattern stands as it was drawn)
SX, SY = (tx - ty) / math.sqrt(2) / UNIT, (tx + ty) / math.sqrt(2) / UNIT
c = lambda k, q: np.cos(k * math.pi * q)
def plate(k):
    a, b = (SX + SY) * 0.92, (SY - SX) * 0.92
    if k == 0: return c(2, a) * c(3, b) + c(3, a) * c(2, b) - 0.12
    if k == 1: r, t = np.hypot(SX, SY), np.arctan2(SY, SX); return np.cos(math.pi * 3.1 * r - 0.6) + 1.05 * np.cos(5 * t + math.pi / 2) * np.clip(r * 2.2, 0, 1)
    # (a rose of seven about one ring. It was the plate that has a cross in a wheel at its middle: none of the patterns may hold one, nor a cross with bent arms)
    r, t = np.hypot(SX, SY), np.arctan2(SY, SX); return np.cos(math.pi * 2.7 * r + 0.5) - 0.95 * np.cos(7 * t + 0.4) * np.clip((r - 0.12) * 2.4, 0, 1)
out = []; cells = []
for k in range(3):
    v = plate(k); st = SPAN / N; g = np.hypot(*np.gradient(v, st)); d = np.abs(v) / np.maximum(g, 0.16); h = np.clip(1.3 - d / 0.36, 0, 1) ** 0.8; out.append((h * 255).astype(np.uint8))
    # (the bare fields' middles: [x, y, how far to the nearest ridge], tiles from the middle)
    ridge = np.argwhere(h > 0.5); D = np.full((N, N), 9.0); q = ridge[::3] * 1.0
    for i in range(0, N, 4):
        for j in range(0, N, 4): D[i, j] = np.sqrt(((q - (i, j)) ** 2).sum(1).min()) * st if len(q) else 9
    E = np.where((np.arange(N)[:, None] % 4 == 0) & (np.arange(N)[None] % 4 == 0) & (np.hypot(tx, ty) < 9.6), D, 0); L = []
    while True:
        i, j = np.unravel_index(np.argmax(E), E.shape)
        if E[i, j] < 0.42: break
        L.append([round(float(tx[i, j]), 2), round(float(ty[i, j]), 2), round(float(E[i, j]), 2)]); E[np.hypot(tx - tx[i, j], ty - ty[i, j]) < 1.7] = 0
    cells.append(L); print('plate', k, len(L), 'fields; the farthest from a ridge', round(float(D[(np.hypot(tx, ty) < 8) & (D < 9)].max()), 2), 'tiles')
Image.merge('RGB', [Image.fromarray(o) for o in out]).save('godot/assets/act1/cantor_plates.png')
sheet.save('godot/assets/act1/cantor_sand.png', optimize=True)
# (floor 8 painted anew stands at sunset: there the stones he sings his choir up on and the ones he breaks out are of its rock, gold above and wine in the shade)
RAMP = [(44, 24, 62), (74, 34, 74), (112, 46, 74), (144, 62, 72), (178, 94, 74), (200, 132, 98), (224, 168, 124)]
b = np.asarray(sheet).copy(); r = np.asarray(RAMP, float)
for n in ('stone', 'perch', 'bit'):
    for X0, Y0, w0, h0, _, _ in at[n].values():
        q = b[Y0:Y0 + h0, X0:X0 + w0]; lum = (q[..., :3] @ np.array([0.35, 0.5, 0.15])) / 255; k = np.clip(np.round((lum - 0.1) / 0.66 * 6), 0, 6).astype(int); q[..., :3] = r[k]
Image.fromarray(b).save('godot/assets/act1/cantor_sand_dusk.png', optimize=True)
json.dump({'pics': {n: [L[i] for i in range(len(L))] for n, L in at.items()}, 'span': SPAN, 'cells': cells}, open('godot/assets/act1/cantor_sand.json', 'w'), separators=(',', ':')); print('sheet', sheet.size, len(allp), 'pictures')
