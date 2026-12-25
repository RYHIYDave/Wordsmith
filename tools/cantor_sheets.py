# SAND THROWN BY A SOUND IS A SHEET (tools/bake_cantor_sand.py): a torn flat fan that leans the way it is thrown, dark and heavy at its foot, thin and pale at its tips, in a few
# flat pieces of tone with clean edges; grains only at the very end of it. Up in a tenth of a second, a blink of standing, and it falls back as a low ring.
import math, random
import numpy as np
from PIL import Image, ImageDraw
SAND = [(74, 44, 44), (112, 68, 54), (150, 96, 68), (184, 126, 88), (212, 158, 112), (236, 192, 144), (252, 226, 184)]
W, H, X, Y = 260, 220, 130, 180
def noise(R, n): a = [R.uniform(-1, 1) for _ in range(n + 1)]; return lambda x: (lambda i, f: a[i] * (1 - f) + a[i + 1] * f)(min(n - 1, int(max(0, min(0.9999, x)) * n)), (lambda q: q * q * (3 - 2 * q))((max(0, min(0.9999, x)) * n) % 1))
def tongues(R, n, deep=0.62):
    """The torn upper edge: `n` tongues, each its own length and breadth, a slit between two."""
    cut = [0.0]; [cut.append(cut[-1] + R.uniform(0.7, 1.4)) for _ in range(n)]; cut = [c / cut[-1] for c in cut]; mid = (n - 1) / 2 + R.uniform(-0.6, 0.6)
    T = [(cut[i], cut[i + 1], 1.0 - 0.2 * abs(i - mid) - R.uniform(0, 0.2), R.choice((R.uniform(0.12, 0.3), R.uniform(0.7, 0.88))), min(0.95, R.uniform(deep, deep + 0.22))) for i in range(n)]
    def edge(u):
        for a, b, top, peak, root in T:
            if u <= b or b == 1.0:
                q = (u - a) / (b - a); r = q / peak if q < peak else (1 - q) / (1 - peak); return root * top + (top - root * top) * max(0.0, r) ** 0.85
        return 0.5
    return edge
def sheet(im, seed, tall, foot, fan, lean, curl, low=0.0, slide=0.0, thick=1.0, n=4, deep=0.62):
    """`lean`: which way on the picture and how far (-1 to 1); `curl`: how far its tips have bowed over; `low`: how much of its foot has left the ground; `slide`: its edge moves along."""
    R = random.Random(seed); D = ImageDraw.Draw(im); edge = tongues(R, n, deep); n1, n2, n3 = noise(R, 5), noise(R, 6), noise(R, 4); folds = sorted(R.uniform(0.08, 0.92) for _ in range(3)); C, V = 64, 40
    def at(u, v):
        e = edge((u + slide) % 1.0 if slide else u) * tall; s = 2 * u - 1; x = s * (foot + fan * v ** 0.8) + lean * tall * (0.3 * v + 0.62 * v * v) + 2 * n3(v); y = -e * (v * 1.12 - 0.12 * v * v) + curl * e * v ** 2.6 + abs(lean) * 0 + 0.24 * foot * (1 - s * s) * (1 - v); return X + x, Y + y
    for j in range(V):
        for i in range(C):
            u, v = (i + 0.5) / C, (j + 0.5) / V
            if v < low * (0.8 + 0.5 * n2(u)): continue
            # (four flat pieces from the foot to the tips, their borders running up and down with the sheet's folds)
            q = v + 0.13 * n1(u) + 0.05 * n2(u); t = 1 if q < 0.13 * thick else 2 if q < 0.32 * thick else 3 if q < 0.55 else 4 if q < 0.78 else 5 if q < 0.93 else 6
            for k, f in enumerate(folds):
                w = 0.055 * (0.5 + v)
                if abs(u - f - 0.05 * lean * v) < w and v < 0.86: t += 1 if (k % 2 == 0) == (u < f) else -1
            t = max(1, min(6, t)); D.polygon([at(i / C, j / V), at((i + 1) / C, j / V), at((i + 1) / C, (j + 1) / V), at(i / C, (j + 1) / V)], fill=SAND[t] + (255,))
    return at, R
def grains(im, at, R, k, far, big=2):
    D = ImageDraw.Draw(im)
    for _ in range(k):
        x, y = at(R.random(), 1.0); a, b = at(0.5, 0.55); d = math.hypot(x - a, y - b) or 1; s = R.uniform(0.1, 1.0) * far; x, y = round((x + (x - a) / d * s) / 2) * 2, round((y + (y - b) / d * s) / 2) * 2; D.rectangle([x, y, x + big - 1, y + big - 1], fill=SAND[R.choice((4, 5, 5))] + (255,))
def ring(im, seed, r, high, k):
    """What has fallen back: a low rim of sand running out, torn open here and there (`k`: how much of it there is)."""
    R = random.Random(seed); D = ImageDraw.Draw(im); n1, n2 = noise(R, 11), noise(R, 7); N = 90
    def lie(j):
        u = (j % N) / N; w = min(1.0, min(u, 1 - u) * 12); return r * (1 + 0.16 * n2(u) * w), high * max(0.0, 0.62 + 0.9 * n1(u) * w) * k
    for i in sorted(range(N), key=lambda i: math.sin(i / N * math.tau)):
        a, b = i / N * math.tau, (i + 1) / N * math.tau; (ra, za), (rb, zb) = lie(i), lie(i + 1)
        if za + zb < 2.4: continue
        p = lambda a, r, z: (X + math.cos(a) * r, Y + math.sin(a) * r * 0.5 - z); back = math.sin(a) < 0
        D.polygon([p(a, ra + 5, 0), p(b, rb + 5, 0), p(b, rb, zb), p(a, ra, za)], fill=SAND[3 if back else 2] + (255,)); D.polygon([p(a, ra, za), p(b, rb, zb), p(b, rb - 5, 0), p(a, ra - 5, 0)], fill=SAND[4] + (255,))
        if za > high * 0.72: D.line([p(a, ra, za), p(b, rb, zb)], fill=SAND[5] + (255,), width=2)
def burst(lean, v, i):
    """Moment `i` (18 a second) of one thrown `lean` (0 toward or away from us, 1 across the picture)."""
    im = Image.new('RGBA', (W, H)); seed = 11 + 7 * v + int(lean * 100); tall = 92 + 12 * v - 12 * lean; lean = 0.16 + 0.62 * lean
    up, curl, low = [(0.62, 0, 0), (1.0, 0.0, 0), (1.06, 0.05, 0), (1.0, 0.17, 0.05), (0.84, 0.42, 0.22), (0.62, 0.72, 0.42), (0.4, 0.95, 0.6), (0, 0, 1), (0, 0, 1)][i]
    if i >= 4: q = (i - 4) / 4; ring(im, seed + 3, 16 + 19 * q, 10 - 6 * q, 1.0 - 0.25 * q)
    if up:
        at, R = sheet(im, seed, tall * up, 15 + 0.8 * i, 13 + 2.4 * i, lean, curl, low, n=4 + v, deep=0.6 if lean else 0.72)
        if 1 <= i <= 5: grains(im, at, R, (0, 5, 9, 11, 9, 6)[i], 5 + 4 * i)
    return im
def front(lean, v, i):
    """A piece of a wave of it, running: moment `i` of five, round and round; it breaks the way it runs."""
    im = Image.new('RGBA', (W, H)); a = i / 5 * math.tau; seed = 70 + 5 * v + int(lean * 30)
    at, R = sheet(im, seed, 60 + 6 * math.sin(a + 2 * v), 17 if abs(lean) >= 0.3 else 19, 7, lean, 0.16 + 0.07 * math.sin(a + 1 + v), 0, slide=i / 5, thick=1.25, n=3, deep=0.6 if abs(lean) >= 0.3 else 0.68); grains(im, at, random.Random(seed + i), 3, 9); return im
