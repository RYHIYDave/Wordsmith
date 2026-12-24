# THE WARPED WORDSMITH: TODAY AND NEW, DRAWN, as two pages: his fight as it is, every move beside how it could look. Nothing of the new is built.
#   (the window at --phone=1899x878: more of the hall at the same dots) godot ... -- --only=wsbossanew --what=today --zoom=1.5 --shots=<dir>/today (and --zoom=1 into <dir>/today1);  --what=hall --zoom=1 (1.5) --shots=<dir>/hall1 (hall1.5)
#   npx tsx tools/wsboss_look_drawn.ts <dir>/act;  the hero's fire (art/attacks-anew, godot/assets/attacks/fire.png and .json) as <dir>/fire.png and .json
#   python3 tools/wsboss_look_drawn.py <dir> <out dir> [names of rows]
import json, math, os, random, sys
import numpy as np
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(__file__))
import wsboss_fight_drawn as F
from wsboss_fight_drawn import FIRE, FROST, BOLT, PINK, STONE, FN, nz, sn
S, OUT = sys.argv[1:3]; A = F.A
ROT = [(14, 34, 10), (40, 84, 16), (104, 168, 28), (176, 226, 60), (240, 255, 190)]
BL = [(30, 24, 70), (70, 56, 140), (140, 122, 226), (214, 200, 250), (255, 255, 240)]
RED = [(60, 8, 20), (124, 18, 38), (216, 44, 52), (255, 130, 104), (255, 236, 214)]
COL = {'fire': FIRE, 'frost': FROST, 'lightning': BOLT, 'poison': ROT, 'power': RED}
NAME = {'fire': 'FLAME', 'frost': 'FROST', 'lightning': 'LIGHTNING', 'poison': 'POISON', 'power': 'POWER'}
hx = lambda *c: np.array([[int(v[i:i + 2], 16) for i in (1, 3, 5)] for v in c], np.uint8)
BLAZE = hx('#fffbe6', '#ffe98a', '#ffc23a', '#ff8a1e', '#e84a14', '#96221a', '#2c1a26', '#d8481a')
GREENFIRE = hx('#fcffd8', '#e8f88a', '#c6e63e', '#94c626', '#5a8e18', '#2e5a10', '#16201a', '#74a01c')
TEAR = hx('#fff2d8', '#ecd6b8', '#c4aa94', '#927e7c', '#685a6c', '#463c52', '#2c2638', '#927e7c')
FJ = json.load(open(f'{S}/fire.json'))['pics']; FP = np.rint(np.asarray(Image.open(f'{S}/fire.png').convert('L')) / 24.9).astype(int)
class P(F.Panel):
    def __init__(p, w=625, zoom='1.5', h=290, **k):
        F.W, F.H = w, h; p.w = w; p.h = h; k.setdefault('beam', 0.1); k.setdefault('amb', 0.66); super().__init__(zoom, **k); p.top = []
    def blank(p): return np.zeros((p.h, p.w, 4), np.uint8)
    def lay_(p, a): p.lay.alpha_composite(Image.fromarray(a))
    # --- fire: the hero's own, monstrous ---
    def flame(p, name, x, y, k=1.0, i=0, ramp=BLAZE, lean=0.0, flip=False, squash=1.0):
        q = FJ[name]; n = len(q['at']) // 2; u, v = q['at'][2 * (i % n)], q['at'][2 * (i % n) + 1]; t = FP[v:v + q['h'], u:u + q['w']]; ax = q['ax']
        if flip: t = t[:, ::-1]; ax = q['w'] - ax
        h, w = t.shape; H2, W2 = max(1, round(h * k * squash)), max(1, round(w * k)); yy = np.minimum((np.arange(H2) / (k * squash)).astype(int), h - 1); xx = np.minimum((np.arange(W2) / k).astype(int), w - 1); t = t[np.ix_(yy, xx)]
        a = np.zeros((H2, W2, 4), np.uint8); m = t > 0; a[m, :3] = ramp[t[m].astype(int) - 1]; a[m, 3] = 255
        X, Y = round(x - ax * k), round(y - q['ay'] * k * squash)
        if lean:
            b = np.zeros((H2, W2 + int(abs(lean) * H2) + 2, 4), np.uint8); base = q['ay'] * k * squash; o = int(abs(lean) * H2) if lean < 0 else 0
            for r in range(H2): s = int(round(lean * max(0, base - r))) + o; b[r, s:s + W2] = a[r]
            a = b; X -= o
        p._paste(Image.fromarray(a), X, Y); return p
    def burn(p, x, y, k=1.0, i=0, lit=0.5, r=None, **o): p.flame(f'flame{i % 5}', x, y, k, i * 3, **o); p.light(x, y, r or 60 * k, lit, wall=False)
    def trail(p, x, y, dx, dy, L, w, ramp=BLAZE, seed=0, tone0=0.0):
        """What burns behind a thing that flies: from (x, y) back along (dx, dy), torn, white at its root."""
        n = math.hypot(dx, dy); dx, dy = dx / n, dy / n; a = (p.xx - x) * dx + (p.yy - y) * dy; b = -(p.xx - x) * dy + (p.yy - y) * dx; u = a / L; wob = (sn(a / 22 + seed * 7, b * 0 + seed, seed) - 0.5) * w * 0.9 * np.clip(u, 0, 1)
        half = w * (np.clip(1 + u * 6, 0, 1) * (1 - np.clip(u, 0, 1)) ** 0.8); v = 0.62 * sn(a / 15 - seed * 3, b / 5 + 40, seed + 3) + 0.38 * sn(a / 7, b / 2.6 + 80, seed + 5); f = 1 - np.abs(b - wob) / np.maximum(half, 0.5) - 1.15 * v * np.clip(u * 1.5 + 0.12, 0, 1.0); m = (f > 0) & (u > -0.16) & (u < 1)
        heat = f * 1.15 + 0.62 - u * 1.05 + 0.25 * (v - 0.5) - tone0; t = np.select([heat > c for c in (1.12, 0.92, 0.7, 0.48, 0.26, 0.08)], [0, 1, 2, 3, 4, 5], 6); o = p.blank(); o[m, :3] = ramp[t[m]]; o[m, 3] = 255; p.lay_(o)
    def sail(p, c, r0, r1, a0, a1, ramp=BLAZE, sq=1.0, seed=0, old=1.0):
        """THE SHEET WHAT HE SWINGS LEAVES BEHIND IT, from angle a0 (oldest) to a1 (where it is now): white at its front, torn open where it is old."""
        X, Y = p.xx - c[0], (p.yy - c[1]) / sq; r = np.hypot(X, Y); an = np.degrees(np.arctan2(Y, X)); d = a1 - a0; s = 1 if d > 0 else -1; u = (((an - a0) * s) % 360) / abs(d); v = (r - r0) / (r1 - r0); age = 1 - u
        q = 0.6 * sn(an / 13 + seed, r / 11, seed) + 0.4 * sn(an / 5, r / 5 + seed, seed + 4); hem = 0.22 * (sn(an / 9, v * 0 + seed, seed + 8) - 0.3) * (1 + 1.6 * age); m = (u <= 1) & (v > -0.02 + 0.55 * age * q) & (v < 1 + hem) & (q > (age - 0.42) * 1.5 * old)
        heat = 1.18 - 1.05 * age - 0.5 * np.abs(v - 0.72) + 0.45 * (q - 0.5); rim = q < (age - 0.42) * 1.5 * old + 0.05; t = np.select([heat > k for k in (0.98, 0.8, 0.62, 0.44, 0.26, 0.1)], [0, 1, 2, 3, 4, 5], 6); t = np.where(rim & (age > 0.45), 1, t); o = p.blank(); o[m, :3] = ramp[t[m]]; o[m, 3] = 255; p.lay_(o)
    # --- lightning: it forks and is gone ---
    def strike(p, x, y, x2, y2, w=5, seed=0, forks=5, cols=((60, 40, 120), (150, 120, 240), (255, 226, 90), (255, 255, 236)), jag=0.2):
        R = random.Random(seed)
        def path(a, b, k, d):
            q = [a, b]
            for _ in range(d): q = [z for i in range(len(q) - 1) for z in (q[i], ((q[i][0] + q[i + 1][0]) / 2 + (R.random() - 0.5) * k * math.dist(q[i], q[i + 1]) * 1.6, (q[i][1] + q[i + 1][1]) / 2 + (R.random() - 0.5) * k * math.dist(q[i], q[i + 1]) * 0.8))] + [q[-1]]
            return q
        main = path((x, y), (x2, y2), jag, 5); arms = []
        for _ in range(forks): i = R.randrange(4, len(main) - 4); a = main[i]; g = math.atan2(y2 - y, x2 - x) + R.choice([-1, 1]) * R.uniform(0.35, 0.95); L = R.uniform(0.12, 0.34) * math.dist((x, y), (x2, y2)); arms.append(path(a, (a[0] + math.cos(g) * L, a[1] + math.sin(g) * L), jag, 4))
        for c, ww in zip(cols, (w + 6, w + 3, w, max(1, w // 2 - 1))):
            for q, f in [(main, 1.0)] + [(z, 0.42) for z in arms]:
                n = len(q)
                for i in range(n - 1):
                    v = max(1, round(ww * f * (1 - (0.75 if f < 1 else 0.15) * i / n))); p.d.line([q[i], q[i + 1]], fill=c + (255,), width=v)
                    if v > 5: X, Y = q[i + 1]; p.d.ellipse([X - v / 2, Y - v / 2, X + v / 2, Y + v / 2], fill=c + (255,))
    # --- the floor ---
    def fissure(p, x, y, way, L, w=7, seed=0, col=FIRE, fork=True, hot=1.0, sq=0.5, jag=0.55):
        """A crack with depth: its far lip lit, black, and what burns down in it."""
        R = random.Random(seed); q = [(x, y)]; n = max(3, int(L / 14))
        for i in range(n): a = way + R.uniform(-jag, jag); q.append((q[-1][0] + math.cos(a) * 14, q[-1][1] + math.sin(a) * 14 * sq))
        def poly(k, o=0): W_ = [w * k * (1 - (i / n) ** 1.6) * (0.65 + 0.6 * ((i * 0.618) % 1)) + 0.4 for i in range(n + 1)]; return [(a, b - v * 0.5 + o) for (a, b), v in zip(q, W_)] + [(a, b + v * 0.62 + o) for (a, b), v in list(zip(q, W_))[::-1]]
        p.d.polygon(poly(1.5, -1), fill=STONE[2] + (255,)); p.d.polygon(poly(1.35, 1), fill=(6, 4, 10, 255))
        if col is not None:
            p.d.polygon(poly(0.95, 1.5), fill=col[1] + (255,)); p.d.polygon(poly(0.62 * hot, 2), fill=col[2] + (255,)); p.d.polygon(poly(0.3 * hot, 2), fill=col[4] + (255,))
            for i in range(1, n, 3): p.light(q[i][0], q[i][1], 9 * w * hot, 0.3 * hot, col, wall=False)
        if fork:
            for i in range(2, n - 1, 3): p.fissure(q[i][0], q[i][1], way + R.choice([-1, 1]) * R.uniform(0.6, 1.1), L * 0.24, w * 0.55, seed + i, col, False, hot, sq, jag)
        return q
    def soak(p, f, cols, k=1.0):
        """The floor's own stones turned: `f` how far (0 to 1, a field), three flat steps with torn edges between."""
        v = 0.65 * nz(p.xx // 6, p.yy // 3, 21) + 0.35 * sn(p.xx / 30, p.yy / 14, 22); g = np.clip(np.floor((f + 0.32 * (v - 0.5)) * 3.6), 0, 3).astype(int); L = p.bg.mean(-1, keepdims=True) / 90
        for i in (1, 2, 3): m = g == i; c = np.array(cols[i - 1], np.float32); p.bg[m] = p.bg[m] * (1 - k * (0.3 + 0.16 * i)) + (c * (0.42 + 0.75 * L[m])) * k * (0.3 + 0.16 * i)
    def disc(p, x, y, r, sq=0.5): return np.clip(1.25 - np.hypot(p.xx - x, (p.yy - y) / sq) / r, 0, 1)
    def rime(p, f, k=1.0): p.soak(f, [(70, 104, 170), (120, 168, 220), (196, 228, 250)], k)
    def scorch(p, x, y, r): p.soak(p.disc(x, y, r), [(30, 18, 24), (20, 12, 18), (12, 8, 12)], 1.1)
    def under(p, name, x, y, k=(1.0, 0.5), a=170, flip=False):
        """A thing's own shadow on the floor beneath it, in its own shape."""
        im = Image.open(f'{S}/act/{name}.png').convert('RGBA').split()[3].point(lambda v: 255 if v > 90 else 0); im = im.resize((max(1, round(im.width * k[0])), max(1, round(im.height * k[1]))), 0); t = Image.new('L', (p.w, p.h)); t.paste(im, (round(x - im.width / 2), round(y - im.height / 2))); p.shad = Image.fromarray(np.maximum(np.asarray(p.shad), (np.asarray(t) * (a / 170 * 1.0)).clip(0, 255).astype(np.uint8)))
    def heave(p, x, y, rx, n=22, h=16, col=FIRE, arc=(0, math.tau), two=True):
        """The flags thrown up in a ring: broken slabs, big and small, their undersides lit by what threw them."""
        R = p.R; L = []
        for i in range(n):
            a = arc[0] + (arc[1] - arc[0]) * (i + R.uniform(-0.3, 0.3)) / n; k = R.uniform(0.86, 1.12); L.append((x + math.cos(a) * rx * k, y + math.sin(a) * rx * 0.5 * k, a, R.uniform(0.35, 1.25)))
        for X, Y, a, u in sorted(L, key=lambda q: q[1]):
            s = (4.5 + 8 * u) * (rx / 80) ** 0.22 * R.choice([0.6, 0.9, 1.15]); up = h * u; t = R.uniform(-0.6, 0.6); ca, sa = math.cos(a), math.sin(a)
            c = [(-s, -s * 0.8), (s * R.uniform(0.7, 1.1), -s), (s, s * R.uniform(0.6, 1)), (-s * R.uniform(0.7, 1), s * 0.8)]; top = [(X + (q * ca - w * sa), Y + (q * sa + w * ca) * 0.5 - up - q * 0.55 * u) for q, w in c]; th = 5 + 3 * u
            p.d.polygon([(q[0], q[1] + up * 0.9 + 4) for q in top], fill=(5, 3, 9, 255))
            for j in range(4):
                q, w = top[j], top[(j + 1) % 4]
                if (w[0] - q[0]) < 0 or True: p.d.polygon([q, w, (w[0], w[1] + th), (q[0], q[1] + th)], fill=(col[1] if col and j in (3, 0) else STONE[0]) + (255,))
            m = R.choice([1, 2, 2]); p.d.polygon(top, fill=STONE[m] + (255,)); p.d.line([top[0], top[3]], fill=STONE[m + 1] + (255,), width=1); p.d.line([top[0], top[1]], fill=STONE[m + 1] + (255,), width=1)
    def chips(p, x, y, n, r, up=0.8, col=None):
        for _ in range(n):
            a = p.R.uniform(-math.pi, 0) if p.R.random() < 0.8 else p.R.uniform(0, math.pi) * 0.4; d = r * p.R.random() ** 0.6; X, Y = x + math.cos(a) * d, y + math.sin(a) * d * up; s = p.R.uniform(1.5, 5); q = [(X + math.cos(b + a) * s * p.R.uniform(0.6, 1.2), Y + math.sin(b + a) * s) for b in (0, 1.7, 3.4, 4.8)]; p.d.polygon(q, fill=(col or STONE)[p.R.choice([1, 2, 3])] + (255,)); p.d.line(q[:2], fill=(col or STONE)[4] + (255,))
    def dust(p, x, y, rx, ry, k=0.8, seed=0): p.steam(x, y, rx, ry, k, seed, ((40, 34, 50), (62, 54, 74), (92, 82, 104), (134, 122, 144)))
    def breath(p, x, y, seed=0, rx=22): p.steam(x, y, rx, rx * 0.42, 0.72, seed, ((70, 66, 92), (104, 100, 128), (150, 146, 172), (200, 198, 214)))
    def gale(p, c, r0, r1, seed, cols, k=1.0, front=None, way=1):
        """A wind that goes round: torn streaks along its own way, nothing in its eye."""
        X, Y = p.xx - c[0], (p.yy - c[1]) / 0.5; r = np.hypot(X, Y); a = np.arctan2(Y, X); s = a * 1.0 + way * np.log(np.maximum(r, 4)) * 1.5; v = 0.0
        for amp, fa, fr in ((0.55, 5, 15), (0.3, 11, 7), (0.15, 26, 4)):
            z = (s % math.tau) / math.tau * fa * 2; w = sn(z, r / fr, seed + fa); z2 = ((s + math.pi) % math.tau) / math.tau * fa * 2; w2 = sn(z2 + 50, r / fr, seed + fa + 1); e = np.clip(np.minimum(s % math.tau, math.tau - s % math.tau) / 0.5, 0, 1); v = v + amp * (w * e + w2 * (1 - e))
        f = np.clip((r - r0) / 34, 0, 1) * np.clip((r1 - r) / 60, 0, 1); t = np.clip(np.floor((v - 0.46 + 0.16 * (k - 1)) * 13 * f), 0, 4).astype(int)
        if front is not None: t = np.where((p.yy > c[1]) == front, t, 0)
        o = p.blank()
        for i in range(1, 5): m = t == i; o[m, :3] = cols[i - 1]; o[m, 3] = (120, 170, 210, 240)[i - 1]
        p.lay_(o)
    def shade(p, name, x, y, core=PINK, seed=0, alpha=235, wisps=1.0, legs=1.0, lean=(-1, -0.5), z=1.0):
        """HIS SHADE: painted as a solid, lit by what it holds; its outer dots are carried off as smoke, back and up, and below the knee it is only that."""
        a = A[name]; im = Image.open(f'{S}/act/{name}.png').convert('RGBA'); im = np.asarray(im.resize((round(im.width * z), round(im.height * z)), 0)); h, w = im.shape[:2]; X0, Y0 = round(x - a['ax'] * z), round(y - a['ay'] * z); full = np.zeros((p.h + 200, p.w + 400, 4), np.uint8); ox, oy = X0 + 200, Y0 + 100
        ya, yb, xa, xb = max(0, oy), min(p.h + 200, oy + h), max(0, ox), min(p.w + 400, ox + w); full[ya:yb, xa:xb] = im[ya - oy:yb - oy, xa - ox:xb - ox]; yy, xx = np.mgrid[0:p.h + 200, 0:p.w + 400]; ft = y + 100
        low = np.clip((yy - (ft - 78 * legs * z)) / (90 * z), 0, 1); m = full[..., 3] > 90
        n1 = sn(xx / 26 + seed, yy / 17, 31 + seed); n2 = sn(xx / 9, yy / 7 + seed, 33 + seed); n = 0.62 * n1 + 0.38 * n2; o = np.zeros_like(full); tones = np.array([(16, 6, 30), (32, 10, 46), (58, 18, 68), (98, 30, 92)], np.uint8)
        for j in range(9, 0, -1):
            u = j / 9; dx = lean[0] * 46 * z * u * wisps + (n1 - 0.5) * 40 * u; dy = lean[1] * 40 * z * u * wisps + (n2 - 0.5) * 26 * u; sy = np.clip(np.round(yy - dy), 0, p.h + 199).astype(int); sx = np.clip(np.round(xx - dx), 0, p.w + 399).astype(int); k = m[sy, sx] & (n > 0.36 + 0.34 * u); o[k, :3] = tones[min(3, int(4 * (1 - u) + 0.6 * n1.mean()))]; o[k, 3] = int(210 - 110 * u)
        gone = n < low * 0.98 - 0.02; k = m & ~gone; o[k] = full[k]; o[k, 3] = alpha
        # (it is smoke: thin where the smoke in it is thin, so that the hall comes through; brightest at its heart; its lit side has an edge of light, its lower half none)
        q = np.asarray([full[..., i].astype(np.float32) for i in range(3)]).transpose(1, 2, 0); heart = np.clip(1.15 - np.hypot((xx - (x + 200 + 10 * z)) / (62 * z), (yy - (ft - 150 * z)) / (74 * z)), 0, 1)
        v = np.floor(np.clip(n * 1.5 - 0.25, 0, 0.999) * 4) / 3; q = q * (0.62 + 0.46 * v[..., None]) * (1 + 0.3 * np.floor(heart * 4)[..., None] / 4) + np.array(core[3]) * (0.07 * np.floor(heart * 4) / 4)[..., None]
        o[k, :3] = np.clip(q[k], 0, 255).astype(np.uint8); o[k, 3] = np.clip(alpha * (0.66 + 0.4 * v[k] + 0.3 * heart[k]), 0, 250).astype(np.uint8)
        er = k & (low < 0.05) & (np.roll(k, 1, 0) & ~np.roll(k, -1, 1) | ~np.roll(k, 1, 0)); o[er, :3] = (o[er, :3] * 0.4 + np.array(core[3]) * 0.6).astype(np.uint8); o[er, 3] = 250
        # (the smoke it stands in)
        d = np.hypot((xx - (x + 200)) / (92 * z), (yy - (ft - 14 * z)) / (30 * z)); f = (1.1 - d) + 1.2 * (n - 0.5); t = np.clip(np.floor(f * 4), 0, 4).astype(int)
        for i in range(1, 5): q = t == i; o[q, :3] = tones[4 - i] if i < 3 else tones[2]; o[q, 3] = (120, 170, 200, 220)[i - 1]
        p.lay.alpha_composite(Image.fromarray(o[100:100 + p.h, 200:200 + p.w])); p.light(x, y - 60, 120, 0.22, core, wall=False)
        return {q: (x + v[0] * z, y + v[1] * z) for q, v in a['keys'].items()}
    def fig(p, n, x, y, sh=None, k=1.5):
        """An actor at the phone's own size."""
        a = A[n]; q = Image.open(f'{S}/act/{n}.png').convert('RGBA'); q = q.resize((round(q.width / k), round(q.height / k)), 0)
        if sh: p._shadow(q, x - a['ax'] / k, y - a['ay'] / k, y, sh)
        p._paste(q, x - a['ax'] / k, y - a['ay'] / k)
    def star(p, name, x, y, col, r=60, k=0.7): p.put(name, x, y, sh=None); p.light(x, y + 40, r, k, col)
    def out(p, dim=1.0):
        F.W, F.H = p.w, p.h; a = p.lit.min((0, 1)); q = p.lit - a; p.lit = a + 1.55 * (1 - np.exp(-q / 1.9)) * (q / np.maximum(q.max(-1, keepdims=True), 1e-3)) ** 0.8; return p.done(dim)

L, LL = F.L, F.LL
def cracked(p, x, y, n, r0, col=FIRE, seed=0, w=6, k=1.0, L_=90):
    for i in range(n): a = i / n * math.tau + 0.3 + 0.5 * ((i * 0.618 + seed * 0.3) % 1); p.fissure(x + math.cos(a) * r0, y + math.sin(a) * r0 * 0.5, a, L_ * (0.7 + 0.6 * ((i * 0.38 + seed) % 1)), w, seed * 10 + i, col, hot=k)
def grove(p, spots):
    for n, x, y in sorted(spots, key=lambda q: q[2]): p.put(n, x, y, sh=(0.5, -0.25))
def r_charge():
    a = P(at=(250, 170), seed=1); a.light(300, 236, 230, 0.8); a.dust(96, 262, 74, 26, 0.75, 3)
    for y0 in (222, 276): a.fissure(312, y0, 0.02, 300, 7, int(y0), FIRE, hot=0.7)
    a.put('charge1', 190, 262, sh=LL); a.breath(332, 238, 4); a.breath(352, 226, 5, 15); a.hero(1386, 520, 258, True, sh=L)
    b = P(at=(330, 170), seed=2); b.light(400, 236, 260, 1.0)
    for i in range(6): b.fissure(20 + i * 42, 236 + (i % 2) * 34, 0.05, 80, 5, i, FIRE, False, hot=0.35 + 0.1 * i)
    b.heave(210, 256, 74, 13, 26, FIRE, (0.5 * math.pi, 1.5 * math.pi)); b.dust(120, 236, 120, 40, 0.8, 6); b.chips(230, 250, 30, 90); q = A['charge2']['keys']['stone']; b.put('charge2', 290, 252, sh=LL); b.trail(290 + q[0] - 8, 250 + q[1], -1, -0.62, 170, 15, seed=3)
    b.sparks(290 + q[0], 252 + q[1], 30, 60, FIRE, 0.7, math.pi, 0.7); b.hero(1111, 520, 210, True, sh=None); b.under('met3', 520, 268, (0.9, 0.4))
    c = P(at=(330, 170), seed=3); c.light(430, 230, 220, 0.8); c.fissure(20, 252, 0.0, 250, 8, 9, FIRE, hot=0.4); c.fissure(30, 276, 0.0, 240, 7, 12, FIRE, hot=0.4); c.heave(330, 262, 120, 12, 30, FIRE, (-0.25 * math.pi, 0.3 * math.pi)); c.dust(180, 262, 100, 26, 0.7, 9)
    c.put('charge3', 320, 256, sh=LL); c.chips(440, 262, 26, 80, 0.6); c.sparks(400, 266, 40, 90, FIRE, 0.3, 0, 0.5); c.hero(1210, 150, 246, sh=LL)
    return [(a, 'Haunches down, tongs levelled. The floor splits where it will run.'), (b, 'It goes: stone thrown up behind it, his fire streaming back.'), (c, 'It ploughs to a stop on its hind legs; he is flung over its neck.')]
def r_gore():
    a = P(at=(290, 170), seed=11); a.light(200, 236, 220, 0.8); a.put('gore1', 230, 256, sh=L); a.breath(340, 262, 3); a.fissure(330, 268, 0.05, 90, 5, 3, FIRE, hot=0.5); a.chips(330, 262, 10, 30); a.hero(2343, 460, 268, sh=L)
    b = P(at=(290, 170), seed=12); b.light(190, 236, 250, 0.9); b.fissure(330, 266, -0.1, 70, 8, 5, FIRE); b.sail((230, 186), 78, 146, 48, -38, TEAR, 1.0, 2); b.put('gore2', 210, 252, sh=L); b.chips(380, 240, 40, 90, 1.0); b.sparks(400, 170, 40, 80, FIRE, 1.0, -0.9, 0.8); b.hero(1111, 500, 200, True, sh=None); b.under('met3', 500, 266, (0.9, 0.4))
    c = P(at=(290, 170), seed=13); c.light(190, 236, 230, 0.8); c.sail((206, 194), 80, 142, 44, -66, TEAR, 1.0, 5, 1.2); c.put('gore3', 210, 262, sh=L); c.chips(330, 230, 22, 120, 1.0); c.dust(300, 268, 80, 20, 0.6, 5); c.hero(1100, 500, 216, True, sh=L)
    return [(a, 'The shoulders sink first, tusks under the hero.'), (b, 'Then the whole beast comes up behind them.'), (c, 'Its forelegs leave the floor. Whoever stood there is thrown.')]
def r_stomp():
    a = P(at=(290, 170), seed=21); a.light(230, 236, 220, 0.85); a.under('charge1', 300, 262, (0.72, 0.4)); a.put('stomp1', 250, 266, sh=L); a.hero(1210, 460, 262, True, sh=L)
    b = P(at=(290, 170), seed=22); b.light(330, 250, 280, 1.2); cracked(b, 330, 252, 7, 20, FIRE, 2, 8); b.heave(330, 254, 92, 24, 30); b.put('stomp2', 262, 246, sh=LL); b.chips(340, 252, 40, 110); b.sparks(338, 252, 50, 110, FIRE, 0.7); b.hero(1100, 500, 236, True, sh=L)
    c = P(zoom='1', at=(312, 150), seed=23, amb=0.72); c.light(312, 160, 260, 1.1); cracked(c, 312, 160, 9, 20, FIRE, 3, 6, 0.8, 120); c.heave(312, 160, 96, 26, 7); c.heave(312, 160, 172, 46, 15); c.heave(312, 160, 258, 64, 25); c.dust(312, 160, 60, 18, 0.5, 2)
    im = A['stomp2']; q = Image.open(f'{S}/act/stomp2.png').convert('RGBA'); q = q.resize((round(q.width / 1.5), round(q.height / 1.5)), 0); c._shadow(q, 280 - im['ax'] / 1.5, 160 - im['ay'] / 1.5, 160, LL); c._paste(q, 280 - im['ax'] / 1.5, 160 - im['ay'] / 1.5); c.hero(1056, 500, 214, sh=L)
    return [(a, 'Hind legs under it, up it goes, its shadow over you.'), (b, 'Down with all its weight.'), (c, 'Three waves of torn-up floor run out, one behind the other.')]
def r_power():
    a = P(at=(300, 170), amb=0.6, seed=31); a.light(120, 70, 200, 0.7, RED); a.light(420, 60, 170, 0.8); a.under('hamUp', 440, 262, (1.5, 0.75), 255); a.put('power1', 190, 268, sh=L); a.put('hamUp', 446, 112, sh=None); a.sparks(450, 150, 24, 60, FIRE, 1.0, math.pi / 2, 0.7); a.hero(1386, 470, 268, True, sh=None)
    b = P(at=(300, 170), amb=0.6, seed=32); b.light(436, 246, 300, 1.4); cracked(b, 430, 256, 8, 26, FIRE, 5, 9, 1.0, 100); b.heave(430, 254, 104, 24, 34); b.put('power2', 170, 262, sh=LL); b.put('hamDown', 430, 268, sh=L); b.chips(430, 250, 50, 150, 0.9); b.sparks(430, 256, 90, 170, FIRE, 0.7); b.hero(1100, 496, 206, True, sh=L)
    c = P(at=(300, 170), amb=0.6, seed=33); c.light(470, 250, 240, 1.0); c.light(240, 268, 120, 0.4)
    cracked(c, 236, 268, 7, 14, FIRE, 6, 6, 0.4, 70); cracked(c, 390, 236, 7, 14, FIRE, 7, 6, 0.7, 70); cracked(c, 510, 262, 8, 20, FIRE, 8, 9, 1.0, 90); c.heave(510, 262, 82, 20, 30); c.put('power2', 90, 232, sh=LL); c.put('hamDown', 510, 274, sh=L); c.chips(510, 262, 34, 110, 0.9); c.hero(1914, 318, 286, sh=LL)
    return [(a, 'He heaves, and a hammer rises over you. Watch its shadow.'), (b, 'His fists fall, and it falls.'), (c, 'Three times, each on where you stood. The holes stay and glow.')]
def r_flame():
    a = P(at=(300, 170), amb=0.6, seed=41); k = A['flame1']['keys']['stone']; X, Y = 270, 264; a.light(X + k[0], Y + k[1], 230, 1.0); a.sail((X, Y - 126), 104, 172, -22, -212, BLAZE, 0.72, 4); a.put('flame1', X, Y, sh=L); a.flame('flame2', X + k[0], Y + k[1] + 16, 1.5, 3, lean=-0.3); a.hero(2343, 520, 266, sh=L)
    b = P(at=(300, 170), amb=0.62, seed=42); b.light(330, 40, 330, 1.0)
    for n, x, y, w, q in (('met1', 330, 62, 30, 1.0), ('met0', 440, 40, 24, 0.8), ('met3', 540, 104, 40, 1.2)): b.under(n, x + 14 if n != 'met3' else 520, 262 if n != 'met3' else 256, (1.2 * q, 0.55 * q), 200); b.trail(x, y, 0.42, -1, 120, w, seed=int(x))
    for n, x, y in (('met1', 330, 62), ('met0', 440, 40), ('met3', 540, 104)): b.put(n, x, y, sh=None)
    k = A['flame2']['keys']['stone']; b.put('flame2', 190, 272, sh=LL); b.sparks(190 + k[0], 272 + k[1], 40, 90, FIRE, 1.0, -1.2, 0.7); b.hero(1386, 440, 278, True, sh=None)
    c = P(at=(300, 170), amb=0.6, seed=43); c.light(400, 240, 320, 1.35)
    for x, y, r in ((400, 236, 66), (560, 262, 46), (70, 262, 50), (250, 270, 40)): c.scorch(x, y, r)
    cracked(c, 400, 238, 7, 16, FIRE, 9, 7, 1, 60); c.heave(400, 238, 72, 16, 26); c.flame('blast0', 400, 246, 2.1, 5); c.put('met3', 398, 232, sh=None); c.chips(400, 226, 30, 130, 1.0)
    for i, (x, y, q) in enumerate(((560, 262, 1.3), (536, 272, 0.9), (588, 270, 1.0), (52, 262, 1.3), (84, 270, 1.0), (240, 280, 0.8), (262, 276, 1.0))): c.burn(x, y, q, i, 0.4)
    c.hero(1100, 500, 212, True, sh=L); c.trail(170, 96, 0.42, -1, 110, 24, seed=8); c.put('met1', 170, 96, sh=None); c.under('met1', 180, 200, (1.0, 0.45), 200)
    return [(a, 'He swings the burning stone once round behind him.'), (b, 'He flings the fire up. It comes back down as stones.'), (c, 'Each breaks the floor, and there it goes on burning.')]
def r_frost():
    a = P(at=(250, 170), amb=0.6, seed=51); a.light(210, 110, 260, 1.0, FROST); a.rime(a.disc(250, 262, 140) * 0.7); a.put('frost1', 190, 268, sh=L); a.hero(2343, 500, 262, sh=L)
    b = P(at=(250, 170), amb=0.6, seed=52); k = A['frost2']['keys']['stone']; X, Y = 150, 256; b.light(X + k[0] + 40, Y - 10, 300, 1.2, FROST); sx, sy = X + k[0], Y + k[1]
    an = np.degrees(np.arctan2((b.yy - sy) / 0.5, b.xx - sx)); r = np.hypot(b.xx - sx, (b.yy - sy) / 0.5); b.rime(np.clip(1.3 - np.abs(an) / 46, 0, 1) * (r < 230) * np.clip(1.4 - r / 260, 0, 1))
    b.put('frost2', X, Y, sh=LL); S_ = []
    for li, w in enumerate((-40, -20, 0, 20, 40)):
        for j in range(5): d = 34 + j * 36; S_.append(((['ice1', 'ice3', 'ice2', 'ice3', 'ice0'][j]), sx + math.cos(math.radians(w)) * d, sy + math.sin(math.radians(w)) * d * 0.62))
    grove(b, [q for q in S_ if q[2] < 286 and q[2] > 120]); b.sparks(sx, sy, 34, 60, FROST, 0.8); b.hero(1386, 540, 262, True, sh=L)
    c = P(zoom='1', at=(330, 150), amb=0.6, seed=53); c.light(360, 160, 330, 1.2, FROST); ox, oy = 96, 156; an = np.degrees(np.arctan2((c.yy - oy) / 0.5, c.xx - ox)); r = np.hypot(c.xx - ox, (c.yy - oy) / 0.5); c.rime(0.72 * np.clip(1.35 - np.abs(an) / 52, 0, 1) * np.clip((560 - r) / 200, 0, 1) * (r > 40)); c.fig('frost2', 70, 152, LL); S_ = []
    for li, w in enumerate((-52, -27, 0, 27, 52)):
        for j in range(8): d = 70 + j * 47; S_.append((['ice0', 'ice0', 'ice1', 'ice3', 'ice1', 'ice3', 'ice2', 'ice1'][j], ox + math.cos(math.radians(w)) * d * (1.12 if li in (0, 4) else 1), oy + math.sin(math.radians(w)) * d * 0.5))
    for n, x, y in sorted(S_, key=lambda q: q[2]): c.fig(n, x, y, (0.5, -0.25), 1.35)
    c.hero(1056, 420, 190, sh=L);     return [(a, 'Up go the tongs, white with cold.'), (b, 'The boar kneels, he drives them into the floor. Ice runs out.'), (c, 'Five ridges burst up. Between them there is room.')]
def r_bolt():
    a = P(at=(300, 170), amb=0.55, seed=61); k = A['bolt1']['keys']['stone']; X, Y = 210, 268; a.light(X, 120, 330, 1.2, BL); a.put('bolt1', X, Y, sh=L); a.strike(X + k[0] + 60, -6, X + k[0], Y + k[1], 7, 5, 3); a.strike(X + k[0] - 4, Y + k[1], X - 80, 60, 2, 8, 2); a.strike(X + k[0], Y + k[1] + 6, X + 74, 70, 2, 11, 2); a.sparks(X + k[0], Y + k[1], 50, 80, BOLT); a.hero(1386, 500, 266, True, sh=L)
    def orb(q, x, y, r, seed):
        q.light(x, y + 60, r * 4.6, 1.2, BL); d = np.hypot(q.xx - x, q.yy - y) / r; v = 0.6 * sn(q.xx / 12 + seed, q.yy / 9, seed) + 0.4 * sn(q.xx / 5, q.yy / 5, seed + 1); f = (1.06 - d) * 2.4 + (v - 0.5) * 0.9; o = q.blank(); cs = [(66, 36, 120), (120, 84, 200), (92, 60, 160), (44, 24, 84)]
        for i, c_ in enumerate(cs): m = f > i * 0.42 + 0.05; o[m, :3] = c_; o[m, 3] = 235
        q.lay_(o); q.put('core', x, y + 4, sh=None); R = random.Random(seed)
        for i in range(9): u = i * 0.7 + seed; e = u + R.uniform(1.2, 2.2); q.strike(x + math.cos(u) * r * 1.02, y + math.sin(u) * r * 1.02, x + math.cos(e) * r * 1.05, y + math.sin(e) * r * 1.05, 3, seed + i, 2, jag=0.34)
        for i in range(4): u = i * 1.7 + 0.4 + seed; q.strike(x + math.cos(u) * r * 0.9, y + math.sin(u) * r * 0.9, x + math.cos(u + 0.3) * r * 1.7, y + math.sin(u + 0.3) * r * 1.6, 2, seed + 20 + i, 1)
        q.under('met3', x, y + 88, (r / 34, r / 80), 220)
    b = P(at=(300, 170), amb=0.55, seed=62); b.put('bolt2', 170, 268, sh=LL); orb(b, 372, 150, 46, 3); b.hero(2343, 540, 270, sh=L)
    c = P(at=(300, 170), amb=0.55, seed=63); c.put('bolt2', 92, 226, sh=LL); orb(c, 300, 130, 54, 7); c.strike(340, 160, 468, 214, 7, 14, 5); c.light(470, 250, 110, 1.0, BOLT); cracked(c, 470, 258, 5, 8, BOLT, 3, 4, 1, 44); c.scorch(210, 250, 34); c.scorch(290, 270, 28); c.hero(1100, 476, 262, True, sh=None); c.sparks(470, 220, 40, 60, BOLT)
    return [(a, 'He stands up in the stirrups and the storm comes to him.'), (b, 'He pushes it off with his bare hand: black iron turning in it.'), (c, 'It drifts after you and strikes. Burnt marks show where it has been.')]
def r_rot():
    a = P(at=(300, 170), amb=0.6, seed=71); a.light(190, 170, 220, 0.9, ROT); a.put('rot1', 210, 268, sh=L); k = A['rot1']['keys']['handL']; a.put('pod', 210 + k[0] + 6, 268 + k[1], sh=None)
    a.hero(2343, 510, 268, sh=L)
    b = P(at=(300, 170), amb=0.62, seed=72); b.light(170, 190, 200, 0.8, ROT); k = A['rot2']['keys']['handL']; b.put('rot2', 150, 266, sh=L); hx_, hy_ = 130 + k[0], 266 + k[1]
    for i in range(9): u = 0.2 + 0.1 * i; x = hx_ + 420 * u + 20 * math.sin(i * 5); y = hy_ - 150 * u * (1 - u) * 1.6 + 130 * u * u * (0.6 + 0.6 * ((i * 0.6) % 1)); b.trail(x, y, -1, 0.25 - 0.9 * u, 42, 7, GREENFIRE, i); b.put('pod', x, y, sh=None); b.under('pod', x, min(280, 236 + 5 * i), (0.9, 0.4))
    b.hero(1914, 440, 262, sh=L)
    c = P(at=(300, 170), amb=0.62, seed=73); c.soak(np.maximum.reduce([c.disc(x, y, 56) for x, y in ((90, 250), (250, 200), (560, 210), (420, 268), (180, 160))]), [(24, 38, 22), (32, 56, 22), (44, 78, 26)], 1.0); c.light(430, 240, 200, 0.9, ROT)
    for n, x, y in (('trapSmall', 180, 160), ('trapSet', 250, 206), ('trapSet', 92, 258), ('trapSmall', 560, 212)): c.put(n, x, y, sh=(0.4, -0.2)); c.light(x, y, 50, 0.35, ROT, wall=False)
    c.steam(430, 206, 150, 74, 0.85, 5, ((26, 46, 18), (52, 88, 22), (100, 152, 34), (170, 214, 70))); c.put('trapSwell', 430, 270, sh=None); c.hero(1100, 330, 256, sh=LL); c.steam(430, 262, 120, 24, 0.7, 9, ((26, 46, 18), (52, 88, 22), (100, 152, 34), (170, 214, 70)))
    return [(a, 'He digs the rot out of his own chest.'), (b, 'And sows it, wide, as a farmer sows.'), (c, 'Where it fell, thorns lie open. Step near and they snap: a cloud.')]
def r_fall():
    a = P(at=(290, 170), seed=81); a.light(480, 200, 240, 0.9); a.fissure(10, 262, 0.0, 180, 9, 4, FIRE, hot=0.5); a.dust(120, 262, 120, 28, 0.8, 4); a.put('fall1', 210, 244, sh=LL); a.heave(300, 270, 80, 10, 24, FIRE, (-0.4, 0.9)); a.chips(330, 262, 26, 80); a.hero(1210, 560, 276, True, sh=L)
    b = P(at=(290, 170), amb=0.5, seed=82); b.light(430, 240, 190, 0.75); b.put('fall2', 230, 250, sh=LL); b.hero(1914, 580, 262, sh=None)
    c = P(at=(290, 170), amb=0.56, seed=83); k = A['fall3']['keys']['stone']; c.light(470, 250, 280, 1.3); cracked(c, 130 + k[0], 264, 7, 14, FIRE, 4, 8, 1, 80); c.heave(130 + k[0], 262, 84, 20, 30); c.put('fall3', 130, 252, sh=LL)
    m = (sn(c.xx / 7, c.yy / 5, 3) > 0.35 + 0.5 * np.clip((c.xx + 10) / 150, 0, 1)) & (c.xx < 160) & (np.asarray(c.lay)[..., 3] > 0) & (np.asarray(c.lay)[..., :3].std(-1) < 14); q = np.asarray(c.lay).copy(); q[m, 3] = 0; c.lay = Image.fromarray(q); c.d = ImageDraw.Draw(c.lay)
    for i in range(70): x, y = c.R.uniform(-10, 170), c.R.uniform(40, 230); s = c.R.choice([1, 2, 2, 3]); c.d.rectangle([x, y, x + s, y + s], fill=(c.R.choice([(150, 146, 156), (104, 100, 116), (190, 186, 194)])) + (255,))
    c.chips(130 + k[0], 256, 30, 110); c.sparks(130 + k[0], 258, 50, 110, FIRE, 0.7); c.hero(1111, 528, 170, True, sh=None)
    return [(a, 'Killed in full run. It goes down, and he goes over its head.'), (b, 'He goes back. His iron hand on its brow.'), (c, 'It falls to ash behind him, and he comes for you on foot.')]
SM = ((52, 40, 70), (92, 78, 112), (150, 142, 172), (214, 212, 230))
def r_meld():
    W = 470
    a = P(W, at=(260, 170), amb=0.5, seed=91); a.light(230, 90, 250, 0.9); a.shade('shA', 112, 254, seed=1, wisps=1.3); a.put('meldA', 250, 276, sh=L); k = A['meldA']['keys']['stone']; a.flame('flame2', 250 + k[0], 276 + k[1] + 18, 1.55, 5); a.sparks(250 + k[0], 276 + k[1] - 30, 24, 50); a.hero(2343, 405, 268, sh=L)
    b = P(W, at=(260, 170), amb=0.5, seed=92); b.light(200, 60, 260, 1.0, FROST); b.light(330, 180, 160, 0.7); k = b.shade('shB', 122, 274, seed=2); b.put('iceStar', k['handL'][0] + 16, max(50, k['handL'][1] + 2), sh=None); b.sparks(k['handL'][0] + 14, k['handL'][1], 30, 64, FROST); b.put('meldB', 280, 276, sh=L); q = A['meldB']['keys']['stone']; b.flame('flame2', 280 + q[0], 276 + q[1] + 18, 1.4, 7, lean=0.12); b.hero(2343, 405, 268, sh=L)
    c = P(W, at=(260, 170), amb=0.5, seed=93); mx, my = 262, 92; c.light(mx + 60, my + 100, 260, 1.1); c.light(mx - 90, my + 60, 200, 0.9, FROST); k = c.shade('shC', 100, 262, seed=3); c.put('meldC', 296, 276, sh=L)
    c.steam(mx, my, 104, 62, 0.95, 6, SM); c.flame('blast1', mx + 26, my + 26, 0.95, 5, lean=0.25); c.put('iceStar', mx - 26, my + 8, sh=None); c.sparks(mx, my, 50, 110, FIRE, 0.9, 0.1, 1.2); c.sparks(mx, my, 40, 100, FROST, 0.9, math.pi, 1.0); c.hero(1386, 412, 268, True, sh=L)
    d = P(W, at=(220, 170), amb=0.5, seed=94); X, Y = 136, 256; q = A['meldD']['keys']['stone']; sx, sy = X + q[0], Y + q[1] + 2; d.light(sx + 60, sy, 240, 1.2); d.light(sx - 80, sy - 20, 210, 1.0, FROST); d.rime(d.disc(sx - 60, sy, 160)); d.shade('shD', 70, 240, seed=4)
    for i, w in enumerate((-0.5, 0.1, 0.7)): d.fissure(sx + 10, sy, w, 170, 8, i, FIRE)
    for i, w in enumerate((-2.4, 2.6, 2.0)): d.fissure(sx - 10, sy, w, 130, 7, i + 5, FROST)
    d.steam(sx + 10, sy - 60, 150, 92, 0.85, 8, SM); d.put('meldD', X, Y, sh=None); d.heave(sx, sy, 62, 14, 26); d.sparks(sx, sy, 60, 110, FIRE, 0.8); d.hero(1111, 374, 170, True, sh=None)
    return [(a, 'He calls the first word: fire. Behind him something gets up.'), (b, 'His shade, twice his height, calls the second: ice.'), (c, 'They bring the two together over his head.'), (d, 'And he drives both into the floor.')]
def r_thunder():
    a = P(940, at=(440, 165), amb=0.5, seed=101); a.light(330, 90, 360, 1.0, BL); k = a.shade('shHam', 250, 262, seed=5); a.put('meldC', 420, 272, sh=L); a.strike(150, -8, 84, 34, 7, 77, 5); a.light(90, 60, 130, 0.8, BL); a.strike(470, -8, 420 + A['meldC']['keys']['stone'][0], 272 + A['meldC']['keys']['stone'][1], 6, 78, 5)
    a.steam(430, -6, 560, 44, 1.0, 4, ((24, 20, 40), (40, 34, 62), (66, 58, 96), (110, 100, 150))); a.under('hamBolt', 690, 256, (1.4, 0.7), 220); a.hero(1386, 690, 262, True, sh=None)
    b = P(940, zoom='1.5', at=(440, 165), amb=0.5, seed=102); b.light(600, 240, 460, 1.5, BL); b.steam(430, -6, 620, 50, 1.0, 4, ((24, 20, 40), (40, 34, 62), (66, 58, 96), (120, 110, 160)))
    for x, y in ((250, 150), (330, 262), (820, 170)): cracked(b, x, y, 6, 10, BOLT, x, 5, 0.45, 54)
    cracked(b, 600, 246, 9, 30, BOLT, 5, 9, 1, 110); b.heave(600, 246, 150, 34, 34, BOLT); b.heave(600, 246, 86, 20, 20, BOLT)
    b.strike(640, -8, 602, 176, 18, 3, 8, jag=0.13); b.put('hamBolt', 600, 264, sh=None); b.sparks(600, 246, 120, 210, BOLT, 0.7); b.chips(600, 240, 60, 190, 0.8); b.shade('shStr', 84, 250, seed=6); b.hero(1100, 790, 246, True, sh=L)
    return [(a, 'His shade lifts the hammer, he calls the storm into it.'), (b, 'Every bolt falls like a hammer and throws the floor up round it. It comes after you.')]
def r_avalanche():
    cs = ((70, 104, 170), (130, 170, 220), (190, 220, 246), (240, 250, 255))
    a = P(940, zoom='1', at=(470, 150), amb=0.55, seed=111); a.light(120, 120, 330, 1.0, FROST); a.rime(np.clip(1.2 - a.xx / 420, 0, 1)); grove(a, [('ice4', 60 + 26 * ((i * 7) % 5), 60 + 24 * i) for i in range(9)]); a.steam(70, 120, 150, 130, 0.8, 4, cs)
    for i in range(5): a.fissure(210, 60 + i * 44, 0.0, 330 - 30 * (i % 2), 5, i, FROST, False, hot=0.8, jag=0.35)
    a.light(520, 262, 190, 0.5, FIRE); a.shade('shS', 436, 156, seed=3, z=0.6); a.fig('stand', 470, 168, L); a.hero(1056, 640, 206, sh=L)
    b = P(940, zoom='1', at=(470, 150), amb=0.55, seed=112); b.light(520, 130, 420, 1.3, FROST); b.rime(np.clip(1.25 - np.maximum(b.xx - 470 - 60 * np.sin(b.yy / 40), 0) / 150, 0, 1) * np.clip((250 - b.yy) / 40, 0, 1), 0.8); R = random.Random(12); L_ = []
    for i in range(44): y = 20 + 208 * ((i + R.random()) / 44); f = 610 - 0.0032 * (y - 120) ** 2; x = f - (0 if i % 3 == 0 else R.uniform(40, 560)); L_.append((R.choice(['rock3', 'ice4', 'iceBig']) if i % 3 == 0 else R.choice(['rock1', 'ice4', 'ice2', 'rock3', 'iceBig', 'rock0']), x, y))
    b.steam(280, 120, 340, 130, 0.62, 15, cs)
    for n, x, y in sorted(L_, key=lambda q: q[2]): b.put(n, x, y - (R.choice([4, 14, 40]) if n.startswith('rock') else 0), sh=(0.5, -0.2))
    b.steam(300, 40, 330, 44, 0.8, 7, cs); b.steam(650, 128, 66, 104, 0.62, 9, cs); b.steam(300, 236, 330, 18, 0.6, 3, cs); b.chips(680, 130, 40, 100, 1.0, FROST); b.chips(690, 150, 26, 110, 1.0); b.hero(1166, 760, 262, sh=L); b.light(700, 264, 150, 0.6, FIRE)
    return [(a, 'The wall gives way at one end. The floor cracks along the way it will come.'), (b, 'Ice and boulders, the whole hall wide. Only along one edge it does not reach.')]
def r_blight():
    a = P(940, at=(440, 165), amb=0.52, seed=121); a.light(330, 230, 330, 1.0, ROT); X, Y = 400, 262; q = A['strike']['keys']['stone']; sx, sy = X + q[0], Y + q[1]; a.soak(a.disc(sx + 60, sy, 260), [(24, 38, 22), (32, 56, 22), (44, 78, 26)])
    for i in range(9): a.fissure(sx + 6, sy, -1.2 + i * 0.3 + 0.1 * (i % 2), 290 - 24 * abs(i - 4), 9, i + 30, ROT, hot=0.9)
    a.shade('shStr', 36, 240, seed=8); a.put('strike', X, Y, sh=L); a.heave(sx + 90, sy - 6, 60, 12, 12, ROT); a.hero(1386, 800, 250, True, sh=L)
    b = P(940, at=(440, 165), amb=0.52, seed=122); b.light(520, 230, 430, 1.1, ROT); b.soak(b.disc(520, 210, 480), [(24, 38, 22), (32, 56, 22), (44, 78, 26)])
    T = [('tree3', 430, 236), ('tree0', 560, 196), ('tree1', 690, 226), ('tree3', 610, 272), ('tree2', 790, 190), ('tree0', 830, 268), ('tree1', 480, 160)]
    for i in range(7): b.fissure(220, 236, -0.6 + i * 0.2, 420, 7, i + 50, ROT, hot=0.7)
    for n, x, y in sorted(T, key=lambda q: q[2]): b.heave(x, y, 34 if n != 'tree3' else 48, 10, 18, ROT); b.put(n, x, y, sh=(0.5, -0.25))
    b.chips(600, 180, 50, 240, 0.7); b.put('strike', 110, 262, sh=L); b.hero(1111, 724, 130, True, sh=None); b.steam(560, 276, 330, 16, 0.6, 5, ((26, 46, 18), (52, 88, 22), (100, 152, 34), (170, 214, 70)))
    return [(a, 'The blow opens the floor, and rot runs out along the cracks.'), (b, 'Then what is under it stands up: trees of root, right through the stones.')]
def small(name):
    p = P(515, zoom='1', h=240, at=(258, 130), amb=0.56, seed=len(name) * 7); gs = ((26, 46, 18), (52, 88, 22), (100, 152, 34), (170, 214, 70)); C = (258, 130)
    fig = lambda n, x, y, sh=L: p.fig(n, x, y, sh); him = lambda x, y, n='shS', dx=-34, col=PINK: (p.shade(n, x + dx, y - 10, col, seed=len(name), z=0.6), fig('stand', x, y))
    if name == 'eruption':
        p.light(300, 150, 300, 1.3)
        for w in (-0.62, 0.0, 0.62): p.fissure(150, 130, w, 330, 9, int(w * 10) + 9, FIRE)
        for i, (x, y, k) in enumerate(((226, 92, 0.6), (300, 68, 0.75), (250, 134, 0.7), (346, 140, 1.0), (226, 172, 0.7), (300, 206, 0.95), (440, 134, 0.6))): p.heave(x, y, 34 * k, 9, 14); p.flame('column', x, y + 3, k, 3 + i, lean=0.05 * (i % 3 - 1)); p.chips(x, y - 90 * k, 9, 40, 1.0)
        p.shade('shStr', 56, 128, seed=2, z=0.6); fig('strike', 110, 136); p.hero(1056, 396, 190, sh=L)
    elif name == 'hailstorm':
        p.light(260, 140, 330, 0.9, FROST); p.rime(p.disc(258, 140, 260) * 0.8); him(120, 186)
        for i in range(30): x, y = p.R.uniform(10, 505), p.R.uniform(44, 190); p.d.line([(x + 10, y - 34), (x + 2, y - 6)], fill=FROST[2] + (255,), width=2); p.fig('hail%d' % (i % 3), x, y)
        for x, y, i in ((170, 214, 0), (330, 96, 1), (420, 206, 2), (250, 190, 0)): p.chips(x, y, 10, 22, 0.8, FROST); p.put('ice0', x, y + 4, sh=None)
        for i, (x, y) in enumerate(((200, 120), (372, 156), (468, 100))): p.light(x, y, 80, 1.0, BOLT, wall=False); cracked(p, x, y, 5, 5, BOLT, i, 4, 1, 30); p.strike(x + 40 - 30 * i, -6, x, y, 5, i + 3, 5)
        p.steam(258, 2, 340, 34, 1.0, 5, ((30, 34, 60), (52, 60, 96), (90, 104, 146), (150, 170, 210))); p.hero(1056, 300, 210, sh=L)
    elif name == 'contagion':
        p.light(258, 140, 260, 0.6, ROT); R = random.Random(4)
        def vein(x, y, w, L_, k):
            if k < 0: return
            q = p.fissure(x, y, w, L_, 3 + 1.6 * k, R.randrange(999), ROT, False, hot=1.1, jag=0.5)
            for i in range(2, len(q), 3): vein(q[i][0], q[i][1], w + R.choice([-1, 1]) * R.uniform(0.6, 1.1), L_ * 0.55, k - 1)
        for x, y in ((130, 80), (400, 84), (420, 200), (180, 204)):
            for j in range(5): vein(x, y, j * math.tau / 5 + 0.4, 124, 1)
            p.light(x, y, 60, 0.8, ROT, wall=False); p.fig('trapSet', x, y + 8)
        for i, (x, y, x2, y2) in enumerate(((130, 80, 250, 60), (400, 84, 470, 150), (420, 200, 330, 170), (180, 204, 80, 160), (180, 204, 270, 220))): p.strike(x, y, x2, y2, 2, i + 60, 4, ((30, 80, 40), (110, 200, 60), (236, 250, 120), (255, 255, 240)))
        him(262, 176); p.hero(1914, 352, 196, sh=L)
    elif name == 'scald':
        p.light(400, 90, 230, 1.2); p.light(110, 180, 230, 1.1, FROST); p.rime(p.disc(110, 180, 170)); p.steam(258, 146, 118, 66, 1.0, 3, SM); X, Y = 262, 104
        p.trail(268, 130, 1, -0.16, 280, 32, seed=4); p.trail(286, 128, 1, -0.16, 210, 16, seed=9); ramp = hx('#ffffff', '#f0faff', '#c8ecff', '#92d2fa', '#5ca8ec', '#3c78cc', '#2c4c98', '#92d2fa'); p.trail(250, 138, -1, 0.3, 280, 30, ramp, 6)
        for i in range(6): p.put('ice0' if i % 2 else 'ice1', 200 - i * 34, 172 + i * 10, sh=None)
        him(262, 178); p.steam(258, 178, 104, 26, 0.8, 8, SM); p.hero(1056, 420, 200, sh=L)
    elif name == 'fumes':
        p.light(258, 140, 260, 0.5, ROT)
        for i, (x, y) in enumerate(((90, 80), (420, 70), (110, 196), (258, 62))): p.steam(x, y, 78, 40, 0.95, i + 2, gs)
        p.light(400, 180, 230, 1.4); him(256, 176); p.steam(400, 180, 100, 46, 0.9, 9, gs); p.flame('blast0', 404, 200, 1.35, 5); p.flame('blast1', 300, 214, 0.7, 4); p.sparks(360, 170, 60, 150, FIRE, 0.7); p.steam(456, 210, 50, 24, 0.9, 12, gs); p.hero(1056, 190, 214, sh=L)
    elif name == 'wildfire':
        p.light(258, 140, 330, 1.2); Z = [(80, 90), (150, 190), (200, 70), (262, 214), (330, 76), (356, 176), (440, 110), (450, 206), (60, 150), (330, 128)]; E = [(0, 2), (2, 4), (4, 6), (6, 7), (7, 5), (5, 3), (3, 1), (1, 8), (8, 0), (4, 9), (9, 5)]
        for x, y in Z: p.scorch(x, y, 30)
        for i, (a, b) in enumerate(E): p.strike(*Z[a], *Z[b], 4, i + 70, 2, ((150, 40, 10), (240, 110, 20), (255, 226, 90), (255, 255, 236)))
        for i, (x, y) in enumerate(sorted(Z, key=lambda q: q[1])): p.burn(x, y + 4, 1.0 + 0.3 * (i % 3), i, 0.4)
        him(246, 178); p.hero(1386, 392, 156, sh=L)
    elif name == 'frostbite':
        cs = ((52, 104, 110), (104, 170, 160), (176, 226, 200), (240, 255, 244)); p.rime(np.clip((np.hypot(p.xx - C[0], (p.yy - C[1]) / 0.5) - 84) / 90, 0, 1)); p.light(258, 160, 120, 0.8); p.light(258, 140, 330, 0.7, FROST); p.gale((C[0], C[1] + 22), 78, 420, 5, cs, 1.2, False); him(246, 176); p.hero(1056, 330, 170, sh=L)
        for i in range(16): a, q = p.R.uniform(0, math.tau), p.R.uniform(110, 240); p.fig('hail%d' % (i % 2), 258 + math.cos(a) * q, 130 + math.sin(a) * q * 0.5)
        p.gale((C[0], C[1] + 22), 78, 420, 5, cs, 1.2, True)
    return p
def r_end():
    a = P(at=(300, 170), amb=0.5, seed=131); a.light(300, 180, 280, 1.0, PINK); a.shade('shEnd', 226, 250, seed=9, legs=1.0, wisps=1.8); a.put('end1', 372, 272, sh=L); a.sparks(372, 180, 40, 100, PINK); a.hero(1914, 540, 274, sh=L)
    b = P(at=(300, 170), amb=0.5, seed=132); b.light(312, 210, 420, 1.7, PINK); b.heave(312, 240, 150, 30, 30, PINK); cracked(b, 312, 240, 9, 16, PINK, 3, 8, 1, 120); b.put('end2', 312, 262, sh=None)
    PK = hx('#fff4f8', '#ffd0e0', '#ff9cc0', '#f45690', '#b82a62', '#6a1440', '#30102c', '#b82a62')
    b.gale((312, 190), 26, 330, 9, [(110, 18, 58), (206, 48, 108), (255, 140, 182), (255, 226, 236)], 1.7)
    for i in range(9): t = i * 2.4 + 0.5; r = 40 + 30 * b.R.random(); b.trail(312 + math.cos(t) * r, 180 + math.sin(t) * r * 0.7, math.cos(t + 0.7), math.sin(t + 0.7) * 0.6, b.R.uniform(70, 150), b.R.uniform(6, 15), PK, i, 0.15)
    b.put('end2', 312, 262, sh=None); b.chips(312, 180, 60, 230, 0.8); b.hero(1100, 500, 256, True, sh=L)
    c = P(at=(300, 170), amb=0.42, beam=0.75, seed=133); cracked(c, 312, 240, 9, 16, PINK, 3, 7, 0.45, 110); c.scorch(312, 240, 50); W = ['w_flame', 'w_frost', 'w_lightning', 'w_poison']
    G = [((-1, 1), (-1, -1), (1, 0), (-1, 0.4)), ((0, 1), (0, -1), (1, -0.3), (0, 0.2)), ((-1, 1), (1, -1), (1, 1), (0, 0)), ((-0.7, 1), (-0.7, -1), (0.7, -0.4), (0.7, 1)), ((-1, 0), (0, -1), (1, 0), (0, 1), (-1, 0))]
    for i in range(34):
        u = i / 34; x, y = 312 + math.sin(i * 2.4) * (24 + 150 * u), 222 - 212 * u ** 0.85 + 14 * math.cos(i * 1.7); z = 9 - 6 * u; col = [(255, 150, 70), (170, 224, 255), (255, 236, 110), (196, 240, 90), (255, 130, 176)][i % 5]; k = (1 - 0.6 * u) * (0.35 if i % 4 == 3 else 1); q = [(x + a_ * z * 0.7, y + b_ * z) for a_, b_ in G[i % 5]]
        c.d.line(q, fill=tuple(int(v * k * 0.45) for v in col) + (255,), width=5); c.d.line(q, fill=tuple(int(v * k) for v in col) + (255,), width=2); c.light(x, y, 26, 0.25 * k, [col] * 5, wall=False)
    c.hero(0, 470, 262, True, sh=None)
    return [(a, 'All his words burn in him at once. His shade comes apart.'), (b, 'He falls in on himself, and the hall jumps.'), (c, 'His runes go up the shaft and go out, one by one.')]
# --- the pages -------------------------------------------------------------------------------------------------------------------------------------------------
# (row: his move's name, one plain line, its two words, today's picture (folder, file, the middle of the cut), its moments)
ROWS = {
    'charge': ('THE CHARGE', 'Two or three runs down the hall on his boar, each faster. Then it stands winded.', None, ('today', 'charge_2', 906, 384), r_charge),
    'gore': ('THE GORE', 'Too close to its head, and it hooks you away.', None, ('today', 'gore_1', 887, 340), r_gore),
    'stomp': ('THE STOMP', 'It rears up and comes down. Three shocks run out over the floor.', None, ('today', 'stomp_2', 880, 340), r_stomp),
    'power': ('POWER   “Kneel!”', 'A great hammer comes down three times on where you stand.', None, ('today', 'power_2', 918, 356), r_power),
    'flame': ('FLAME   “Burn!”', 'Burning stones fall over the whole hall, and it burns where they fell.', None, ('today', 'flame_2', 868, 312), r_flame),
    'frost': ('FROST   “Be still.”', 'Five lines of ice burst out of the floor at you. Behind them it stays frozen.', None, ('today', 'frost_2', 930, 366), r_frost),
    'lightning': ('LIGHTNING   “Storm, come!”', 'One great ball of storm drifts after you and strikes at you.', None, ('today', 'lightning_2', 880, 300), r_bolt),
    'poison': ('POISON   “Rot.”', 'Traps lie on the floor. Come near one and it snaps.', None, ('today', 'poison_1', 945, 366), r_rot),
    'fall': ('THE BOAR DIES   “Rest, old friend. Your fury lives in me.”', 'At half his life. From here on he fights on foot.', None, ('today', 'fall_1', 1040, 428), r_fall),
    'meld': ('HE MELDS TWO WORDS', 'He calls one, his shade behind him calls the other. Out of the two comes a third. Here: FLAME and FROST make SCALD.', ('fire', 'frost'), ('today', 'meld_1', 790, 190), r_meld),
    'thunder': ('THUNDER   “Hear me!”', 'Bolts that strike like a hammer, one after the other, on your heels.', ('power', 'lightning'), ('today1', 'thunder_0', 860, 330), r_thunder),
    'avalanche': ('AVALANCHE   “Be buried.”', 'The whole hall is swept. One strip along the edge is safe.', ('power', 'frost'), ('today1', 'avalanche_1', 828, 380), r_avalanche),
    'blight': ('BLIGHT   “Wither.”', 'Rot runs out under the floor, then it heaves up.', ('power', 'poison'), ('today1', 'blight_2', 868, 370), r_blight),
    'end': ('HIS END', 'No blow any more. He falls in on himself.', None, ('today', 'death_0', 890, 235), r_end),
}
SMALL = {
    'eruption': ('ERUPTION  “Rise, fire!”', ('power', 'fire'), ('today1', 'eruption_0', 950, 420), 'Three cracks, and fire stands up out of them.'), 'hailstorm': ('HAILSTORM  “Shatter!”', ('frost', 'lightning'), ('today1', 'hailstorm_1', 915, 340), 'A cloud over the hall: ice and lightning.'),
    'contagion': ('CONTAGION  “Catch it.”', ('lightning', 'poison'), ('today1', 'contagion_1', 830, 390), 'Poison that jumps from vein to vein.'), 'scald': ('SCALD  “Boil.”', ('fire', 'frost'), ('today1', 'scald_1', 828, 350), 'A beam of fire, a beam of ice, turning. Steam round him.'),
    'fumes': ('FUMES  “Breathe deep.”', ('fire', 'poison'), ('today1', 'fumes_1', 915, 420), 'Foul clouds. Then a spark.'), 'wildfire': ('WILDFIRE  “Ignite!”', ('fire', 'lightning'), ('today1', 'wildfire_1', 865, 400), 'Fires with lightning strung between them.'),
    'frostbite': ('FROSTBITE  “Come closer.”', ('frost', 'poison'), ('today1', 'frostbite_1', 865, 385), 'A poisoned gale. Only close to him it is still.'),
}
INK, DIM, PINKT = (28, 24, 40), (90, 86, 104), (168, 28, 80)
def cut(t, w, h):
    d, n, x, y = t; f = f'{S}/{d}/{n}.png'
    if not os.path.exists(f): return Image.new('RGB', (w, h), (60, 56, 72))
    q = Image.open(f).convert('RGB'); x, y = x or q.width // 2, y or q.height // 2; x0, y0 = max(0, min(q.width - w, x - w // 2)), max(0, min(q.height - h, y - h // 2)); return q.crop((x0, y0, x0 + w, y0 + h))
def chips_(d, x, y, words, n=15):
    for i, w in enumerate(words):
        if i: d.text((x, y), '+', font=FN(n), fill=DIM); x += 16
        t = NAME[w]; L_ = d.textlength(t, font=FN(n)); d.rounded_rectangle([x, y - 1, x + L_ + 14, y + n + 5], 4, fill=INK); d.text((x + 7, y + 1), t, font=FN(n), fill=COL[w][3]); x += L_ + 21
    return x
def tag(o, x, y, t, col): d = ImageDraw.Draw(o); L_ = d.textlength(t, font=FN(13)); d.rectangle([x, y, x + L_ + 12, y + 19], fill=INK); d.text((x + 6, y + 2), t, font=FN(13), fill=col)
def head(o, y, t, s): d = ImageDraw.Draw(o); d.rectangle([0, y, 2400, y + 31], fill=INK); d.text((8, y + 4), t, font=FN(20), fill=(255, 208, 110)); d.text((8 + d.textlength(t, font=FN(20)) + 26, y + 6), s, font=FN(17, False), fill=(236, 232, 240)); return y + 33
def row(o, y, key):
    nm, what, words, t, f = ROWS[key]; d = ImageDraw.Draw(o); d.text((8, y + 3), nm, font=FN(20), fill=PINKT); x = 8 + d.textlength(nm, font=FN(20)) + 18
    if words: x = chips_(d, x, y + 5, words) + 8
    d.text((x, y + 6), what, font=FN(17), fill=INK); y += 30; ps = f(); w0 = 2384 - sum(p.w + 7 for p, _ in ps); h = ps[0][0].h
    o.paste(cut(t, w0, h), (8, y)); tag(o, 8, y, 'TODAY', (200, 196, 210)); x = 8 + w0 + 7; d.rectangle([x - 5, y, x - 3, y + h - 1], fill=PINKT)
    for i, (p, c) in enumerate(ps):
        o.paste(p.out(), (x, y)); d.text((x + 2, y + h + 2), c, font=FN(16 if p.w > 500 else 14, False), fill=INK)
        if i == 0: tag(o, x, y, 'NEW', (255, 208, 110))
        x += p.w + 7
    return y + h + 24
def smalls(o, y, keys):
    d = ImageDraw.Draw(o); w = 790
    for i, k in enumerate(keys):
        nm, words, t, what = SMALL[k]; X, Y = 8 + (i % 3) * (w + 7), y + (i // 3) * 283; d.text((X, Y + 3), nm, font=FN(17), fill=PINKT); chips_(d, X + d.textlength(nm, font=FN(17)) + 12, Y + 4, words, 13); p = small(k)
        o.paste(cut(t, w - 515 - 7, 240), (X, Y + 26)); tag(o, X, Y + 26, 'TODAY', (200, 196, 210)); o.paste(p.out(), (X + w - 515, Y + 26)); tag(o, X + w - 515, Y + 26, 'NEW', (255, 208, 110)); d.rectangle([X + w - 520, Y + 26, X + w - 518, Y + 265], fill=PINKT); d.text((X + 2, Y + 268), what, font=FN(15, False), fill=INK)
    if len(keys) % 3 == 1:
        X, Y = 8 + w + 7, y + (len(keys) // 3) * 283
        for j, t in enumerate(('What he does stays as it is: every move, its time, its reach, its line.', 'What is new is how he does it, what his words are made of, and what they do to the hall.', 'His shade stands behind him from the moment the boar is dead. For every meld it calls one of the two words.')): d.text((X + 30, Y + 92 + 34 * j), t, font=FN(19 if j < 2 else 19, False), fill=INK)
    return y + -(-len(keys) // 3) * 283
def page(name, no, parts):
    o = Image.new('RGB', (2400, 3600), (236, 235, 240)); d = ImageDraw.Draw(o); d.text((8, 8), 'THE WARPED WORDSMITH: TODAY AND NEW', font=FN(28), fill=INK); d.text((8 + d.textlength('THE WARPED WORDSMITH: TODAY AND NEW', font=FN(28)) + 22, 17), f'His fight stays as it is. Only how it looks is new. Left: the game today. Right: drawn, not built yet.  {no} of 2.', font=FN(18, False), fill=DIM); y = 48
    for f in parts: y = f(o, y)
    o = o.crop((0, 0, 2400, y + 4)); o.save(f'{OUT}/{name}', optimize=True); print(name, o.size)
if __name__ == '__main__':
    if len(sys.argv) > 3:
        ks = sys.argv[3].split(','); o = Image.new('RGB', (2400, 3600), (236, 235, 240)); y = 0
        for k in ks: y = row(o, y, k) if k in ROWS else y
        sm = [k for k in ks if k in SMALL]; y = smalls(o, y, sm) if sm else y
        o.crop((0, 0, 2400, y)).save(f'{OUT}/part_{ks[0]}.png')
    else:
        R_ = lambda k: (lambda o, y: row(o, y, k))
        page('today_and_new.png', 1, [lambda o, y: head(o, y, 'IN THE SADDLE', 'The boar\'s three moves, and his five words.')] + [R_(k) for k in ('charge', 'gore', 'stomp', 'power', 'flame', 'frost', 'lightning', 'poison')])
        page('today_and_new_2.png', 2, [R_('fall'), lambda o, y: head(o, y, 'ON FOOT', 'Ten melds, each out of two of his words. Three large, then the other seven.'), R_('meld'), R_('thunder'), R_('avalanche'), R_('blight'), lambda o, y: smalls(o, y, list(SMALL)), R_('end')])
