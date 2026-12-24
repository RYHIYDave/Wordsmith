# ICE, LIGHTNING, VENOM, and STEAM (where fire and ice meet), PAINTED (attack_materials.gd): one byte a dot, which tone of eight, as fire_paint.py. The SHAPE says what it is:
#   ice        straight splinters, each with a lit face and a dark one; they are there at once, stand, crack and break
#   lightning  a fork, never the same twice, whole and white for a picture, broken in the next, gone; it comes once more, thinner
#   venom      thick: round lumps and the threads between them; holes open round in it, it hangs and drips
#   steam      splinters that crack, and white vapour rolling off them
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

def ice():
    P = {}
    r = np.random.default_rng(4)
    life = [('grow', 0.55), ('grow', 1.12), ('stand',), ('stand',), ('stand',), ('stand',), ('stand',), ('stand',), ('crack', 0), ('crack', 1), ('break', 0.3), ('break', 0.62), ('break', 0.95)]
    for k in range(5):
        S = [[(0, 0, 1.45, 46, 8)], [(-3, 0, 1.75, 40, 7), (6, -1, 1.1, 25, 6)], [(2, 0, 1.5, 34, 9), (-7, -1, 2.15, 24, 5), (9, -2, 0.8, 17, 5)], [(0, 1, 1.25, 52, 7), (-5, -1, 1.95, 28, 6)], [(-2, 0, 1.62, 28, 8), (6, -1, 1.0, 34, 6), (-9, -1, 2.4, 15, 4)]][k]
        P[f'spike{k}'] = (splinters(64, 64, 32, 58, S, life, 20 + k), 32, 58, 0)
    for k in range(2):
        S = []
        for i, q in enumerate(np.linspace(0.12, np.pi - 0.12, 11)):
            q2 = q + r.uniform(-0.12, 0.12); up = np.sin(q2); S.append((np.cos(q2) * 9, 3 - abs(np.cos(q2)) * 3 + r.uniform(-3, 3), q2, (30 + 30 * up) * r.uniform(0.75, 1.15), r.uniform(5, 8.5)))
        S += [(np.cos(q) * 13, -5 + r.uniform(-2, 1), q, r.uniform(20, 28), r.uniform(5, 7)) for q in (0.35, 1.0, 1.9, 2.75)]
        t = [('grow', 0.5), ('grow', 1.18), ('grow', 1.05), ('stand',), ('stand',), ('stand',), ('stand',), ('crack', 0), ('crack', 1), ('break', 0.16), ('break', 0.36), ('break', 0.6), ('break', 0.86)]
        P[f'burst{k}'] = (splinters(156, 104, 78, 84, S, t, 40 + k), 78, 84, 20)
    S = [(r.uniform(-20, 20) * abs(a), 4 - 8 * abs(a) + r.uniform(-3, 3), np.pi / 2 - a * 0.95, 122 * (1 - 0.62 * abs(a)) * r.uniform(0.85, 1.1), 15 - 7 * abs(a)) for a in (-1, -0.72, -0.5, -0.28, -0.1, 0.14, 0.33, 0.55, 0.78, 1)]
    P['column'] = (splinters(150, 150, 75, 132, S, [('grow', 0.35), ('grow', 0.85), ('grow', 1.12), ('stand',), ('stand',), ('stand',), ('stand',), ('stand',), ('crack', 0), ('crack', 1), ('crack', 2), ('break', 0.14), ('break', 0.32), ('break', 0.55), ('break', 0.8)], 60), 75, 132, 18)
    # what clings to whoever is chilled: a crust of short splinters at one side of him, still
    for k in range(3):
        S = [(r.uniform(-7, 7), 4 + 7 * i, (0.45 if (i + k) % 2 else np.pi - 0.45) + r.uniform(-0.3, 0.5), r.uniform(11, 18), r.uniform(3.5, 5)) for i in range(4)]
        f = splinters(48, 48, 24, 40, S, [('stand',)], 70 + k, False); P[f'crust{k}'] = (f, 24, 40, 0)
    # THE SHEET: splinters side by side, each one flat tone or two, each with its own point past the blade's tip; they go one by one, whole
    w, h = 256, 72; u, v = np.meshgrid(np.arange(w) / w, (np.arange(h) + 0.5) / h * 1.4); lifes = np.zeros((h, w)); on = np.zeros((h, w)); at0 = 0.0; r = np.random.default_rng(12); prev = 0
    while at0 < 1:
        wide = r.choice([0.07, 0.11, 0.15, 0.2]) * r.uniform(0.9, 1.15); lean = r.uniform(0.1, 0.22); top = r.uniform(0.92, 1.38); foot = r.uniform(0.02, 0.34); last = r.uniform(0.6, 1.0)
        for off in (-1, 0, 1):
            c = u - at0 - off - (v - 0.6) * lean; x = c / wide
            half = np.where(v > top - 0.64, np.clip((top - v) / 0.64, 0, 1) ** 0.85, 1) * np.where(v < foot + 0.2, np.clip((v - foot) / 0.2, 0, 1), 1) * 0.62
            q = np.abs(x) < half; ridge = 0.1 - 0.2 * (v - 0.5); face = np.where(x < ridge, -0.3, 0.16); face = np.where(np.abs(x - ridge) < 0.012 / wide, -0.46, face); face = np.where((half - np.abs(x)) * wide < 0.0045, 0.34, face); face = np.where((v < 0.5) & (x > ridge), 0.24, face)
            face = np.where((v > top - 0.3) & (x < ridge), -0.44, face)
            # (cracked across: its two ends do not go at the same moment)
            cut = 0.45 + 0.3 * np.sin(at0 * 40); part = last - 0.14 * (v < cut + x * 0.1)
            lifes = np.where(q, part, lifes); on = np.where(q, face, on)
        at0 += wide * r.uniform(0.72, 1.0)
    burn_map(lifes, on, 'splinters')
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

def lump(d, round_=6.5):
    """Something thick and wet, by how deep each dot lies in it (dots): round at its edge, lit from up left, dark where it is deep, one hard glint, a lit rim below where light comes through."""
    k = np.clip(d / round_, 0, 1); H = np.sqrt(np.clip(1 - (1 - k) ** 2, 0, 1)) * round_; H = np.pad(H, 1); H = (H[1:-1, 1:-1] * 2 + H[:-2, 1:-1] + H[2:, 1:-1] + H[1:-1, :-2] + H[1:-1, 2:]) / 6
    gy, gx = np.gradient(H); n = np.sqrt(gx * gx + gy * gy + 1); L = (gx * 0.5 + gy * 0.62 + 0.6) / n; p = np.zeros(d.shape, np.uint8); q = d > 0
    p[q] = 4; p[q & (L > 0.7)] = 3; p[q & (L > 0.86)] = 2; p[q & (L < 0.42)] = 5; p[q & (L < 0.1)] = 6; p[q & (d > round_)] = 4; p[q & (d > round_ * 1.7)] = 5
    p[q & (d < 1.1)] = 6; p[q & (L < 0.12) & (d > 1.1) & (d < 2.3)] = 3; p[q & (L > 0.975) & (d < round_ * 0.75)] = 1; return p
def field(X, Y, balls, threads):
    """Round lumps that run together, and threads between them: how deep each dot lies (dots, about)."""
    f = np.zeros(X.shape)
    for x, y, r in balls:
        if r > 0.4: f += np.exp(-((X - x) ** 2 + (Y - y) ** 2) / (r * r) * 1.1) * 1.65
    d = np.where(f > 1e-9, (f - 0.55) * 7, -9)
    for (x0, y0), (x1, y1), r, sag in threads:
        if r < 0.35: continue
        n = 14; t = np.linspace(0, 1, n); xs = x0 + (x1 - x0) * t; ys = y0 + (y1 - y0) * t - sag * 4 * t * (1 - t)
        for i in range(n - 1):
            ax, ay, bx, by = xs[i], ys[i], xs[i + 1], ys[i + 1]; L = max(1e-6, (bx - ax) ** 2 + (by - ay) ** 2); u = np.clip(((X - ax) * (bx - ax) + (Y - ay) * (by - ay)) / L, 0, 1)
            # (thin in its middle, as what is drawn out is)
            thin = r * (0.55 + 0.9 * abs((i + 0.5) / (n - 1) - 0.5) * 2); d = np.maximum(d, thin - np.hypot(X - ax - (bx - ax) * u, Y - ay - (by - ay) * u))
    return d
def thick(X, Y, balls, threads):
    return clean(lump(field(X, Y, balls, threads)), 4)
def venom():
    P = {}; r = np.random.default_rng(3)
    # what stands on the floor: a puddle, a bubble that swells in it, stretches, bursts and leaves its rim
    for k in range(5):
        w, h, ax, ay = 56, 52, 28, 42; X, Y = room(w, h, ax, ay); q = np.random.default_rng(50 + k); B = [(q.uniform(-14, 14), q.uniform(-3, 3), q.uniform(4, 7)) for _ in range(5)]; out = []
        bx, size = q.uniform(-5, 5), q.uniform(8, 12)
        for i in range(14):
            t = i / 13; g = min(1, i / 2) * (1 if i < 11 else 1 - (i - 10) / 4); balls = [(x, y * 0.6, s * g) for x, y, s in B]; Yp = Y * 1.7
            d = field(X, Yp, balls, []); p = thick(X, Yp, balls, [])
            for t0, x, s in ((0.12, bx, size), (0.5, bx - 11, size * 0.6)):
                u = (t - t0) / 0.36
                if 0 < u < 1:
                    R = s * min(1, u * 1.5) ** 0.6; c = np.hypot(X - x, (Y - R * 0.75) * (1 - 0.25 * max(0, u - 0.7)))
                    skin = (c < R) & (Y > -1); p[skin] = np.where(c[skin] > R - 1.4, 3, 5); p[skin & (c < R - 1.4) & (X - x < 0) & (Y > R * 0.9)] = 3; p[skin & (np.hypot(X - x + R * 0.4, Y - R * 1.15) < 1.6)] = 1
                elif 1 <= u < 1.5:
                    c = np.hypot(X - x, (Y - s * 0.3) * 1.6); p[(np.abs(c - s * (0.8 + (u - 1))) < 1.1) & (noise(w, h, 9, 9, 60 + k, 1) > 0.45)] = 2
            out.append(p)
        P[f'puddle{k}'] = (out, ax, ay, 0)
    # it lands: a crown of lumps thrown up, each drawing a thread after it; they fall in bows, the threads part, drops lie
    for k in range(2):
        w, h, ax, ay = 156, 112, 78, 90; X, Y = room(w, h, ax, ay); q = np.random.default_rng(70 + k); out = []
        T = [(q.uniform(-0.12, 0.12) + a, q.uniform(0.6, 1.2), q.uniform(3.4, 6)) for a in np.linspace(-1, 1, 11)]
        for i in range(14):
            t = i / 13 * 1.0; balls, th = [], []; core = 6.5 * max(0, 1 - t * 1.3)
            balls += [(0, 3, core), (-15, 0, core * 0.8), (16, 0, core * 0.75), (-30, -1, core * 0.6), (32, -1, core * 0.6)]
            for a, f, s in T:
                t2 = t + 0.05; x = a * 72 * f * t2 ** 0.5; y = 3 + (235 * f * (1 - 0.4 * abs(a))) * t2 - 290 * t2 * t2; land = y < 0
                R = s * (1 if not land else max(0, 1.4 - (t - 0.5) * 1.6)); balls.append((x, max(y, -2 + 3 * a), R * min(1, 0.6 + i * 0.3)))
                if not land: th.append(((a * 36, 0), (x, y), max(0, 4.4 - t * 8), 6 * t))
            out.append(thick(X, Y, balls, th))
        P[f'burst{k}'] = (out, ax, ay, 22)
    w, h, ax, ay = 130, 170, 65, 150; X, Y = room(w, h, ax, ay); q = np.random.default_rng(90); out = []; T = [(a, q.uniform(0.7, 1.1), q.uniform(6, 11), q.uniform(0, 0.12)) for a in np.linspace(-1, 1, 13)]
    for i in range(17):
        t = i / 16; balls, th = [(0, 4, 13 * min(1, 0.5 + i * 0.3) * max(0, 1 - t)), (-17, 0, 11 * max(0, 1 - t)), (18, 0, 10 * max(0, 1 - t))], []
        for a, f, s, wait in T:
            u = max(0, t - wait); x = a * 58 * f * u ** 0.9; y = 3 + 430 * f * (1 - 0.5 * abs(a)) * u - 520 * u * u
            if y > 0: balls += [(x, y, s * 0.8 * min(1, 0.4 + i * 0.3))]; th.append(((a * 26, 3), (x, y), max(0, 6 - u * 10.5), 10 * u))
            elif u < 0.95: balls.append((x, 2 * a, s * max(0, 1.2 - u)))
        out.append(thick(X, Y, balls, th))
    P['column'] = (out, ax, ay, 20)
    # on whoever has it in him: a lump that sits on him and lets threads down
    for k in range(5):
        w, h, ax, ay = 34, 56, 17, 14; X, Y = room(w, h, ax, ay); q = np.random.default_rng(110 + k); out = []; L = [(x + q.uniform(-1.5, 1.5), q.uniform(0, 1), q.uniform(18, 36), q.uniform(1.5, 2.3)) for x in (-9, -3, 3, 9)]
        for i in range(12):
            t = i / 12; balls = [(-9, 3, 3.6), (-3, 5, 3.8), (3, 4, 3.6), (9, 2, 3.4)]; th = [((-10, 3), (10, 3), 2.6, 0)]
            for x, at, long, s in L:
                u = (t + at) % 1; y = -long * u ** 1.6; balls.append((x, y - 1, s * 1.7)); th.append(((x, 1), (x, y), s * (1.25 - u) if u < 0.8 else 0, 0))
            out.append(thick(X, Y, balls, th))
        P[f'drip{k}'] = (out, ax, ay, 0)
    # THE SHEET: one thick skin; round holes open in it and grow, until there are only threads between them, and lumps where the threads meet
    w, h = 256, 72; u, v = np.meshgrid(np.arange(w) + 0.5, (np.arange(h) + 0.5)); q = np.random.default_rng(21); pts = [(q.uniform(0, w), q.uniform(2, h + 6), q.uniform(-5, 6)) for _ in range(44)]
    d = np.sort(np.stack([np.hypot(((u - x + w / 2) % w) - w / 2, (v - y) * 1.15) + s for x, y, s in pts]), 0); seam = d[1] - d[0]; joint = d[2] - d[0]
    life = 0.3 + d[0] / 44 + 0.5 * np.exp(-seam / 2.6) + 0.35 * np.exp(-joint / 4.5); V = v / h * 1.4
    fringe = 1.0 + 0.3 * np.clip(noise(w, h, 13, 1, 31, 1) - 0.35, 0, 1) + 0.08 * np.sin(u / w * 2 * np.pi * 9); life = np.where(V > 1, np.minimum(life, 0.95) * np.clip((fringe - V) * 14, 0, 1), life); life = np.where(V < 0.22, life * (0.3 + V * 3), life)
    gy, gx = np.gradient(np.clip(d[0], 0, 20)); on = 0.02 - 0.26 * np.exp(-((V - 0.86 - 0.05 * np.sin(u / w * 2 * np.pi * 5)) / 0.05) ** 2) + 0.2 * (V < 0.5) + np.where(gy + gx * 0.4 < -0.55, -0.16, np.where(gy > 0.5, 0.12, 0))
    burn_map(life, on, 'skin')
    return P

def puffs(X, Y, balls, N, eat):
    """Vapour: round billows one before the other, each of many small ones, lit from above; it is eaten away from its edges in."""
    p = np.zeros(X.shape, np.uint8)
    for x, y, R in balls:
        k = int(abs(x) * 7 + R * 3) % 7
        for j in range(6):
            a = j * 1.9 + k; far = 0.0 if j == 5 else 0.62; x1, y1, R1 = x + np.cos(a) * R * far, y + np.sin(a) * R * far * 0.8, R * (0.72 if j == 5 else 0.42 + 0.06 * ((j + k) % 3))
            c = np.hypot(X - x1, Y - y1) / max(R1, 0.5) + (N - 0.5) * 0.55 + eat * 1.1; q = c < 1; s = (Y - y1) / max(R1, 1) * 0.8 - (X - x1) / max(R1, 1) * 0.5
            p[q] = 3; p[q & (s > 0.05)] = 2; p[q & (s > 0.5)] = 1; p[q & (s < -0.4)] = 4; p[q & (s < -0.75)] = 5
    return p
def steam():
    P = {}; r = np.random.default_rng(6)
    for k in range(5):
        w, h, ax, ay = 60, 76, 30, 68; X, Y = room(w, h, ax, ay); q = np.random.default_rng(130 + k); T = [(q.uniform(-9, 9), q.uniform(-0.25, 0.2), q.uniform(7, 11), q.uniform(-0.2, 0.2)) for _ in range(5)]; out = []
        for i in range(14):
            t = i / 13; N = noise(w, h, 6, 7, 140 + k, 2); N = np.roll(N, -int(i * 3), 0); balls = []
            for x, at, R, way in T:
                u = t - at
                if 0 < u < 1: balls.append((x + way * 60 * u, 4 + 58 * u ** 0.8, R * (0.5 + 0.9 * u)))
            out.append(clean(puffs(X, Y, sorted(balls, key=lambda b: -b[1]), N, max(0, t - 0.35) * 1.5), 8))
        P[f'puff{k}'] = (out, ax, ay, 0)
    for k in range(2):
        w, h, ax, ay = 160, 124, 80, 100; X, Y = room(w, h, ax, ay); q = np.random.default_rng(150 + k); out = []
        S = [(np.cos(a) * 9, 2 + q.uniform(-3, 3), a, (28 + 24 * np.sin(a)) * q.uniform(0.8, 1.1), q.uniform(5, 8)) for a in np.linspace(0.2, np.pi - 0.2, 9)]
        ic = splinters(w, h, ax, ay, S, [('grow', 0.7), ('grow', 1.1), ('crack', 1), ('crack', 2), ('break', 0.14), ('break', 0.3), ('break', 0.5), ('break', 0.72), ('break', 0.95)], 160 + k)
        T = [(a, q.uniform(0.7, 1.1), q.uniform(11, 18), q.uniform(0.06, 0.22)) for a in np.linspace(-1, 1, 15)]
        for i in range(17):
            t = i / 16; N = np.roll(noise(w, h, 9, 7, 170 + k, 2), -int(i * 3), 0); p = np.zeros(X.shape, np.uint8); balls = []
            for a, f, R, at in T:
                u = t - at
                if u > 0: balls.append((a * 56 * f * u ** 0.55, 3 + 78 * f * (1 - 0.55 * abs(a)) * u ** 0.75, R * (0.45 + 0.8 * u)))
            back = sorted(balls, key=lambda b: -b[1]); over(p, puffs(X, Y, back[::2], N, max(0, t - 0.4) * 1.45))
            if i < len(ic):
                q2 = ic[i].copy(); q2[q2 == 8] = 7; over(p, q2)
            over(p, puffs(X, Y, back[1::2], N, max(0, t - 0.36) * 1.5)); out.append(clean(p, 9))
        P[f'burst{k}'] = (out, ax, ay, 22)
    P['column'] = P['burst0']
    # THE SHEET: ice's splinters, glowing in their cracks, gone early; vapour in the rents
    im = np.asarray(Image.open(os.path.join(HERE, 'splinters.png'))).astype(float) / 255; w, h = 256, 72; X, Y = np.meshgrid(np.arange(w) + 0.5, h - np.arange(h) - 0.5); q = np.random.default_rng(190)
    gy, gx = np.gradient(im[..., 1]); crack = (np.abs(gx) + np.abs(gy)) > 0.07; shard_ = im[..., 0] > 0; life = np.where(shard_, 0.26 + 0.2 * im[..., 0], 0); on = np.where(crack & shard_, 0.4, im[..., 1] - 0.62)
    p = np.zeros((h, w), np.uint8); N = noise(w, h, 12, 4, 191, 2); last = np.zeros((h, w))
    for x, y, R in sorted([(q.uniform(0, w), q.uniform(14, 62), q.uniform(9, 17)) for _ in range(26)], key=lambda b: -b[1]):
        for off in (-w, 0, w):
            one = puffs(X, Y, [(x + off, y, R)], N, 0); over(p, one); last[one > 0] = q.uniform(0.62, 1.0)
    # (the billows lie between the splinters first, and are all that is left of them)
    first = (p > 0) & (N > 0.52); keep = (p > 0); tone = (p.astype(float) - 3) * 0.13; on = np.where(first | ~shard_, tone - 0.08, on); life = np.where(keep & (first | ~shard_), last, life); burn_map(life, on, 'vapour')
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
