# The Fleshmancer: one great arm, and the heart in the open: stills in his own hall. Nothing of it is built. The layers come from tools/flesh_onearm_look.ts and tools/flesh_open_look.ts,
# the hall from the running game (the phone's own picture, its hidden hero taken out).  python3 tools/flesh_onearm_page.py <scratch> <out dir> [scene,scene]
#   <scratch>/pan/with.png  the hall, put together of twelve phone pictures;  /oa  him;  /op  the heart, the floor's layers
import json, math, random, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
S, OUT = sys.argv[1:3]; ONLY = sys.argv[3].split(',') if len(sys.argv) > 3 else None
W, H = 1266, 584
FIRE = [(76, 12, 60), (150, 24, 84), (255, 79, 138), (255, 176, 112), (255, 244, 200)]
CYAN = [(20, 90, 110), (60, 180, 210), (90, 220, 240), (170, 246, 255), (255, 255, 255)]
STONE = [(24, 20, 40), (44, 38, 62), (74, 66, 92), (112, 104, 126), (170, 164, 180)]
def nz(x, y, s):
    v = np.sin(np.floor(x) * 12.9898 + np.floor(y) * 78.233 + s * 37.7) * 43758.5453; return v - np.floor(v)
PAN = np.asarray(Image.open(f'{S}/pan/with.png').convert('RGB')).astype(np.float32)
# (without his dead on the floor: each covered with paving of its own kind from beside it, moved by whole flags)
BODIES = [(650, 593), (941, 593), (752, 457), (928, 345), (1183, 411), (1114, 508)]
def bare(keep=()):
    p = PAN.copy()
    for i, (x, y) in enumerate(BODIES):
        if i in keep: continue
        dx, dy = [(-96, 32), (-128, 32), (96, 48), (96, 32), (-96, -16), (-128, 32)][i]; yy, xx = np.mgrid[-26:28, -46:48]; e = np.hypot(xx / 46, yy / 26) + 0.1 * (nz(xx / 3, yy / 2, i) - 0.5); q = PAN[y - 26 + dy:y + 28 + dy, x - 46 + dx:x + 48 + dx]; o = PAN[y - 26:y + 28, x - 46:x + 48]; ring = (e > 0.95) & (e < 1.25); g = np.median(o[ring], 0) / np.maximum(1, np.median(q[ring], 0)); m = e < 1
        p[y - 26:y + 28, x - 46:x + 48][m] = (q * np.clip(g, 0.9, 1.05))[m]
    return p
HERO = 'godot/assets/heroes/'; HJ = json.load(open(HERO + 'warrior.json')); HS = [Image.open(HERO + n).convert('RGBA') for n in HJ['sheets']]
GL, GR, DL, DR, CL, CR, RUNR, BACK = 1924, 2176, 1100, 1140, 1210, 1166, 1386, 1756
# (the paving's own joints: a corner of a flag, and a flag's half ways)
VX, VY = 961, 515
class Scene:
    """`at`: the place of the hall (its own dots) at the middle of the phone's picture. `dusk`: how far the hall's own light has gone. Places are given in the hall's dots."""
    def __init__(p, at, hall=None, dusk=0.0, seed=1):
        p.x0, p.y0 = int(at[0] - W // 2), int(at[1] - H // 2); p.R = random.Random(seed); p.yy, p.xx = np.mgrid[0:H, 0:W]; g = PAN if hall is None else hall
        p.bg = g[p.y0:p.y0 + H, p.x0:p.x0 + W].copy(); d = np.array([1 - 0.5 * dusk, 1 - 0.55 * dusk, 1 - 0.28 * dusk]); p.bg *= d; p.src = p.bg.copy()
        p.gain = np.zeros((H, W, 3), np.float32); p.shad = np.zeros((H, W), bool); p.over = []
    def P(p, x, y): return x - p.x0, y - p.y0
    # --- light: in clean steps, their edges broken in the floor's own dots; it lies on what is there, it is no paint
    def light(p, x, y, r, k, col, flat=0.5, steps=6):
        X, Y = p.P(x, y); d = np.hypot((p.xx - X) / r, (p.yy - Y) / (r * flat)); q = np.where(d < 1.05, 1, 0) * np.clip(1.05 - d, 0, 1) ** 1.3 * steps + np.where(d < 1.05, 1, 0) * 0.55 * (((p.xx + p.yy) % 2) - 0.5) + np.where(d < 1.05, 0.5, 0) * (nz(p.xx / 7, p.yy / 3, 3) - 0.5)
        p.gain += (np.clip(np.round(q), 0, steps) / steps * k)[..., None] * np.array(col, np.float32) / 255
    def dark(p, x, y, rx, ry, k=0.5):
        X, Y = p.P(x, y); d = np.hypot((p.xx - X) / rx, (p.yy - Y) / ry) + 0.12 * (nz(p.xx / 5, p.yy / 2, 6) - 0.5); p.bg *= np.where(d < 1, 1 - k, 1)[..., None]
    # --- THE PAVING ITSELF, cut out along its joints
    def flag(p, i, j): cx = VX + 16 * (i - j); cy = VY + 8 * (i + j) + 8; return cx, cy
    def cells(p, x, y, rx, ry):
        n = 60
        for i in range(-n, n):
            for j in range(-n, n):
                cx, cy = p.flag(i, j); d = math.hypot((cx - x) / rx, (cy - y) / ry)
                if d < 1.6: yield i, j, cx, cy, d
    def lift(p, i, j, up, tilt=(0, 0), wide=1, tone=1.0, shift=(0, 0), layer=None, hollow=True, size=(1, 1)):
        """One flag (or `size` of them) lifted by `up` dots and tipped, its thickness under it; where it lay it is dark."""
        a, b = size; cx, cy = p.flag(i, j); X, Y = p.P(cx, cy); q = [(X + 16 * (u - v), Y - 8 + 8 * (u + v)) for u, v in ((0, 0), (a, 0), (a, b), (0, b))]
        if min(v[0] for v in q) < 1 or max(v[0] for v in q) > W - 2 or min(v[1] for v in q) < 1 or max(v[1] for v in q) > H - 2: return
        x0, x1, y0, y1 = int(min(v[0] for v in q)), int(max(v[0] for v in q)) + 1, int(min(v[1] for v in q)), int(max(v[1] for v in q)) + 1
        mx, my = (x0 + x1) / 2, (y0 + y1) / 2; z = lambda x, y: up + tilt[0] * (x - mx) / (x1 - x0) * 2 + tilt[1] * (y - my) / (y1 - y0) * 2
        t = Image.new('RGBA', (W, H)); d = ImageDraw.Draw(t); src = np.clip(p.src, 0, 255).astype(np.uint8)
        P2 = [(x + shift[0], y + shift[1] - z(x, y)) for x, y in q]; base = src[y0:y1, x0:x1].reshape(-1, 3); c = np.median(base, 0); lit = 1.0 + 0.012 * (tilt[0] * -1 + tilt[1]) ; th = 6
        dk = tuple(int(v * 0.42) for v in c); md = tuple(int(v * 0.66) for v in c)
        d.polygon([P2[3], P2[2], (P2[2][0], P2[2][1] + th), (P2[3][0], P2[3][1] + th)], fill=md + (255,)); d.polygon([P2[2], P2[1], (P2[1][0], P2[1][1] + th), (P2[2][0], P2[2][1] + th)], fill=dk + (255,))
        # (its face: the very dots of the floor)
        N = 4; m = Image.new('L', (W, H)); ImageDraw.Draw(m).polygon([tuple(v) for v in P2], fill=255); m = np.asarray(m) > 0; ys, xs = np.nonzero(m)
        if len(ys):
            A = np.array([[P2[1][0] - P2[0][0], P2[3][0] - P2[0][0]], [P2[1][1] - P2[0][1], P2[3][1] - P2[0][1]]]); det = np.linalg.det(A)
            if abs(det) > 20:
                uv = np.linalg.inv(A) @ np.stack([xs + 0.5 - P2[0][0], ys + 0.5 - P2[0][1]]); uv = np.clip(uv, 0, 0.999); sx = q[0][0] + (q[1][0] - q[0][0]) * uv[0] + (q[3][0] - q[0][0]) * uv[1]; sy = q[0][1] + (q[1][1] - q[0][1]) * uv[0] + (q[3][1] - q[0][1]) * uv[1]
                a_ = np.asarray(t).copy(); a_[ys, xs, :3] = np.clip(src[np.clip(sy.astype(int), 0, H - 1), np.clip(sx.astype(int), 0, W - 1)] * np.clip(lit, 0.75, 1.5) * tone, 0, 255); a_[ys, xs, 3] = 255; t = Image.fromarray(a_)
        d = ImageDraw.Draw(t); hi = tuple(int(min(255, v * 1.7 + 14)) for v in c); d.line([P2[3], P2[0], P2[1]], fill=hi + (255,)); t.info['lit'] = 1
        return t
    def heave(p, x, y, rx, ry, how, big=0.5):
        """Flags round (x, y): `how(d, angle, rnd)` gives (up, tilt x, tilt y) or None to leave one lying. Returned from the far ones to the near."""
        L = []; used = set()
        for i, j, cx, cy, d in sorted(p.cells(x, y, rx, ry), key=lambda c: c[3]):
            if (i, j) in used: continue
            r = p.R.random; s = (1, 1)
            if r() < big: s = p.R.choice([(2, 1), (1, 2), (2, 2)])
            if any((i + a, j + b) in used for a in range(s[0]) for b in range(s[1])): s = (1, 1)
            h = how(d, math.atan2((cy - y) / ry, (cx - x) / rx), r)
            if h is None: continue
            for a in range(s[0]):
                for b in range(s[1]): used.add((i + a, j + b))
            L.append((cy + 8 * (s[0] + s[1] - 2) / 2, i, j, h, s))
        for _, i, j, h, s in L:
            for a in range(s[0]):
                for b in range(s[1]):
                    cx, cy = p.flag(i + a, j + b); X, Y = p.P(cx, cy); p.hole([(X, Y - 8), (X + 16, Y), (X, Y + 8), (X - 16, Y)], 0.52)
        return [(cy, p.lift(i, j, h[0], h[1:], size=s)) for cy, i, j, h, s in L]
    def hole(p, q, k):
        m = Image.new('L', (W, H)); ImageDraw.Draw(m).polygon(q, fill=255); p.bg[np.asarray(m) > 0] *= k
    def pit(p, x, y, rx, ry, seed=3, glow=0.0, col=(255, 70, 90)):
        """The hole: its edge goes along the joints; the paving's thickness at its far side; red deep down."""
        m = Image.new('L', (W, H)); d = ImageDraw.Draw(m); R = random.Random(seed)
        for i, j, cx, cy, e in p.cells(x, y, rx, ry):
            if e < 1.02 + 0.14 * (R.random() - 0.5): X, Y = p.P(cx, cy); d.polygon([(X, Y - 9), (X + 17, Y), (X, Y + 9), (X - 17, Y)], fill=255)
        m = np.asarray(m) > 0; X, Y = p.P(x, y); dn = np.zeros_like(m); dn[7:] = m[:-7]; wall = m & ~dn; far = np.hypot((p.xx - X) / rx, (p.yy - Y - 6) / ry); t = np.clip(1.1 - far, 0, 1)
        q = np.floor(t * 4 + 0.5 * ((p.xx + p.yy) % 2) + 1.6 * (nz(p.xx / 13, p.yy / 5, 8) - 0.5)) / 4; c = np.array([20, 8, 30]) + q[..., None] * (np.array([64, 12, 44]) + 0.5 * glow * np.array(col) * 0.6); c = np.maximum(c, 6); p.bg[m] = c[m]; p.under = m; p.bg[wall] = (np.array([70, 56, 92]) * (0.8 + 0.3 * nz(p.xx / 9, 0 * p.yy, 2)[..., None]))[wall]; p.pitm = m
    # --- what stands and lies in it
    def lay(p, name, x, y, tone=None, a=1.0, d='op', sheet=None, crop=None):
        im = Image.open(f'{S}/{d}/{name}.png').convert('RGBA') if sheet is None else sheet; ax, ay = (700, 480) if d == 'op' else (450, 480); X, Y = p.P(x, y)
        t = Image.new('RGBA', (W, H)); t.paste(im, (int(X - ax), int(Y - ay)))
        if crop is not None: q = np.asarray(t).copy(); q[~crop(p.xx + p.x0, p.yy + p.y0)] = 0; t = Image.fromarray(q)
        if tone: q = np.asarray(t).astype(np.float32); q = q * np.array([*tone, 1]); t = Image.fromarray(np.clip(q, 0, 255).astype(np.uint8))
        if a < 1: t.putalpha(t.split()[3].point(lambda v: int(v * a)))
        return t
    def onfloor(p, t):
        """Laid into the floor: it takes the floor's light."""
        q = np.asarray(t).astype(np.float32); m = q[..., 3:] / 255; p.bg = p.bg * (1 - m) + q[..., :3] * m
    def shade(p, name, x, y, d='oa', crop=None):
        im = Image.open(f'{S}/{d}/{name}_sh.png'); ax, ay = (700, 480) if d == 'op' else (450, 480); X, Y = p.P(x, y); t = Image.new('RGBA', (W, H)); t.paste(im, (int(X - ax), int(Y - ay))); m = np.asarray(t)[..., 3] > 0
        if crop is not None: m &= crop(p.xx + p.x0, p.yy + p.y0)
        p.shad |= m
    def him(p, name, x, y, tone=None): p.shade(name, x, y); p.over.append((y, p.lay(name, x, y, tone, d='oa')))
    def hero(p, i, x, y, flip=False, up=0, y_=None):
        f = HJ['frames'][i]; q = HJ['parts'][f[5]]; im = HS[f[0]].crop((f[1], f[2], f[1] + f[3], f[2] + f[4])); ax, ay = round(q['ax'] * 2), round(q['ay'] * 2)
        if flip: im = im.transpose(Image.FLIP_LEFT_RIGHT); ax = im.width - ax
        X, Y = p.P(x, y); t = Image.new('RGBA', (W, H)); t.paste(im, (int(X - ax), int(Y - ay - up))); a = np.asarray(t)[..., 3] > 60; ys, xs = np.nonzero(a); zz = np.maximum(0, Y - ys)
        sx = np.clip((xs + zz * 0.62).astype(int), 0, W - 1); sy = np.clip((Y - zz * 0.24 + 0 * ys).astype(int), 0, H - 1); p.shad[sy, sx] = True; p.shad[np.clip(sy + 1, 0, H - 1), sx] = True; p.over.append((y_ or y, t)); p.light(x, y, 60, 0.35, (90, 210, 235))
    def put(p, y, t): p.over.append((y, t))
    def draw(p, y, f): t = Image.new('RGBA', (W, H)); f(ImageDraw.Draw(t)); p.over.append((y, t))
    # --- dust, stones thrown, sparks
    def dust(p, x, y, rx, ry, seed=0, k=1.0, y_=None):
        X, Y = p.P(x, y); d = np.hypot((p.xx - X) / rx, (p.yy - Y) / ry); v = 0.6 * nz(p.xx / 11, p.yy / 4, seed) + 0.4 * nz(p.xx / 4, p.yy / 2, seed + 1); f = (1 - np.abs(d - 0.75) * 1.9) * 0.8 + (v - 0.62) * 1.0
        a = np.zeros((H, W, 4), np.uint8); a[f > 0.12] = (112, 96, 124, int(46 * k)); a[f > 0.4] = (150, 132, 152, int(78 * k)); p.over.append((y_ or y + 2, Image.fromarray(a)))
    def bits(p, x, y, n, r, up, col=STONE, y_=None, big=4):
        def f(d):
            X, Y = p.P(x, y)
            for _ in range(n):
                a = p.R.uniform(0, math.tau); q = r * p.R.uniform(0.3, 1); u, v = X + math.cos(a) * q, Y + math.sin(a) * q * 0.45 - up * p.R.random() ** 1.5; s = p.R.uniform(1, big); c = col[p.R.choice([2, 2, 3, 4])]
                d.polygon([(u - s, v), (u - s * 0.2, v - s * 0.8), (u + s, v - s * 0.1), (u + s * 0.3, v + s * 0.7)], fill=c + (255,))
        p.draw(y_ or y + 3, f)
    def cut(p, x, y, L, turn=0.0, y_=None):
        """His blade's own path: a thin torn sheet of cyan, broad at the blade."""
        def f(d):
            X, Y = p.P(x, y); n = 16; o, q = [], []
            for i in range(n + 1): a = turn + i / n * 2.0; w = 0.42 * (i / n) ** 1.3; o.append((X + math.cos(a) * L, Y + math.sin(a) * L * 0.62)); q.append((X + math.cos(a) * L * (1 - w - 0.05 * (i % 2)), Y + math.sin(a) * L * 0.62 * (1 - w)))
            d.polygon(o + q[::-1], fill=(60, 180, 210, 150)); d.polygon(o[5:] + [((a + c) / 2, (b + e) / 2) for (a, b), (c, e) in zip(o, q)][5:][::-1], fill=(150, 240, 250, 220))
        p.draw(y_ or y + 20, f)
    def sparks(p, x, y, n, r, col=CYAN, y_=None, way=None):
        def f(d):
            X, Y = p.P(x, y)
            for _ in range(n):
                a = p.R.uniform(0, math.tau) if way is None else way + p.R.uniform(-0.6, 0.6); q = r * p.R.random() ** 0.7; u, v = X + math.cos(a) * q, Y + math.sin(a) * q * 0.8; L = p.R.uniform(1, 6); d.line([(u, v), (u + math.cos(a) * L, v + math.sin(a) * L * 0.8)], fill=col[2 + p.R.randrange(3)] + (255,), width=p.R.choice([1, 1, 2]))
        p.draw(y_ or y + 60, f)
    def pour(p, x, y, way, L, w, seed=2, y_=None):
        """Fire streaming out of an open end: one torn sheet, its tongues running forward and falling."""
        def f(d):
            X, Y = p.P(x, y); R = random.Random(seed); c, s = math.cos(way), math.sin(way)
            # (four tongues of it, no two of a length, each torn along its edges; they part as they fall)
            T = [(0.0, 1.0, 1.0), (0.26, 0.74, 0.6), (-0.24, 0.62, 0.55), (0.5, 0.5, 0.42)]
            for k, col in ((1.0, 1), (0.8, 2), (0.56, 3), (0.3, 4)):
                for n, (da, l, fat) in enumerate(T):
                    a, b, c2, s2 = [], [], math.cos(way + da * 0.8), math.sin(way + da * 0.8)
                    for i in range(19):
                        u = i / 18; q = L * l * u * (0.45 + 0.55 * k); fall = 0.62 * L * l * (u * (0.45 + 0.55 * k)) ** 2.1; r = w * fat * k * (1 - u) ** 0.7 * (0.55 + 0.75 * nz(i, n, seed)) * (1 + 0.4 * math.sin(u * 9 + n)); cx, cy = X + c2 * q + 2.5 * math.sin(u * 11 + n * 2), Y + s2 * q + fall + da * w * 0.7 * (1 - u); a.append((cx - s2 * r, cy + c2 * r)); b.append((cx + s2 * r, cy - c2 * r))
                    d.polygon(a + b[::-1], fill=FIRE[col] + (255,))
            for _ in range(26): u = R.random(); q = L * (0.4 + u); d.line([(X + c * q + R.uniform(-9, 9), Y + s * q + 0.55 * L * u ** 2 + R.uniform(-8, 14)), (X + c * (q + 5) + 0, Y + s * (q + 5) + 0.55 * L * u ** 2 + 6)], fill=FIRE[R.choice([2, 3, 4])] + (255,), width=R.choice([1, 2]))
        p.draw(y_ or y + 90, f)
    def done(p):
        u = getattr(p, 'under', None); p.gain = p.gain if u is None else np.where(u[..., None], np.minimum(p.gain, 0.7), p.gain); b = p.bg * np.where(p.shad, 0.5, 1)[..., None]; b = b * (1 + p.gain) + p.gain * 16 * np.where(p.shad, 0.6, 1)[..., None]; b = np.where(b > 150, 150 + 90 * (1 - np.exp(-(b - 150) / 110)), b)
        o = Image.fromarray(np.clip(b, 0, 255).astype(np.uint8)).convert('RGBA')
        for _, t in sorted(p.over, key=lambda v: v[0]):
            if t is None: continue
            if t.info.get('lit'): q = np.asarray(t).astype(np.float32); c = q[..., :3] * (1 + 0.9 * p.gain) + 10 * p.gain; c = np.where(c > 150, 150 + 90 * (1 - np.exp(-(c - 150) / 110)), c); t = Image.fromarray(np.concatenate([np.clip(c, 0, 255), q[..., 3:]], -1).astype(np.uint8))
            o.alpha_composite(t)
        return o.convert('RGB')
RED = (255, 60, 92)
def skull(p, x, y, k=1.0): p.light(x, y, 225, 1.5 * k, RED)

SC = {}
def scene(name, text, zoom):
    def f(g): SC[name] = (text, zoom, g); return g
    return f
A1 = bare(keep=(1, 3, 4, 5))
# --- ONE ARM -------------------------------------------------------------------------------------------------------------------------------------------
CX, CY = 900, 505
def one(name, side, x, y, hero, **k):
    p = Scene((x + 40, y - 20), k.get('hall', A1), seed=5); skull(p, x + k.get('lx', 0), y, k.get('l', 1)); p.him(f'{name}_{side}', x, y); p.hero(*hero); return p
scene('stand', 'He stands: on two feet and the great hand, leaning away from its weight; the staff is his third leg.', (840, 470))(lambda: one('stand', 'toward', 840, 500, (GL, 990, 560)).done())
# (he comes on: each moment where he then is)
WX, WY = 830, 440
for i, (t, h) in enumerate([('The knuckles go down ahead of him, and he leans on them.', 0), ('He swings himself past them. Both feet are off the floor; the arm carries him.', 0), ('Down on both feet, wide, knees bent. The arm is behind him now.', 0), ('Hip and shoulder wrench it off the floor, and it nearly pulls him over: the staff holds.', 0), ('It swings round to the front. He hangs back from it on the staff and one foot.', 0)], 1):
    scene(f'walk{i}', t, (WX + [30, 60, 40, 40, 60][i - 1], WY + [0, 25, 55, 60, 60][i - 1]))((lambda i: lambda: one(f'walk{i}', 'toward', WX, WY, (GL, 1010, 590)).done())(i))
BX, BY = 800, 500
def b1(): return one('blow1', 'side', BX, BY, (GL, 968, 508)).done()
def b2(): p = one('blow2', 'side', BX, BY, (GL, 968, 508)); return p.done()
def b3(): p = one('blow3', 'side', BX, BY, (RUNR, 1005, 545), lx=60); return p.done()
def b4():
    p = one('blow4', 'side', BX, BY, (CL, BX + 222, BY + 56), lx=80); hx, hy = BX + 172, BY + 2
    for cy, t in p.heave(hx, hy, 62, 30, lambda d, a, r: None if d < 0.35 or d > 1.15 or r() < 0.3 else (4 + 9 * r() * (1.3 - d), 7 * math.cos(a) * r(), 6 * r() * math.sin(a))): p.put(cy - 30, t)
    p.dust(hx + 20, hy - 34, 96, 26, 3, 0.7); p.bits(hx + 14, hy, 16, 80, 46); p.cut(hx + 24, hy + 20, 34, 2.4); p.sparks(hx + 12, hy + 6, 16, 26); return p.done()
for n, t, f in [('blow1', 'He turns right away, low. The hand lies behind him; he is about to throw himself round.', b1), ('blow2', 'Round: it climbs behind him, and bends him back like a bow.', b2), ('blow3', 'Over the top it takes him off his feet.', b3), ('blow4', 'Down flat. It has flung him after it: stretched out behind his own hand. Now cut it.', b4)]: scene(n, t, (BX + 60, BY + {'blow1': -20, 'blow2': -80, 'blow3': -70, 'blow4': 10}[n], {'blow2': 290, 'blow3': 280}.get(n, 220)))(f)
# --- ONE HAND LEFT ------------------------------------------------------------------------------------------------------------------------------------
A2 = bare(); UX, UY = 780, 440
def c(i, dust=None):
    p = one(f'crutch{i}', 'toward', UX, UY, (GL, 990, 600), hall=A2, l=1.05)
    if dust: p.dust(*dust, 40, 12, 3, 0.7)
    return p.done()
for i, t in enumerate(['His last great hand is a crutch. He crouches on it; the staff and his feet hold the empty side.', 'The elbow opens, and up he goes.', 'He swings through past the hand, legs first.', 'Down on his feet and the staff, and he wobbles. The arm is still behind him.'], 1): scene(f'crutch{i}', t, (UX + 20, UY + [0, -10, 30, 60][i - 1], 270))((lambda i: lambda: c(i))(i))
LX, LY = 760, 480
def l(i):
    p = one(f'leap{i}', 'side', LX, LY, (GL, 1055, 520) if i < 3 else (RUNR, 1080, 560) if i == 3 else (CL, LX + 286, LY + 74), hall=A2, lx=[0, 30, 90, 120][i - 1], l=1.05)
    if i == 2: p.dust(LX + 30, LY + 4, 56, 16, 4, 0.8); p.bits(LX + 30, LY, 10, 50, 40)
    if i == 4:
        hx, hy = LX + 268, LY + 8
        for cy, t in p.heave(hx, hy, 78, 38, lambda d, a, r: None if d < 0.3 or d > 1.2 or r() < 0.25 else (5 + 12 * r() * (1.35 - d), 8 * math.cos(a) * r(), 7 * r() * math.sin(a))): p.put(cy - 40, t)
        p.dust(hx + 24, hy - 40, 124, 32, 3, 0.7); p.bits(hx + 16, hy, 24, 100, 62); p.cut(hx + 14, hy + 30, 34, 2.4); p.sparks(hx, hy + 12, 16, 26)
    return p.done()
for i, t in enumerate(['Its blow is a leap. First right down on it, the elbow high.', 'The arm throws him up: it is still straight under him.', 'Over: the whole man in the air behind the hand. Its shade lies where it will land.', 'Down flat, and he after it. This is the moment to strike.'], 1): scene(f'leap{i}', t, (LX + [30, 40, 120, 170][i - 1], LY + [-30, -110, -70, 0][i - 1], [230, 330, 340, 230][i - 1]))((lambda i: lambda: l(i))(i))

# --- THE HEART IN THE OPEN ----------------------------------------------------------------------------------------------------------------------------
HX, HY = 905, 520; ROSE = (255, 96, 88); GOLD = (255, 150, 90); PRX, PRY = 80, 42
WAYS = json.load(open(f'{S}/op/ways.json'))
REAR = json.load(open(f'{S}/op/rear.json')); A3 = bare()
def hall3(at=(HX, HY - 45), dusk=0.6, seed=7): return Scene(at, A3, dusk, seed)
def rim(p, k=1.0, x=HX, y=HY, rx=PRX, ry=PRY, up=11):
    '''The broken edge of the hole: flags tipped up off it, outward, none higher than a knee.'''
    for cy, t in p.heave(x, y + 8, rx, ry, lambda d, a, r: None if d < 1.02 or d > 1.42 or r() < 0.22 else (up * k * (1.5 - d) * (0.7 + 0.9 * r()), -11 * k * math.cos(a) * (1.5 - d) * (0.5 + r()), -9 * k * math.sin(a) * (1.5 - d) * (0.5 + r())), 0.4): p.put(y - 30 + (cy - y) * 1.0 if cy < y + 8 else y + 30 + cy - y, t)
def heart(p, name, dy=0, tone=None, k=1.0, x=HX, y=HY, sunk=True, shade=True):
    '''In its hole: what is under the near edge of it is not seen.'''
    crop = (lambda X, Y: Y < y + 6 + PRY * 1.02 * np.sqrt(np.clip(1 - ((X - x) / (PRX * 1.04)) ** 2, 0, 1)) - 4) if sunk else None
    if shade: p.shade(name, x, y + dy, 'op', crop=lambda X, Y: X > x + 40)
    p.put(y, p.lay(name, x, y + dy, tone, crop=crop))
def beds(p, floor):
    '''Here and there a flag still lies half over a vessel, or stands tipped at its side.'''
    for n, w in enumerate(WAYS):
        if n == 0 and floor == 'floor_loose': continue
        for u in p.R.sample([0.28, 0.36, 0.45, 0.56, 0.66, 0.75, 0.86], 3):
            x, y = w[int(u * (len(w) - 1))]
            if math.hypot(x, y * 2) < 170 or (floor == 'floor_first' and math.hypot(x, y * 2) > 330): continue
            a = p.R.choice([-1, 1]); q = w[int(u * (len(w) - 1)) + 1]; L = math.hypot(q[0] - x, q[1] - y) or 1; ox, oy = -(q[1] - y) / L * a * 40, (q[0] - x) / L * a * 24; X, Y = HX + x + ox, HY + y + oy
            i = round(((X - VX) / 16 + (Y - 8 - VY) / 8) / 2); j = round(((Y - 8 - VY) / 8 - (X - VX) / 16) / 2); t = p.lift(i, j, 4 + 4 * p.R.random(), (-9 * np.sign(ox) * p.R.random(), -8 * np.sign(oy)), size=p.R.choice([(1, 1), (2, 1), (1, 2)])); p.put(Y - 30, t)
def base(p, floor='floor_rest', glow=0.5, tone=None, k=1.0, crop=None):
    p.onfloor(p.lay(floor, HX, HY, tone or (0.62, 0.55, 0.7), crop=crop)); beds(p, floor); p.pit(HX, HY + 6, PRX, PRY, glow=glow)
def rise1():
    p = hall3(dusk=0.35); p.light(HX, HY, 190, 1.7, ROSE); p.light(HX, HY, 90, 1.4, GOLD); p.him('gives_30_toward', HX - 205, HY - 6); p.light(HX - 205, HY, 130, 0.7, RED)
    L = p.heave(HX, HY + 4, 92, 48, lambda d, a, r: None if d > 1.35 or (d > 1.0 and r() < 0.5) else (max(2, 34 * (1.15 - d) + 6 * r()), 12 * math.cos(a) * d + 5 * (r() - 0.5), 9 * math.sin(a) * d + 4 * (r() - 0.5)), 0.65)
    for cy, t in L: p.put(cy, t)
    p.dust(HX, HY + 6, 128, 56, 5, 0.6); p.bits(HX, HY - 20, 18, 100, 50); p.hero(GL, HX + 190, HY + 70); return p.done()
def rise2():
    p = hall3(dusk=0.45); p.pit(HX, HY + 6, PRX, PRY, glow=1.3); p.light(HX, HY, 230, 1.4, ROSE); heart(p, 'heart_full', 78, (0.6, 0.5, 0.66), shade=False); rim(p, 1.5, up=13)
    p.dust(HX, HY + 20, 190, 70, 6, 0.6, y_=HY - 60); p.bits(HX, HY - 50, 30, 130, 90, big=6); p.hero(GL, HX + 200, HY + 74); return p.done()
def rise3():
    p = hall3(dusk=0.15); base(p, 'floor_first', 1.4, (0.64, 0.55, 0.66), crop=lambda X, Y: np.hypot(X - HX, (Y - HY) * 2) < 420 + 40 * nz(X / 9, Y / 5, 2)); p.light(HX, HY, 760, 1.35, ROSE, steps=8); p.light(HX, HY, 260, 1.3, GOLD); heart(p, 'heart_clench', -4, (1.12, 1.05, 1.0)); rim(p)
    for w in WAYS[:4]:
        q = min(w, key=lambda v: abs(math.hypot(v[0], v[1] * 2) - 440)); x, y = HX + q[0], HY + q[1]
        for cy, t in p.heave(x, y, 40, 22, lambda d, a, r: None if d > 1.3 or r() < 0.2 else (5 + 13 * (1.3 - d), 10 * math.cos(a) * r(), 8 * math.sin(a) * r())): p.put(cy, t)
        p.dust(x, y, 60, 24, 4, 0.6)
    p.hero(GL, HX + 205, HY + 80); return p.done()
def rest():
    p = hall3(); base(p, 'floor_rest', 0.6); p.light(HX, HY, 330, 1.25, ROSE); heart(p, 'heart_rest'); rim(p); p.hero(RUNR, HX + 215, HY + 62); return p.done()
def beat():
    p = hall3(dusk=1.0); base(p, 'floor_beat', 0.9, (0.8, 0.72, 0.8))
    for w in WAYS:
        n = len(w) - 1; q = w[int(n * 0.40)]; x, y = HX + q[0], HY + q[1]; p.light(x, y, 125, 1.9, GOLD); p.light(x, y, 210, 0.8, ROSE)
        for u in (0.41, 0.36):
            q = w[int(n * u)]; x, y = HX + q[0], HY + q[1]; L = p.heave(x, y, 46, 22, lambda d, a, r: None if d < 0.95 or d > 1.45 or r() < 0.68 else (6 + 12 * r(), 9 * math.cos(a) * r(), 7 * math.sin(a) * r()), 0.2)
            for cy, t in L: p.put(cy - 14, t)
        p.bits(x, y, 8, 50, 34)
    p.light(HX, HY, 150, 0.9, ROSE); heart(p, 'heart_clench', -2, (0.95, 0.9, 0.92)); rim(p); p.hero(GL, HX + 232, HY + 84); return p.done()
def out():
    p = hall3((HX - 60, HY - 25)); base(p, 'floor_rest', 0.6); p.light(HX, HY, 300, 1.15, ROSE); heart(p, 'heart_rest'); rim(p); q = WAYS[0][int((len(WAYS[0]) - 1) * 0.34)]; x, y = HX + q[0], HY + q[1]; skull(p, x, y, 1.2)
    p.him('bids_7_toward', x, y + 4); p.dust(x, y + 10, 70, 24, 3, 0.5); p.bits(x, y, 14, 66, 34); p.hero(DL, x + 118, y + 56); return p.done()
def rear():
    p = hall3((HX - 130, HY - 40)); base(p, 'floor_loose', 0.8); A, B = REAR['foot'], REAR['to']
    # (its shade lies on the floor first, along the line where it will come down)
    n = 16; [p.dark(HX + A[0] + (B[0] - A[0]) * i / n, HY + A[1] + (B[1] - A[1]) * i / n, 34, 17, 0.24) for i in range(3, n + 1)]
    p.light(HX, HY, 320, 1.2, ROSE); heart(p, 'heart_full'); rim(p); x, y = HX + A[0], HY + A[1]; torn(p)
    for cy, t in p.heave(x, y, 46, 24, lambda d, a, r: None if d > 1.3 or r() < 0.15 else (4 + 12 * (1.3 - d), -10 * math.cos(a) * r(), -8 * math.sin(a) * r())): p.put(cy if cy < y else cy + 30, t)
    p.put(y + 8, p.lay('reared', HX, HY)); e = REAR['end']; p.pour(HX + e[0], HY + e[1], math.pi + 0.35, 112, 18, y_=y + 9); p.light(HX + e[0] - 60, y + 50, 200, 1.2, GOLD); p.bits(x, y + 6, 14, 70, 26, y_=y - 2); p.hero(CL, HX + B[0] + 74, HY + B[1] + 52); return p.done()
def torn(p):
    '''The bed it lay in, open.'''
    w = WAYS[0]
    for n in range(24, len(w) - 1, 1):
        x, y = w[n]; X, Y = p.P(HX + x, HY + y); r = (15 - 5 * n / len(w)) * (0.7 + 0.7 * p.R.random()); p.hole([(X - r, Y), (X, Y - r * 0.5), (X + r, Y), (X, Y + r * 0.5)], 0.8)
def down():
    p = hall3((HX - 110, HY - 20)); base(p, 'floor_loose', 0.9); A, B = REAR['lies'], REAR['falls']; p.light(HX - 40, HY + 10, 330, 1.25, ROSE); torn(p)
    # (the furrow it was dragged through)
    p.pit(HX - 40, HY + 18, 78, 38, seed=9, glow=0.9); p.shade('heart_pulled', HX, HY, 'op', crop=lambda X, Y: X > HX + 60); p.put(HY + 30, p.lay('heart_pulled', HX, HY, crop=lambda X, Y: Y < HY + 60)); rim(p, 1.3, HX - 28, HY + 12, 108, 50)
    p.shade('felled', HX, HY, 'op'); p.put(HY + 66, p.lay('felled', HX, HY)); e = REAR['down']
    for i in range(1, 6):
        x, y = HX + A[0] + (B[0] - A[0]) * i / 5, HY + A[1] + (B[1] - A[1]) * i / 5
        for cy, t in p.heave(x, y, 44, 22, lambda d, a, r: None if d < 1.1 or d > 1.5 or r() < 0.72 else (3 + 9 * r(), 7 * math.cos(a) * r(), 6 * math.sin(a) * r()), 0.4): p.put(HY + 65 if cy < y else HY + 67, t)
    p.pour(HX + e[0], HY + e[1], math.pi - 0.5, 46, 11, y_=HY + 130); p.light(HX + e[0], HY + e[1], 130, 1.4, GOLD); x, y = HX + 250, HY - 22; p.him('doubled_14_toward', x, y); p.light(x, y, 110, 0.9, RED)
    p.hero(CL, HX + 6, HY + 104, y_=HY + 180); p.cut(HX - 26, HY + 62, 40, 2.2, HY + 190); p.sparks(HX - 34, HY + 44, 34, 40, y_=HY + 200); return p.done()
def last1():
    p = hall3(dusk=1.0); base(p, 'floor_still', 0.05); p.light(HX, HY, 210, 0.35, (210, 120, 150)); heart(p, 'heart_still', 0, (0.82, 0.78, 0.86)); rim(p); x, y = HX - 190, HY + 60; p.him('end14_frontL', x, y); skull(p, x, y, 1.0); p.hero(CL, HX - 60, HY + 100); return p.done()
def last2():
    p = hall3(dusk=1.0); base(p, 'floor_grey', 0.0); p.light(HX, HY, 190, 0.5, (170, 150, 200)); p.shade('heart_sack', HX, HY + 6, 'op'); p.put(HY + 1, p.lay('heart_sack', HX, HY + 14)); rim(p, 0.9); x, y = HX - 190, HY + 60; p.him('end52_frontL', x, y); skull(p, x, y, 1.1); p.hero(GL, HX - 60, HY + 110); return p.done()
for n, t, f in [('heart1', 'His heart has gone down into the floor. One beat, deep under the stone, and the paving heaves.', rise1), ('heart2', 'It breaks up through the middle of the hall, dark and wet.', rise2), ('heart3', 'It is out, and beats. The light of it runs over the whole hall.', rise3),
    ('rest', 'The heart, three times your height. Five vessels run from it to his dead along the walls. Everything between is open floor.', rest), ('beat', 'The beat: the hall goes dark, the light runs out along the vessels, and the floor leaps where it passes. Stand between them.', beat), ('out', 'He swims in the vessels, and comes up out of one.', out),
    ('rear', 'A vessel tears loose and rears up. Its shade lies where it will come down.', rear), ('down', 'Down, and stuck. It has dragged the heart over to you: strike it, and he doubles over wherever he is.', down), ('last1', 'The one beat that does not come.', last1), ('last2', 'The heart sinks into itself, grey, an empty sack. His dead come for him, and his staff is left standing.', last2)]: scene(n, t, {'heart1': (HX - 60, HY - 20, 230), 'beat': (HX + 95, HY, 330), 'rear': (HX - 185, HY - 60, 340), 'down': (HX - 60, HY - 20, 340), 'out': (HX - 90, HY - 40, 340), 'last1': (HX - 70, HY - 20, 320), 'last2': (HX - 70, HY + 10, 250)}.get(n, (HX + 40, HY - 50, 320)))(f)

PAGES = [('1_he_stands_and_walks', 'ONE GREAT ARM: HE STANDS, AND HE WALKS', ['stand'] + [f'walk{i}' for i in range(1, 6)]), ('2_his_everyday_blow', 'ONE GREAT ARM: HIS EVERYDAY BLOW', [f'blow{i}' for i in range(1, 5)]),
    ('3_on_one_hand', 'ACT TWO, ONE HAND GONE: THE ARM IS HIS CRUTCH', [f'crutch{i}' for i in range(1, 5)]), ('4_the_leap', 'ACT TWO, ONE HAND GONE: ITS BLOW IS A LEAP', [f'leap{i}' for i in range(1, 5)]),
    ('5_the_heart_comes_up', 'THE LAST ACT: THE HEART IN THE OPEN', ['heart1', 'heart2', 'heart3', 'rest']), ('6_the_heart_is_fought', 'THE LAST ACT: ITS MOVES', ['beat', 'out', 'rear', 'down']), ('7_the_last_beat', 'THE LAST ACT: THE LAST BEAT', ['last1', 'last2'])]
FN = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
BG, INK = (236, 235, 240), (30, 24, 44)
def page(name, title, L, pics):
    rows = [(n, max(H, SC[n][1][2] * 3 if len(SC[n][1]) > 2 else 660)) for n in L]; im = Image.new('RGB', (2 * W + 60, 84 + sum(h + 66 for _, h in rows)), BG); d = ImageDraw.Draw(im); d.text((20, 18), title, INK, FN(38)); y = 84
    for k, (n, h) in enumerate(rows, 1):
        d.text((20, y + 8), f'{k}  {SC[n][0]}', INK, FN(27)); q, P = pics[n]; im.paste(q, (20, y + 48)); z = SC[n][1]; w, hh = W // 3, h // 3
        x0 = int(min(max(0, z[0] - P[0] - w // 2), W - w)); y0 = int(min(max(0, z[1] - P[1] - hh // 2), H - hh)); im.paste(q.crop((x0, y0, x0 + w, y0 + hh)).resize((w * 3, hh * 3), 0), (W + 40, y + 48)); y += h + 66
    im.save(f'{OUT}/{name}.jpg', quality=92, subsampling=0)
if __name__ == '__main__':
    import os
    os.makedirs(OUT, exist_ok=True); origin = {}; old = Scene.done
    def done(p): origin['at'] = (p.x0, p.y0); return old(p)
    Scene.done = done; pics = {}
    for n, (text, zoom, g) in SC.items():
        if ONLY and n not in ONLY: continue
        q = g(); pics[n] = (q, origin['at'])
        if ONLY: q.save(f'{OUT}/{n}.png')
    if not ONLY:
        for a in PAGES: page(*a, pics)
        # (all of it at one look, small)
        L = [n for a in PAGES for n in a[2]]; w, h, c = 633, 292, 4; im = Image.new('RGB', (c * (w + 8) + 8, ((len(L) + c - 1) // c) * (h + 8) + 8), BG)
        for i, n in enumerate(L): im.paste(pics[n][0].resize((w, h), Image.BOX), (8 + i % c * (w + 8), 8 + i // c * (h + 8)))
        im.save(f'{OUT}/all_small.jpg', quality=90)
