# THE MIST WOLF: ITS FIGHT THOUGHT ANEW, DRAWN, as two pages, and shapes.png. Nothing of it is built.
#   the clearing, empty: godot ... --only=wolfanew --what=hall --shots=<dir>/hall --phone=1266x585 (its old painted drifts of mist taken out: tools/mist_wolf_fight_hall.py <dir>)
#   npx tsx tools/mist_wolf_fight_drawn.ts <dir>/act;  python3 tools/mist_wolf_fight_drawn.py <dir> <out dir> [1,2,s: only these]
import json, math, random, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
S, OUT = sys.argv[1:3]
HERO = 'godot/assets/heroes/'
HJ = json.load(open(HERO + 'warrior.json')); HS = [Image.open(HERO + n).convert('RGBA') for n in HJ['sheets']]
FN = lambda n, b=True: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans' + ('-Bold' if b else '') + '.ttf', n)
HALL = {n: np.asarray(Image.open(f'{S}/plates/{n}.png').convert('RGB')).astype(np.float32) for n in ('mid', 'north')}
PW, PH = 790, 396          # a picture on the page
Z = 1.5                    # the page's dots to one of the game's
W, H = math.ceil(PW / Z), round(PH / Z)
RAMP = np.array([(44, 42, 84), (62, 62, 112), (88, 90, 142), (120, 124, 172), (158, 164, 202), (200, 206, 228), (234, 238, 248)], np.float32)
def _front(n):
    """What stands before its clearing (the pines on the near side): drawn over the fog."""
    a = HALL[n]; oy = 115 if n == 'north' else 0; t = Image.new('L', (a.shape[1], a.shape[0]), 255); ImageDraw.Draw(t).polygon([(x, y + oy) for x, y in [(168, 200), (1266, 0), (1266, 60), (1030, 250), (925, 330), (850, 395), (800, 450), (760, 500), (480, 500), (440, 470), (400, 420), (330, 440), (300, 350), (215, 300), (168, 310)]], fill=0)
    l = a.mean(-1); y, x = np.mgrid[0:a.shape[0], 0:a.shape[1]]; m = (np.asarray(t) > 0) & (y > np.where(x < 330, 330 + 9 * np.sin(x / 5), 262) + oy) & (LIES[n][:a.shape[0]] < 0.2); near = np.asarray(t.filter(ImageFilter.MaxFilter(61))) > 0
    m |= near & (y > np.where(x < 330, 312 + 9 * np.sin(x / 5), 290) + oy) & (l < 74); return np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.MinFilter(3))) > 0
A = {}
def act(n):
    if n not in A: A[n] = (json.load(open(f'{S}/act/{n}.json')), Image.open(f'{S}/act/{n}.png').convert('RGBA'))
    return A[n]
def lattice(ix, iy, s): v = np.sin(ix * 127.1 + iy * 311.7 + s * 74.7) * 43758.5453; return v - np.floor(v)
def noise(x, y, s):
    ix, iy = np.floor(x), np.floor(y); u, v = x - ix, y - iy; u, v = u * u * u * (u * (u * 6 - 15) + 10), v * v * v * (v * (v * 6 - 15) + 10)
    return (lattice(ix, iy, s) * (1 - u) + lattice(ix + 1, iy, s) * u) * (1 - v) + (lattice(ix, iy + 1, s) * (1 - u) + lattice(ix + 1, iy + 1, s) * u) * v
def fbm(x, y, s, n=4): return sum(noise(x * 2 ** i, y * 2 ** i, s + i * 9) / 2 ** (i + 1) for i in range(n)) / (1 - 0.5 ** n)
def _lies(n):
    oy = 115 if n == 'north' else 0; a = HALL[n]; t = Image.new('L', (a.shape[1], a.shape[0] + 200), 0); ImageDraw.Draw(t).polygon([(x, y + oy) for x, y in [(150, 290), (240, 238), (360, 196), (1400, 150), (1400, 700), (400, 700), (330, 470), (260, 380), (150, 330)]], fill=255); return np.asarray(t.filter(ImageFilter.BoxBlur(13))).astype(np.float32) / 255
LIES = {n: _lies(n) for n in HALL}
FRONT = {n: _front(n) for n in HALL}
PAD = 140   # floor rows below the picture, whose fog still stands up into it
yy, xx = np.mgrid[0:H + PAD, 0:W].astype(np.float32)
class Panel:
    """One moment, in the game's own dots. `at`: which floor point of its clearing (from its middle) is the picture's middle."""
    def __init__(p, at=(0, 0), hall='mid', seed=1, deep=19, amb=0.78, tint=(0.8, 0.98, 1.42), thick=1.0, flow=0.0, step=None, ramp=None):
        p.R = random.Random(seed); g = HALL[hall]; hh, ww, _ = g.shape; x0, y0 = ww // 2 + at[0] - W // 2, hh // 2 + at[1] - H // 2 + (115 if hall == 'north' else 0)
        p.x0, p.y0 = x0, y0; yi = np.clip(np.arange(H) + y0, 0, hh - 1); xi = np.clip(np.arange(W) + x0, 0, ww - 1); p.bg = g[yi][:, xi].copy(); p.trees = FRONT[hall][yi][:, xi]
        lum = p.bg.mean(-1, keepdims=True); p.bg = (p.bg * 0.72 + lum * 0.28) * amb * np.array(tint, np.float32); p.bare = p.bg.copy(); p.sky = None; p.front_on = True
        p.ramp = RAMP if ramp is None else np.array(ramp, np.float32); p.step = step; p.items = []; p.over = []; p.stone = hall == 'mid'; p.soft = False; p.glow = []
        X, Y = xx + x0, (yy + y0) * 2.1   # (the floor's own lengths: it is seen from above, aslant)
        wx, wy = 60 * (fbm(X / 150, Y / 150, 3) - 0.5), 46 * (fbm(X / 130, Y / 130, 17) - 0.5); s, c = math.sin(flow), math.cos(flow); U, V = (X + wx) * c + (Y + wy) * s, -(X + wx) * s + (Y + wy) * c
        big = fbm(U / 118, V / 46, 5 + seed, 3); fine = fbm(U / 34, V / 11, 31 + seed, 3)
        p.h = deep * np.clip(0.02 + thick * (1.95 * big - 0.42) + 0.5 * (fine - 0.5), 0, 1.3)
        p.fine = fine; p.deep = deep
        # (it lies over the clearing and goes a little way in under the trees)
        lie = np.ones_like(p.h); rim = 208 - y0 + (115 if hall == 'north' else 0) + 8 * np.sin((xx + x0) / 37); lie *= np.clip((yy - rim + 16) / 34, 0, 1); lie *= np.clip(LIES[hall][np.clip(np.arange(H + PAD) + y0, 0, hh + 199)][:, xi] * 1.6 - 0.3, 0, 1); p.h *= lie
        q = 1.16 - 0.42 * np.hypot((xx - W * 0.36) / W, (yy - H * 0.38) / H * 1.1) + 0.3 * (big - 0.5) + 0.1 * (fine - 0.5); p.moon = np.floor(np.clip(q, 0.72, 1.22) * 14) / 14
    # --- what the fog does
    def torn(p, d, soft): return np.clip(d / soft + 0.7 * (p.fine - 0.5), 0, 1)
    def lane(p, a, b, w, k=1.0, soft=9):
        """Cut open from a to b."""
        dx, dy = b[0] - a[0], (b[1] - a[1]) * 2.1; L = math.hypot(dx, dy) or 1; u = np.clip(((xx - a[0]) * dx + (yy - a[1]) * 2.1 * dy) / L / L, 0, 1); d = np.hypot(xx - a[0] - u * dx, (yy - a[1]) * 2.1 - u * dy); p.h *= 1 - k * (1 - p.torn(d - w * (0.7 + 0.3 * np.sin(np.pi * np.clip(u, 0.06, 0.94)) ** 0.5), soft)); return p
    def round(p, x, y, r, k=1.0, soft=10): d = np.hypot(xx - x, (yy - y) * 2.1); p.h *= 1 - k * (1 - p.torn(d - r, soft)); return p
    def swell(p, x, y, rx, ry, up, turn=0.0):
        """Raised into a hump (something goes under it)."""
        s, c = math.sin(turn), math.cos(turn); u, v = (xx - x) * c + (yy - y) * 2.1 * s, -(xx - x) * s + (yy - y) * 2.1 * c; p.h += up * np.clip(1 - (u / rx) ** 2 - (v / ry) ** 2, 0, 1) ** 0.8 * (0.8 + 0.5 * p.fine); return p
    def wake(p, a, b, w=13, up=12):
        """The wake of what comes under it from a to b: a furrow behind, thrown up to either side, a bow wave before."""
        dx, dy = b[0] - a[0], (b[1] - a[1]) * 2.1; L = math.hypot(dx, dy); u = ((xx - a[0]) * dx + (yy - a[1]) * 2.1 * dy) / L / L; v = ((xx - a[0]) * -dy + (yy - a[1]) * 2.1 * dx) / L; v = v + 11 * (fbm(u * 4, yy * 0, 83, 2) - 0.5); on = (u > 0) & (u < 1); spread = w * (0.35 + 1.9 * (1 - np.clip(u, 0, 1)) ** 0.8)
        d = np.abs(v) / spread; p.h = np.where(on, p.h * np.clip(0.12 + (d - 0.45) * 1.9 + 0.5 * (p.fine - 0.5), 0, 1), p.h); n = fbm(u * 5, np.sign(v) * 3 + yy * 0, 81, 2); p.h += on * up * np.clip(1 - np.abs(d - 1.4) / 0.85, 0, 1) * np.clip(u * 2.2 + 0.2, 0, 1) * (0.55 + 0.9 * n); p.h += up * 0.9 * np.clip(1 - ((u - 1) * L / (w * 2.3)) ** 2 - (v / (w * 1.5)) ** 2, 0, 1); return p
    def wall(p, x, y, r, w, up, near=0.35, back=None):
        """Risen as a wall round a place; toward us only `near` of its height, so that one sees in."""
        d = np.hypot(xx - x, (yy - y) * 2.1); s = np.clip((y - yy) * 2.1 / r, -1, 1); k = np.where(s > -0.15, 1, near + (1 - near) * np.clip((s + 0.75) / 0.6, 0, 1)); t = (d - r) / w
        p.h = np.maximum(p.h, up * k * np.clip(np.where(t < 0, 1 + t * 2.6, 1 - t * 0.33), 0, 1) * (0.66 + 0.6 * fbm(xx / 58 + p.x0, yy / 36, 51, 2))); return p
    def front(p, a, b, w, up, tail=80):
        """A wave: its front the line a to b (it comes toward the right of it), high there and falling off behind."""
        dx, dy = b[0] - a[0], (b[1] - a[1]) * 2.1; L = math.hypot(dx, dy); u = ((xx - a[0]) * dx + (yy - a[1]) * 2.1 * dy) / L; v = ((xx - a[0]) * -dy + (yy - a[1]) * 2.1 * dx) / L + 16 * (fbm(u / 40, yy * 0, 71, 2) - 0.5) + 6 * np.sin(u / 17)
        k = np.where(v > 0, np.clip(1 - v / w, 0, 1), np.clip(1 + v / tail, 0, 1) ** 0.8); p.h = np.maximum(p.h, up * k * (0.55 + 0.75 * fbm(u / 38, v / 60, 61, 3))); return p
    def low(p, y, k): p.h = np.where(yy > y, p.h * k, p.h); return p
    # --- who stands in it: each at his floor row
    def put(p, n, x, y, up=0, alpha=1.0, k=1.0, sub=0, tone=None, clip=None): p.items.append((y, 'act', n, x, up, alpha, k, sub, tone, clip)); return p
    def hero(p, i, x, y, flip=False, up=0, turn=0, sub=0): p.items.append((y, 'hero', i, x, up, flip, turn, sub)); p.glow.append((x, y)); return p
    def draw(p, y, f): p.items.append((y, 'draw', f)); return p
    def top(p, f): p.over.append(f); return p
    def _im(p, it):
        t = Image.new('RGBA', (W, H)); y = it[0]
        if it[1] == 'draw': it[2](ImageDraw.Draw(t), t); return t
        if it[1] == 'act':
            _, _, n, x, up, al, k, sub, tone, clip = it; a, im = act(n); ax, ay = a['ax'], a['ay']
            if k != 1: im = im.resize((round(im.width * k), round(im.height * k)), 0); ax, ay = round(ax * k), round(ay * k)
            if tone: q = np.asarray(im).astype(np.float32).copy(); q[..., :3] = q[..., :3] * (1 - tone[1]) + np.array(tone[0], np.float32) * tone[1]; im = Image.fromarray(q.astype(np.uint8))
            if al < 1: im = im.copy(); im.putalpha(im.split()[3].point(lambda v: round(v * al)))
        else:
            _, _, i, x, up, flip, turn, sub = it; f = HJ['frames'][i]; q = HJ['parts'][f[5]]; im = HS[f[0]].crop((f[1], f[2], f[1] + f[3], f[2] + f[4])); ax, ay = round(q['ax'] * 2), round(q['ay'] * 2)
            if flip: im = im.transpose(Image.FLIP_LEFT_RIGHT); ax = im.width - ax
            if turn: w0, h0 = im.size; im = im.rotate(turn, 0, expand=True); ax += (im.width - w0) // 2; ay += (im.height - h0) // 2
        t.paste(im, (int(x - ax), int(y - ay - up + sub))); return t
    def fog(p):
        """The fog as it stands: laid one on the other in terraces, each with its dark side toward us, its pale top, and along its edge toward the moon a bright rim."""
        n = p.step or max(3, round(p.deep / 7)); top = max(p.h.max(), 1); lev = []; z = 0
        zs = [1.5 + p.deep * 0.95 * i / n for i in range(n)]; gap = zs[1] - zs[0]
        while zs[-1] + gap * 1.15 < top: zs.append(zs[-1] + gap * 1.15)
        return zs
    def bands(p):
        zs = p.fog(); crest = np.asarray(Image.fromarray(p.h.astype(np.float32), 'F').filter(ImageFilter.MaxFilter(3))) if False else np.maximum.reduce([np.roll(p.h, (a, b), (0, 1)) for a in (-5, -2, 0, 2, 5) for b in (-7, -3, 0, 3, 7)]); m = len(p.ramp); R = np.arange(H + PAD)[:, None]; out = []; prev = 0
        for k, z in enumerate(zs):
            on = p.h > z + 1.6 * (p.fine - 0.5); lo = on.copy(); lo[1:, 2:] = on[:-1, :-2]; far = on.copy(); far[3:, 4:] = on[:-3, :-4]
            rim = on & ~lo & ((p.h < p.deep * 1.4) & (crest < p.deep * 1.6) | (z > crest - 4.5)); ok = ((p.h < p.deep * 1.4) & (crest < p.deep * 1.6)) | (z > crest - 4.5); half = on & ~far & ~rim & ok; t = z / max(p.deep, 1); q = min(1.0, t) if len(zs) < 9 else k / (len(zs) - 1); i = 1 + q * (m - 3.2); a = int(i); f = i - a; tone = p.ramp[a] * (1 - f) + p.ramp[min(a + 1, m - 1)] * f; side = tone if p.soft and z > 18 else tone * 0.74 + p.ramp[0] * 0.26 * 0.8
            out.append((z, prev, on, rim, half, tone, side, min(1, 0.5 + 0.17 * k))); prev = z
        return out
    def done(p):
        p.veil = {k: np.floor(((0.5 + 1.15 * fbm(xx / 30 + 1.4 * fbm(xx / 40, yy * 0 + k / 5, 12, 2), yy * 0 + k / 4.2, 77, 4)) if p.soft else (0.8 + 0.55 * fbm(xx / 9 + 3 * np.sin(k / 5), yy * 0 + k / 9, 77, 3))) * 9)[..., None] / 9 for k in range(7, 60)} if p.h.max() > 24 else {}
        if p.stone and 0 < 473 - p.x0 < W: stone(p, 473 - p.x0, 306 - p.y0)
        o = p.bg.copy()
        for x, y in p.glow:
            d = np.hypot((xx[:H] - x) / 46, (yy[:H] - y) / 23); n = np.clip(np.floor((1.05 - d) * 5), 0, 4) / 4; o += n[..., None] * np.array((6, 40, 50), np.float32)
        its = sorted(p.items, key=lambda i: i[0]); wob = 9 * (fbm(xx / 13, yy * 0, 91, 2) - 0.5); rows = [-99] + [i[0] for i in its] + [H + PAD + 99]; B = p.bands()
        for j in range(len(rows) - 1):
            lo, hi = rows[j], rows[j + 1]; R = (yy >= lo + wob) & (yy < hi + wob)
            for z, prev, on, rim, half, tone, side, al in B:
                on, rim, half = on & R, rim & R, half & R
                if not on.any(): continue
                g = p.moon[..., None]
                for s in range(int(prev), int(z)): p.lay(o, on, s, side * g * (1 if s < 22 or p.deep > 30 else p.veil[s // 3]), al)
                p.lay(o, on, int(z), tone * g, al); p.lay(o, half, int(z), (tone * 0.55 + p.ramp[-2] * 0.45) * g, al); p.lay(o, rim, int(z), (p.ramp[-1] * 0.8 + tone * 0.2) * (0.35 + 0.65 * g), min(1, al + 0.25))
            if j < len(its): t = np.asarray(p._im(its[j])).astype(np.float32); a = t[..., 3:] / 255; o = o * (1 - a) + t[..., :3] * a
        if p.front_on: o[p.trees] = p.bare[p.trees] * 0.8
        im = Image.fromarray(np.clip(o, 0, 255).astype(np.uint8)).convert('RGBA')
        for f in p.over: t = Image.new('RGBA', (W, H)); f(ImageDraw.Draw(t), t); im.alpha_composite(t)
        return im.convert('RGB').resize((W * 3, H * 3), 0).resize((round(W * Z), round(H * Z)), Image.Resampling.BOX).crop((0, 0, PW, PH))
    @staticmethod
    def lay(o, m, z, c, a):
        q = m[z:z + H]; o[q] = o[q] * (1 - a) + (c[z:z + H][q] if c.ndim == 3 else c) * a


def star(p, x, y, r=11):
    def f(d, _):
        R = random.Random(int(x * 7 + y))
        for k in range(9): a = k * 0.7 + R.random() * 0.5; q = r * R.uniform(0.6, 1.5); d.polygon([(x + math.cos(a + 0.25) * 3, y + math.sin(a + 0.25) * 3), (x + math.cos(a) * q, y + math.sin(a) * q), (x + math.cos(a - 0.25) * 3, y + math.sin(a - 0.25) * 3)], fill=R.choice([(255, 255, 255), (152, 242, 240), (255, 224, 236)]) + (255,))
    return p.top(f)
def shreds(p, x, y, n, rx, ry, way=(1, 0), seed=3, tones=(3, 4, 5, 6), size=1.0, row=None):
    """Rags of fog torn loose: long, thin, bent, each with its bright upper edge."""
    def f(d, _):
        R = random.Random(seed)
        for _ in range(n):
            a = R.random() * math.tau; q = R.random() ** 0.6; X, Y = x + math.cos(a) * rx * q, y + math.sin(a) * ry * q; L = R.uniform(7, 30) * size; w = R.uniform(1.2, 3.6) * size ** 0.5; b = R.uniform(-0.3, 0.3); up, dn = [], []
            for i in range(9): t = i / 8; s = (t - 0.5) * L; o = b * L * (t - 0.5) ** 2 * 2; k = math.sin(math.pi * t) ** 0.7 * w; up.append((X + way[0] * s - way[1] * (o + k), Y + way[1] * s + way[0] * (o - k))); dn.append((X + way[0] * s - way[1] * (o - k * 0.7), Y + way[1] * s + way[0] * (o + k * 0.7)))
            c = R.choice(tones); d.polygon(up + dn[::-1], fill=tuple(int(v) for v in (p.ramp if p.soft else RAMP)[c]) + (190,)); d.line(up[1:7], fill=tuple(int(v) for v in (p.ramp if p.soft else RAMP)[min(6, c + 1)]) + (255,), width=1)
    return p.top(f) if row is None else p.draw(row, f)
def eye(p, x, y, row, right=True, lid=1.0, k=1.0):
    """One burning eye in the fog: a slanted almond, its fire, its glow; `lid` 0: shut to a slit."""
    def f(d, t):
        s = 1 if right else -1; P = lambda u, v: (x + s * u * k, y + v * k)
        for r, a in ((15, 26), (10, 40), (6.5, 70)): d.ellipse([x - r * k, y - r * 0.7 * k, x + r * k, y + r * 0.7 * k], fill=(150, 30, 40, a if lid > 0.3 else a // 2))
        h = max(0.16, lid)
        d.polygon([P(-7.5, -4 * h), P(-2, -4.2 * h), P(4, -0.8 * h), P(7.5, 2.8), P(2, 3.6 * h + 0.4), P(-4, 1.6 * h)], fill=(26, 8, 20, 255)); d.polygon([P(-6, -2.9 * h), P(-1.6, -3 * h), P(3.4, 0), P(5.8, 2.1), P(1.6, 2.4 * h), P(-3.4, 0.8 * h)], fill=(214, 44, 38, 255))
        if lid > 0.3: d.polygon([P(-4, -2 * h), P(-1, -2 * h), P(2.6, 0.3), P(1.2, 1.6 * h), P(-2.6, 0.2 * h)], fill=(255, 138, 44, 255)); d.polygon([P(-1.6, -1.5 * h), P(0.6, -1), P(1.6, 0.6), P(-0.6, 0.4)], fill=(255, 232, 150, 255))
    return p.draw(row, f)
def smoke(p, x, y, row, n=3, seed=2, big=1.0, way=1):
    """What it breathes: thin ribbons of pale smoke going up, each curling over at its end."""
    def f(d, _):
        R = random.Random(seed)
        for i in range(n):
            a, b, th = x + i * 5 * way * big, y + R.uniform(-2, 2), -math.pi / 2 + R.uniform(-0.3, 0.3); pts = []; m = 46; turn = R.choice([1, 1, -1]) * way; ph = R.random() * 6
            for j in range(m): t = j / m; th += 0.10 * math.cos(j / 5.5 + ph) + turn * 0.34 * max(0, t - 0.55) * 1.6; a += math.cos(th) * 1.5 * big * (1 - 0.45 * t); b += math.sin(th) * 1.5 * big * (1 - 0.45 * t); pts.append((a, b, big * (0.7 + 2.3 * math.sin(math.pi * min(1, t * 1.05)) ** 0.8)))
            t = Image.new('L', (W, H)); e = ImageDraw.Draw(t); t2 = Image.new('L', (W, H)); e2 = ImageDraw.Draw(t2)
            for q, (a2, b2, w) in enumerate(pts): u = q / m; e.ellipse([a2 - w * 0.8, b2 - w * 0.8, a2 + w * 0.8, b2 + w * 0.8], fill=int(190 * (1 - u) ** 0.5)); e2.ellipse([a2 - w * 0.7, b2 - w * 0.8, a2, b2], fill=int(210 * (1 - u) ** 0.6))
            for c, l in ((RAMP[4], t), (RAMP[6], t2)): z = Image.new('RGBA', (W, H), tuple(int(v) for v in c) + (0,)); z.putalpha(l); _.alpha_composite(z)
    return p.draw(row, f) if row is not None else p.top(f)
def swath(p, a, b, bow=22, w=8):
    """A blow of his sword: the cyan sheet of it (the game's own is meant)."""
    def f(d, _):
        nx, ny = b[1] - a[1], a[0] - b[0]; L = math.hypot(nx, ny); m = ((a[0] + b[0]) / 2 + nx / L * bow * 2, (a[1] + b[1]) / 2 + ny / L * bow * 2)
        for c, k in (((30, 168, 192), 1.0), ((152, 242, 240), 0.62), ((240, 255, 255), 0.2)):
            up, dn = [], []
            for i in range(21): t = i / 20; X = a[0] * (1 - t) ** 2 + 2 * m[0] * t * (1 - t) + b[0] * t * t; Y = a[1] * (1 - t) ** 2 + 2 * m[1] * t * (1 - t) + b[1] * t * t; q = w * k * math.sin(math.pi * t ** 1.5) ** 0.8; up.append((X + nx / L * q * 0.3, Y + ny / L * q * 0.3)); dn.append((X - nx / L * q, Y - ny / L * q))
            d.polygon(up + dn[::-1], fill=c + (235,))
    return p.top(f)
def rock(p, x, y, k=1.0):
    """A boulder of flat pieces, the moon on its left, moss on its top."""
    F = [([(-62, 2), (-50, -24), (-20, -16), (-26, 8)], (74, 86, 112)), ([(-50, -24), (-30, -40), (-4, -36), (-20, -16)], (128, 146, 172)), ([(-30, -40), (8, -46), (34, -40), (22, -33), (-4, -36)], (170, 188, 204)), ([(-20, -16), (-4, -36), (22, -33), (18, -8)], (92, 104, 132)), ([(-26, 8), (-20, -16), (18, -8), (14, 12)], (56, 64, 92)), ([(18, -8), (22, -33), (34, -40), (56, -22), (44, -4)], (62, 70, 100)), ([(14, 12), (18, -8), (44, -4), (60, 4), (40, 12)], (38, 42, 70)), ([(56, -22), (44, -4), (60, 4), (66, -4)], (30, 32, 58))]
    M = [([(-34, -39), (-20, -43), (-6, -38), (-14, -31), (-28, -33)], (62, 104, 78)), ([(-28, -41), (-16, -43), (-8, -39), (-18, -38)], (112, 158, 98)), ([(6, -45), (26, -42), (22, -35), (8, -38)], (62, 104, 78)), ([(8, -45), (22, -43), (16, -41)], (112, 158, 98))]
    def f(d, _):
        d.polygon([(x + a * k * 1.03, y + b * k * 1.04) for a, b in [(-63, 3), (-51, -25), (-31, -41), (8, -47), (35, -41), (57, -23), (67, -4), (61, 5), (40, 13), (14, 13), (-26, 9)]], fill=(16, 16, 34, 255))
        for q, c in F + M: d.polygon([(x + a * k, y + b * k) for a, b in q], fill=c + (255,))
        for a, b in [((-20, -16), (-10, -2)), ((-10, -2), (-13, 6)), ((22, -33), (30, -20)), ((-44, -14), (-36, -4))]: d.line([(x + a[0] * k, y + a[1] * k), (x + b[0] * k, y + b[1] * k)], fill=(30, 32, 58, 255))
    return p.draw(y + 6, f)
def stone(p, x, y):
    """Its own standing stone, as it stands in the clearing."""
    g = HALL['mid'][242:310, 456:492]; m = Image.new('L', (36, 68), 0); ImageDraw.Draw(m).polygon([(6, 8), (9, 4), (28, 4), (31, 10), (32, 55), (35, 61), (30, 66), (14, 67), (3, 64), (3, 57), (6, 52)], fill=255)
    im = Image.fromarray(np.clip(g * np.array([0.9, 1.02, 1.36]), 0, 255).astype(np.uint8)).convert('RGBA'); im.putalpha(m); p.stone = False; return p.draw(y, lambda d, t: t.paste(im, (int(x - 18), int(y - 64)), im))
def cloak(p, a, b, row, sag=6):
    """His cloak, pulled tight between its teeth and his shoulder."""
    def f(d, _):
        n = 14; up, dn = [], []
        for i in range(n + 1): t = i / n; X = a[0] + (b[0] - a[0]) * t; Y = a[1] + (b[1] - a[1]) * t + sag * math.sin(math.pi * t); w = 2.5 + 7.5 * t; up.append((X, Y - w + math.sin(i * 1.7) * 0.8)); dn.append((X, Y + w + math.sin(i * 2.1) * 1.4))
        d.polygon(up + dn[::-1], fill=(58, 8, 26, 255)); d.polygon([(x, y + 1) for x, y in up] + [(x, y - 1) for x, y in dn[::-1]], fill=(206, 34, 40, 255)); d.polygon([(x, y + 1) for x, y in up] + [(u[0], (u[1] * 0.62 + v[1] * 0.38)) for u, v in zip(up[::-1], dn[::-1])], fill=(244, 74, 62, 255))
        d.line([((u[0]), u[1] * 0.35 + v[1] * 0.65) for u, v in zip(up, dn)], fill=(120, 16, 34, 255))
    return p.draw(row, f)
DARK = [(16, 14, 34), (26, 24, 54), (40, 40, 78), (58, 60, 104), (84, 90, 140), (128, 138, 186), (206, 214, 240)]

MID_ = [(20, 18, 46), (36, 36, 76), (58, 60, 108), (86, 90, 144), (124, 132, 182), (176, 186, 220), (232, 238, 250)]
def fog():
    a = Panel((-20, -4), seed=1); a.put('nose_side', 235, 172); a.hero(1918, 425, 214)
    b = Panel((-20, -4), seed=1); b.lane((420, 214), (206, 176), 23); b.hero(252, 425, 214); b.put('nose_side', 100, 118)
    c = Panel((-20, -4), seed=1); c.round(290, 188, 84); c.hero(518, 290, 192); c.put('nose_sideL', 442, 122)
    return [('', 'THE FOG', 'It lies knee-deep over the whole clearing, and it is the wolf\'s body. Where there is no fog, the wolf cannot be.', 'Every blow cuts the fog open: a stroke a lane, a whirl a ring, an arrow a long furrow, fire a wide bare patch. Then it slowly closes.', 'large: the fog itself; everything else hangs on it', [(a, 'It walks slowly, its nose to the ground. It is in no hurry.'), (b, 'One stroke: a lane, down to the bare ground.'), (c, 'A whirl: a ring. It walks round it and does not come in.')])]
def snap():
    a = Panel((70, 0), seed=5); a.wake((110, 88), (318, 184), 17, 17); a.hero(1918, 385, 206)
    b = Panel((70, 0), seed=5); b.lane((90, 104), (240, 150), 10, 0.7); b.put('snap_front', 262, 176, up=6); shreds(b, 214, 158, 9, 40, 14, (0.9, 0.42), 4, size=1.4, row=177); b.hero(1414, 384, 204, turn=-16, up=20); star(b, 350, 160, 14)
    c = Panel((70, 0), seed=5); c.lane((400, 206), (270, 186), 18); c.put('yelp_front', 246, 184); c.hero(252, 382, 208); swath(c, (330, 178), (322, 80), 20, 13); star(c, 314, 92, 16)
    d = Panel((70, 0), seed=5); d.lane((400, 206), (250, 180), 40); d.round(236, 186, 88); d.put('tumble_frontL', 232, 190); d.hero(252, 366, 204); star(d, 300, 176, 12)
    return [('1', 'THE SNAP', 'The fog parts and something comes at you under it. Then a head and two paws shoot out, all teeth, and it is fog again. Half of all it does.', 'The wake tells you from where. Hit it on the nose just as it comes out, and it tumbles, whole and solid. On bare ground it cannot slip away.', 'middling: the wake and the tumble are new', [(a, 'No wolf. Only something under the fog.'), (b, 'There it is! And gone again.'), (c, 'On the nose, just as it comes.'), (d, 'Now it is only a wolf.')])]
def eyes():
    N = [(126, 98, 150), (186, 66, 118), (268, 52, 108), (350, 66, 118), (424, 100, 150), (446, 158, 196)]
    def ring(seed):
        p = Panel((-10, 10), seed=seed, amb=0.5, ramp=DARK, deep=19); p.stone = False; p.soft = True; p.round(270, 186, 120, 0.8); p.wall(270, 176, 165, 62, 108, 0.2)
        R = random.Random(seed)
        for _ in range(34):   # (it drifts round, rag over rag)
            t = R.uniform(-2.95, -0.2); r = R.uniform(158, 200); x, y = 270 + math.cos(t) * r, 176 + math.sin(t) * r / 2.1 - R.uniform(18, 92); w = (-math.sin(t), math.cos(t) / 2.1); L = math.hypot(*w) or 1; shreds(p, x, y, 1, 1, 1, (w[0] / L, w[1] / L), R.randrange(999), (2, 2, 3, 3, 4) if R.random() < 0.8 else (4,), R.uniform(1.6, 3.4), 152)
        return p
    a = ring(9); a.hero(1386, 270, 196)
    for i, (x, y, r) in enumerate(N):
        if i != 4: eye(a, x, y, 399, x < 270, [1, 1, .8, 1, 1, .5][i], 1.35)
    b = ring(9); b.hero(1386, 270, 196)
    for i, (x, y, r) in enumerate(N): eye(b, x, y, 399, x < 270, 0.22 if i == 3 else 1, 1.35)
    smoke(b, 338, 84, None, 3, 4, 1.25, -1)
    c = ring(9); c.lane((300, 190), (430, 130), 44); c.round(418, 122, 80, 0.85); c.put('tumble_sideL', 408, 176); c.hero(1344, 262, 196); star(c, 322, 160, 14); shreds(c, 420, 96, 14, 66, 24, (0.8, -0.5), 6, (3, 4, 5), 1.5, 130)
    for i in (0, 1): x, y, r = N[i]; eye(c, x, y, 399, True, 0.4, 1.35)
    return [('2', 'THE RING OF EYES', 'The fog stands up round you like a wall, and it grows dark. Six burning eyes open in it, one after another.', 'Five of them only stare. One blinks and breathes smoke: that one is the wolf. Strike there before it springs.', 'middling: the wall is the same fog, raised; the eyes are its own', [(a, 'One after another they open.'), (b, 'One of them blinks.'), (c, 'Found! It falls out of its own wall.')])]
def howl():
    a = Panel((90, -62), seed=12); a.stone = False; rock(a, 190, 222, 1.08); a.put('howl_side', 184, 230, up=44); a.hero(1918, 430, 240)
    def wave(p, x, up, ramp=MID_): p.ramp = np.array(ramp, np.float32); p.front((x - 190, 330), (x + 250, 54), 26, up, 260)
    b = Panel((20, -14), seed=13); b.stone = False; b.soft = True; wave(b, 206, 112)
    for n, x, y, u in [('rush1', 322, 128, 14), ('rush2', 236, 178, 14), ('rush1', 138, 232, 14)]: b.put(n, x, y, up=u, tone=((250, 251, 255), 0.42))
    b.hero(1918, 452, 226)
    c = Panel((20, -14), seed=14); wave(c, 640, 80); c.low(196, 0.5); c.lane((250, 160), (560, 296), 50, soft=14); stone(c, 250, 168); c.hero(1484, 292, 188)
    for n, x, y, u in [('rush2', 402, 142, 26), ('rush1', 160, 238, 12)]: c.put(n, x, y, up=u, tone=((250, 251, 255), 0.42))
    return [('3', 'THE HOWL', 'It stands on the rock, throws back its head, and the fog comes rolling over the whole clearing as one great wave, with wolves running in it.', 'The wave splits on whatever stands in its way. Get behind the stone or a trunk, or cut yourself a lane and stand in it.', 'large: the wave; the rock is new. It reaches every corner, so it finds whoever keeps away', [(a, 'Everything holds its breath.'), (b, 'The whole clearing comes at him.'), (c, 'Behind the stone it runs past him, left and right.')])]
def carry():
    a = Panel((60, 0), seed=20); a.lane((560, 244), (330, 190), 17); a.put('haul_side', 200, 178); cloak(a, (292, 162), (330, 176), 196); a.hero(1106, 352, 200, turn=38); shreds(a, 450, 216, 7, 60, 12, (0.95, 0.3), 5, size=1.4)
    b = Panel((-330, 4), hall='mid', seed=21, amb=0.42, ramp=DARK); b.lane((600, 236), (330, 186), 18); b.put('haul_side', 214, 176); cloak(b, (306, 160), (346, 172), 194); b.hero(1106, 368, 196, turn=44); shreds(b, 440, 196, 12, 80, 26, (0.97, 0.25), 6, (3, 4, 5), 2.2)
    for x, y, s in [(26, 84, True), (44, 84, False), (76, 58, True), (92, 58, False)]: eye(b, x, y, 400, s, 1, 0.8)
    b.front_on = True
    c = Panel((60, 0), seed=22); c.lane((560, 230), (330, 196), 20); c.round(290, 194, 104); c.put('yelp_side', 214, 186); c.hero(252, 356, 206); swath(c, (304, 176), (272, 60), 20, 13); star(c, 258, 62, 16)
    return [('4', 'IT CARRIES YOU OFF', 'It takes you by the cloak and drags you off through the fog, backwards, faster and faster, toward the dark under the trees.', 'It lets go when you hit it on the muzzle, or when the ground under it is bare. If it gets you in under the trees, that hurts badly.', 'large: nothing in the game drags a hero yet', [(a, 'It has him by the cloak.'), (b, 'Faster. Under the trees others are waiting.'), (c, 'Bare ground, a blow on the muzzle: it lets go.')])]
def fin():
    a = Panel((60, 0), seed=30, deep=37, thick=1.12); a.wake((30, 128), (252, 190), 15, 10); a.put('fin_side', 190, 180, sub=46); smoke(a, 262, 134, None, 2, 5, 0.8, -1); a.hero(1918, 420, 226)
    b = Panel((60, 0), seed=31, deep=37, thick=1.12); b.round(290, 196, 40, 0.6); b.put('snap_front', 262, 190, up=30); shreds(b, 214, 150, 9, 50, 20, (0.9, 0.42), 14, size=1.6, row=191); b.hero(1414, 388, 222, turn=-18, up=36); star(b, 354, 158, 14)
    c = Panel((60, 0), seed=32, deep=37, thick=1.12); c.lane((470, 226), (60, 172), 66); c.put('nose_side', 206, 188); c.hero(252, 372, 212); star(c, 312, 176, 14)
    return [('5', 'THE FOG STANDS CHEST-HIGH', 'Now only its ears, its back and one smoking eye go through it, like a shark\'s fin. The snap comes from deeper down and farther away.', 'A lane you cut is a trench now. To reach you the wolf has to cross it, and there you see all of it.', 'small: the same fog, higher', [(a, 'Two ears and a back, round him and closer.'), (b, 'Up out of the deep.'), (c, 'It has to cross the lane. Now!')])]
def vista(p, base=88):
    """Where one has been standing: the moon, a clear sky, hills behind hills and a river between them, seen over the tops of its own pines."""
    o = np.zeros((H, W, 3), np.float32); t = np.clip(yy[:H] / base, 0, 1); q = np.floor(t * 9 + 0.35 * (fbm(xx[:H] / 60, yy[:H] / 9, 7) - 0.5)) / 9; o[:] = np.array((14, 20, 54), np.float32) * (1 - q[..., None]) + np.array((92, 132, 178), np.float32) * q[..., None]
    im = Image.fromarray(np.clip(o, 0, 255).astype(np.uint8)); d = ImageDraw.Draw(im); R = random.Random(5); mx, my = 372, 40
    for r, c in ((60, (36, 50, 98)), (44, (54, 74, 126)), (32, (84, 110, 162))): d.ellipse([mx - r, my - r, mx + r, my + r], fill=c)
    for _ in range(90):
        x, y = R.randrange(W), int(R.random() ** 1.5 * base * 0.8)
        if math.hypot(x - mx, y - my) > 62: d.point((x, y), fill=R.choice([(150, 176, 220), (220, 232, 255), (255, 255, 255)]))
    for x, y in ((60, 22), (150, 48), (212, 14), (486, 60)): d.line([x - 2, y, x + 2, y], fill=(200, 216, 250)); d.line([x, y - 2, x, y + 2], fill=(200, 216, 250)); d.point((x, y), fill=(255, 255, 255))
    d.ellipse([mx - 21, my - 21, mx + 21, my + 21], fill=(250, 250, 238)); d.ellipse([mx - 21, my - 19, mx + 17, my + 21], fill=(255, 255, 250))
    for a, b, r in ((-7, -6, 5), (6, 3, 4), (-3, 9, 3), (9, -9, 2)): d.ellipse([mx + a - r, my + b - r * 0.8, mx + a + r, my + b + r * 0.8], fill=(214, 218, 220))
    for k, (y0, amp, c, e) in enumerate([(56, 24, (70, 98, 150), (136, 168, 206)), (70, 20, (50, 76, 126), (108, 144, 188)), (84, 15, (34, 56, 98), (80, 118, 160)), (98, 11, (22, 42, 72), (58, 96, 128))]):
        ln = [y0 - amp * (2 * float(fbm(np.float32(x / (95 - 14 * k)), np.float32(k * 7.3), 23, 4)) - 0.7) for x in range(W)]; d.polygon([(0, H)] + list(enumerate(ln)) + [(W, H)], fill=c)
        for x in range(1, W):
            if ln[x] <= ln[x - 1] + 0.05 or x % 3: d.line([x - 1, ln[x - 1], x, ln[x]], fill=e)
            if ln[x] > ln[x - 1] and x % 2 == 0: d.line([x, ln[x] + 2, x + 5, ln[x] + 7 + 5 * float(lattice(x, k, 3))], fill=tuple(int(v * 0.8) for v in c))
        if k == 2: V = lambda l: [(x, y - 24) for x, y in l]; d.polygon(V([(330, 100), (352, 101), (338, 106), (384, 111), (356, 119), (412, 131), (388, 146), (330, 146), (352, 131), (320, 120), (352, 112), (322, 106)]), fill=(150, 186, 220)); d.line(V([(336, 101), (346, 102), (330, 106), (372, 111), (340, 119), (398, 131)]), fill=(236, 246, 255))
    # (its own pines, as high as they stand, their tops against the light)
    far = np.asarray(im).astype(np.float32); mask = np.zeros((H, W), bool); mask[base + 14:] = True
    for i in range(46):
        x = i * 12 + R.randrange(-4, 5); top = base - R.choice([0, 4, 10, 16, 24, 34]) + (12 if 310 < x < 420 else 0); ht = base + 18 - top
        for r in range(ht):
            tier = (r % 8) / 8; wd = 0.6 + (r / ht) * 13 * (0.55 + 0.6 * tier); yq = top + r
            if 0 <= yq < H: mask[yq, max(0, int(x - wd)):max(0, int(x + wd) + 1)] = True
    m = mask[..., None]; up = np.zeros_like(mask); up[1:, 1:] = mask[:-1, :-1]; edge = mask & ~up & (yy[:H] < base + 13); own = p.bg.copy(); out = np.where(m, own, far); out[edge] = np.array((122, 168, 190), np.float32); p.bg = out; p.bare = out.copy(); return p
def gust(p, n, box, seed, way=(0.97, -0.22), tones=(3, 4, 5, 6), size=2.6): return shreds(p, *box[:2], n, *box[2:], way, seed, tones, size)
def end():
    a = Panel((60, -20), seed=40, deep=30, thick=0.9); a.lane((120, 262), (560, 120), 84, soft=30); a.round(300, 200, 90, 0.8, 26); a.put('last_side', 210, 196, k=1, alpha=0.96); a.hero(1386, 424, 222, True); gust(a, 26, (300, 100, 260, 60), 3); gust(a, 12, (420, 190, 110, 30), 4, size=1.6)
    b = Panel((60, -60), seed=41, deep=9, amb=1.0, tint=(0.8, 1.0, 1.32), thick=0.35); b.stone = True; b.h *= 0; vista(b, 88); b.front_on = True; b.put('last_side', 170, 206, alpha=0.8, tone=((206, 218, 244), 0.25)); b.hero(1750, 392, 226); gust(b, 7, (440, 120, 90, 26), 9, size=1.6)
    c = Panel((60, -10), seed=42, deep=9, amb=1.0, tint=(0.8, 1.0, 1.32)); c.h *= 0; c.put('last_front', 236, 178, alpha=0.52, tone=((226, 234, 252), 0.45)); c.hero(1386, 352, 206, True); gust(c, 7, (150, 110, 60, 26), 5, (0.95, -0.3), size=1.5)
    d = Panel((60, -10), seed=43, deep=9, amb=1.0, tint=(0.8, 1.0, 1.32)); d.h *= 0; d.hero(1750, 352, 206); gust(d, 9, (250, 110, 54, 34), 15, (0.9, -0.44), size=1.5)
    for x, y, s in [(238, 122, 1.0)]: eye(d, x, y, 400, True, 0.5, 0.8)
    return [('', 'ITS END', 'The wind blows the fog out of the whole wood, tree by tree, and for the first time you see where you have been standing. The wolf stands in the open.', None, 'middling: the wind and its last look; the view over the valley is one new picture', [(a, 'The first wind in this wood.'), (b, 'The moon. A valley. A clear sky.'), (c, 'Thin as breath, it looks at him.'), (d, 'With the last shred it is gone.')])]
def page(parts, name, no):
    o = Image.new('RGB', (2400, 4200), (236, 235, 240)); d = ImageDraw.Draw(o); d.text((8, 8), 'THE MIST WOLF: ITS FIGHT, DRAWN', font=FN(28), fill=(28, 24, 40)); d.text((610, 17), f'It fights with the fog. Nothing of this is built.  {no} of 2.', font=FN(18, False), fill=(90, 86, 104)); y = 48
    for bar, rows in parts:
        if bar: d.rectangle([0, y, 2400, y + 31], fill=(28, 24, 40)); d.text((8, y + 5), bar[0], font=FN(18), fill=(248, 206, 104)); d.text((26 + d.textlength(bar[0], font=FN(18)), y + 6), bar[1], font=FN(17, False), fill=(226, 222, 234)); y += 37
        for no_, nm, what, trick, cost, ps in rows:
            t = (no_ + '  ' if no_ else '') + nm; d.text((8, y + 2), t, font=FN(20), fill=(168, 28, 80)); x = 8 + d.textlength(t, font=FN(20)) + 18; d.text((x, y + 5), what, font=FN(17), fill=(28, 24, 40)); y += 27
            if x + d.textlength(what, font=FN(17)) > 2390: print('TOO LONG', nm)
            x = 8
            if trick: d.text((x, y), 'What you work out:', font=FN(15), fill=(20, 110, 124)); x += d.textlength('What you work out:', font=FN(15)) + 7; d.text((x, y), trick, font=FN(15, False), fill=(28, 24, 40)); x += d.textlength(trick, font=FN(15, False)) + 34
            d.text((x, y), 'To build:', font=FN(15), fill=(110, 100, 120)); d.text((x + d.textlength('To build:', font=FN(15)) + 7, y), cost, font=FN(15, False), fill=(90, 86, 104)); y += 21
            if x + 80 + d.textlength(cost, font=FN(15, False)) > 2392: print('TOO LONG', nm, 'cost')
            n = len(ps); w = (2384 - 7 * (n - 1)) // n
            for i, (p, cap) in enumerate(ps):
                q = (PW - w) // 2 if n > 3 else 0; q += getattr(p, 'off', 0); X = 8 + i * (w + 7); o.paste(p.done().crop((q, 0, q + w, PH)), (X, y)); f = FN(16 if n < 4 else 15, False); d.text((X + 2, y + PH + 2), cap, font=f, fill=(28, 24, 40))
                if d.textlength(cap, font=f) > w or len(cap.split()) > 13: print('CAPTION', cap)
            y += PH + 26
    o = o.crop((0, 0, 2400, y + 4)); o.save(f'{OUT}/{name}', optimize=True); print(name, o.size)
def shapes():
    N = [('it walks, nose at the ground', [('nose_side', 0, 0)]), ('1 the snap', [('snap_side', 0, 0)]), ('1 struck on the nose', [('yelp_front', 0, 0)]), ('1 whole and solid', [('tumble_sideL', 0, 0)]), ('3 the howl', [('howl_side', 0, 0)]), ('3 the wolves in the wave', [('rush1', 90, -50), ('rush2', 0, 0), ('rush1', -96, 54)]), ('4 it carries you off', [('haul_side', 0, 0), (1106, 156, 22)]), ('5 like a fin', [('fin_side', 0, 0, 58)]), ('its end', [('last_side', 0, 0)]), ('he, at the same size', [(1918, 0, 0)])]
    n = 5; w = 2384 // n; hh = 330; o = Image.new('RGB', (2400, 46 + 2 * (hh + 8)), (236, 235, 240)); d = ImageDraw.Draw(o); d.text((8, 10), 'THE MIST WOLF: ALL OF IT AS BLACK SHAPES', font=FN(21), fill=(28, 24, 40))
    for i, (t, l) in enumerate(N):
        c = Image.new('RGBA', (700, 500))
        for q in l:
            nm, x, yy_ = q[:3]
            if isinstance(nm, int): f = HJ['frames'][nm]; im = HS[f[0]].crop((f[1], f[2], f[1] + f[3], f[2] + f[4])); im = im.rotate(38, 0, expand=True) if nm == 1106 else im; ax, ay = im.width // 2, im.height
            else: a, im = act(nm); ax, ay = a['ax'], a['ay']
            if len(q) > 3: im = im.crop((0, 0, im.width, q[3]))
            z = Image.new('RGBA', c.size); z.paste(im, (int(350 + x - ax), int(330 + yy_ - ay))); c.alpha_composite(z)
        m = c.split()[3].point(lambda v: 255 if v > 150 else 0); m = m.crop(m.getbbox()); k = min((w - 24) / m.width, (hh - 44) / m.height, 1.5); m = m.resize((round(m.width * k), round(m.height * k)), 0); x = 8 + (i % n) * w; y = 44 + (i // n) * (hh + 8)
        d.rectangle([x, y, x + w - 8, y + hh], fill=(196, 192, 206)); o.paste((14, 11, 20), (x + (w - 8 - m.width) // 2, y + hh - 34 - m.height), m); d.text((x + 8, y + hh - 27), t, font=FN(17), fill=(120, 20, 60))
    o.save(f'{OUT}/shapes.png', optimize=True); print('shapes.png', o.size)
if __name__ == '__main__':
    w = sys.argv[3].split(',') if len(sys.argv) > 3 else ['1', '2', 's']
    if '1' in w: page([(None, fog() + snap() + eyes() + howl())], 'fight_drawn.png', 1)
    if '2' in w: page([(None, carry()), (('FROM HALF ITS LIFE', 'The fog rises, and it stays that way.'), fin()), (('THE WIND COMES', 'It is over.'), end())], 'fight_drawn_2.png', 2)
    if 's' in w: shapes()
