# THE HEADSMAN: HIS FIGHT, DRAWN, as two pages and his black shapes. Nothing of it is built.
#   <halls>: hall_a.png (his yard to scale: art/scale-floor2's `tools/godot_solid.ts yard floor2v3 --at=118.5,96.5`, one screen), hall_b.png (the same
#   without the basket), hall_nn.png (without the basket and the great gallows).
#   npx tsx tools/headsman_fight_drawn.ts <act>;  python3 tools/headsman_fight_drawn.py <act> docs/audit/2026-12-23/headsman-fight/halls <out dir>
import json, math, random, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
ACT, HALLS, OUT = sys.argv[1:4]
A = json.load(open(f'{ACT}/actors.json'))
HERO = 'godot/assets/heroes/'
HJ = json.load(open(HERO + 'warrior.json')); HS = [Image.open(HERO + n).convert('RGBA') for n in HJ['sheets']]
FN = lambda n, b=True: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans' + ('-Bold' if b else '') + '.ttf', n)
FIRE = [(76, 12, 26), (156, 34, 18), (230, 92, 20), (255, 168, 52), (255, 238, 180)]
MOON = [(40, 40, 84), (92, 92, 146), (160, 160, 206), (222, 220, 240), (255, 253, 246)]
PINK = [(60, 8, 34), (120, 20, 60), (200, 40, 100), (255, 79, 138), (255, 190, 214)]
STONE = [(22, 26, 48), (46, 56, 84), (78, 98, 122), (118, 144, 158), (176, 196, 196)]
WOOD = [(52, 28, 40), (98, 56, 50), (150, 94, 62), (198, 138, 88), (232, 184, 124)]
def nz(x, y, s):
    v = np.sin(np.floor(x) * 12.9898 + np.floor(y) * 78.233 + s * 37.7) * 43758.5453
    return v - np.floor(v)
def sn(x, y, s):
    i, j = np.floor(x), np.floor(y); a, e = x - i, y - j; a = a * a * (3 - 2 * a); e = e * e * (3 - 2 * e)
    return (nz(i, j, s) * (1 - a) + nz(i + 1, j, s) * a) * (1 - e) + (nz(i, j + 1, s) * (1 - a) + nz(i + 1, j + 1, s) * a) * e
def hall(n):
    g = np.asarray(Image.open(f'{HALLS}/hall_{n}.png').convert('RGB')).astype(np.float32).copy(); h, w, _ = g.shape
    yy, xx = np.mgrid[0:h, 0:w]; m = (g[..., 0] == 60) & (g[..., 1] == 0) & (g[..., 2] == 60)
    # (what lies under the mist of the deep is not in the still: its own blues, in steps)
    k = np.clip(np.floor((0.55 * sn(xx / 90, yy / 40, 3) + 0.45 * sn(xx / 34, yy / 15, 5)) * 5), 0, 4)[..., None]; d = np.array([26, 32, 66], np.float32) + k * np.array([4, 6, 9], np.float32); g[m] = d[m]; return g
HALL = {n: hall(n) for n in ('a', 'b', 'nn')}
FLAMES = [(472, 226, 15), (697, 338, 15), (271, 187, 8), (400, 125, 8), (530, 62, 8)]
def world(x, y, z): return (633 + (x - y - 22) * 32, 292 + (x + y - 215) * 16 - z * 39.2)
class Panel:
    """One moment, all of it said in the yard's own dots: `at` what stands in the middle, `zoom` how near."""
    def __init__(p, w=790, h=380, at=(470, 240), zoom=1.5, hall='b', amb=0.8, seed=1, flames=True):
        p.R = random.Random(seed); p.W, p.H, p.z, p.at = w, h, zoom, at; g = HALL[hall]; hh, ww, _ = g.shape
        yy, xx = np.mgrid[0:h, 0:w]; sx = np.floor((xx - w / 2) / zoom + at[0]).astype(int); sy = np.floor((yy - h / 2) / zoom + at[1]).astype(int); out = (sx < 0) | (sx >= ww) | (sy < 0) | (sy >= hh)
        p.bg = g[np.clip(sy, 0, hh - 1), np.clip(sx, 0, ww - 1)].copy(); p.bg[out] = (26, 32, 66)
        p.lit = np.ones((h, w, 3), np.float32) * amb * np.array((0.96, 0.97, 1.04), np.float32); p.xx, p.yy = xx, yy; p.lay = Image.new('RGBA', (w, h)); p.d = ImageDraw.Draw(p.lay); p.shad = np.zeros((h, w), np.uint8)
        if flames:
            for i, (x, y, k) in enumerate(FLAMES): p.fire(x, y, k * 2, k * 0.55, i, 0.25); p.light(x, y + 26, 70 if k > 9 else 40, 0.5, FIRE)
    def P(p, x, y): return ((x - p.at[0]) * p.z + p.W / 2, (y - p.at[1]) * p.z + p.H / 2)
    def light(p, x, y, r, k=1.0, col=MOON, flat=0.5):
        X, Y = p.P(x, y); r *= p.z; d = np.sqrt(((p.xx - X) / r) ** 2 + ((p.yy - Y) / r / flat) ** 2) + 0.12 * (nz(p.xx / 7, p.yy / 3, 3) - 0.5) + 0.1 * (nz(p.xx / 19, p.yy / 8, 5) - 0.5)
        n = np.clip(np.floor((1.06 - d) * 5.4), 0, 5) / 5 * k; p.lit += n[..., None] * (np.array(col[3], np.float32) / 255 * 0.95); return p
    def paste(p, im, x, y): t = Image.new('RGBA', (p.W, p.H)); t.paste(im, (int(round(x)), int(round(y)))); p.lay.alpha_composite(t)
    def shadow(p, im, x, y, foot, a=0.62, b=0.27):
        # (the moon stands low on the left: a dot `u` high lies a*u to the right of its foot, b*u up)
        t = Image.new('L', (p.W, p.H)); t.paste(im.split()[3].point(lambda v: 255 if v > 90 else 0), (int(round(x)), int(round(y)))); s = np.asarray(t)
        u = (foot - p.yy) / b; sx = np.round(p.xx - a * u).astype(int); sy = np.round(foot - u).astype(int); ok = (u >= 0) & (sx >= 0) & (sx < p.W) & (sy >= 0) & (sy < p.H); r = np.zeros_like(p.shad); r[ok] = s[sy[ok], sx[ok]]; p.shad = np.maximum(p.shad, r)
    def put(p, name, x, y, up=0, blot=34, sink=None, sh=True, glow=None, sweep=False, k=1.0, tone=None):
        """An actor with his floor point at (x, y) of the yard, `up` dots over it."""
        a = A[name]; im = Image.open(f'{ACT}/{name}.png').convert('RGBA'); X, Y = p.P(x, y); Y -= up * p.z; ax, ay = a['ax'], a['ay']
        if k != 1: im = im.resize((round(im.width * k), round(im.height * k)), 0); ax, ay = ax * k, ay * k
        if tone is not None: q = np.asarray(im).astype(np.float32).copy(); q[..., :3] *= np.array(tone); im = Image.fromarray(np.clip(q, 0, 255).astype(np.uint8))
        if sh: p.shadow(im, X - ax, Y - ay, Y + up * p.z) if not up else p.blot(x + up * 0.5, y, blot, blot * 0.32)
        if sink: q = np.asarray(im).copy(); q[max(0, int(ay + sink[1])):, max(0, int(ax + sink[0])):, 3] = 0; im = Image.fromarray(q)
        K = {n: (x + v[0] * k / p.z, y - up + v[1] * k / p.z) for n, v in a['keys'].items()}
        if sweep: p.sweep([[(X + q[0], Y + q[1]) for q in r] for r in a['sheet']])
        p.paste(im, X - ax, Y - ay)
        if glow and 'edge' in K: e = K['edge']; p.light(e[0], max(e[1], y - 12), glow, 0.75)
        return K
    def blot(p, x, y, rx, ry): X, Y = p.P(x, y); q = Image.fromarray(p.shad); ImageDraw.Draw(q).ellipse([X - rx * p.z, Y - ry * p.z, X + rx * p.z, Y + ry * p.z], fill=255); p.shad = np.asarray(q).copy()
    def sweep(p, S, col=MOON):
        """THE SHEET THE BLADE ITSELF SWEPT, from horn to horn: whole and white at the blade, torn to long rags the further back; the enemy's pink on its outer rim."""
        n = len(S) - 1; M, U = 120, 44; t = Image.new('RGBA', (p.W, p.H)); d = ImageDraw.Draw(t); seed = p.R.randint(1, 99)
        def at(v, u):
            i = min(n - 1, int(v * n)); k = v * n - i; e = [[S[j][m][c] for c in (0, 1)] for j in (i, i + 1) for m in (0, 1, 2)]; f = lambda q: [q[0][c] * (1 - u) ** 2 + (2 * q[1][c] - 0.5 * (q[0][c] + q[2][c])) * 2 * u * (1 - u) + q[2][c] * u * u for c in (0, 1)]
            x, y = f(e[:3]), f(e[3:]); return (x[0] * (1 - k) + y[0] * k, x[1] * (1 - k) + y[1] * k)
        g = [[at(i / M, j / U) for j in range(U + 1)] for i in range(M + 1)]
        for i in range(M):
            v = i / M
            for j in range(U):
                u = j / U; r = 0.62 * float(sn(u * 15, v * 2.6, seed)) + 0.38 * float(sn(u * 34, v * 6, seed + 3)); k = v * 1.12 + (r - 0.62) * 0.95
                if k < 0.34: continue
                c = 1 if k < 0.55 else 2 if k < 0.76 else 3 if k < 0.96 else 4; rim = u > 0.965 and r > 0.42 and k > 0.6
                d.polygon([g[i][j], g[i + 1][j], g[i + 1][j + 1], g[i][j + 1]], fill=(PINK[3] if rim else col[c]) + ((120, 120, 165, 210, 240)[c],))
        p.lay.alpha_composite(t)
    def spin(p, name, path, k=1.0, turn=70, alpha=(110, 220)):
        """A thing that turns over as it flies: where it was, a moment and a moment ago, fainter the longer ago."""
        a = A[name]; im = Image.open(f'{ACT}/{name}.png').convert('RGBA'); e = a['keys']['edge']; b = a['keys']['butt']; cx, cy = a['ax'] + e[0] * 0.72 + b[0] * 0.28, a['ay'] + e[1] * 0.72 + b[1] * 0.28; R = int(max(im.size) * 1.1); n = len(path)
        for i, (x, y) in enumerate(path):
            c = Image.new('RGBA', (R * 2, R * 2)); c.paste(im, (round(R - cx), round(R - cy))); c = c.rotate(-turn * (i - n + 1), 0)
            if k != 1: c = c.resize((round(R * 2 * k), round(R * 2 * k)), 0)
            if i < n - 1: al = alpha[0] + (alpha[1] - alpha[0]) * (i / max(1, n - 1)) ** 1.6; q = np.asarray(c).copy(); yy, xx = np.mgrid[0:q.shape[0], 0:q.shape[1]]; q[..., 3] = (q[..., 3] > 90) * al * (sn(xx / 16, yy / 5, i + 2) > 0.42 - 0.4 * i / n); q[..., :3] = np.clip(q[..., :3] * 0.72 + np.array(MOON[2]) * 0.3, 0, 255); c = Image.fromarray(q)
            X, Y = p.P(x, y); p.paste(c, X - c.width / 2, Y - c.height / 2)
    def hero(p, i, x, y, flip=False, sh=True, up=0, bite=False):
        f = HJ['frames'][i]; q = HJ['parts'][f[5]]; im = HS[f[0]].crop((f[1], f[2], f[1] + f[3], f[2] + f[4])); ax, ay = round(q['ax'] * 2), round(q['ay'] * 2)
        if flip: im = im.transpose(Image.FLIP_LEFT_RIGHT); ax = im.width - ax
        im = im.resize((round(im.width * p.z), round(im.height * p.z)), 0); X, Y = p.P(x, y); Y -= up * p.z
        if sh: p.shadow(im, X - ax * p.z, Y - ay * p.z, Y)
        p.paste(im, X - ax * p.z, Y - ay * p.z); p.light(x, y, 40, 0.3, [(20, 90, 110)] * 3 + [(90, 220, 240)]); return p
    def sparks(p, x, y, n, r, col=MOON, way=None, spread=math.pi, up=1.0, w=(1, 2, 2)):
        X, Y = p.P(x, y); r *= p.z
        for _ in range(n):
            a = (way if way is not None else -math.pi / 2) + (p.R.random() - 0.5) * 2 * spread; d = r * p.R.random() ** 0.7; q = (X + math.cos(a) * d, Y + math.sin(a) * d * up + (d / r) ** 2 * r * 0.18); L = 3 + 12 * p.R.random() * (1 - d / r / 1.3); c = col[4 if d < r * 0.4 else 3 if d < r * 0.75 else 2]
            p.d.line([q, (q[0] + math.cos(a) * L, q[1] + math.sin(a) * L + 2)], fill=c + (255,), width=p.R.choice(w))
    def fire(p, x, y, h, w, seed=0, lean=0.0):
        X, Y = p.P(x, y); h *= p.z; w *= p.z
        for k, c in ((1, 1), (0.74, 2), (0.5, 3), (0.28, 4)):
            pts = []
            for s in (-1, 1): side = [(X + s * w * b * k + lean * h * u + 2.4 * math.sin(u * 7 + seed), Y - h * u * (0.35 + 0.65 * k)) for u, b in ((0, 0.6), (0.25, 1), (0.55, 0.62), (0.8, 0.28), (1, 0))]; pts += side if s < 0 else side[::-1]
            p.d.polygon(pts, fill=FIRE[c] + (255,))
    def chips(p, x, y, n, r, col=STONE, up=0.8):
        X, Y = p.P(x, y); r *= p.z
        for i in range(n):
            a = p.R.uniform(-math.pi, 0); d = r * p.R.uniform(0.25, 1); s = p.R.choice([2, 3, 3, 5, 7]) * p.z / 1.5; c = (X + math.cos(a) * d, Y + math.sin(a) * d * up); t = p.R.uniform(0, 3); q = [(c[0] + math.cos(t + b) * s * m, c[1] + math.sin(t + b) * s * 0.7 * m) for b, m in ((0, 1), (1.3, 0.8), (3, 1.1), (4.4, 0.7))]
            p.d.polygon([(e, f + 2) for e, f in q], fill=col[0] + (255,)); p.d.polygon(q, fill=col[p.R.choice([2, 3, 3])] + (255,)); p.d.line(q[:2], fill=col[4] + (255,), width=1)
    def gash(p, pts, w=3, shine=1.0, col=MOON):
        """The cut he leaves in the stones: a split that goes down, broken along its lips, and light lies in it for a while."""
        q = []
        for (x, y), (x2, y2) in zip(pts, pts[1:]):
            for k in range(5): q.append(p.P(x + (x2 - x) * k / 5, y + (y2 - y) * k / 5))
        q.append(p.P(*pts[-1])); n = len(q); J = [p.R.uniform(-2, 2) for _ in q]; W_ = [w * p.z / 1.5 * (0.25 + math.sin(math.pi * (i + 0.3) / n)) * p.R.uniform(0.6, 1.25) for i in range(n)]
        lip = lambda s, k: [(x, y + J[i] + s * W_[i] * k) for i, (x, y) in enumerate(q)]
        for i in range(2, n - 1, 3):
            s = p.R.choice([-1, 1]); a = lip(s, 1)[i]; e = (a[0] + p.R.uniform(-16, 16), a[1] + s * p.R.uniform(6, 13)); p.d.line([a, e], fill=(12, 14, 34, 255), width=2)
            if p.R.random() < 0.6: c = lip(-1, 1.6)[i]; p.d.polygon([c, (c[0] + 13, c[1] + 2), (c[0] + 9, c[1] - 6), (c[0] - 3, c[1] - 5)], fill=STONE[2] + (255,)); p.d.line([(c[0] - 3, c[1] - 5), (c[0] + 9, c[1] - 6)], fill=STONE[4] + (255,), width=1)
        p.d.polygon(lip(-1, 1.5) + lip(1, 1.5)[::-1], fill=(8, 8, 26, 255))
        if shine > 0.1: p.d.line(lip(1, 0.5), fill=col[2] + (255,), width=4); p.d.line(lip(1, 0.3), fill=col[4 if shine > 0.6 else 3] + (255,), width=2); m = pts[len(pts) // 2]; p.light(m[0], m[1], 60, 0.45 * shine)
    def slit(p, x, y, r, tilt=0.0, k=1.0):
        """THE WARNING OF HIS LEAP: the light his edge throws down, a thin white line lying where the edge will lie."""
        X, Y = p.P(x, y); r *= p.z; t = Image.new('RGBA', (p.W, p.H)); d = ImageDraw.Draw(t); q = lambda u, o: (X + u * r, Y + u * r * tilt + 4 * u * u + o)
        for m, c, al in ((9, PINK[3], 70), (5.5, PINK[3], 150), (3.4, MOON[3], 235), (1.6, MOON[4], 255)):
            h = lambda u: m * (1 - abs(u) ** 5) * (0.8 if u > 0 else 1); U = [i / 12 - 1 for i in range(25)]; d.polygon([q(u, -h(u)) for u in U] + [q(u, h(u)) for u in U[::-1]], fill=c + (al,))
        p.lay.alpha_composite(t); p.light(x, y, r / p.z * 1.7, 0.75 * k)
    def beam(p, a, b, t, along, lit=0.7):
        """One squared timber from `a` to `b` in the yard's own space, `t` half as thick; the yard's old wood in the yard's light: grain, cracks, damp."""
        OLD = [tuple(int(c * lit * (0.94, 0.97, 1.08)[i]) for i, c in enumerate(q)) for q in ((40, 24, 48), (71, 37, 52), (110, 72, 66), (144, 100, 80), (180, 138, 104))]; R = random.Random(int(sum(a) * 7 + sum(b) * 13))
        a, b, w = np.array(a, float), np.array(b, float), np.array(along, float); v = (b - a) / np.linalg.norm(b - a); w = w - v * w.dot(v); w /= np.linalg.norm(w); u = np.cross(v, w); eye = np.array([1, 1, 0.82]); sun = np.array([-0.55, 0.35, 0.76]); c = lambda e, i, j: p.P(*world(*(e + w * t * i + u * t * j)))
        for no, q in ((w, [(1, -1), (1, 1)]), (-w, [(-1, -1), (-1, 1)]), (u, [(-1, 1), (1, 1)]), (-u, [(-1, -1), (1, -1)])):
            if no.dot(eye) <= 0: continue
            P4 = [c(a, *q[0]), c(a, *q[1]), c(b, *q[1]), c(b, *q[0])]; k = no.dot(sun); m = 3 if k > 0.55 else 2 if k > 0.1 else 1; p.d.polygon(P4, fill=OLD[m] + (255,)); F = lambda g, l: tuple((P4[0][i] * (1 - g) + P4[1][i] * g) * (1 - l) + (P4[3][i] * (1 - g) + P4[2][i] * g) * l for i in (0, 1))
            for _ in range(int(np.linalg.norm(b - a) * 9)):
                g, l, e = R.uniform(0.06, 0.94), R.uniform(-0.05, 0.95), R.uniform(0.04, 0.22); c0 = OLD[max(0, min(4, m + R.choice([-2, -1, -1, -1, 1])))]; p.d.line([F(g, max(0, l)), F(g + R.uniform(-0.05, 0.05), min(1, l + e))], fill=c0 + (255,), width=R.choice([1, 1, 2]))
            for _ in range(2): g, l = R.uniform(0.3, 0.7), R.uniform(0.1, 0.9); k_ = F(g, l); p.d.ellipse([k_[0] - 3, k_[1] - 2, k_[0] + 3, k_[1] + 2], fill=OLD[0] + (255,), outline=OLD[max(0, m - 1)] + (255,))
            p.d.line([F(0, 0.0), F(0, 1.0)], fill=OLD[min(4, m + 1)] + (255,), width=1); p.d.line([F(1, 0.0), F(1, 1.0)], fill=OLD[0] + (255,), width=1)
        for e, s in ((a, -1), (b, 1)):
            if s * v.dot(eye) > 0: p.d.polygon([c(e, -1, -1), c(e, 1, -1), c(e, 1, 1), c(e, -1, 1)], fill=OLD[3] + (255,))
    def gallows(p, deg, X=110.5, z=2.75, slide=0.0, stumps=True, lift=0.0):
        """The great gallows cut through at the height of a neck, gone over by `deg` into his yard."""
        s, c = math.sin(math.radians(deg)), math.cos(math.radians(deg)); T = lambda y, h: (X + slide + h * s, y, max(0.2, z + h * c) - lift)
        if stumps:
            for y in (95.4, 102.2): p.beam((X, y, 1.7), (X, y, 2.62), 0.22, (0, 1, 0)); e = p.P(*world(X, y, 2.62)); h = 7 * p.z; p.d.line([(e[0] - h, e[1]), (e[0], e[1] + h / 2), (e[0] + h, e[1])], fill=MOON[3] + (255,), width=2)
        for y in (95.4, 102.2):
            p.beam(T(y, 0), T(y, 3.5), 0.22, (0, 1, 0)); g = 1 if y < 98 else -1; p.beam(T(y + g * 0.9, 3.4), T(y, 2.5), 0.12, (0, 1, 0))
        p.beam(T(94.6, 3.5), T(103.0, 3.5), 0.23, (s, 0, c))
        for y in (96.7, 98.8, 100.9):
            a = T(y, 3.4); e = (a[0] + 0.5 * s, a[1] + 0.1, max(0.15, a[2] - 0.9)); q, r = p.P(*world(*a)), p.P(*world(*e)); p.d.line([q, ((q[0] + r[0]) / 2 + 6, (q[1] + r[1]) / 2), r], fill=(142, 114, 84, 255), width=3); p.d.ellipse([r[0] - 6 * p.z, r[1] - 3, r[0] + 6 * p.z, r[1] + 11 * p.z], outline=(142, 114, 84, 255), width=3)
    def neck(p, marks, k=1.0):
        """THE WARNING OF THE LONG STROKE: a thread of light lies on everything that stands, all at one height, the height of a throat."""
        for x, y, w in marks:
            X, Y = p.P(x, y); w *= p.z / 2; q = [(X - w, Y - w * 0.5), (X, Y), (X + w, Y - w * 0.5)]
            t = Image.new('RGBA', (p.W, p.H)); d = ImageDraw.Draw(t)
            for o, c, al, wd in ((0, PINK[2], 80, 13), (0, PINK[3], 170, 8), (0, MOON[4], 255, 4)): d.line([(e, f + o) for e, f in q], fill=c + (al,), width=wd)
            p.lay.alpha_composite(t); p.light(x, y, 30, 0.7)
    def dust(p, x, y, rx, ry, seed=0, k=1.0):
        X, Y = p.P(x, y); v = 0.6 * sn(p.xx / 26 + seed, p.yy / 14, seed) + 0.4 * sn(p.xx / 9, p.yy / 6 + seed, seed + 2); d = np.sqrt(((p.xx - X) / (rx * p.z)) ** 2 + ((p.yy - Y) / (ry * p.z)) ** 2); t = np.clip(np.floor(((1 - d) + (v - 0.55) * 1.3) * 3.4 * k), 0, 3).astype(int); a = np.zeros((p.H, p.W, 4), np.uint8)
        for i, (c, al) in enumerate((((70, 78, 104), 110), ((104, 114, 134), 150), ((146, 154, 164), 180))): a[t == i + 1] = c + (al,)
        p.lay.alpha_composite(Image.fromarray(a))
    def done(p):
        s = p.shad.astype(np.float32)[..., None] / 255; b = p.bg * np.clip(p.lit, 0, 2.4) * (1 - 0.5 * s); b = np.where(b > 150, 150 + 95 * (1 - np.exp(-(b - 150) / 120)), b); o = Image.fromarray(np.clip(b, 0, 255).astype(np.uint8)).convert('RGBA'); o.alpha_composite(p.lay); return o.convert('RGB')
W4 = 592
CUT = [(566, 334), (596, 339), (630, 342), (664, 347)]
def row1():
    a = Panel(at=(620, 262), seed=1); a.put('up', 552, 326, glow=130); a.hero(2343, 742, 322)
    b = Panel(at=(620, 262), seed=2); b.gash(CUT); b.put('hit', 520, 322, glow=140, sweep=True); b.chips(648, 340, 22, 52); b.sparks(648, 340, 40, 60); b.hero(1240, 752, 320)
    c = Panel(at=(620, 262), seed=3); c.gash(CUT, 3, 0.8); c.put('past', 590, 318, glow=110); c.hero(1166, 502, 306)
    return ('1', 'THE STROKE', 'Off the shoulder, over the top, down and through. His everyday blow.', 'He is long and so is the axe: it has to come home again. Be behind it.', "small to middling: one new swing, in place of today's", [(a, 'Up on one heel, the edge white with light.'), (b, 'Where it lands, light stays lying in the cut.'), (c, 'It drags him round. There is his back.')])
def row2():
    a = Panel(at=(720, 205), seed=4); a.put('kick', 640, 262, glow=110, sh=False); a.put('basket', 742, 236, sh=False)
    for n, x, y, u in (('skA', 800, 268, 34), ('skC', 846, 276, 12), ('skD', 778, 296, 0)): a.put(n, x, y, up=u, blot=11)
    a.hero(2343, 905, 282)
    b = Panel(at=(570, 228), seed=5); b.put('up', 662, 274, glow=100, sh=False)
    for n, x, y, u in (('skA', 520, 322, 14), ('skD', 572, 346, 0), ('skC', 604, 322, 5)):
        for i in range(5): X, Y = b.P(x + 18 + i * 13, y + 3 - 6 * abs(math.sin(i * 1.3))); b.d.line([(X, Y), (X + 9, Y - 1)], fill=STONE[4 - i // 2] + (255,), width=2)
        b.put(n, x, y, up=u, blot=11)
    b.hero(1111, 446, 296)
    c = Panel(at=(620, 262), seed=6); K = c.put('bit', 590, 322, glow=90); e = K['bite']; c.sparks(e[0], e[1], 20, 34, PINK); c.hero(1210, 744, 320)
    for i in range(7): t = i / 7; X, Y = c.P(730 - (712 - e[0]) * t, 280 + (e[1] - 280) * t - 30 * math.sin(math.pi * t)); c.d.line([(X, Y), (X - 9, Y - 4)], fill=MOON[2 + (i > 3)] + (255,), width=3)
    return ('2', 'HEADS WILL ROLL', 'He kicks over his basket. The heads come after you, and they bite.', 'It was he who took them off. Knock one back, and it bites HIM.', 'middling: the heads, his kick, his struggle with one on his arm', [(a, 'One kick, off his own scaffold.'), (b, 'They hop, they snap, they never let go.'), (c, 'Hit one home: he is a while shaking it off.')])
def splinters(p, x, y, n=18):
    e = p.P(x, y)
    for i in range(n): t = p.R.uniform(-2.9, -0.2); r = p.R.uniform(6, 34); s = p.R.uniform(6, 15); q = (e[0] + math.cos(t) * r * 1.8, e[1] + math.sin(t) * r * 0.6); p.d.polygon([q, (q[0] + math.cos(t) * s - 3, q[1] + math.sin(t) * s), (q[0] + math.cos(t) * s + 3, q[1] + math.sin(t) * s - 2)], fill=WOOD[p.R.choice([2, 3, 4])] + (255,))
def row3():
    a = Panel(W4, at=(440, 235), seed=7, amb=0.74); a.put('runF', 420, 314, sh=False, glow=130); a.hero(1254, 545, 336)
    b = Panel(W4, at=(615, 141), seed=8, amb=0.7); b.slit(692, 236, 46, 0.03); b.put('leap', 560, 276, up=40, glow=120); b.hero(1254, 768, 262)
    c = Panel(W4, at=(640, 190), seed=9, amb=0.7); c.put('haul', 598, 226, sh=False, glow=80, sink=(20, 16)); X, Y = c.P(684, 238); c.d.line([(X - 66, Y - 1), (X + 70, Y - 1)], fill=(24, 14, 26, 255), width=4); splinters(c, 684, 237, 26)
    c.hero(1166, 530, 262)
    d = Panel(W4, at=(610, 262), seed=10, amb=0.6); d.put('slam', 540, 322); d.gash([(612, 340), (640, 350), (668, 352), (696, 346)], 2.4, 0); d.chips(658, 342, 30, 66); d.sparks(658, 340, 80, 84, FIRE); d.light(658, 342, 90, 0.5, FIRE); d.hero(1240, 752, 326)
    return ('3', 'FROM THE WALL', 'He runs along the battlements and comes down on you, axe first.', 'Where the white line lies, he will land. Lure him onto the BOARDS: wood holds his axe fast.', 'middling: his run on the wall, the leap, the axe stuck in wood', [(a, 'Along the edge, nothing below him.'), (b, 'His edge throws its light where it will fall.'), (c, 'Into the boards: he hauls and hauls.'), (d, 'Into stone: the edge breaks, the light is out.')])
def row4():
    a = Panel(at=(640, 175), seed=11, amb=0.56); k = a.put('hone1', 662, 240, sh=False)['stone']; a.light(k[0], k[1] + 40, 80, 0.6, FIRE); a.sparks(k[0], k[1], 44, 58, FIRE, math.pi * 0.9, 0.7); a.hero(1056, 500, 284)
    b = Panel(at=(640, 175), seed=12, amb=0.62); k = b.put('hone2', 662, 240, sh=False, glow=90)['stone']; b.light(k[0], k[1] + 40, 90, 0.5, FIRE); b.sparks(k[0], k[1], 90, 88, FIRE, math.pi * 0.9, 0.8); b.sparks(612, 206, 14, 26, PINK); b.hero(1166, 578, 262, sh=False)
    c = Panel(at=(640, 175), seed=13, amb=0.86); c.light(600, 230, 300, 0.9); c.put('hone3', 662, 240, sh=False, glow=200); c.hero(2343, 850, 262)
    return ('4', 'HE HONES', 'With a dead edge he is half a man. So he sits down on his own block and sharpens it.', 'The shine creeps up the edge: that is your time. Every hit throws him back a stroke.', 'small to middling: he hones as he does when you come in; the shine is new', [(a, 'Dark blade, dark yard. Now, run!'), (b, 'Sparks. Half of it is awake again.'), (c, 'Too late: the whole yard is white.')])
def row5():
    a = Panel(at=(620, 240), seed=14); a.put('cast', 528, 320); a.blot(800, 296, 40, 10); a.spin('axeA', [(640, 232), (702, 200), (772, 178)], turn=58); a.light(772, 230, 130, 0.75); a.hero(1040, 640, 346)
    def way(t): t = math.radians(150 - t); return (625 + 318 * math.cos(t), 236 + 128 * math.sin(t))
    b = Panel(at=(620, 235), zoom=1.0, seed=15); q = [way(290 * i / 11) for i in range(12)]
    for i in (2, 3, 5): b.sparks(q[i][0], q[i][1] + 14, 26, 30, FIRE)
    b.spin('axeB', q, turn=64, alpha=(105, 215)); b.light(q[-1][0], q[-1][1] + 40, 120, 0.75); b.put('bare', 470, 288); b.hero(1240, 572, 318)
    c = Panel(at=(800, 215), seed=16, amb=0.74); c.put('axeS', 850, 214, sh=False, glow=90, k=0.8); c.sparks(884, 172, 16, 26, FIRE); c.put('miss', 760, 268); c.sparks(735, 214, 18, 28, PINK); c.hero(1166, 690, 298)
    return ('5', 'THE AXE GOES ROUND', 'He throws it. It mows once round the yard and comes home to his hand.', 'Hit him as he reaches for it: he misses, and it flies on into the gallows.', 'large: the thrown axe, him with bare hands, the catch and the miss', [(a, 'His whole body goes after it.'), (b, 'And while it is out, he is after you.'), (c, 'His hand is empty. He must go and fetch it.')])
STAND = [(195, 152, 26), (412, 46, 26), (251, 204, 26), (314, 172, 26), (378, 142, 26), (301, 198, 8), (396, 222, 8), (425, 238, 8), (472, 246, 4), (568, 236, 7), (672, 186, 6)]
def row6():
    k = 1.25 / 1.5
    a = Panel(W4, at=(400, 190), zoom=1.25, seed=17, amb=0.6); a.neck(STAND); a.put('wind', 424, 268, glow=130, k=k); a.hero(2343, 545, 300); a.neck([(544, 260, 24)])
    b = Panel(W4, at=(400, 190), zoom=1.25, seed=18, hall='nn', amb=0.66); b.gallows(10); b.light(420, 270, 260, 0.45); b.put('sweep', 392, 258, glow=170, sweep=True, k=k); b.hero(1040, 500, 318)
    c = Panel(W4, at=(420, 170), zoom=1.15, seed=19, hall='nn', amb=0.72); c.light(425, 262, 130, 0.9); c.put('under', 412, 258, k=0.767); c.put('axeL', 500, 292, k=0.767); c.gallows(70); c.sparks(410, 172, 24, 40, PINK); c.hero(1056, 552, 250, True)
    d = Panel(W4, at=(420, 210), zoom=1.15, seed=20, hall='nn', amb=0.78); d.gallows(90, z=0.25, slide=1.25); d.dust(330, 262, 60, 16, 4); d.dust(470, 200, 50, 14, 6); d.put('up', 570, 326, k=0.767, glow=110); d.hero(1090, 480, 306, True)
    return ('6', 'AT THE HEIGHT OF YOUR NECK', 'One flat stroke, right across the yard, through everything that stands.', 'Roll UNDER it. And lure him before the great gallows first: he cuts it down on himself.', 'large: the stroke and its light are middling; the great gallows that falls, once a fight, is new', [(a, 'A thread of light on every post, and on you.'), (b, 'Under it! Behind him the gallows is through.'), (c, 'Down it comes, on the headsman.'), (d, 'It stays there. More wood to catch his axe.')])
def row7():
    out = []
    for i, (n, am, gl) in enumerate((('die1', 0.6, 90), ('die2', 0.5, 40), ('die3', 0.58, 0))):
        p = Panel(at=(610, 262), seed=21 + i, amb=am); p.put(n, 652, 322, glow=gl); p.put('skD', 562, 350); p.put('skA', 730, 334); p.hero(2343, 792, 306); p.light(652, 318, 90, 0.35 + 0.25 * i); out.append(p)
    a, b, c = out
    return ('', 'HIS HOOD FALLS EMPTY', 'As it is today. New is only the light: the last of it runs off his edge.', None, 'small: his end stands', [(a, 'The axe leaves his hand first.'), (b, 'The light goes along the edge, and out.'), (c, 'Nobody in it. The heads are quiet now.')])
def bar(o, y, t, s): d = ImageDraw.Draw(o); d.rectangle([0, y, 2400, y + 38], fill=(28, 24, 40)); d.text((10, y + 7), t, font=FN(21), fill=(255, 226, 150)); d.text((24 + d.textlength(t, font=FN(21)), y + 9), s, font=FN(18, False), fill=(226, 222, 234)); return y + 38
def row(o, y, r):
    n, t, what, learn, cost, ps = r; d = ImageDraw.Draw(o); h = (n + '  ' if n else '') + t; d.text((8, y + 6), h, font=FN(23), fill=(170, 24, 72)); d.text((26 + d.textlength(h, font=FN(23)), y + 9), what, font=FN(19), fill=(28, 24, 40)); x = 8
    if learn: d.text((x, y + 38), 'What you work out:', font=FN(17), fill=(10, 104, 120)); x += d.textlength('What you work out: ', font=FN(17)); d.text((x, y + 38), learn, font=FN(17, False), fill=(28, 24, 40)); x += d.textlength(learn, font=FN(17, False)) + 34
    d.text((x, y + 38), 'To build:', font=FN(16), fill=(96, 92, 112)); d.text((x + d.textlength('To build: ', font=FN(16)), y + 38), cost, font=FN(16, False), fill=(96, 92, 112)); x = 8
    for p, c in ps: im = p.done(); o.paste(im, (x, y + 64)); d.text((x + 2, y + 66 + p.H), c, font=FN(18, False), fill=(28, 24, 40)); x += p.W + 7
    return y + 64 + ps[0][0].H + 32
def look():
    p = Panel(1560, 660, at=(486, 186), seed=30, amb=0.76, zoom=3.0, hall='a'); im = Image.open(f'{ACT}/old.png').convert('RGBA').resize((1680, 1584), 0); X, Y = p.P(372, 262); p.shadow(im, X - 600, Y - 1044, Y); p.paste(im, X - 600, Y - 1044); p.light(370, 262, 90, 0.35); p.put('look', 584, 272, glow=130); p.hero(1386, 432, 280)
    return p.done()
def black(names, w, h, cols, k=1.0, lab=True):
    o = Image.new('RGB', (w * cols, h * ((len(names) + cols - 1) // cols)), (236, 235, 240)); d = ImageDraw.Draw(o)
    for i, (t, L) in enumerate(names):
        c = Image.new('RGBA', (w, h))
        for n, x, y in L:
            if n == 'hero' or n[:1] == '#': f = HJ['frames'][int(n[1:])]; q = HJ['parts'][f[5]]; im = HS[f[0]].crop((f[1], f[2], f[1] + f[3], f[2] + f[4])); im = im.resize((round(im.width * 1.5 * k), round(im.height * 1.5 * k)), 0); ax, ay = q['ax'] * 3 * k, q['ay'] * 3 * k
            else: a = A[n]; im = Image.open(f'{ACT}/{n}.png').convert('RGBA'); im = im.resize((round(im.width * k), round(im.height * k)), 0); ax, ay = a['ax'] * k, a['ay'] * k
            z = Image.new('RGBA', c.size); z.paste(im, (round(w / 2 + x * k - ax), round(h - 46 + y * k - ay))); c.alpha_composite(z)
        m = c.split()[3].point(lambda v: 255 if v > 90 else 0); o.paste((16, 14, 26), ((i % cols) * w, (i // cols) * h), m)
        if lab: d.text(((i % cols) * w + 10, (i // cols) * h + 8), t, font=FN(17), fill=(170, 24, 72))
    return o
def page(n, rows, top):
    o = Image.new('RGB', (2400, 3100), (236, 235, 240)); d = ImageDraw.Draw(o); d.text((8, 8), 'THE HEADSMAN: HIS FIGHT, DRAWN', font=FN(28), fill=(28, 24, 40)); d.text((30 + d.textlength('THE HEADSMAN: HIS FIGHT, DRAWN', font=FN(28)), 16), f'His edge is his light, his reach and his weakness. Nothing of this is built.  {n} of 2.', font=FN(18, False), fill=(96, 92, 112)); y = top(o, 50)
    for r in rows: y = bar(o, y, *r) if len(r) == 2 else row(o, y, r)
    o.crop((0, 0, 2400, y + 4)).save(f'{OUT}/fight_drawn{"" if n == 1 else "_2"}.png', optimize=True); print(n, y)
def top1(o, y):
    d = ImageDraw.Draw(o); o.paste(look(), (8, y)); d.text((330, y + 10), 'TODAY', font=FN(26), fill=(255, 226, 150)); d.text((1010, y + 10), 'NEW', font=FN(26), fill=(255, 226, 150)); x, yy = 1592, y + 14
    for t, b in (("A HEADSMAN'S AXE, his alone.", 26), ('One broad, heavy blade, as tall as his chest.', 0), ('', 0), ('Its edge is honed so fine that it shines:', 0), ('that thin white line is the light he fights by.', 0), ('', 0), ('WHITE:', 22), ('he is quick, it cuts far, it lights the yard.', 0), ('', 0), ('DARK:', 22), ('stone has broken it. It is only iron now,', 0), ('and he has to go and hone it.', 0), ('', 0), ('He is still himself: lean and quick,', 0), ('the full coat with the wiry man in it,', 0), ('the red hood with nobody in that.', 0), ('The hood lies close now, he stands a little', 0), ('taller, and his mantle streams in rags.', 0)): d.text((x, yy), t, font=FN(b or 23, bool(b)), fill=(28, 24, 40)); yy += 35 if t else 20
    return y + 668
if __name__ == '__main__':
    page(1, [('THE EDGE IS SHARP', 'He is fast, he reaches far, and he lights the yard himself.'), row1(), row2(), row3()], top1)
    page(2, [('THE EDGE IS DEAD', 'Stone has broken it. He is slow, he reaches half as far, the yard is dark.'), row4(), ('HALF HIS LIFE IS GONE', 'He lets go of all care: the axe flies, and nothing in the yard stays standing.'), row5(), row6(), ('HIS END', 'He stands still.'), row7()], lambda o, y: y)
    black([('1 the stroke', [('hit', -110, 0), ('#1240', 215, 14)]), ('1 it drags him round', [('past', 0, 0), ('#1166', -170, 0)]), ('2 heads will roll', [('kick', -90, 0), ('basket', 90, -50), ('skA', 160, -10), ('skD', 215, 6)]), ('2 one bites him', [('bit', -20, 0)]), ('3 along the wall', [('runF', 0, 0)]), ('3 down on you', [('leap', -40, -50), ('#1914', 150, 0)]), ('3 stuck in the boards', [('haul', -50, -20), ('#1166', -200, 0)]), ('4 he hones', [('hone2', 40, 0)]), ('5 he throws it', [('cast', -120, 0), ('axeA', 150, 0)]), ('5 he misses it', [('miss', -60, 0), ('axeA', 130, -60)]), ('6 he winds up', [('wind', 0, 0), ('#2343', 190, 0)]), ('6 at your neck', [('sweep', -110, 0), ('#1040', 60, 40)]), ('6 the gallows on him', [('under', 0, 0)]), ('his end', [('die1', 40, 0)]), ('his end', [('die3', 60, 0)])], 620, 460, 4, 0.86).save(f'{OUT}/shapes.png', optimize=True)
