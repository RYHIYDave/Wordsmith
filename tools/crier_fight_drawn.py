# THE CRIER: HIS FIGHT, DRAWN, as one page, and his black shapes. Nothing of it is built.
#   godot ... --only=crieranew --crieranew=1 --what=hall --off=-1.5,-8 --zoom=1 (and 1.5) --shots=<dir>/hall1 (hall1.5);  node --import tsx tools/crier_fight_drawn.ts <dir>/act
#   python3 tools/crier_fight_drawn.py <dir> <out dir> [row numbers, for a quick look]
import json, math, random, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
S, OUT = sys.argv[1:3]
A = json.load(open(f'{S}/act/actors.json'))
HERO = 'godot/assets/heroes/'
HJ = json.load(open(HERO + 'warrior.json')); HS = [Image.open(HERO + n).convert('RGBA') for n in HJ['sheets']]
FN = lambda n, b=True: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans' + ('-Bold' if b else '') + '.ttf', n)
W, H = 790, 330
def hall(z):
    g = np.asarray(Image.open(f'{S}/hall{z}/hall.png').convert('RGB')).astype(np.float32).copy()
    # (a little fire of the Hush burns where his figures stand: the paving two stones on is laid over it)
    x, y, w, h, d = (600, 320, 90, 54, 96) if z == '1.5' else (608, 314, 62, 34, 64); g[y:y + h, x:x + w] = g[y:y + h, x + d:x + d + w]; return g
HALL = {z: hall(z) for z in ('1', '1.5')}
# (where a panel's corner lies in the picture, unless it says otherwise)
ORG = {'1': (250, 60), '1.5': (360, 80)}
# THE HOUSES' WINDOWS that stand dark today, in the picture: the first to light first
WIN = {'1': [(962, 180), (880, 188), (870, 132), (1010, 205), (843, 172), (912, 155), (1033, 268), (1092, 245), (1102, 300)], '1.5': [(1003, 141), (1048, 84), (947, 112), (1126, 124), (988, 54), (1198, 162), (1232, 257)]}
GOLD = [(60, 26, 30), (120, 66, 32), (200, 132, 44), (255, 206, 92), (255, 246, 196)]
FIRE = GOLD
PINK = [(60, 8, 34), (120, 20, 60), (200, 40, 100), (255, 110, 160), (255, 214, 230)]
STONE = [(34, 30, 44), (62, 56, 74), (96, 88, 108), (140, 132, 150), (200, 194, 206)]
RED = [(46, 14, 40), (86, 24, 50), (128, 34, 54), (170, 52, 58), (206, 92, 78)]
CYAN = [(10, 40, 60), (10, 40, 60), (20, 90, 110), (90, 220, 240), (200, 255, 255)]
def nz(x, y, s):
    v = np.sin(np.floor(x) * 12.9898 + np.floor(y) * 78.233 + s * 37.7) * 43758.5453
    return v - np.floor(v)
def sn(x, y, s):
    i, j = np.floor(x), np.floor(y); a, e = x - i, y - j; a = a * a * (3 - 2 * a); e = e * e * (3 - 2 * e)
    return (nz(i, j, s) * (1 - a) + nz(i + 1, j, s) * a) * (1 - e) + (nz(i, j + 1, s) * (1 - a) + nz(i + 1, j + 1, s) * a) * e
class Panel:
    """One moment. `org`: where its corner lies in the picture of his square; `amb`: how light his square is without him."""
    def __init__(p, zoom='1.5', at=None, amb=0.7, seed=1, tint=(0.92, 0.95, 1.08), org=None):
        p.R = random.Random(seed); p.zoom = zoom; x0, y0 = p.org = org or ORG[zoom]
        g = HALL[zoom]; hh, ww, _ = g.shape
        yy, xx = np.mgrid[0:H, 0:W]; b = g[np.clip(yy + y0, 0, hh - 1), np.clip(xx + x0, 0, ww - 1)].copy()
        p.bg = b; p.lit = np.ones((H, W, 3), np.float32) * amb * np.array(tint, np.float32); p.xx, p.yy = xx, yy; p.lay = Image.new('RGBA', (W, H)); p.d = ImageDraw.Draw(p.lay); p.rains = []; p.hung = []; p.mask = np.zeros((H, W), bool); p.core = (0, 0, 0, 1); p.dark = np.zeros((H, W), np.float32); p.shapes = False; p.shad = Image.new('L', (W, H), 0)
    def light(p, x, y, r, k=1.0, col=FIRE, flat=0.5, wall=True):
        """His fire on the hall: torn steps, strongest under it; what stands above the floor's rim (the wall) has it rounder."""
        dx, dy = (p.xx - x) / r, (p.yy - y) / r; d = np.sqrt(dx * dx + (dy / flat) ** 2)
        if wall: d2 = np.sqrt(dx * dx + (dy / 1.05) ** 2) * 0.92; d = np.where(p.yy < y - 26, np.minimum(d, d2 + 0.25), d)
        d = d + 0.13 * (nz(p.xx / 7, p.yy / 3, 3) - 0.5) + 0.12 * (nz(p.xx / 19, p.yy / 8, 5) - 0.5)
        n = np.clip(np.floor((1.06 - d) * 5.4), 0, 5) / 5 * k
        c = np.array(col[3], np.float32) / 255 * 2.2 + 0.25; p.lit += n[..., None] * c; p.bg += (n * 16)[..., None] * np.array(col[2], np.float32) / 255
        return p
    def put(p, name, x, y, shade=1.0, sh=(0.75, -0.34), alpha=255, front=False, clip=None):
        """An actor on his floor point; `sh`: which way his shadow falls (across, down) for each dot he is high."""
        n = name if p.zoom == '1.5' else name + '@1'; a = A[n]; im = Image.open(f'{S}/act/{n}.png').convert('RGBA')
        if sh: p._shadow(im, x - a['ax'], y - a['ay'], y, sh)
        if alpha < 255: im.putalpha(im.split()[3].point(lambda v: v * alpha // 255))
        if clip: m = Image.new('L', im.size, 0); ImageDraw.Draw(m).rectangle([clip[0] - x + a['ax'], clip[1] - y + a['ay'], clip[2] - x + a['ax'], clip[3] - y + a['ay']], fill=255); im.putalpha(Image.composite(im.split()[3], Image.new('L', im.size, 0), m))
        p._paste(im, x - a['ax'], y - a['ay'])
        return {k: (x + v[0], y + v[1]) for k, v in a['keys'].items()}
    def _paste(p, im, x, y):
        t = Image.new('RGBA', (W, H)); t.paste(im, (int(x), int(y))); p.lay.alpha_composite(t)
    def _shadow(p, im, x, y, foot, sh):
        m = im.split()[3].point(lambda v: 255 if v > 90 else 0); w, h = m.size; f = foot - y
        t = Image.new('L', (W, H)); t.paste(m, (int(x), int(y)))
        a, b = sh
        s = np.asarray(t); yy, xx = np.mgrid[0:H, 0:W]; u = (foot - yy) / (-b if abs(b) > 0.02 else 0.02); sx = np.round(xx - a * u).astype(int); sy = np.round(foot - u).astype(int); ok = (u >= 0) & (sx >= 0) & (sx < W) & (sy >= 0) & (sy < H)
        r = np.zeros((H, W), np.uint8); r[ok] = s[sy[ok], sx[ok]]; p.shad = Image.fromarray(np.maximum(np.asarray(p.shad), r))
    def hero(p, i, x, y, flip=False, sh=(0.75, -0.34)):
        f = HJ['frames'][i]; q = HJ['parts'][f[5]]; im = HS[f[0]].crop((f[1], f[2], f[1] + f[3], f[2] + f[4])); ax, ay = round(q['ax'] * 2), round(q['ay'] * 2); k = 1.5 if p.zoom == '1.5' else 1.0
        if flip: im = im.transpose(Image.FLIP_LEFT_RIGHT); ax = im.width - ax
        if k != 1: im = im.resize((round(im.width * k), round(im.height * k)), 0); ax, ay = round(ax * k), round(ay * k)
        if sh: p._shadow(im, x - ax, y - ay, y, sh)
        p._paste(im, x - ax, y - ay); p.light(x, y, 46 * k, 0.35, [(10, 40, 60)] * 2 + [(20, 90, 110), (90, 220, 240), (200, 255, 255)], wall=False); return p
    # --- what flies and lies about ---
    def sparks(p, x, y, n, r, col=FIRE, up=1.0, way=None, spread=math.pi):
        for _ in range(n):
            a = (way if way is not None else -math.pi / 2) + (p.R.random() - 0.5) * 2 * spread; d = r * p.R.random() ** 0.7; q = (x + math.cos(a) * d, y + math.sin(a) * d * up); L = 2 + 9 * p.R.random() * (1 - d / r / 1.3); c = col[2 + int(p.R.random() * 3)]
            p.d.line([q, (q[0] + math.cos(a) * L, q[1] + math.sin(a) * L)], fill=c + (255,), width=p.R.choice([1, 2, 2]))
    def flags(p, x, y, r, n=22, h=16, arc=(0, math.tau)):
        """The flags thrown up in a ring where his shock runs."""
        for i in sorted(range(n), key=lambda i: math.sin(arc[0] + (arc[1] - arc[0]) * i / n)):
            a = arc[0] + (arc[1] - arc[0]) * i / n; da = (arc[1] - arc[0]) / n * 0.44; u = h * p.R.uniform(0.3, 1.1); t = p.R.uniform(-6, 6); e = lambda b, k, up: (x + math.cos(b) * r * k, y + math.sin(b) * r * 0.5 * k - up)
            base = [e(a - da, 0.88, 0), e(a - da, 1.1, 0), e(a + da, 1.1, 0), e(a + da, 0.88, 0)]; top = [e(a - da, 0.88, u + t), e(a - da, 1.1, u * 0.5 + t), e(a + da, 1.1, u * 0.5 - t), e(a + da, 0.88, u - t)]
            p.d.polygon(base, fill=(6, 3, 10, 255)); p.d.line([base[2], base[3]], fill=FIRE[2] + (255,), width=2)
            for j in range(4): q, w = top[j], top[(j + 1) % 4]; p.d.polygon([q, w, (w[0], w[1] + 6), (q[0], q[1] + 6)], fill=STONE[0] + (255,))
            p.d.polygon(top, fill=STONE[p.R.choice([1, 2, 2])] + (255,)); p.d.line([top[0], top[3]], fill=STONE[3] + (255,), width=1)
    def smear(p, c, r0, r1, a0, a1, col=FIRE, sq=1.0, k=1.0):
        """The way his hammer (or a tusk) went: a torn crescent, brightest where it is now."""
        n = 46
        t = Image.new('RGBA', (W, H)); d = ImageDraw.Draw(t)
        for j, (f, cc, al) in enumerate(((1, 1, 120), (0.72, 2, 170), (0.42, 3, 215), (0.18, 4, 245))):
            o, i_ = [], []
            for i in range(n + 1):
                u = i / n; a = math.radians(a0 + (a1 - a0) * u); w = (r1 - r0) * u ** 1.3 * f * (0.86 + 0.28 * p.R.random()); m = (r0 + r1) / 2 + (r1 - r0) * 0.18 * (1 - f); o.append((c[0] + math.cos(a) * (m + w / 2), c[1] + math.sin(a) * (m + w / 2) * sq)); i_.append((c[0] + math.cos(a) * (m - w / 2), c[1] + math.sin(a) * (m - w / 2) * sq))
            d.polygon(o + i_[::-1], fill=col[cc] + (int(al * k),))
        p.lay.alpha_composite(t)
    # --- his silence, his square's rain, what a clang does ---
    def rain(p, n=150, slant=0.28, way=1, heavy=False, seed=0):
        """Rain as it falls; where the silence is (`p.mask`) none does."""
        p.rains.append((n, slant * way, heavy, seed)); return p
    def silence(p, x, y, a=0.0, spread=0.34, far=900, x1=None, seed=0):
        """Out of the brass at (x, y), along `a`: a wedge in which nothing stirs."""
        dx, dy = p.xx - x, p.yy - y; u = dx * math.cos(a) + dy * math.sin(a); v = -dx * math.sin(a) + dy * math.cos(a)
        e = 0.82 + 0.3 * sn(u / 34, np.sign(v) * 3, 5 + seed) + 0.1 * (nz(u / 6, np.sign(v), 7 + seed) - 0.5)
        k = 16 + u * spread * (1.0 if p.zoom == '1.5' else 0.9)
        m = (u > 3) & (np.abs(v + u * 0.05) < k * e) & (u < far); p.mask |= m; p.core = (x, y, a, spread); return p
    def _hang(p, im):
        a = np.asarray(im.convert('RGB')).astype(np.float32); m = p.mask; lum = a.mean(-1, keepdims=True)
        cold = lum * np.array([0.88, 0.96, 1.12]) * 0.86 + np.array([30, 34, 46]); q = a * 0.3 + cold * 0.7
        # (no even veil: three depths of it, paler near the brass)
        x, y, an, sp = p.core; d = np.hypot(p.xx - x, p.yy - y); t = np.clip(1.25 - d / 420 + 0.35 * (sn(p.xx / 50, p.yy / 24, 3) - 0.5), 0.0, 1); t = np.floor(t * 4) / 4
        q = q + t[..., None] * np.array([34, 36, 40]); o = np.where(m[..., None], q, a)
        e = m & ~(np.roll(m, 2, 0) & np.roll(m, -2, 0) & np.roll(m, 2, 1)); br = e & (nz(p.xx / 9, p.yy / 5, 11) > 0.35); o[br] = (206, 212, 226)
        return Image.fromarray(np.clip(o, 0, 255).astype(np.uint8)).convert('RGBA')
    def _drops(p, im):
        """The rain that hangs there: each drop whole and round, large near, small far; and the gulls and slates among them."""
        d = ImageDraw.Draw(im); R = random.Random(9); pts = []
        for _ in range(5000):
            x, y = R.uniform(0, W), R.uniform(0, H)
            if not p.mask[int(y), int(x)] or any(abs(x - a) < 15 and abs(y - b) < 17 for a, b in pts): continue
            pts.append((x, y))
            if len(pts) > 170: break
        for x, y in pts:
            r = R.choice([1.5, 2, 2, 2.6, 3.4]); d.ellipse([x - r, y - r * 1.35, x + r, y + r * 1.2], fill=(66, 84, 116, 255)); d.ellipse([x - r * 0.75, y - r * 1.2, x + r * 0.75, y + r * 0.7], fill=(150, 176, 206, 255)); d.rectangle([x - r * 0.5, y - r * 0.8, x - r * 0.5 + 1, y - r * 0.8 + 1], fill=(250, 254, 255, 255))
        for f in p.hung: f(d)
        return im
    def _rain(p, im):
        t = Image.new('RGBA', (W, H)); d = ImageDraw.Draw(t); a = np.zeros((H, W), bool)
        for n, sl, heavy, seed in p.rains:
            R = random.Random(50 + seed)
            for _ in range(n):
                x, y = R.uniform(-60, W + 60), R.uniform(-20, H); L = R.uniform(12, 30) * (1.8 if heavy else 1); c = R.choice([(116, 132, 168), (150, 168, 200), (90, 104, 140)]) if not heavy else R.choice([(190, 206, 232), (236, 244, 255), (150, 168, 200)])
                if heavy: w = R.choice([1.5, 2, 2.6]); d.polygon([(x, y - L * 0.6), (x + w, y + L), (x, y + L + w), (x - w, y + L)], fill=c + (245,))
                else: d.line([x, y, x - sl * L, y + L], fill=c + (170,), width=1)
        q = np.asarray(t).copy(); q[p.mask, 3] = 0; im.alpha_composite(Image.fromarray(q)); return im
    def splash(p, x, y, r=6):
        for s in (-1, 0, 1): p.d.line([x + s * r * 0.4, y - 1, x + s * r, y - r * (1.2 if s == 0 else 0.7)], fill=(214, 228, 246, 255), width=2)
        p.d.arc([x - r, y - r * 0.4, x + r, y + r * 0.4], 0, 180, fill=(150, 170, 204, 255), width=2)
    def clang(p, x, y, r, sq=0.5, floor=None, n=150):
        """What a great bell's stroke does: the rain blown away from it on every side, and on the floor the dust pushed out in a torn crest."""
        if floor is not None:
            for j, (q, w) in enumerate(((r * 0.62, 9), (r * 1.05, 15))):
                a = np.arctan2((p.yy - floor) / 0.5, p.xx - x); d = np.hypot(p.xx - x, (p.yy - floor) / 0.5); v = sn(a * 9 + 30, a * 0 + j, 31 + j); u = (d - q * (0.94 + 0.13 * v)) / w; m = (np.abs(u) < 1.25 * (v - 0.22)) & (p.yy > floor - r * 0.62)
                t = np.zeros((H, W, 4), np.uint8); t[m] = STONE[2] + (235,); t[m & (u < -0.15)] = STONE[4] + (255,); t[m & (u > 0.45)] = STONE[1] + (220,); p.lay.alpha_composite(Image.fromarray(t))
        for _ in range(n):
            a = p.R.uniform(0, math.tau); q = r * (0.34 + 1.5 * p.R.random() ** 0.75); L = 8 + 26 * max(0, 1.5 - q / r) * p.R.random(); X, Y = x + math.cos(a) * q, y + math.sin(a) * q * sq
            if floor is not None and Y > floor + r * 0.4: continue
            p.d.line([X, Y, X + math.cos(a) * L, Y + math.sin(a) * L * sq], fill=p.R.choice([(150, 168, 200), (206, 220, 240), (244, 248, 255)]) + (255,), width=p.R.choice([1, 2, 2]))
        return p
    def toll(p, x0, y0, x1, y1, n=8):
        """The toll running under the stones to where the hero stood: one after another they are thrown up, each its own way."""
        for i in range(n):
            u = i / (n - 1); x, y = x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + p.R.uniform(-13, 13); h = 6 + 40 * u * p.R.uniform(0.7, 1.1); w = p.R.uniform(15, 23); t = p.R.uniform(-9, 9); s = p.R.uniform(0.7, 1.0)
            b = [(x - w, y), (x, y - w * 0.5 * s), (x + w, y), (x, y + w * 0.5 * s)]; g = [(x + math.cos(j / 9 * math.tau) * w * p.R.uniform(0.6, 1.05), y + math.sin(j / 9 * math.tau) * w * 0.5 * p.R.uniform(0.6, 1.05)) for j in range(9)]; p.d.polygon(g, fill=(10, 7, 16, 255)); p.d.polygon([(x + (a - x) * 0.45, y + 2 + (c - y) * 0.4) for a, c in g], fill=GOLD[1 if h > 14 else 0] + (255,))
            q = [(b[0][0], b[0][1] - h + t), (b[1][0], b[1][1] - h), (b[2][0], b[2][1] - h - t), (b[3][0], b[3][1] - h)]; e = 6
            p.d.polygon([q[0], q[3], (q[3][0], q[3][1] + e), (q[0][0], q[0][1] + e)], fill=STONE[1] + (255,)); p.d.polygon([q[3], q[2], (q[2][0], q[2][1] + e), (q[3][0], q[3][1] + e)], fill=STONE[0] + (255,)); p.d.polygon(q, fill=STONE[p.R.choice([2, 2, 3])] + (255,)); p.d.line([q[0], q[1]], fill=STONE[4] + (255,), width=1)
    def mouth(p, x, y, r, h=30, n=16):
        """Where the toll comes up: the stones burst open and thrown, a dark hole under them, the last of the sound's light in it."""
        t = [(x + math.cos(i / 14 * math.tau) * r * (0.72 + 0.3 * nz(i, 1, 3)), y + math.sin(i / 14 * math.tau) * r * 0.5 * (0.72 + 0.3 * nz(i, 1, 3))) for i in range(14)]; p.d.polygon(t, fill=(10, 6, 16, 255)); p.d.polygon([(x + (a - x) * 0.66, y + 4 + (b - y) * 0.6) for a, b in t], fill=GOLD[0] + (255,)); p.d.polygon([(x + (a - x) * 0.36, y + 5 + (b - y) * 0.3) for a, b in t], fill=GOLD[1] + (255,))
        p.flags(x, y, r, n, h)
        for i in range(n):
            a = p.R.uniform(-2.9, -0.2); d = r * p.R.uniform(0.8, 2.0); X, Y = x + math.cos(a) * d, y + math.sin(a) * d * 0.62; w = p.R.uniform(5, 13); f = p.R.uniform(-5, 5); q = [(X - w, Y + f), (X, Y - w * 0.5), (X + w, Y - f), (X, Y + w * 0.5)]; p.d.polygon([(c, e + 5) for c, e in q], fill=STONE[0] + (255,)); p.d.polygon(q, fill=STONE[p.R.choice([1, 2, 3])] + (255,)); p.d.line([q[0], q[1]], fill=STONE[4] + (255,), width=1)
    def shade(p, x, y, r, k=0.75, sq=0.5):
        """The shadow of what comes down."""
        a = np.arctan2((p.yy - y) / sq, p.xx - x); d = np.hypot(p.xx - x, (p.yy - y) / sq) / r + 0.10 * (nz(p.xx / 4, p.yy / 2, 6) - 0.5); p.dark = np.maximum(p.dark, np.where(d < 0.8, k, np.where(d < 1, k * 0.6, 0))); return p
    def carpet(p, x0, x1, y, w, roll=None, ruck=0):
        """THE CARPET, the city's red with a gold band down each side; it lies as heavy cloth lies. `roll`: how thick what is still rolled is; `ruck`: heaped together from its end."""
        k = 1.5 if p.zoom == '1.5' else 1; step = 3; pts = {}
        def P(X, s):
            f = sn(X / (46 if ruck else 90) / k + 3, 1.0, 14) - 0.5; g = max(0.0, float(sn(X / 30 / k, 4.0, 15)) - 0.42) * ruck * 2.4
            return (X + s * w * 0.55 + 5 * f * s, y + s * w * 0.5 + 5 * f - g * (0.75 + 0.25 * s))
        X = x0
        while X < x1:
            a, b = P(X, -1), P(X + step, -1); sl = (b[1] - a[1]) / step; X2 = min(X + step, x1); n = float(sn(X / 34 / k, 2.0, 16)); t = max(0, min(4, 2 + (1 if sl < -0.12 or n > 0.72 else 0) - (1 if sl > 0.12 or n < 0.2 else 0) + (1 if ruck and sl < -0.4 else 0) - (1 if ruck and sl > 0.4 else 0)))
            for s0, s1, c in ((-1, -0.86, RED[1]), (-0.86, -0.72, GOLD[1 if t < 2 else 2]), (-0.72, 0.72, RED[t]), (0.72, 0.86, GOLD[2 if t < 2 else 3]), (0.86, 1, RED[1])): p.d.polygon([P(X, s0), P(X2, s0), P(X2, s1), P(X, s1)], fill=c + (255,))
            q = P(X, 1), P(X2, 1); p.d.line([q[0][0], q[0][1] + 2, q[1][0], q[1][1] + 2], fill=(14, 8, 18, 255), width=2); X += step
        if roll:
            a, b = P(x1, -1), P(x1, 1); r = roll; a = (a[0], a[1] - r * 0.8); b = (b[0], b[1] - r * 0.8); dx, dy = b[0] - a[0], b[1] - a[1]; q = math.hypot(dx, dy); nx, ny = dy / q, -dx / q
            p.d.ellipse([a[0] - r, a[1] - r, a[0] + r, a[1] + r], fill=RED[1] + (255,)); B = [(-1, -0.6, RED[0]), (-0.6, -0.1, RED[1]), (-0.1, 0.35, RED[2]), (0.35, 0.75, RED[3]), (0.75, 1, RED[4])]
            for lo, hi, c in B: lo, hi = -lo, -hi; p.d.polygon([(a[0] - nx * r * lo, a[1] - ny * r * lo), (b[0] - nx * r * lo, b[1] - ny * r * lo), (b[0] - nx * r * hi, b[1] - ny * r * hi), (a[0] - nx * r * hi, a[1] - ny * r * hi)], fill=c + (255,))
            for u in (0.1, 0.84): p.d.line([(a[0] + dx * u - nx * r, a[1] + dy * u - ny * r), (a[0] + dx * u + nx * r, a[1] + dy * u + ny * r)], fill=GOLD[2] + (255,), width=4)
            for e, c in ((1, RED[1]), (0.86, GOLD[2]), (0.72, RED[3]), (0.56, RED[1]), (0.42, RED[3]), (0.28, RED[0])): p.d.ellipse([b[0] - r * e + 1.5 * (1 - e) * 4, b[1] - r * e, b[0] + r * e, b[1] + r * e], fill=c + (255,))
    def bird(p, x, y, k=1.0, up=1):
        """A pigeon of the square: a slate body, a tail spread, both wings out."""
        def f(d):
            INK, D0, D1, M1, L1 = (18, 18, 34), (58, 62, 86), (84, 92, 118), (132, 142, 168), (196, 206, 222); k2 = k * 1.35
            def q(pts, c, o=False):
                z = [(x + a * k2, y + b * k2) for a, b in pts]; d.polygon(z, fill=c + (255,))
                if o: d.line(z + [z[0]], fill=INK + (255,), width=2)
            s = up
            q([(1, -2), (10, -15 * s), (22, -22 * s), (20, -14 * s), (23, -13 * s), (17, -7 * s), (9, 0)], D0, True)
            q([(-13, 0), (-27, -4), (-29, 0), (-28, 4), (-13, 4)], D1, True); q([(-14, -1), (-6, -5), (6, -6), (12, -4), (10, 2), (2, 6), (-8, 5)], M1, True); q([(9, -6), (13, -10), (18, -9), (20, -6), (17, -3), (11, -1)], D0, True); q([(20, -7), (24, -5), (20, -4)], (214, 150, 120))
            q([(-6, -3), (-14, -17 * s), (-24, -25 * s), (-17, -27 * s), (-18, -31 * s), (-9, -28 * s), (-1, -20 * s), (5, -4)], L1, True); q([(-9, -14 * s), (-24, -25 * s), (-17, -27 * s), (-18, -31 * s), (-10, -24 * s)], D1); q([(-6, -3), (-9, -10 * s), (1, -12 * s), (5, -4)], M1)
            d.point((x + 16 * k2, y - 7 * k2), fill=(255, 190, 110, 255))
        p.hung.append(f); return p
    def free(p, x, y, k=1.0, up=1): p.bird(x, y, k, up); p.hung.pop()(p.d); return p
    def today(p, x, y):
        k = 1.5; im = TODAY.resize((round(TODAY.width * k), round(TODAY.height * k)), 0); ax, ay = round(TODAY_AT[0] * k), round(TODAY_AT[1] * k); p._shadow(im, x - ax, y - ay, y, (0.75, -0.3)); p._paste(im, x - ax, y - ay)
    def suck(p, x, y):
        """The rain drawn in at the brass: every streak bends to it, nearer ones longer."""
        for i in range(120):
            a = p.R.uniform(0, math.tau); d = 40 + 250 * p.R.random() ** 0.8; X, Y = x + math.cos(a) * d, y + math.sin(a) * d * 0.8
            if Y > 250: continue
            L = 12 + 1600 / (d + 30); g = math.atan2(y - Y, x - X) + 0.35; e = (X + math.cos(g) * L, Y + math.sin(g) * L); p.d.line([X, Y, *e], fill=p.R.choice([(150, 168, 200), (206, 220, 240), (116, 132, 168)]) + (230,), width=2 if d < 120 else 1)
    def ball(p, x, y, rx, ry):
        """The silence turned back on himself: it closes round him."""
        a = np.arctan2(p.yy - y, p.xx - x); d = np.hypot((p.xx - x) / rx, (p.yy - y) / ry); p.mask |= d < 1.0 + 0.14 * (sn(a * 3 + 9, a * 0 + 2, 4) - 0.5) + 0.05 * (nz(a * 20, 1, 5) - 0.5); p.core = (x, y, 0, 1); return p
    def rim(p, name, x, y):
        """Where the bell's near side is, seen through: its edge alone."""
        n = name; a = A[n]; m = Image.open(f'{S}/act/{n}.png').convert('RGBA').split()[3].point(lambda v: 255 if v > 90 else 0); q = np.asarray(m) > 0; e = q & ~(np.roll(q, 2, 0) & np.roll(q, -2, 0) & np.roll(q, 2, 1) & np.roll(q, -2, 1)); t = np.zeros(q.shape + (4,), np.uint8); t[e] = (150, 190, 160, 255); p._paste(Image.fromarray(t), x - a['ax'], y - a['ay'])
    def ghost(p, name, x, y, k=0.42):
        """Him in the dark: only his outline and the ember in his brass."""
        a = A[name]; im = np.asarray(Image.open(f'{S}/act/{name}.png').convert('RGBA')).copy().astype(np.float32); hot = (im[..., 0] > 200) & (im[..., 2] > 90) & (im[..., 1] < 150); f = np.where(hot[..., None], 1.0, k); im[..., :3] = im[..., :3] * f + (0 if k == 1 else 1) * (1 - f) * np.array([14, 14, 34]); im = Image.fromarray(im.astype(np.uint8)); p._paste(im, x - a['ax'], y - a['ay'])
    def shards(p, x, y):
        for i in range(9):
            a = p.R.uniform(-0.75, 0.55); d = p.R.uniform(26, 120); X, Y = x + math.cos(a) * d, y + math.sin(a) * d; r = p.R.uniform(5, 13); t = p.R.uniform(0, 6); q = [(X + math.cos(t + j * 1.9) * r * (1, 0.6, 1.1)[j % 3], Y + math.sin(t + j * 1.9) * r * 0.8) for j in range(3)]; p.d.polygon(q, fill=[(42, 70, 80), (74, 106, 94), (128, 144, 106)][i % 3] + (255,)); p.d.line([q[0], q[1]], fill=(255, 232, 154, 255), width=2)
    def dust(p, x, y, n):
        for _ in range(n): r = p.R.uniform(2, 7); X, Y = x + p.R.uniform(-60, 60), y - 14 * p.R.random() ** 2; p.d.polygon([(X - r, Y), (X - r * 0.3, Y - r * 0.8), (X + r, Y - r * 0.2), (X + r * 0.5, Y + r * 0.3)], fill=STONE[p.R.choice([1, 2, 3])] + (255,))
    def hush(p, x, y):
        """The Hush going up out of him: one torn grey shape, thin where it leaves his mouth, wide under the sky."""
        h = np.clip((y - p.yy) / max(1, y), 0, 1.4); c = x + 26 * np.sin(h * 5.0) * h + 60 * h * h; w = 9 + 190 * h ** 1.5; v = 0.65 * sn(p.xx / 30, p.yy / 24 + 3, 6) + 0.35 * sn(p.xx / 10, p.yy / 9, 8); d = np.abs(p.xx - c) / w; f = (1.05 - d) * 1.1 + (v - 0.55) * 1.3; t = np.clip(np.floor(f * 4.4), 0, 4).astype(int); t[(p.yy > y)] = 0; a = np.zeros((H, W, 4), np.uint8)
        for i, col in enumerate(((56, 50, 80), (96, 90, 118), (146, 142, 166), (206, 204, 218))): a[t == i + 1] = col + ((200, 230, 245, 255)[i],)
        p.lay.alpha_composite(Image.fromarray(a))
    def hang(p):
        """Everywhere at once: no drop falls any more."""
        q = []
        for _ in range(4000):
            X, Y = p.R.uniform(0, W), p.R.uniform(0, H)
            if any(abs(X - a) < 26 and abs(Y - b) < 26 for a, b in q): continue
            q.append((X, Y)); r = p.R.choice([1.5, 2, 2.4]); p.d.ellipse([X - r, Y - r * 1.3, X + r, Y + r * 1.2], fill=(120, 144, 180, 255)); p.d.point((X - 1, Y - 1), fill=(250, 254, 255, 255))
            if len(q) > 120: break
    def _shapes(p):
        o = Image.new('RGB', (W, H), (196, 192, 206))
        for a, x in ((None, 140), ('look', 390), ('lookback', 640)): m = mask(a); o.paste((14, 11, 20), (x - m.width // 2, 300 - m.height), m)
        return o
    def windows(p, n):
        """The first `n` of the houses' windows lit, and what falls from them."""
        k = 1.5 if p.zoom == '1.5' else 1
        for x, y in WIN[p.zoom][:n]:
            x, y = x - p.org[0], y - p.org[1]; w, h = 7 * k, 9 * k; sl = 0.5
            q = lambda e: [(x - w * e, y - h * e - w * e * sl), (x + w * e, y - h * e + w * e * sl), (x + w * e, y + h * e + w * e * sl), (x - w * e, y + h * e - w * e * sl)]
            p.light(x - 10 * k, y + 34 * k, 78 * k, 0.4, wall=False); p.light(x, y, 30 * k, 0.7, flat=1.0, wall=False)
            p.d.polygon(q(1), fill=(70, 34, 30, 255)); p.d.polygon(q(0.84), fill=(244, 160, 62, 255)); p.d.polygon(q(0.5), fill=(255, 226, 140, 255)); a, b, c, e = q(0.84); p.d.line([((a[0] + b[0]) / 2, (a[1] + b[1]) / 2), ((c[0] + e[0]) / 2, (c[1] + e[1]) / 2)], fill=(70, 34, 30, 255), width=2); p.d.line([((a[0] + e[0]) / 2, (a[1] + e[1]) / 2), ((b[0] + c[0]) / 2, (b[1] + c[1]) / 2)], fill=(70, 34, 30, 255), width=2)
        return p
    def done(p):
        if p.shapes: return p._shapes()
        s = np.asarray(p.shad).astype(np.float32)[..., None] / 255; s = np.maximum(s, p.dark[..., None] * 1.3); b = p.bg * np.clip(p.lit, 0, 3.0) * (1 - 0.6 * np.clip(s, 0, 1.25)); b = np.where(b > 120, 120 + 118 * (1 - np.exp(-(b - 120) / 150)), b)
        o = Image.fromarray(np.clip(b, 0, 255).astype(np.uint8)).convert('RGBA'); o.alpha_composite(p.lay)
        if p.mask.any(): o = p._hang(o); o = p._drops(o)
        o = p._rain(o)
        return o.convert('RGB')

TJ = json.load(open('godot/assets/monsters/crier.json')); _f = TJ['frames'][0]; TODAY = Image.open('godot/assets/monsters/' + TJ['sheets'][_f[0]]).convert('RGBA').crop((_f[1], _f[2], _f[1] + _f[3], _f[2] + _f[4])); TODAY_AT = (TJ['parts'][_f[5]]['ax'] * 2, TJ['parts'][_f[5]]['ay'] * 2)
L, LL = (0.75, -0.3), (-0.75, -0.3)
def look():
    """TODAY and NEW, on the same stones, and both as black shapes."""
    o = []
    a = Panel(seed=90, amb=0.85); a.light(300, 262, 200, 0.5); a.today(300, 292); a.hero(2340, 500, 292); a.rain(60); o.append((a, 'TODAY: a stout man with a long trumpet.'))
    b = Panel(seed=91, amb=0.85); b.light(290, 262, 260, 0.6); b.put('look', 250, 296); b.put('lookback', 560, 296); b.hero(2340, 400, 300); b.rain(60); o.append((b, "NEW: the town's great bell on his back, and he a quarter larger."))
    c = Panel(seed=92); c.shapes = True; o.append((c, 'As black shapes: today, new, and new from behind.'))
    return o
def rows():
    r = []
    # 1 THE HANDBELL
    a = Panel(seed=1); a.light(490, 240, 220, 0.5); a.put('toll1', 520, 296, sh=L); a.hero(2205, 270, 292, sh=L); a.rain(110)
    b = Panel(seed=2); b.light(330, 250, 240, 0.7); q = A['toll2']['keys']; X, Y = 530, 284; x, y = X + q['hbell'][0], Y + q['hbell'][1]; sx, sy = X + q['chest'][0], Y + q['chest'][1]; e = math.degrees(math.atan2(y - sy, x - sx)) % 360; R0 = math.hypot(x - sx, y - sy); b.smear((sx, sy), R0 - 34, R0 + 12, 282, e + 4, GOLD, 1.0, 0.8); b.toll(x - 74, 294, 92, 276, 5); b.put('toll2', X, Y, sh=L); b.sparks(x - 6, y - 4, 40, 70, GOLD, 0.7); b.hero(1110, 190, 224, sh=None); b.rain(110)
    c = Panel('1', seed=3); c.light(400, 246, 230, 0.9); c.mouth(400, 278, 62, 24, 18); c.put('toll4', 392, 244, sh=None); c.hero(1200, 556, 284, sh=L); c.rain(130)
    r.append(('1', 'THE TOLL FOLLOWS YOU', 'He clubs you with his handbell. A beat later the toll comes up through the stones where you stood.', 'Stand at his heels when it rings, and step off: it comes up under his own boots.', 'middling: his five strokes stand; the bigger bell as a club, the stones that lift, his hop are new', [(a, 'Up over his hat, the whole belly behind it. His everyday blow.'), (b, 'CLANG. The stones jump, one after another, to where you were.'), (c, 'Lead it home, and it throws him off his feet.')]))
    # 2 SILENCE
    a = Panel('1', seed=4); a.light(330, 246, 200, 0.4); k = a.put('breath', 260, 276, sh=LL); a.hero(1395, 520, 266, sh=L); a.suck(k['rim'][0], k['rim'][1]); a.rain(80); a.free(480, 120, 0.8); a.free(590, 84, 0.9, 1); a.free(640, 150, 0.7, -1)
    b = Panel('1', seed=5); k = b.put('shout', 186, 266, sh=LL); b.light(210, 240, 130, 0.3, PINK); b.hero(285, 592, 258, sh=L); b.silence(k['rim'][0], k['rim'][1], 0.07, 0.46); b.rain(330)
    for x, y, u, v in ((470, 96, 0.9, 1), (650, 110, 1.0, -1), (560, 160, 0.75, 1)): b.bird(x, y, u, v)
    c = Panel(seed=6); c.windows(1); c.light(420, 250, 260, 0.8); q = A['ears']['keys']['gbell']; c.clang(420 + q[0], 274 + q[1], 130, 0.85, 290, 190); k = c.put('ears', 420, 274, sh=L); gx, gy = k['gbell']; c.sparks(gx - 44, gy + 16, 34, 60, GOLD); c.hero(255, gx - 106, 300, sh=L); c.rain(40, seed=3)
    d = Panel('1', seed=7); d.put('shout', 186, 266, sh=LL); d.light(210, 240, 110, 0.25, PINK); d.rain(190, 0.0, 1, True); d.hero(1500, 540, 266, sh=L)
    for i in range(46): d.splash(d.R.uniform(350, 700), d.R.uniform(204, 322), d.R.uniform(4, 11))
    d.rain(50)
    r.append(('2', 'HE SHOUTS SILENCE', 'Out of the trumpet comes a wedge in which nothing moves: rain, birds, sparks, you. No music. No sound at all.', 'Sound breaks silence. He turns slowly: get behind him and strike the great bell on his back.', 'large: the wedge that holds everything still, and all of it let go at once', [(a, 'He breathes in, and the rain bends toward him.'), (b, 'Not a sound. The drops hang in the air, and so do you.'), (d, 'His breath ends: all that hung comes down at once.'), (c, 'Or: CLANG. His silence tears, and in a house a window lights.')]))
    # THE DENT
    a = Panel(seed=8); a.windows(2); a.light(420, 230, 230, 0.7); k = a.put('dent1', 280, 296, sh=LL); a.hero(285, 540, 300, sh=L); a.sparks(486, 176, 46, 74, GOLD); a.clang(486, 176, 70, 0.9, None, 50); a.rain(100)
    b = Panel('1', seed=9); b.windows(2); k = b.put('dent2', 210, 256, sh=LL); b.light(230, 236, 120, 0.3, PINK); b.hero(285, 560, 290, sh=L); b.silence(k['rim'][0] + 6, k['rim'][1] - 8, -0.36, 0.26); b.rain(300); b.bird(530, 96, 0.9); b.bird(660, 60, 1.0, -1)
    c = Panel(seed=10); c.windows(2); k = c.put('dent3', 400, 290, sh=None); hx, hy = k['head']; c.ball(hx - 14, hy + 46, 184, 140); c.hero(810, 636, 300, True, sh=L); c.rain(260)
    r.append(('', 'THE DENT', 'Strike the trumpet while he breathes in, and it is bent for the rest of the fight.', 'From now on his silence goes off to that side, and you know which. Strike it again: it bends further.', 'middling: three shapes of the trumpet; the wedge follows its mouth', [(a, 'BONG. It gives, just over the middle.'), (b, 'He shouts straight at you. It goes past you.'), (c, 'Bent right round, he shouts himself still. He is yours.')]))
    # 3 THE GREAT BELL
    a = Panel('1', seed=11); a.windows(2); a.light(290, 250, 200, 0.6); a.shade(520, 262, 56, 0.9); k = a.put('heave', 280, 278, sh=LL); a.hero(1395, 520, 262, sh=None); a.rain(150)
    b = Panel(seed=12, amb=0.2); b.light(520, 270, 100, 0.8, CYAN); b.put('bellcut', 520, 304, sh=None); b.hero(1335, 517, 292, sh=None); b.rim('bell', 520, 304); b.ghost('ring1', 270, 296, 0.3)
    c = Panel(seed=13); c.windows(3); c.light(420, 262, 280, 0.8); q = A['ring2']['keys']['rim']; X, Y = 230, 276; bx, by = X + q[0] + 34, 300; c.clang(bx, 226, 150, 0.7, 290, 200); c.put('bell', bx, by, sh=L); k = c.put('ring2', X, Y, sh=LL); c.sparks(k['rim'][0] + 6, k['rim'][1], 40, 70, GOLD); c.rain(40, seed=4)
    d = Panel(seed=14); d.windows(3); d.light(430, 262, 260, 0.8); d.put('ring1', 220, 286, sh=LL); d.put('bellhole', 410, 304, sh=L); d.sparks(470, 246, 44, 100, GOLD, 0.7, 0, 0.7); d.shards(470, 240); d.hero(255, 570, 302, sh=L); d.rain(110)
    r.append(('3', 'THE GREAT BELL', "The town's bell comes off his back, over his head, and down over you. Then he comes to ring it.", 'In there strike one spot, over and over, till it breaks. The hole you leave stays in the bell he carries: his soft spot.', 'large: the bell off his back, in his hands and on the stones; the dark inside; the hole that stays', [(a, 'Its shadow falls on you first. Step out, and it falls on nothing.'), (b, 'Dark. Only your own glow, and he is coming.'), (c, 'He rings it with his trumpet. Do not be in there.'), (d, 'Out through its side, before he gets to you.')]))
    # 4 THE CARPET
    a = Panel('1', seed=15); a.windows(3); a.light(280, 236, 200, 0.6); a.carpet(250, 500, 266, 40, 25); a.put('kick', 210, 264, sh=LL); a.dust(520, 288, 22); a.hero(1395, 640, 266, sh=L); a.rain(150)
    b = Panel('1', seed=16); b.windows(3); b.light(360, 236, 220, 0.7); b.carpet(60, 740, 266, 42); b.put('stride', 340, 266, sh=LL); b.hero(1095, 520, 268, True, sh=None); b.rain(150)
    c = Panel('1', seed=17); c.windows(3); c.light(380, 246, 230, 0.8); c.carpet(60, 560, 268, 40, None, 34); c.put('slip', 330, 244, sh=L); c.hero(1455, 600, 282, True, sh=L); c.rain(130)
    d = Panel(seed=18); d.windows(4); d.light(390, 262, 280, 0.9); q = A['onback']['keys']['gbell']; d.carpet(150, 700, 296, 36, None, 34); d.clang(380 + q[0], 276 + q[1], 150, 0.7, 290, 170); d.put('onback', 380, 290, sh=None); d.hero(810, 610, 306, True, sh=L); d.rain(40)
    r.append(('4', 'THE CARPET', 'He kicks his red carpet out down the square and strides along it like a king. Whatever is on it is trodden down.', 'He looks at the sky, not at his feet: get to its end and pull.', 'middling: the carpet that rolls, lies and is pulled; his stride and his fall', [(a, 'The roll comes first, as thick as a barrel.'), (b, 'Chin up, faster with every step. Nothing stops him.'), (c, 'Pull! The rug goes from under him.'), (d, 'Down on his own great bell, and he cannot get up.')]))
    # 5 HIS END
    a = Panel('1', seed=19, amb=0.7); a.windows(4); a.light(330, 220, 260, 0.6, STONE); k = a.put('pour', 330, 280, sh=None); a.hush(k['head'][0] + 8, k['head'][1] - 6); a.hero(2340, 560, 282, sh=L); a.hang()
    b = Panel('1', seed=20); b.windows(7); b.light(330, 236, 180, 0.6); b.clang(230, 226, 130, 0.7, 262, 190); b.put('knees', 350, 262, sh=LL); b.put('bellhole', 230, 272, sh=LL); b.hero(2340, 590, 282, sh=L); b.rain(100)
    c = Panel(seed=21, org=(476, 40)); c.windows(7); c.light(370, 262, 280, 0.9); c.put('voice', 350, 290, sh=None); c.hero(2340, 520, 304, sh=None); c.rain(80)
    r.append(('5', 'HIS END', 'The Hush pours out of him, and the square has its sounds back.', None, 'large: a scene of its own, about five seconds; the pouring stands today, the rest is new', [(a, 'All the silence he ever swallowed goes up out of him.'), (b, 'The great bell drops from his back, and rings by itself. Every window lights.'), (c, 'And he hears his own voice, small and hoarse. Then he lies down.')]))
    return r
def shapes(name):
    N = [('today', None), ('new', 'look'), ('from behind', 'lookback'), ('1 the toll', 'toll2'), ('2 breathes in', 'breath'), ('2 silence', 'shout'), ('bell struck', 'ears'), ('the dent', 'dent3'), ('3 heaves it', 'heave'), ('3 rings it', 'ring2+bell'), ('4 kicks', 'kick'), ('4 strides', 'stride'), ('4 slips', 'slip'), ('4 on his bell', 'onback'), ('5 pours out', 'pour'), ('5 his voice', 'voice')]
    w, h, n = 300, 400, 8; o = Image.new('RGB', (w * n, h * 2 + 40), (236, 235, 240)); d = ImageDraw.Draw(o); d.text((8, 6), 'THE CRIER AS BLACK SHAPES: what he does must be plain without light, colour or words. Small: the size of a phone.', font=FN(19), fill=(28, 24, 40))
    for i, (t, a) in enumerate(N):
        x, y = i % n * w, 40 + i // n * h; d.rectangle([x + 3, y + 3, x + w - 4, y + h - 4], fill=(196, 192, 206)); m = mask(a); k = min((w - 20) / m.width, (h - 150) / m.height, 1.0); q = m.resize((round(m.width * k), round(m.height * k)), 0); o.paste((14, 11, 20), (x + (w - q.width) // 2, y + h - 138 - q.height), q)
        z = m.resize((max(1, round(m.width * 0.33)), max(1, round(m.height * 0.33))), Image.BOX).point(lambda v: 255 if v > 110 else 0); o.paste((14, 11, 20), (x + w - 20 - z.width, y + h - 10 - z.height), z); d.text((x + 10, y + h - 34), t, font=FN(17), fill=(120, 20, 60))
    o.save(f'{OUT}/{name}', optimize=True)
def mask(a):
    if a is None: im = TODAY.resize((TODAY.width * 3 // 2, TODAY.height * 3 // 2), 0)
    elif a == 'ring2+bell':
        im = Image.new('RGBA', (900, 500)); q = A['ring2']; z = Image.new('RGBA', im.size); z.paste(Image.open(f'{S}/act/ring2.png'), (300 - q['ax'], 440 - q['ay'])); im.alpha_composite(z); q = A['bell']; z = Image.new('RGBA', im.size); z.paste(Image.open(f'{S}/act/bell.png'), (590 - q['ax'], 452 - q['ay'])); im.alpha_composite(z)
    else: im = Image.open(f'{S}/act/{a}.png').convert('RGBA')
    m = im.split()[3].point(lambda v: 255 if v > 90 else 0); return m.crop(m.getbbox())
def page(rows, strip, name):
    o = Image.new('RGB', (2400, 3400), (236, 235, 240)); d = ImageDraw.Draw(o); d.text((8, 8), 'THE CRIER: HIS FIGHT, DRAWN', font=FN(28), fill=(28, 24, 40)); d.text((520, 17), 'His silence against your noise. Nothing of this is built.', font=FN(18, False), fill=(90, 86, 104)); y = 48
    def bar(t, s):
        nonlocal y; d.rectangle([0, y, 2400, y + 31], fill=(28, 24, 40)); d.text((8, y + 4), t, font=FN(20), fill=(255, 208, 110)); d.text((34 + d.textlength(t, font=FN(20)), y + 6), s, font=FN(17, False), fill=(236, 232, 240)); y += 35
    def row(ps):
        nonlocal y; n = len(ps); w = (2384 - 7 * (n - 1)) // n
        for i, (p, cap) in enumerate(ps): im = p.done(); q = p.cut if getattr(p, 'cut', None) is not None else (W - w) // 2 if n > 3 else 0; im = im.crop((q, 0, q + w, H)); X = 8 + i * (w + 7); o.paste(im, (X, y)); d.text((X + 2, y + H + 2), cap, font=FN(16 if n < 4 else 15, False), fill=(28, 24, 40))
        y += H + 26
    if strip: bar('HIS NEW LOOK', "He took down the town's great bell, so that nobody could ring it any more. The houses are dark; every clang lights a window."); row(strip)
    for no, nm, what, trick, cost, ps in rows:
        if nm == 'THE DENT': bar('HIS TRUMPET CHANGES', 'It can be bent, and it stays bent.')
        if no == '5': bar('THE LAST BLOW', 'The rain stops, everywhere.')
        t = (no + '  ' if no else '') + nm; d.text((8, y + 2), t, font=FN(20), fill=(168, 28, 80)); x = 26 + d.textlength(t, font=FN(20)); d.text((x, y + 5), what, font=FN(17), fill=(28, 24, 40)); y += 27; x = 8
        if trick: d.text((x, y), 'What you work out:', font=FN(15), fill=(20, 110, 124)); x += d.textlength('What you work out:', font=FN(15)) + 7; d.text((x, y), trick, font=FN(15, False), fill=(28, 24, 40)); x += d.textlength(trick, font=FN(15, False)) + 34
        d.text((x, y), 'To build:', font=FN(15), fill=(110, 100, 120)); d.text((x + d.textlength('To build:', font=FN(15)) + 7, y), cost, font=FN(15, False), fill=(90, 86, 104)); assert x + 80 + d.textlength(cost, font=FN(15, False)) < 2396, nm; y += 21
        row(ps)
    o = o.crop((0, 0, 2400, y + 4)); o.save(f'{OUT}/{name}', optimize=True); print(name, o.size)
if __name__ == '__main__':
    pick = sys.argv[3].split(',') if len(sys.argv) > 3 else None; R = rows()
    if pick: page([r for i, r in enumerate(R, 1) if str(i) in pick], look() if '0' in pick else None, 'quick.png')
    else: page(R, look(), 'fight_drawn.png'); shapes('shapes.png')
