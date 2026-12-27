# THE CANTOR'S FIGHT, DRAWN: what sound does to a gorge's sand, painted over the game's own picture of the empty gorge (cantor_fight_drawn.py lays the pages out).
# Everything is worked in the game's own dots and made larger last, so that all of it has one grain.
import json, math, random, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
S = sys.argv[1]
A = json.load(open(f'{S}/act/actors.json'))
HERO = 'godot/assets/heroes/'
HJ = json.load(open(HERO + 'warrior.json')); HS = [Image.open(HERO + n).convert('RGBA') for n in HJ['sheets']]
FN = lambda n, b=True: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans' + ('-Bold' if b else '') + '.ttf', n)
SAND = np.array([(74, 44, 44), (112, 68, 54), (150, 96, 68), (184, 126, 88), (212, 158, 112), (236, 192, 144), (252, 226, 184)], np.float32)
ROCK = [(58, 34, 46), (92, 54, 56), (128, 76, 64), (164, 102, 78), (196, 134, 100), (226, 172, 130)]
GLOW = [(120, 20, 70), (214, 44, 100), (255, 112, 132), (255, 184, 128), (255, 240, 190)]
def nz(x, y, s):
    v = np.sin(np.floor(x) * 12.9898 + np.floor(y) * 78.233 + s * 37.7) * 43758.5453
    return v - np.floor(v)
def sn(x, y, s):
    i, j = np.floor(x), np.floor(y); a, e = x - i, y - j; a = a * a * (3 - 2 * a); e = e * e * (3 - 2 * e)
    return (nz(i, j, s) * (1 - a) + nz(i + 1, j, s) * a) * (1 - e) + (nz(i, j + 1, s) * (1 - a) + nz(i + 1, j + 1, s) * a) * e
def fbm(x, y, s): return 0.55 * sn(x, y, s) + 0.3 * sn(x * 2.1, y * 2.1, s + 3) + 0.15 * sn(x * 4.3, y * 4.3, s + 7)
class Panel:
    """One moment. `at`: which dot of the gorge's picture lies in its middle; `k`: how large (dots of the page to a dot of the game); `dusk`: 0 day, 1 the sun gone in dust."""
    def __init__(p, W, H, k, at, dusk=0.0, seed=1, hall=0):
        p.k, p.W, p.H = k, W, H; p.w, p.h = math.ceil(W / k), math.ceil(H / k); p.R = random.Random(seed); p.seed = seed; p.dusk = dusk
        g, m = HALL[hall]; x0, y0 = round(at[0] - p.w / 2), round(at[1] - p.h / 2); p.x0, p.y0 = x0, y0
        hh, ww, _ = g.shape; p.yy, p.xx = np.mgrid[0:p.h, 0:p.w].astype(np.float32)
        iy, ix = np.clip(p.yy.astype(int) + y0, 0, hh - 1), np.clip(p.xx.astype(int) + x0, 0, ww - 1)
        p.bg = g[iy, ix].copy(); p.floor = m[iy, ix]; p.lit = np.ones((p.h, p.w, 3), np.float32); p.H_ = np.zeros((p.h, p.w), np.float32); p.shade = np.zeros((p.h, p.w), np.float32)
        p.items = []; p.top = []
    # ---- on the ground: sand heaped (a height in dots), light, shadow ----
    def heap(p, h): p.H_ = np.maximum(p.H_, h * p.floor)
    def dent(p, h): p.H_ = p.H_ - h * p.floor
    def arcs(p, x, y, radii, a0, a1, high=5.0, wide=7.0, sq=0.5, rag=1.0, falls=0.0):
        """Ridges of sand as sound leaves them: clean arcs, bare ground between."""
        dx, dy = p.xx - x, (p.yy - y) / sq; r = np.hypot(dx, dy); a = np.degrees(np.arctan2(dy, dx)); m = (a0 + a1) / 2; d = np.abs((a - m + 180) % 360 - 180); half = (a1 - a0) / 2
        r = r + rag * 5 * (fbm(p.xx / 17, p.yy / 9, p.seed + 5) - 0.5); edge = np.clip((half - d) * r / 57 / 9 + 0.5 * (nz(p.xx / 3, p.yy / 2, 4) - 0.5), 0, 1)
        for i, q in enumerate(radii): p.heap(high * (1 - falls * i / max(1, len(radii))) * np.clip(1 - np.abs(r - q) / wide, 0, 1) ** 0.8 * edge)
    def dance(p, x, y, rx, seed=0, sq=0.5, k=1.0):
        """THE WARNING: the sand hops where he will strike: small sharp ripples, and grains in the air over them, each with its shadow."""
        d = np.hypot((p.xx - x) / rx, (p.yy - y) / (rx * sq)); p.heap(k * 2.6 * np.clip(np.sin(d * rx / 2.1), 0, 1) * np.clip((1 - d) * 5, 0, 1) * (0.5 + 0.8 * (nz(p.xx / 2, p.yy / 2, seed) > 0.35)))
        R = random.Random(seed + int(x)); n = int(rx * rx * sq * 0.13 * k)
        for _ in range(n):
            a, r = R.random() * math.tau, rx * math.sqrt(R.random()); gx, gy = x + math.cos(a) * r, y + math.sin(a) * r * sq; up = 3 + 20 * R.random() ** 1.5; c = SAND[R.choice([5, 6, 6, 1])]; s = R.choice([1, 2, 2, 3])
            p.dotshade(gx, gy, s); p.items.append((gy, 'grain', (gx, gy - up, s, tuple(int(v) for v in c))))
        return p
    def dotshade(p, x, y, s=1, v=0.55):
        x, y = int(x), int(y)
        if 0 <= x < p.w - s and 0 <= y < p.h: p.shade[y, x:x + s + 1] = np.maximum(p.shade[y, x:x + s + 1], v)
    def light(p, x, y, r, k=1.0, col=(255, 196, 158), sq=0.55):
        d = np.hypot((p.xx - x) / r, (p.yy - y) / (r * sq)) + 0.12 * (nz(p.xx / 5, p.yy / 2, 3) - 0.5) + 0.1 * (nz(p.xx / 14, p.yy / 6, 5) - 0.5)
        n = np.clip(np.floor((1.05 - d) * 6), 0, 6) / 6 * k; p.lit += n[..., None] * (np.array(col, np.float32) / 255 * 1.5); return p
    def _cast(p, im, x, y, foot, strong=0.62, sh=(0.62, 0.16)):
        """His shadow, thrown by the sun from the upper left: each dot `u` over the ground lies `u` times `sh` from under it."""
        a = np.asarray(im)[..., 3] > 90; yy, xx = np.nonzero(a); X = xx + x; Y = yy + y; u = foot - Y
        for o in (0, 1):
            sx = np.round(X + sh[0] * u + o).astype(int); sy = np.round(foot + sh[1] * u - 0.0).astype(int); ok = (sx >= 0) & (sx < p.w) & (sy >= 0) & (sy < p.h) & (u > -6); p.shade[sy[ok], sx[ok]] = np.maximum(p.shade[sy[ok], sx[ok]], strong * (1 - 0.55 * p.dusk))
    # ---- what stands: sorted by where its foot is ----
    def put(p, name, x, y, cast=True, up=0, alpha=1.0, order=None):
        a = A[name]; im = Image.open(f'{S}/act/{name}.png').convert('RGBA'); x, y = round(x), round(y)
        if alpha < 1: im.putalpha(im.split()[3].point(lambda v: int(v * alpha)))
        if cast: p._cast(im, x - a['ax'] + round(0.62 * up), y - a['ay'] + 0, y)
        p.items.append((order if order is not None else y, 'im', (im, x - a['ax'], y - a['ay'] - up))); return {q: (x + v[0], y + v[1] - up) for q, v in a['keys'].items()}
    def hero(p, i, x, y, up=0):
        f = HJ['frames'][i]; q = HJ['parts'][f[5]]; im = HS[f[0]].crop((f[1], f[2], f[1] + f[3], f[2] + f[4])); ax, ay = round(q['ax'] * 2), round(q['ay'] * 2); x, y = round(x), round(y)
        p._cast(im, x - ax + round(0.62 * up), y - ay, y); p.light(x, y, 30, 0.16 + 0.3 * p.dusk, (40, 220, 240)); p.items.append((y, 'im', (im, x - ax, y - ay - up))); return p
    def stone(p, x, y, w, h, seed=0, lean=0.0, up=0, small=False):
        """A block broken out of the canyon's own wall: its layers in it, flat faces, one of them lit."""
        R = random.Random(seed); W, Hh = int(w * 2 + 12), int(h * 1.7 + w * 0.6 + 12); im = Image.new('RGBA', (W, Hh)); d = ImageDraw.Draw(im); cx, by = W / 2, Hh - 4 - w * 0.16; j = lambda q: R.uniform(-q, q) * w * 0.07
        L = lambda u: lean * h * u; b0 = (cx - w / 2 + j(1), by - w * 0.10); b1 = (cx - w * 0.04 + j(1), by + w * 0.16); b2 = (cx + w / 2 + j(1), by - w * 0.12)
        t0 = (cx - w * 0.43 + L(1) + j(1), by - h * R.uniform(0.86, 1.0)); t1 = (cx + w * 0.02 + L(1) + j(1), by - h * R.uniform(0.78, 0.9)); t2 = (cx + w * 0.44 + L(1) + j(1), by - h * R.uniform(0.86, 1.06)); t3 = (cx + w * 0.03 + L(1), by - h * 1.02 - w * 0.17)
        pal = [tuple(c) + (255,) for c in ROCK]
        d.polygon([b0, b1, t1, t0], fill=pal[3]); d.polygon([b1, b2, t2, t1], fill=pal[1]); d.polygon([t0, t1, t2, t3], fill=pal[5])
        for u, c0, c1 in ((0.2, 2, 0), (0.34, 4, 2), (0.55, 2, 0), (0.78, 4, 2)):
            if small and u != 0.34: continue
            m = lambda a, b, v: (a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v); th = 0.05 + 0.03 * R.random()
            d.polygon([m(b0, t0, u), m(b1, t1, u), m(b1, t1, u + th), m(b0, t0, u + th)], fill=pal[c0]); d.polygon([m(b1, t1, u), m(b2, t2, u), m(b2, t2, u + th), m(b1, t1, u + th)], fill=pal[c1])
        d.line([t0, t1, t2], fill=pal[5], width=1); d.line([t1, b1], fill=pal[4], width=1)
        if not up: p._cast(im, round(x - cx), round(y - by), y, 0.6)
        else: p.dotshade(x, y, int(w * 0.6), 0.5)
        p.items.append((y, 'im', (im, round(x - cx), round(y - by - up)))); return p
    # ---- dust ----
    def _dust(p, f, order, tones=(2, 3, 4, 5, 6), glow=None, thin=1.0, seed=0):
        """A field `f` (0 its torn rim, 1 its thick) as dust in the sand's own tones, lit from the upper left; `glow`: a second field, his voice burning in it."""
        gx = f - np.roll(np.roll(f, 5, 1), 4, 0); t = np.clip(np.floor(1.6 + f * 2.2 + gx * 6.5 + 0.5 * (nz(p.xx / 2, p.yy / 2, 11) - 0.5)), 0, 4).astype(int); c = SAND[np.array(tones)][t]
        if glow is not None:
            g = np.clip(np.floor(glow * 5), 0, 4).astype(int); G = np.array(GLOW, np.float32)[np.clip(g, 0, 4)]; q = np.where(glow > 0.12, np.clip(0.35 + glow, 0, 0.92), 0)[..., None]; c = c * (1 - q) + G * q
        rag = f + 0.16 * (nz(p.xx / 2, p.yy / 2, 21 + seed) - 0.5); a = np.where(rag > 0.3, 0.97, np.where(rag > 0.12, 0.72, np.where((rag > 0.02) & (nz(p.xx, p.yy, 9) > 0.5), 0.6, 0))) * thin
        o = np.zeros((p.h, p.w, 4), np.uint8); o[..., :3] = np.clip(c, 0, 255); o[..., 3] = (a * 255).astype(np.uint8); p.items.append((order, 'im', (Image.fromarray(o), 0, 0)))
    def _throw(p, feet, order, seed=0, glow=0.8, tones=(1, 2, 3, 4, 5)):
        """Sand thrown up from `feet` ([x, y, high, wide, lean]): heavy, broad at the head, falling out of itself; his light only in the torn ground under it."""
        F = np.full((p.h, p.w), -1.0, np.float32); G = np.zeros((p.h, p.w), np.float32); big = 0.5 * sn(p.xx / 15 + seed, p.yy / 13, seed + 31) + 0.32 * sn(p.xx / 6.5, p.yy / 6 + seed, seed + 33) + 0.18 * sn(p.xx / 3, p.yy / 3, seed + 35)
        for x, y, high, wide, lean in feet:
            u = (y - p.yy) / high; s = np.abs(p.xx - x - lean * high * np.clip(u, 0, 2) ** 1.4) / (wide * (0.62 + 0.62 * np.clip(u, 0, 1) - 0.3 * np.clip(u - 0.75, 0, 1)))
            f = 0.98 - s ** 2 * 0.85 - np.clip(u - 0.5, 0, 2) ** 2 * 1.9 + 1.5 * (big - 0.5); f = np.where(u < 0, f - (np.abs(p.yy - y) / (wide * 0.32)) ** 2, f); F = np.maximum(F, f)
            G = np.maximum(G, glow * np.clip(1.25 - np.hypot((p.xx - x) / (wide * 0.8), (p.yy - y + 1) / (wide * 0.2)), 0, 1))
            p.shade = np.maximum(p.shade, 0.5 * (np.hypot((p.xx - x - high * 0.4) / (wide * 0.8 + high * 0.4), (p.yy - y - 3) / (wide * 0.42)) < 1))
        p._dust(np.clip(F, -1, 1), order, tones, glow=np.where(G * (0.6 + 0.8 * big) > 0.3, G, 0), seed=seed)
    def spout(p, x, y, high, wide, seed=0, glow=0.8, stones=6, lean=0.0):
        """THE GROUND BURSTS: a heavy head of sand thrown up, slabs of the rock's crust tilting round it."""
        p._throw([(x, y, high, wide, lean)], y, seed, glow); R = random.Random(seed)
        for q in range(7):
            a = q / 7 * math.tau + R.uniform(-0.3, 0.3); X, Y = x + math.cos(a) * wide * 1.02, y + math.sin(a) * wide * 0.42; w = wide * R.uniform(0.2, 0.34); t = math.cos(a) * w * 0.8
            p.items.append((Y + 0.5, 'poly', ([(X - w, Y + 1), (X - w * 0.5 + t * 0.6, Y - w * 0.95), (X + w * 0.6 + t * 0.6, Y - w * 0.8), (X + w, Y + 1.5)], ROCK[4 if math.cos(a) < 0.3 else 2], ROCK[0])))
        for _ in range(stones): a = R.uniform(-1.2, 1.2); d = R.uniform(0.8, 1.35) * high; p.chip(x + math.sin(a) * d * 0.8, y - math.cos(a) * d, R.uniform(1.5, 4.5), y + 1, R)
        if glow: p.light(x, y, wide * 2.4, 0.2 + 0.3 * p.dusk)
        return p
    def chip(p, x, y, r, order, R): p.items.append((order, 'poly', ([(x - r, y + R.uniform(-1, 1)), (x - r * 0.2, y - r * 0.9), (x + r, y - r * 0.2), (x + r * 0.4, y + r * 0.8)], ROCK[4], ROCK[1])))
    def front(p, x, y, r, a0, a1, high, glow=0.7, seed=0, sq=0.5, n=None, near=1.0):
        """THE FRONT OF HIS VOICE: a torn wall of sand on an arc, low and fast, his light in its foot; `high` in dots."""
        n = n or max(4, int(abs(a1 - a0) / 360 * math.tau * r / 11)); R = random.Random(seed); feet = []
        for i in range(n + 1):
            a = math.radians(a0 + (a1 - a0) * i / n); e = 1 if abs(a1 - a0) >= 359 else 0.6 + 0.4 * min(1, 4 * min(i, n - i) / n); feet.append((x + math.cos(a) * r, y + math.sin(a) * r * sq, high * (1 + (near - 1) * max(0, math.sin(a))) * e * R.uniform(0.86, 1.12), 15 + high * 0.08, 0.3 * math.cos(a)))
        feet.sort(key=lambda f: f[1]); m = 5
        for q in range(0, len(feet), m):
            g = feet[q:q + m]; p._throw(g, max(f[1] for f in g), seed, glow)
            for f in g[::2]: p.chip(f[0] + R.uniform(-9, 9) + f[4] * high, f[1] - high * R.uniform(0.7, 1.2), R.uniform(1.5, 4), f[1] + 1, R)
        return p
    def haze(p, x, y, rx, ry, seed=0, thick=0.8, order=9999, tones=(2, 3, 4, 5, 5)):
        d = np.hypot((p.xx - x) / rx, (p.yy - y) / ry); p._dust(np.clip((1 - d) * 1.3 * thick + 1.5 * (fbm(p.xx / 22 + seed, p.yy / 11, seed + 60) - 0.55), -1, 1), order, tones, thin=0.86, seed=seed); return p
    def drawn(p, x, y, r0, r1, seed=0, sq=0.55, twigs=16):
        """Dust torn along the ground toward (x, y): long rags winding in, thicker as they come; twigs and brush in them."""
        dx, dy = p.xx - x, (p.yy - y) / sq; r = np.hypot(dx, dy) + 1; a = np.arctan2(dy, dx) - 0.75 * np.log(r / r1); a = np.where(a < 0, a + math.tau, a) % math.tau
        n = 0.62 * sn(a * 15, r / 62 + seed, seed + 70) + 0.38 * sn(a * 34, r / 30, seed + 72); u = np.clip((r - r0) / (r1 - r0), -0.2, 1.2); f = np.where((u > 0) & (u < 1), 2.6 * (n - 0.52) - 0.34 * u, -1) * np.where(p.floor > 0, 1, 0.8)
        f = np.minimum(f, np.minimum(u * 6, (1 - u) * 4)); p._dust(np.clip(f, -1, 1), 0, (3, 4, 4, 5, 6), thin=0.8, seed=seed); R = random.Random(seed)
        for _ in range(twigs): t = R.random() * math.tau; q = R.uniform(r0 * 1.3, r1 * 0.9); p.items.append((y + math.sin(t) * q * sq, 'twig', (x + math.cos(t) * q, y + math.sin(t) * q * sq - R.uniform(2, 16), t + 2.4, R)))
        return p
    def breath(p, q, mute=(), n=9, up=22, seed=0):
        """What comes out of the pipes that sound: grains alight, going up. Out of a silent one comes nothing."""
        R = random.Random(seed)
        for i in range(9):
            if i in mute: continue
            x, y = q[f'p{i}']; x -= p.x0; y -= p.y0
            for k in range(n): u = R.random(); s = R.choice([1, 2, 2]) if u < 0.6 else 1; p.items.append((9500, 'glow', (x + R.uniform(-2.5, 2.5) * (0.6 + 1.6 * u), y - up * u, s, GLOW[4 if u < 0.25 else 3 if u < 0.55 else 2])))
    def sweep(p, order, c, r0, r1, a0, a1, seed=0, sq=1.0):
        """THE SHEET HIS BELL SWEEPS round `c`: from where it was (`a0`) to where it is (`a1`), degrees; torn dust in long streaks, thickest at the bell."""
        dx, dy = p.xx - c[0], (p.yy - c[1]) / sq; r = np.hypot(dx, dy); a = np.degrees(np.arctan2(dy, dx)); u = ((a - a0) / (a1 - a0)) if a1 > a0 else ((a0 - a) % 360) / (a0 - a1); m = (r0 + r1) / 2; w = (r1 - r0) / 2
        v = (r - m) / w; streak = 0.6 * sn(r / 2.6, u * 5, seed) + 0.4 * sn(r / 1.3, u * 11, seed + 2); f = np.where((u > 0) & (u < 1), 0.25 + 0.95 * u - v * v * (1.15 - 0.35 * u) + 1.5 * (streak - 0.55), -1); t = np.clip(np.floor(3.1 + 2.6 * u * (1 - v * v) + 1.6 * (streak - 0.5)), 2, 6).astype(int)
        o = np.zeros((p.h, p.w, 4), np.uint8); o[..., :3] = SAND[t]; o[..., 3] = np.where(f > 0.35, 235, np.where(f > 0.15, 150, 0)); p.items.append((order, 'im', (Image.fromarray(o), 0, 0)))
    def rags(p, x, y, n, r, col, seed=0, up=1.0):
        R = random.Random(seed)
        for _ in range(n):
            a = R.random() * math.tau; d = r * math.sqrt(R.random()); q = (x + math.cos(a) * d, y + math.sin(a) * d * 0.8 * up); L = R.uniform(4, 13); b = R.random() * math.tau; e = (q[0] + math.cos(b) * L, q[1] + math.sin(b) * L * 0.7); w = R.uniform(2, 5); c = R.choice(col)
            p.items.append((9000, 'poly', ([(q[0], q[1] - w), (e[0], e[1] - w * 0.3), (e[0] + 1, e[1] + w * 0.4), (q[0] - 1, q[1] + w * 0.8)], c, tuple(int(v * 0.55) for v in c))))
    def bones(p, x, y, n, r, seed=0, lying=False):
        R = random.Random(seed)
        for _ in range(n):
            a = R.random() * math.tau; d = r * (0.35 + 0.65 * R.random()); q = (x + math.cos(a) * d, y + math.sin(a) * d * (0.45 if lying else 0.85)); L = R.uniform(8, 20); b = R.uniform(-0.5, 0.5) if lying else R.random() * math.tau; e = (q[0] + math.cos(b) * L, q[1] + math.sin(b) * L)
            p.items.append((q[1] if lying else 9001, 'bone', (q, e, R.choice([4, 5, 5])))); 
            if lying: p.dotshade(q[0] + 2, max(q[1], e[1]) + 3, int(L * 0.7), 0.5)
    def done(p, dim=1.0):
        # (the sand's heaps under the light from the upper left; then the shadows; then the hour of the day)
        G = p.H_; g = (np.roll(G, -2, 1) - np.roll(G, 2, 1)) * 0.5 + (np.roll(G, -1, 0) - np.roll(G, 1, 0)) * 0.9; on = np.clip(np.abs(G) / 1.6, 0, 1)
        t = np.clip(np.floor(4.1 + g * 1.15 + 0.35 * np.sign(G) + 0.5 * (nz(p.xx, p.yy, 2) - 0.5)), 0, 6).astype(int); b = p.bg * (1 - 0.92 * on[..., None]) + SAND[t] * (0.92 * on[..., None])
        lee = np.zeros_like(G)
        for o in range(1, 7): lee = np.maximum(lee, np.roll(np.roll(G, o, 1), o // 3, 0) - o * 0.75 - np.maximum(G, 0))
        sh = np.maximum(p.shade, np.clip(lee * 0.35, 0, 0.5)); b = b * (1 - sh[..., None] * np.array([0.72, 0.68, 0.5], np.float32))
        d = p.dusk; b = b * (1 - d * (1 - np.array([0.40, 0.335, 0.50], np.float32))) * (1 + (p.lit - 1) * (0.4 + 1.5 * d)); b = np.where(b > 200, 200 + 55 * (1 - np.exp(-(b - 200) / 55)), b)
        o = Image.fromarray(np.clip(b * dim, 0, 255).astype(np.uint8)).convert('RGBA'); dr = ImageDraw.Draw(o); mul = lambda c, x, y: c if not d else tuple(int(min(255, v * m)) for v, m in zip(c, p._tone(x, y)))
        for _, kind, a in sorted(p.items, key=lambda q: q[0]):
            if kind == 'im':
                im, x, y = a; t = Image.new('RGBA', (p.w, p.h)); t.paste(im, (int(x), int(y)))
                if d:
                    q = np.asarray(t).astype(np.float32); lum = q[..., :3].max(-1); burn = np.clip((lum - 225) / 25, 0, 1)[..., None]; tone = np.clip((1 - d * (1 - np.array([0.64, 0.56, 0.72], np.float32))) * (1 + (p.lit - 1) * 0.75 * d), 0, 1.25); q[..., :3] = np.clip(q[..., :3] * (tone * (1 - burn) + burn), 0, 255); t = Image.fromarray(q.astype(np.uint8))
                o.alpha_composite(t)
            elif kind == 'grain': x, y, s, c = a; x, y = int(x), int(y); dr.rectangle([x, y, x + s - 1, y + s - 1], fill=mul(c, x, y))
            elif kind == 'glow': x, y, s, c = a; x, y = int(x), int(y); dr.rectangle([x, y, x + s - 1, y + s], fill=c)
            elif kind == 'poly': pts, c, dk = a; dr.polygon([(x + 1, y + 1.5) for x, y in pts], fill=mul(dk, *pts[0])); dr.polygon(pts, fill=mul(c, *pts[0]))
            elif kind == 'streak':
                pts, c, w = a
                for i in range(len(pts) - 1): dr.line([pts[i], pts[i + 1]], fill=mul(c, *pts[0]), width=max(1, round(w * (1 - i / len(pts)))))
            elif kind == 'twig': x, y, an, R = a; e = (x + math.cos(an) * 9, y + math.sin(an) * 5); dr.line([(x, y), e], fill=(70, 46, 48), width=1); dr.line([(x + (e[0] - x) * 0.5, y + (e[1] - y) * 0.5), (x + 3, y - 5)], fill=(70, 46, 48), width=1)
            elif kind == 'bone': q, e, t = a; dr.line([(q[0], q[1] + 1), (e[0], e[1] + 1)], fill=mul((92, 74, 92), *q), width=4); dr.line([q, e], fill=mul((228, 212, 178) if t == 5 else (190, 168, 146), *q), width=2)
        return o.convert('RGB').resize((round(p.w * p.k), round(p.h * p.k)), 0).crop((0, 0, p.W, p.H))
    def _tone(p, x, y):
        q = p.lit[min(p.h - 1, max(0, int(y))), min(p.w - 1, max(0, int(x)))]; return [min(1.3, (1 - p.dusk * (1 - v)) * (1 + (float(l) - 1) * p.dusk)) for v, l in zip((0.62, 0.54, 0.7), q)]
HALL = []
