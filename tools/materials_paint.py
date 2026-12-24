# ICE, LIGHTNING, VENOM, and STEAM (where fire and ice meet), PAINTED (attack_materials.gd): one byte a dot, which tone of eight, as fire_paint.py. The SHAPE says what it is:
#   ice        hoarfrost: feathers of rime with air between them, one bright edge; slim splinters, each with a lit face and a dark one
#   lightning  a fork, never the same twice, whole and white for a picture, broken in the next, gone; it comes once more, thinner
#   venom      a rope of it, dark with one bright line: it sags, necks and breaks into drops; where they land a small spot hisses
#   steam      a few tongues that rise, lean, roll over and thin out
#   python3 tools/materials_paint.py [ice,lightning,venom,steam] [preview dir]
import os, sys
import numpy as np
from PIL import Image
from paint_kit import HERE, noise, clean, lay, burn_map

def room(w, h, ax, ay):
    return np.meshgrid(np.arange(w) - ax + 0.5, ay - np.arange(h) - 0.5)
def over(p, q):
    p[q > 0] = q[q > 0]
def shard(X, Y, x0, y0, way, long, wide, r, light=-0.6):
    """One splinter: straight, broadest near its foot, two faces and a ridge. `way` in radians, up is pi/2. Its tones, and how far along each dot lies."""
    dx, dy = X - x0, Y - y0; v = (dx * np.cos(way) + dy * np.sin(way)) / max(long, 1); c = dx * np.sin(way) - dy * np.cos(way)
    half = wide * np.where(v < 0.22, 0.62 + v / 0.22 * 0.38, (1 - v) / 0.78); inside = (np.abs(c) <= half) & (v >= 0) & (v <= 1)
    ridge = half * (0.18 if light < 0 else -0.18); lit = (c < ridge) if light < 0 else (c > ridge); q = np.zeros(X.shape, np.uint8)
    q[inside & lit] = 2; q[inside & ~lit] = 5
    q[inside & lit & (v > 0.55)] = 1; q[inside & ~lit & (v < 0.4)] = 6; q[inside & ~lit & (v > 0.72)] = 4
    q[inside & (np.abs(c - ridge) < 0.75)] = 1; q[inside & lit & (v < 0.25)] = 3
    q[inside & (half - np.abs(c) < 1.1) & ~lit] = 7
    return q, v
def broken(X, Y, S, t, r):
    """The same splinters gone to pieces: each cut across in three or four, every piece falling and turning its own way. `t` 0..1."""
    p = np.zeros(X.shape, np.uint8)
    for s in S:
        x0, y0, way, long, wide, light, cuts = s
        for i in range(len(cuts) - 1):
            a, b = cuts[i], cuts[i + 1]; mx, my = x0 + np.cos(way) * long * (a + b) / 2, y0 + np.sin(way) * long * (a + b) / 2
            out = np.cos(way) * (14 + 20 * b) * t + (i % 2 - 0.5) * 12 * t; down = (10 * b + 4) * t - (52 + 30 * a) * t * t
            X2, Y2 = X - out, Y - np.maximum(down, 1.5 - my); turn = (0.9 if (i + int(x0)) % 2 else -0.8) * t * 1.5; cx, cy = X2 - mx, Y2 - my
            X3, Y3 = mx + cx * np.cos(turn) + cy * np.sin(turn), my - cx * np.sin(turn) + cy * np.cos(turn)
            q, v = shard(X3, Y3, x0, y0, way, long, wide * (1 - 0.45 * t), r, light); q[(v < a + 0.02) | (v > b - 0.02)] = 0; q[q == 7] = 5; over(p, q)
    return p
def splinters(w, h, ax, ay, S, times, seed, floor=True):
    """A crown of them through its life: `times` a list of ('grow', k) ('stand',) ('crack', k) ('break', t)."""
    X, Y = room(w, h, ax, ay); r = np.random.default_rng(seed); out = []; N = noise(w, h, 7, 6, seed + 900, 2)
    S = [(*s, 1, [0, *sorted(r.uniform(0.2, 0.85, 2)), 1]) if s[2] < np.pi / 2 else (*s, -1, [0, *sorted(r.uniform(0.2, 0.85, 2)), 1]) for s in S]
    S = [(x, y, a, l, b, li, c) for x, y, a, l, b, li, c in S]; S.sort(key=lambda s: -s[1])
    for what in times:
        p = np.zeros(X.shape, np.uint8)
        if what[0] == 'break': p = broken(X, Y, S, what[1], r)
        else:
            k = what[1] if what[0] == 'grow' else 1
            for x0, y0, way, long, wide, light, cuts in S:
                q, v = shard(X, Y, x0, y0, way, long * k, wide * min(1, 0.5 + k * 0.6), r, light)
                if what[0] == 'grow' and k < 1.02: q[(q > 0) & (q < 7)] = np.where(q[(q > 0) & (q < 7)] > 3, 3, 1)
                if what[0] == 'crack':
                    # (cracks run across it, white, crooked)
                    c = -(X - x0) * np.sin(way) + (Y - y0) * np.cos(way)
                    for j, u in enumerate(cuts[1:-1]):
                        q[(q > 0) & (np.abs(v - u - c / long * (0.5 if j else -0.6) - (N - 0.5) * 0.12) < 0.9 / long * (1 + what[1]))] = 8
                over(p, q)
        if floor and what[0] != 'break': p[(Y < 0) & (p > 0) & (N > 0.62)] = 0
        out.append(clean(p, 5))
    return out

def lies(name, R=88):
    """THE GROUND A WORD LEAVES (attack_pile.gd ground), R dots to its rim, seen flat; whole, and three pictures more of it as it goes. Never a sheet: the floor is seen between."""
    w, h, ax, ay = 2 * R + 4, R + 4, R + 2, R // 2 + 2; X, Y = room(w, h, ax, ay); Y2 = Y * 2; D = np.hypot(X, Y2) / R; out = []; q = np.random.default_rng({'fire': 1, 'ice': 2, 'lightning': 3, 'venom': 4}[name])
    A, B, C = noise(w, h, 7, 4, 800, 2), noise(w, h, 18, 10, 801, 1), noise(w, h, 40, 24, 802, 1); rim = np.clip((1.0 - D) * 5, -1, 1); A2 = noise(w, h, 13, 9, 803, 2)
    # (cells of a crust: how far to the nearest seam)
    pts = np.stack([q.uniform(-95, 95, 95), q.uniform(-95, 95, 95)], 1); d = np.sort(np.stack([np.hypot(X + (B - 0.5) * 9 - x, Y2 + (C - 0.5) * 9 - y) for x, y in pts]), 0); seam = d[1] - d[0]
    ferns = []
    if name == 'ice':
        for i in range(19):
            a, far = i * 2.39996 + q.uniform(-0.3, 0.3), np.sqrt((i + 0.4) / 19) * 76; x0, y0 = np.cos(a) * far, np.sin(a) * far; b0 = q.uniform(0, 2 * np.pi)
            for b, long in ((b0, q.uniform(20, 31)), (b0 + q.uniform(1.6, 2.3), q.uniform(11, 21)), (b0 + q.uniform(3.6, 4.5), q.uniform(9, 19))):
                # (three arms, none like another: no star, no fish's bones)
                ferns.append((x0, y0, b, long, 1.5, far))
                for u in np.arange(0.18, 0.95, 0.2): ferns += [(x0 + np.cos(b) * long * u, y0 + np.sin(b) * long * u, b + s, long * 0.46 * (1.1 - u) * q.uniform(0.35, 1.2), 0.85, far) for s in (-0.8, 0.8)]
    if name == 'lightning':
        f = []
        for a in np.linspace(0, 2 * np.pi, 9, endpoint=False): a += q.uniform(-0.25, 0.25); l = q.uniform(66, 90); f += bolt(q, (np.cos(a) * 5, np.sin(a) * 5), (np.cos(a) * l, np.sin(a) * l), 0.17, 4)
        V = struck(X, Y2, f, 0.62, (4, 5, 6, 7))
    for gone in ((0.38, 0.48, 0.62, 0.78) if name == 'fire' else (0, 0.22, 0.45, 0.7)):
        p = np.zeros((h, w), np.uint8); eat = gone * 1.1
        if name == 'fire':
            on = (A * 0.6 + B * 0.4 - 0.36 + np.minimum(rim, 0.6) * 0.42 - eat * 0.75 > 0) & (rim > 0); p[on & (seam > 1.7)] = 7; p[on & (seam > 1.7) & (seam < 3.6) & (B > 0.52)] = 6
            hot = on & (seam <= 1.7) & (A + gone * 0.5 < 0.62); p[hot] = 6; p[hot & (C > 0.42) & (A < 0.5 - gone * 0.4)] = 5; p[hot & (C > 0.6) & (A < 0.42 - gone * 0.4)] = 3
        elif name == 'ice':
            for x0, y0, b, long, thick, far in ferns:
                if (far / 74) > 1.15 - gone: continue
                dx, dy = X - x0, Y2 - y0; v = dx * np.cos(b) + dy * np.sin(b); c = np.abs(-dx * np.sin(b) + dy * np.cos(b)); k = (v >= 0) & (v <= long * (1 - gone * 0.5)) & (c < thick * (1.25 - 0.6 * v / long)) & (D < 1)
                p[k & (p != 2)] = (2 if thick > 1.2 else 3)
        elif name == 'lightning':
            p = np.where((V > 0) & (D < 1.02) & (C > gone * 0.95 - 0.1), V, 0).astype(np.uint8)
        else:
            # (ground without paving: it runs away from the middle in three thin rivulets, each with a side arm; they dry from their ends. A hand's breadth of it stands where it began)
            for ang, far, lean in ((0.35, 78, 0.5), (2.5, 66, -0.6), (4.45, 84, 0.35)):
                for part, a0, l, w0, k0 in ((0, ang, far, 3.0, 0), (1, ang + lean * 1.5, far * 0.36, 1.9, 0.45)):
                    v = np.linspace(0, 1, 60); wob = np.cumsum(np.sin(v * 9 + ang * 3) * 0.03 + np.sin(v * 23 + ang) * 0.02) * 0.35; ox, oy = (np.cos(ang + wob[int(k0 * 59)]) * far * k0, np.sin(ang + wob[int(k0 * 59)]) * far * k0) if part else (0, 0)
                    xs, ys = ox + np.cos(a0 + wob) * l * v, oy + np.sin(a0 + wob) * l * v; most = 1 - gone * 1.15
                    for i in range(int(59 * max(0.05, most))): p[np.hypot(X - xs[i], (Y2 - ys[i]) * 0.8) < w0 * (1.1 - 0.75 * v[i]) * (0.75 + 0.5 * abs(np.sin(i * 0.4 + ang)))] = 6
            pool = np.hypot(X + 2, Y2) + (B - 0.5) * 7; p[pool < 11 * (1 - gone * 0.6)] = 6; q2 = np.roll(p, 1, 0) == 0; p[(p == 6) & q2] = 7; p[(p == 6) & (np.roll(p, -1, 0) == 0)] = 4
        out.append(clean(p, 5))
    return out, ax, ay, 0

def ice():
    """HOARFROST: little of it, with much air in it (the owner, 23 Dec: "The ice and the poison are too much")."""
    P = {}; r = np.random.default_rng(4)
    life = [('grow', 0.55), ('grow', 1.1), ('stand',), ('stand',), ('stand',), ('stand',), ('crack', 0), ('crack', 1), ('break', 0.35), ('break', 0.8)]
    # what stands for a breath where he passed: one slim crystal, or two
    for k in range(4):
        S = [[(0, 0, 1.45, 24, 3.4)], [(-3, 0, 1.8, 20, 3), (4, -1, 1.1, 13, 2.6)], [(1, 0, 1.6, 17, 3.6), (-5, -1, 2.3, 11, 2.4)], [(0, 0, 1.2, 27, 3)]][k]
        P[f'spike{k}'] = (splinters(34, 36, 17, 31, S, life, 20 + k), 17, 31, 0)
    # at the feet of whoever is struck: three small ones, apart, and he is seen between them
    for k in range(2):
        S = [[(-19, 1, 1.86, 23, 3.8), (4, -3, 1.42, 15, 3.4), (20, 0, 1.2, 27, 3.8)], [(-22, 0, 1.75, 18, 3.4), (-5, -4, 1.95, 13, 3), (17, 1, 1.12, 25, 4)]][k]
        P[f'burst{k}'] = (splinters(76, 42, 38, 34, S, life[:1] + life[1:2] + life, 40 + k), 38, 34, 33)
    # on the floor: a thin star of rime, each ray feathered; it goes from its points inward
    for k in range(2):
        w, h, ax, ay = 104, 54, 52, 27; X, Y = room(w, h, ax, ay); Y2 = Y * 2; q = np.random.default_rng(60 + k); D = np.zeros((h, w)); out = []; rays = []
        for a in np.linspace(0, 2 * np.pi, 7, endpoint=False):
            a += q.uniform(-0.25, 0.25); long = q.uniform(24, 46); rays.append((0, 0, a, long, 1.7))
            for u in (0.36, 0.58, 0.78):
                for s in (-1, 1):
                    if q.random() < 0.8: rays.append((np.cos(a) * long * u, np.sin(a) * long * u, a + s * 0.95, long * (0.36 - 0.28 * u), 1.2))
        for far in (1.0, 0.82, 0.6, 0.38):
            p = np.zeros((h, w), np.uint8)
            for x0, y0, a, long, thick in rays:
                dx, dy = X - x0, Y2 - y0; v = dx * np.cos(a) + dy * np.sin(a); c = np.abs(-dx * np.sin(a) + dy * np.cos(a))
                q2 = (v >= 0) & (v <= long) & (np.hypot(X, Y2) < 47 * far) & (c < thick * (1.15 - 0.7 * v / long)); p[q2] = np.where(thick > 1.5, 2, 3) if far > 0.7 else 3
            out.append(clean(p, 3))
        P[f'star{k}'] = (out, ax, ay, 0)
    P['ground'] = lies('ice')
    # THE SHEET, a band along the blade's end (attack_materials.gd `band`): feathers of frost grown inward from one cold bright edge, and air between them
    w, h = 256, 24; life_, on = np.zeros((h, w)), np.full((h, w), -0.2); U, V = np.meshgrid(np.arange(w) + 0.5, np.arange(h) + 0.5); q = np.random.default_rng(12); at = 0.0
    while at < w - 3:
        long = q.choice([6, 10, 15, 19]) * q.uniform(0.85, 1.1); lean = q.uniform(0.7, 1.5); last = q.uniform(0.55, 0.95); lit = q.random() < 0.35
        stem = [(at, 20.0, -lean, long, 1.0)] + [(at - lean * j, 20.0 - j, s * 1.6 - lean * 0.4, 3.6 * (1 - j / long), 0.6) for j in np.arange(3, long - 2, 3.2) for s in (-1, 1)]
        for x0, y0, sl, l, thick in stem:
            for off in (-w, 0, w):
                d = y0 - V; c = np.abs(U - (x0 + off) - sl * d) / np.hypot(1, sl); put = (d >= -0.5) & (d <= l) & (c < thick * (1.1 - 0.5 * d / max(l, 1)))
                life_[put] = np.maximum(life_[put], (last - 0.3 * (20 - V) / 20)[put]); on[put] = -0.3 if lit else -0.14
        at += q.uniform(5.5, 12)
    N = noise(w, 1, 21, 1, 77, 1)[0]; M = noise(w, 1, 9, 1, 78, 1)[0]
    for x in range(w):
        y = 20 + int(round((M[x] - 0.5) * 3))
        if N[x] > 0.3: life_[y:y + 2, x] = 0.62 + 0.38 * N[x]; on[y:y + 2, x] = -0.44
        if N[x] > 0.72: life_[y + 2:y + 4, x] = 0.6; on[y + 2:y + 4, x] = -0.3
    burn_map(life_, on, 'hoar')
    return P

def bolt(r, a, b, rough, branch, deep=0):
    """A fork from a to b: [(points, how thick)]."""
    p = [np.array(a, float), np.array(b, float)]; d = np.hypot(*(p[1] - p[0])) * rough
    while d > 1.6:
        q = [p[0]]
        for i in range(len(p) - 1):
            m = (p[i] + p[i + 1]) / 2; n = p[i + 1] - p[i]; n = np.array([-n[1], n[0]]) / max(1e-6, np.hypot(*n)); q += [m + n * r.uniform(-d, d), p[i + 1]]
        p = q; d *= 0.52
        if len(p) > 40: break
    out = [(np.array(p), 1.0 if deep == 0 else 0.55 if deep == 1 else 0.35)]
    if deep < 2:
        for _ in range(branch):
            i = r.integers(1, max(2, int(len(p) * 0.75))); w = np.array(b, float) - np.array(a, float); q = r.choice([-1, 1]) * r.uniform(0.4, 1.0); w = np.array([w[0] * np.cos(q) - w[1] * np.sin(q), w[0] * np.sin(q) + w[1] * np.cos(q)]) * r.uniform(0.25, 0.5)
            out += bolt(r, p[i], p[i] + w, rough, max(0, branch - 1), deep + 1)
    return out
def struck(X, Y, forks, thick, tones=(1, 2, 3, 5), gap=None, N=None):
    """The forks drawn: white in the middle, flat steps outward."""
    D = np.full(X.shape, 99.0)
    for p, k in forks:
        for i in range(len(p) - 1):
            a, b = p[i], p[i + 1]; ab = b - a; t = np.clip(((X - a[0]) * ab[0] + (Y - a[1]) * ab[1]) / max(1e-6, ab @ ab), 0, 1)
            D = np.minimum(D, np.hypot(X - a[0] - ab[0] * t, Y - a[1] - ab[1] * t) / (thick * (k * (1 - 0.35 * i / len(p)))))
    q = np.zeros(X.shape, np.uint8)
    for cut, tone in zip((2.6, 1.75, 1.0, 0.55), reversed(tones)): q[D < cut] = tone
    if gap is not None: q[N < gap] = 0
    return q
def lightning():
    P = {}; r = np.random.default_rng(8)
    # (through its life: whole, another, a breath of nothing, once more and thin, bits)
    WAY = [(1.7, None, (1, 1, 2, 3)), (1.35, None, (1, 2, 3, 5)), (0.9, 0.42, (2, 3, 5, 6)), None, (1.1, None, (1, 2, 3, 5)), (0.75, 0.4, (3, 5, 6, 6)), (0.7, 0.62, (5, 6, 6, 6))]
    def play(w, h, ax, ay, make, seed, ways=WAY):
        X, Y = room(w, h, ax, ay); out = []; fk = None
        for i, W in enumerate(ways):
            q = np.random.default_rng(seed + (i if i < 2 else 1 if i == 2 else 5))
            if W is None: out.append(np.zeros(X.shape, np.uint8)); continue
            N = noise(w, h, 12, 12, seed + i, 1); out.append(clean(struck(X, Y, make(q), W[0], W[2], W[1], N), 3))
        return out
    for k in range(5):
        def small(q, k=k):
            a = q.uniform(-0.5, 0.5); return bolt(q, (-16 + q.uniform(-6, 6), q.uniform(0, 5)), (15 + q.uniform(-6, 6), q.uniform(2, 16)), 0.3, 1) + bolt(q, (0, 2), (q.uniform(-10, 10), q.uniform(16, 32)), 0.24, 1)
        P[f'arc{k}'] = (play(60, 48, 30, 40, small, 100 + 10 * k, WAY * 1 + [None] + WAY[1:5]), 30, 40, 24)
    for k in range(2):
        def star(q):
            f = []
            for a in np.linspace(0, 2 * np.pi, 7, endpoint=False):
                a2 = a + q.uniform(-0.3, 0.3); l = q.uniform(42, 66); f += bolt(q, (0, 6), (np.cos(a2) * l, 6 + np.sin(a2) * l * 0.42), 0.2, 2)
            for a in (1.1, 1.55, 2.1): f += bolt(q, (0, 6), (np.cos(a) * 26 + q.uniform(-8, 8), 6 + q.uniform(34, 60)), 0.22, 1)
            return f
        P[f'burst{k}'] = (play(156, 104, 78, 72, star, 300 + 20 * k), 78, 72, 26)
    def sky(q):
        x = q.uniform(-14, 14); f = bolt(q, (x, 204), (0, 4), 0.16, 4)
        for a in np.linspace(0, 2 * np.pi, 6, endpoint=False): f += bolt(q, (0, 5), (np.cos(a + q.uniform(-0.3, 0.3)) * 50, 5 + np.sin(a) * 20), 0.2, 1)
        return f
    P['column'] = (play(150, 214, 75, 196, sky, 400, [(2.6, None, (1, 1, 1, 2)), (2.1, None, (1, 1, 2, 3))] + WAY[1:]), 75, 196, 26)
    P['ground'] = lies('lightning')
    # THE SHEET: filaments that run along the blade's way and fork outward: bare air between them
    w, h = 256, 72; X, Y = np.meshgrid(np.arange(w) + 0.5, np.arange(h) + 0.5); life = np.zeros((h, w)); on = np.zeros((h, w)); q = np.random.default_rng(5)
    def thread(y0, y1, amp, step, seed):
        g = np.random.default_rng(seed); n = int(w / step); ys = y0 + (y1 - y0) * g.random(n) + g.uniform(-amp, amp, n); return [np.array([i * step, ys[i % n]]) for i in range(-1, n + 2)]
    for y0, y1, amp, step, thick, last, seed in [(43, 50, 6, 10, 2.1, 1.0, 1), (22, 33, 7, 14, 1.3, 0.8, 2), (8, 18, 5, 17, 0.9, 0.55, 4)]:
        line = thread(y0, y1, amp, step, seed); f = [(np.array(line), 1.0)]
        for i in range(2, len(line) - 2, 2 if thick > 1.2 else 4):
            s = q.choice([-1, 1], p=[0.35, 0.65]); f += [(b, k * 0.8) for b, k in bolt(q, line[i], line[i] + np.array([-q.uniform(8, 22), s * q.uniform(9, 24)]), 0.25, 1, 1)]
        D = np.full(X.shape, 99.0)
        for off in (-w, 0, w):
            for p, k in f:
                for i in range(len(p) - 1):
                    a, b = p[i] + [off, 0], p[i + 1] + [off, 0]
                    if max(a[0], b[0]) < -9 or min(a[0], b[0]) > w + 9: continue
                    ab = b - a; t = np.clip(((X - a[0]) * ab[0] + (Y - a[1]) * ab[1]) / max(1e-6, ab @ ab), 0, 1); D = np.minimum(D, np.hypot((X - a[0] - ab[0] * t), Y - a[1] - ab[1] * t) / (thick * max(k, 0.55)))
        put = (D < 2.1) & (life < last); life[put] = last * np.where(D[put] < 1.3, 1, 0.85); on[put] = np.where(D[put] < 0.75, -0.46, np.where(D[put] < 1.25, -0.24, 0.36))
    burn_map(life, on, 'forks')
    return P

def rope(X, Y, line, tones=(2, 5, 6)):
    """A thread of venom through `line` [(x, y, half as thick)]: dark, one bright line along its upper side."""
    p = np.zeros(X.shape, np.uint8); D = np.full(X.shape, 9.0); S = np.zeros(X.shape)
    for (ax, ay, r0), (bx, by, r1) in zip(line, line[1:]):
        L = max(1e-6, (bx - ax) ** 2 + (by - ay) ** 2); u = np.clip(((X - ax) * (bx - ax) + (Y - ay) * (by - ay)) / L, 0, 1); r = np.maximum(r0 + (r1 - r0) * u, 0.05)
        ox, oy = X - ax - (bx - ax) * u, Y - ay - (by - ay) * u; d = np.hypot(ox, oy) / r; q = d < D; D[q] = d[q]; S[q] = ((oy * 0.8 - ox * 0.6) / r)[q]
    p[D < 1] = tones[1]; p[(D < 1) & (S < -0.45)] = tones[2]; p[(D < 1) & (S > 0.42) & (S < 0.9)] = tones[0]; return p
def venom():
    """A WHIP: threads and drops, never a sheet or a heap."""
    P = {}
    # where a drop has landed: a small dark spot that hisses: two thin threads of vapour, then it dries from its rim
    for k in range(4):
        w, h, ax, ay = 26, 28, 13, 22; X, Y = room(w, h, ax, ay); q = np.random.default_rng(50 + k); N = noise(w, h, 5, 5, 50 + k, 1); out = []; wide = q.uniform(6, 9)
        for i in range(10):
            t = i / 9; R = wide * min(1, 0.6 + i * 0.3) * (1 - 0.55 * max(0, t - 0.55)); d = np.hypot(X, Y * 2.2) + (N - 0.5) * 6; p = np.zeros(X.shape, np.uint8)
            p[d < R] = 6; p[(d < R) & (d > R - 1.8) & (Y > 0)] = 4
            if 1 <= i <= 7: p[(np.hypot(X - (-5, 4, 0, 5, -3, 2, -5, 3)[i], (Y - (0, 1, -1, 0, 1, -1, 0, 1)[i])) < 1.3) & (d < R)] = 3
            for j, x0 in enumerate((-3, 4)):
                u = (t - 0.1 - 0.12 * j) / 0.6
                if 0 < u < 1:
                    top = 4 + 17 * u; c = np.abs(X - x0 - 2.2 * np.sin(Y * 0.55 + i * 0.9 + j)); p[(c < 0.8) & (Y > top - 9 * (1 - u * 0.6)) & (Y < top) & (Y > 1)] = 3
            out.append(p)
        P[f'spot{k}'] = (out, ax, ay, 0)
    # a drop in the air, three sizes
    for k, r0 in enumerate((1.7, 2.4, 3.2)):
        X, Y = room(9, 9, 4.5, 4.5); d = np.hypot(X, Y); p = np.zeros(X.shape, np.uint8); p[d < r0] = 5; p[(d < r0) & (Y - X < -r0 * 0.5)] = 6; p[(np.hypot(X + r0 * 0.35, Y - r0 * 0.35) < r0 * 0.42)] = 1; P[f'drop{k}'] = ([p], 4, 4, 0)
    # it lands: five or six drops thrown on, each drawing a thread that necks and parts
    for k in range(2):
        w, h, ax, ay = 112, 74, 44, 62; X, Y = room(w, h, ax, ay); q = np.random.default_rng(70 + k); out = []
        T = [(vx * q.uniform(0.85, 1.15), q.uniform(120, 200), q.uniform(1.7, 3.0), q.uniform(8, 24)) for vx in (-52, -14, 26, 62, 96, 124)]
        for i in range(11):
            t = i / 28 + 0.02; p = np.zeros(X.shape, np.uint8)
            for vx, vy, s, y0 in T:
                pt = lambda u: (vx * u, y0 + vy * u - 520 * u * u)
                x, y = pt(t)
                if y < 0: continue
                far = min(t, 0.16) * (1 if t < 0.2 else 0.45); m = [pt(t - far * b) for b in (1, 0.75, 0.5, 0.25, 0)]
                over(p, rope(X, Y, [(*m[j], max(0.5, r)) for j, r in enumerate((s * 0.45, 1.1 - t * 2, 0.8 - t, s * 0.55, s))]))
            out.append(clean(p, 3))
        P[f'burst{k}'] = (out, ax, ay, 30)
    # on whoever has it in him: two or three threads that hang from him, neck and let go
    for k in range(5):
        w, h, ax, ay = 30, 44, 15, 8; X, Y = room(w, h, ax, ay); q = np.random.default_rng(110 + k); out = []
        L = [(x + q.uniform(-1.5, 1.5), q.uniform(-2, 3), (j * 0.37 + q.uniform(0, 0.15)) % 1, q.uniform(15, 27), q.uniform(1.3, 1.9)) for j, x in enumerate((-8, 1, 9)[:2 + k % 2 + (k == 4)])]
        for i in range(12):
            p = np.zeros(X.shape, np.uint8)
            for x, y0, at, long, s in L:
                u = (i / 12 + at) % 1; end = y0 - long * min(1, u / 0.62) ** 1.7;
                if u < 0.62: over(p, rope(X, Y, [(x, y0, s), (x, (y0 + end) / 2, max(0.55, s * (1 - u * 1.1))), (x, end, s * (0.8 + u))]))
                else:
                    fall = end - 60 * (u - 0.62) ** 2 * 2.4; back = y0 - (y0 - end) * max(0, 0.45 - (u - 0.62) * 1.6)
                    if y0 - back > 2: over(p, rope(X, Y, [(x, y0, s * 0.9), (x, back, 0.6)]))
                    over(p, rope(X, Y, [(x, fall + 1.4, 0.7), (x, fall, s * 1.35)]))
            out.append(p)
        P[f'drip{k}'] = (out, ax, ay, 0)
    P['ground'] = lies('venom')
    # THE SHEET, a band: one rope along the outermost path, beads and necks; the necks go first
    w, h = 256, 16; U, V = np.meshgrid(np.arange(w) + 0.5, np.arange(h) + 0.5); q = np.random.default_rng(21); xs = []; at = 0
    while at < w - 9: xs.append((at + q.uniform(0, 4), q.uniform(2.6, 4.3), q.uniform(0.72, 1.0))); at += q.choice([10, 17, 30]) * q.uniform(0.85, 1.2)
    thick = np.full(w, 0.0); last = 0.34 + 0.34 * noise(w, 1, 6, 1, 33, 2)[0]
    for x0, s, l in xs:
        d = np.abs((np.arange(w) - x0 + w / 2) % w - w / 2); b = np.exp(-(d / (s * 1.7)) ** 2); thick = np.maximum(thick, 1.7 + (s - 1.7) * b); last = np.maximum(last, 0.4 + (l - 0.4) * np.clip(1.9 - d / (s * 1.25), 0, 1))
    mid = 8 + 1.6 * np.sin(np.arange(w) / w * 2 * np.pi * 3) + (noise(w, 1, 13, 1, 31, 1)[0] - 0.5) * 2.4; d = (V - mid) / thick; on_ = np.abs(d) < 1
    life = np.where(on_, last, 0); on = np.where(d > 0.62, -0.32, np.where(d < -0.35, 0.33, 0.16)); on = np.where((d > 0.2) & (d <= 0.62), 0.06, on); burn_map(life, on, 'whip')
    return P

def wisp(X, Y, x0, y0, tall, wide, lean, t, k, N):
    """One tongue of steam: it winds up from (x0, y0), leans, rolls outward as it rises and is torn and thinned from its foot up; lighter at its top. `t` 0..1."""
    p = np.zeros(X.shape, np.uint8); n = 9
    for j in range(n):
        v = j / (n - 1); gone = max(0, t - 0.22) * 1.35
        if v < gone * 0.8 - 0.05: continue
        side = np.sin(v * 5.2 + k * 2.1 - t * 4); x = x0 + lean * v ** 1.5 * tall + side * 5.5 * v; y = y0 + v * tall; R = wide * (0.42 + 0.95 * v ** 1.3) * (1 - 0.8 * max(0, v - 0.86) / 0.14)
        # (each a curl open on one side, not a ball)
        d = np.hypot((X - x), (Y - y) * 0.8) / max(R, 0.6); hollow = np.hypot(X - x + side * R * 0.7, (Y - y + R * 0.35)) / max(R, 0.6); q = (d + (N - 0.5) * 1.15 + gone * (0.55 + N * 0.7) < 0.92) & ((hollow > 0.5) | (v < 0.3))
        s = (Y - y) / max(R, 1) * 0.75 - (X - x) / max(R, 1) * 0.6 + v * 0.5; p[q] = 3; p[q & (s > 0.12)] = 2; p[q & (s > 0.72)] = 1; p[q & (s < -0.35)] = 4
    return p
def steam():
    """Where fire and ice meet: three to five tongues that rise, lean and thin out; hero and foe are seen between them."""
    P = {}
    for k in range(4):
        w, h, ax, ay = 40, 62, 16, 58; X, Y = room(w, h, ax, ay); out = []; N = noise(w, 64, 8, 11, 140 + k, 2)
        for i in range(13):
            t = i / 12; out.append(clean(wisp(X, Y, 0, 26 * t ** 1.6, 14 + 34 * t ** 0.6, 5.2, 0.16 + 0.1 * (k % 2), t, k, np.roll(N, i * 3, 0)[:h, :w]), 7))
        P[f'puff{k}'] = (out, ax, ay, 0)
    for k in range(2):
        w, h, ax, ay = 104, 92, 48, 86; X, Y = room(w, h, ax, ay); q = np.random.default_rng(150 + k); out = []; N = noise(w, 96, 20, 16, 170 + k, 2)
        T = [(x + q.uniform(-3, 3), q.uniform(0.8, 1.12) * (1 - 0.3 * abs(x) / 30), q.uniform(4.3, 5.6), q.uniform(0.1, 0.34) + x * 0.004, j * 0.06 % 0.17) for j, x in enumerate((-24, 3, 25))]
        for i in range(15):
            p = np.zeros(X.shape, np.uint8)
            for j, (x, f, wide, lean, at) in enumerate(T):
                t = i / 14 - at
                if 0 <= t: over(p, wisp(X, Y, x, 34 * t ** 1.6, 74 * f * min(1, 0.22 + t ** 0.6), wide, lean, t, j * 1.7 + k, np.roll(N, i * 3 + j * 11, 0)[:h, :w]))
            # (what is hot under it shows for three pictures: short cracks at his feet)
            if i < 4:
                for x, s in ((-16, 1), (2, -1), (18, 1)): p[(np.abs(Y - 1 - s * (X - x) * 0.4 - np.sin(X * 0.9)) < 1.0) & (np.abs(X - x) < 8 - i * 1.6)] = 7
            out.append(clean(p, 6))
        P[f'burst{k}'] = (out, ax, ay, 28)
    # THE SHEET, a band: torn streaks of vapour along the blade's end, a few cracks aglow in them at first
    w, h = 256, 20; A, B = noise(w, h, 9, 4, 191, 2), noise(w, h, 22, 5, 192, 1); V = np.repeat((np.arange(h) + 0.5)[:, None] / h, w, 1); mid = 0.5 + 0.22 * np.sin(np.arange(w) / w * 2 * np.pi * 4)
    f = A - 0.42 - 1.1 * np.abs(V - mid) ** 1.3 + (B - 0.5) * 0.25; life = np.where(f > 0, np.clip(0.4 + f * 2.6, 0, 1), 0); on = np.where(V > mid, -0.36, -0.14) + np.where(f < 0.06, 0.1, 0)
    hot = (np.abs(V - mid - (B - 0.5) * 0.4) < 0.05) & (A > 0.62); on = np.where(hot, 0.4, on); life = np.where(hot, 0.34, life); burn_map(life, on, 'vapour')
    return P

PAL = {'ice': ('#ffffff', '#dff6ff', '#a6dcf8', '#64b0ea', '#3a78cc', '#264c9c', '#172c62', '#f4ffff'),
       'lightning': ('#ffffff', '#fffcd0', '#fff060', '#c8b8ff', '#8a78f0', '#4c44b0', '#1c1438', '#ffffff'),
       'venom': ('#f6ffc4', '#d2ee58', '#a2ce2a', '#6ea01c', '#467416', '#284c12', '#14280e', '#e8ff90'),
       'steam': ('#ffffff', '#e6f0f4', '#c0d2dc', '#90a6b6', '#64788c', '#3e4e64', '#ff9430', '#ffe0a0')}
if __name__ == '__main__':
    want = sys.argv[1].split(',') if len(sys.argv) > 1 else list(PAL)
    for name in want:
        sheet = lay({'ice': ice, 'lightning': lightning, 'venom': venom, 'steam': steam}[name](), name)
        if len(sys.argv) > 2:
            C = np.array([[70, 66, 92]] + [[int(c[i:i + 2], 16) for i in (1, 3, 5)] for c in PAL[name]], np.uint8); Image.fromarray(C[sheet // 25]).save(f'{sys.argv[2]}/p_{name}.png')
