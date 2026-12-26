# WHAT THE SALVO BURNS, SMOKES AND SHOWS, painted in the game's dots: the dragons' short white-hot flame, smoke that has a body, eight blasts of eight kinds, the red corners, the laser's spot, the light
# on the floor.   The hand of fire, soot and slabs is the Cannoneer's keg's (tools/heroes6_cannoneer_fx.py), whose blast the owner loves.   python3 tools/tinkerer_salvo_fx.py <out.npz> <part> <parts>
import math, os, sys
import numpy as np
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from heroes6_cannoneer_fx import PAL, crumbs, noise, slab, soot, tongue, toned, two
hexs = lambda *c: np.array([[int(h[i:i + 2], 16) for i in (1, 3, 5)] + [int(h[7:9], 16) if len(h) > 7 else 255] for h in c], np.uint8)
OUT = {}
def keep(name, a, ax, ay): OUT[name] = (a, int(ax), int(ay))
def paint(idx, pal): return pal[idx]
FIRE = np.vstack([np.zeros((1, 4), np.uint8), hexs('#fffbe6', '#ffe98a', '#ffc23a', '#ff8a1e', '#e84a14', '#96221a')])

# ---- THE FLAME AT ITS PIPE: short, white-hot, torn; thirty-two ways, four pictures, two lengths (seen from the side, seen from behind)
def flames():
    for w in range(32):
        a0 = w / 32 * 2 * math.pi
        for kind, long in (('long', 21), ('short', 12)):
            for f in range(4):
                S = 31; X, Yd = np.meshgrid(np.arange(2 * S + 1) - S, np.arange(2 * S + 1) - S); al, ac = X * math.cos(a0) + Yd * math.sin(a0), -X * math.sin(a0) + Yd * math.cos(a0); L = long * (1, .84, 1.12, .93)[f]
                n = two((al - f * 7) / 5 + 50, ac / 3 + 50, 3 + f) - .5; k = np.clip(al / L, 0, 1); half = (4.3 if kind == 'long' else 4.8) * (1 - k) ** .7 * (.75 + .5 * np.exp(-((k - .2) / .2) ** 2)); d = 1 - np.abs(ac + n * 3.4 * k * 1.6) / np.maximum(half, .4); d = np.where((al < -1.5) | (al > L), -1, d) - n * k * 1.1
                heat = d * .55 + 1.0 - 1.05 * k; t = np.select([heat > 1.05, heat > .84, heat > .62, heat > .42, heat > .2], [1, 2, 3, 4, 5], 6); t[d <= 0] = 0; keep(f'flame:{kind}:{w}:{f}', FIRE[crumbs(t.astype(np.uint8), 5)], S, S)

# ---- SMOKE WITH A BODY: a puff is three pictures of one torn heap (its shade, its flesh, its lit crown); the game lays all shades of a road first, then all flesh, then all crowns, so that the road is ONE body
SMOKE = {'shade': hexs('#00000000', '#5a566c'), 'flesh': hexs('#00000000', '#7f7b90'), 'crown': hexs('#00000000', '#a4a0b0', '#c2bec8'), 'warm': hexs('#00000000', '#a4685c', '#d8804a', '#ffc45c')}
AGES = 12
THIN = [235] * 4 + [225, 210, 190, 165, 135, 105, 75, 48]
def thin(a, i): a = a.copy(); a[..., 3] = np.where(a[..., 3] > 0, THIN[i], 0); return a
def smoke():
    """Few large lobes, smooth, one soft light on each: no speck in them; the edge curls and, in the last half, wisps come off it."""
    from scipy import ndimage
    for v in range(7):
        r = np.random.default_rng(40 + v); n = 3 + v % 2; a0 = r.uniform(0, 6.28); lob = [(math.cos(a0 + q * 6.28 / n) * r.uniform(.4, .62), math.sin(a0 + q * 6.28 / n) * r.uniform(.3, .48), r.uniform(.46, .72)) for q in range(n)] + [(0, 0, .74)]
        for i in range(AGES):
            t = i / (AGES - 1); R = 6.0 + 9.6 * (1 - (1 - t) ** 1.7); S = int(R * 1.8 + 5); X, Y = np.meshgrid(np.arange(2 * S + 1) - S, np.arange(2 * S + 1) - S)
            wob = (two(X / 8 + 30, Y / 8 + 30 + i * .22, 60 + v) - .5) * (2.2 + 4.5 * t); f = np.full(X.shape, -9.0); h = np.zeros(X.shape); nx = np.zeros(X.shape); ny = np.zeros(X.shape)
            for lx, ly, lr in lob:
                turn = t * 1.1 * (1 if v % 2 else -1); cx, cy = (lx * math.cos(turn) - ly * math.sin(turn)) * R * (1 + .25 * t), (lx * math.sin(turn) + ly * math.cos(turn)) * R * (1 + .15 * t); q = lr * R; dx, dy = X - cx, (Y - cy) * 1.1; d = q - np.hypot(dx, dy) + wob; z = np.sqrt(np.clip(q * q - dx * dx - dy * dy, 0, None)) + 2 * lr * R * .3; m = (d > 0) & (z > h); h[m] = z[m]; nx[m] = dx[m] / q; ny[m] = dy[m] / q; f = np.maximum(f, d)
            tear = two(X / 6.5 + 90, Y / 4.6 + 90 - i * .2, 80 + v); on = crumbs(((f > 0) & (tear > max(0, t - .5) * 1.15)).astype(np.uint8), 16) > 0; lam = ndimage.gaussian_filter(-nx * .62 - ny * .78, .8)
            clean = lambda m, k: ndimage.binary_opening(crumbs(m.astype(np.uint8), k) > 0, np.ones((2, 2))) & on
            keep(f'smoke:{v}:{i}:shade', thin(SMOKE['shade'][on.astype(int)], i), S, S); fl = clean(on & (lam > -.3 + .12 * t), 10); keep(f'smoke:{v}:{i}:flesh', thin(SMOKE['flesh'][fl.astype(int)], i), S, S)
            cr = clean(on & (lam > .34 + .2 * t), 9); top = clean(cr & (lam > .64), 6) & (t < .55); keep(f'smoke:{v}:{i}:crown', thin(SMOKE['crown'][np.where(top, 2, cr.astype(int))], i), S, S)
            # (warm from below where the fire has only just gone: one glow, not sparks)
            if i < 2: w1 = clean(on & (lam < .1 - .3 * i), 8); w2 = clean(on & (lam < -.2 - .3 * i), 6); w3 = clean(on & (lam < -.45), 5) & (i < 1); w = SMOKE['warm'][np.where(w3, 3, np.where(w2, 2, w1.astype(int)))].copy(); w[..., 3] = np.where(w[..., 3] > 0, (225, 130)[i], 0); keep(f'smoke:{v}:{i}:warm', w, S, S)

# ---- EIGHT BLASTS, EIGHT KINDS: how wide its fire, how high, how it leans, how much soot, how many stones
KINDS = [dict(F=54, hi=1.0, lean=0, plumes=8, slabs=7), dict(F=48, hi=1.35, lean=.12, plumes=6, slabs=5), dict(F=60, hi=.8, lean=-.1, plumes=9, slabs=8), dict(F=50, hi=1.1, lean=-.3, plumes=7, slabs=6),
         dict(F=57, hi=1.15, lean=.28, plumes=8, slabs=7), dict(F=46, hi=1.5, lean=-.05, plumes=6, slabs=4), dict(F=62, hi=.92, lean=.05, plumes=10, slabs=9), dict(F=52, hi=1.0, lean=.4, plumes=7, slabs=6)]
DUST = hexs('#00000000', '#cbbda69a', '#9a8c8096')
def blast(n, k=1.0, name='blast', last=22):
    q = KINDS[n]; seed = 21 + n * 7; rnd = np.random.default_rng(seed); F = q['F'] * k; far = F * 1.75; W, H = int(F * 4.1), int(F * 3.6); org = (W // 2, int(H - F * .95)); X, Yd = np.meshgrid(np.arange(W) - org[0] + .5, np.arange(H) - org[1] + .5); Y = -Yd; cell = 6.5 + F * .085; hi = q['hi']
    T = [(a + rnd.uniform(-.2, .2), 0) for a in np.linspace(-.12, math.pi + .12, 8 + n % 3)]
    T = [(a, F * rnd.uniform(.6, 1.18) * (.7 + .46 * hi * math.sin(min(math.pi, max(0, a)))) * (1 + q['lean'] * math.cos(a)), F * rnd.uniform(.15, .29), rnd.uniform(0, .07), rnd.uniform(-.32, .32) * F) for a, _ in T]
    P = [((x0 + q['lean'] * .3) * F + rnd.uniform(-.1, .1) * F, rnd.uniform(.05, .5) * F, F * rnd.uniform(.8, 1.4) * hi, F * rnd.uniform(.18, .34), rnd.uniform(-.3, .3) * F, rnd.uniform(0, .16)) for x0 in np.linspace(-.6, .55, q['plumes'])]
    L = [(a + rnd.uniform(-.3, .3), far * rnd.uniform(.45, 1), (F * .5 + 14) * rnd.uniform(.55, 1.2), 5.4 * k * rnd.uniform(.5, 1.1), rnd.uniform(.16, .3), rnd.uniform(0, 6), rnd.uniform(-.6, .6), rnd.uniform(-.5, .5), rnd.uniform(.72, 1)) for a in np.linspace(0, 2 * math.pi, q['slabs'], endpoint=False)]
    G = [(a + rnd.uniform(-.35, .35), rnd.uniform(.75, 1.15), rnd.uniform(.16, .3)) for a in np.linspace(.3, 2 * math.pi + .3, 5 + n % 3, endpoint=False)]
    for i in range(last):
        t = i / 21.0; A = lambda cx, cy, up, s: two(X / cx + 50, (Yd + up) / cy + 50, seed * 13 + s); a, b = A(cell, cell * .9, i * F * .09, 1), A(cell * .5, cell * .5, i * F * .13, 2); f = np.full(X.shape, -1.0); R0 = np.hypot(X, Y * 1.25)
        for g0, long, wide, at, bend in T:
            g = np.clip((t - at + .1) / .22, 0, 1); g = 1 - (1 - g) ** 2.2; by = F * .5 * max(0, t - .2); e, kk = tongue(X, Y, np.cos(g0) * by, np.sin(g0) * by * .9 + F * .25 * max(0, t - .22), g0, long * g, wide * (.75 + .45 * g), bend, (a - .5) * F * .25 + (b - .5) * F * .09); f = np.maximum(f, e - kk * b * .62)
        f = np.maximum(f, 1 - R0 / max(1, F * .38 * min(1, t / .1 + .5) * (1 - 1.7 * max(0, t - .16)))); f = f - 1.75 * max(0, t - .1) * (a * .75 + b * .65) - np.clip((-F * .2 * np.sqrt(np.clip(1 - (X / (F * .7)) ** 2, 0, 1)) + (a - .5) * F * .2 - Y) * .14, 0, 3)
        heat = f * .75 + (.92 if i < 2 else .6) - 1.05 * max(0, t - .07) - R0 / (F * 2.6) + (b - .5) * .25; p = toned(f, heat)
        if i > 1: p[p == 1] = 2
        cold = (p > 0) & (heat < .07); p[cold] = 7; p[cold & (f < .12)] = 8
        if i > 2:
            u = t - .12; pl = [(x0 * (1 + .5 * v) + F * (.3 + q['lean'] * .4) * v, y0 + F * .95 * hi * v, long * (.62 + .6 * min(1, v / .42)), wide * (.42 + .95 * min(1, v / .3)), bend, 1.5 * max(0, t - .4 - at * .6)) for x0, y0, long, wide, bend, at in P for v in [u - at] if v > 0]
            p = soot(p, X, Y, pl, .2 + q['lean'] * .5 + .2 * t, cell, i * F * .05 / cell, seed * 7, .085 + .15 * t, F * .15)
        p = crumbs(p, int(10 + F * .35 * (1 + 2 * t))); d = np.zeros_like(p); sh = np.zeros_like(p)
        # (dust runs out along the ground in a few low tongues, each its own way; no ring)
        w = i / 13.0
        if 0 < i and w < 1:
            for a0, rr, wd in G:
                D0, dx, dy = 0, math.cos(a0), math.sin(a0); al, ac = X * dx + Yd * 2 * dy, -X * dy + Yd * 2 * dx; r1 = F * 1.55 * rr * (1 - (1 - w) ** 2.2); r0 = r1 * (.35 + .5 * w); m = (al > r0) & (al < r1); u = np.clip((al - r0) / max(1, r1 - r0), 0, 1); hw = F * wd * (.5 + 1.1 * w) * np.sin(np.pi * np.clip(u * .85 + .12, 0, 1)); nz = two(X / 7 + 20, Yd / 3.4 + 20 - i * .3, seed + 4); on = m & (np.abs(ac) < hw * (.55 + nz * .8)) & (nz > .1 + .62 * w); d[on] = 2; d[on & (nz > .55 + .2 * w)] = 1
            d = crumbs(d, 7)
        for a0, dist, h, s, th, tn, tp, sp, life in L:
            kk = (i + .7) / (17 * life)
            if kk < 1: g = .12 + .88 * (1 - (1 - kk) ** 1.5); slab(p, sh, org, (math.cos(a0) * dist * g, math.sin(a0) * dist * g, h * 4 * kk * (1 - kk)), s, s * th, tn, tp + kk * 7 * (1 if sp > 0 else -1), sp * 3 + kk * 2)
            elif kk < 1.32: slab(p, None, org, (math.cos(a0) * dist, math.sin(a0) * dist, 0), s, s * th, tn, 0.0, sp * 3 + 2)
        lo = DUST[d]; lo = np.where((d == 0)[..., None] & (sh > 0)[..., None], PAL[18], lo); keep(f'{name}:{n}:{i}', PAL[p], *org); keep(f'{name}low:{n}:{i}', lo, *org)

# ---- THE RED TARGET: a corner of it, sixteen ways round; three sizes; as it is, as it burns. A dark seam, signal red, a pale hot edge on the side toward the light
RED = hexs('#00000000', '#2a060c', '#ff2016', '#ffd9c8', '#c00c10')
HOTRED = hexs('#00000000', '#2a060c', '#ffd9c8', '#ffffff', '#ff5a48')
def corners():
    for size, (L, T) in {'s': (8, 2.6), 'm': (11, 3.2), 'l': (15, 4)}.items():
        for w in range(16):
            a = w / 16 * 2 * math.pi; S = L + 7; Q = 4; X, Y = np.meshgrid((np.arange((2 * S + 1) * Q) + .5) / Q - S - .5, (np.arange((2 * S + 1) * Q) + .5) / Q - S - .5); u, v = X * math.cos(a) + Y * math.sin(a), -X * math.sin(a) + Y * math.cos(a)
            # (told as the upper left one: its elbow at 0, its arms to the right and down; their ends cut slanting)
            ell = ((u > 0) & (v > 0) & (v < T) & (u < L - v * .8)) | ((u > 0) & (v > 0) & (u < T) & (v < L - u * .8)); big = lambda m, q: (m.reshape(2 * S + 1, Q, 2 * S + 1, Q).mean((1, 3)) >= q)
            body = big(ell, .45); seam = np.zeros_like(body)
            for dx in (-1, 0, 1):
                for dy in (-1, 0, 1): seam |= np.roll(np.roll(body, dy, 0), dx, 1)
            up = body & ~np.roll(body, 1, 0); le = body & ~np.roll(body, 1, 1); dn = body & ~np.roll(body, -1, 0); t = np.zeros(body.shape, np.uint8); t[seam] = 1; t[body] = 2; t[dn] = 4; t[up | le] = 3; t[body & ~up & ~le & ~dn] = 2
            keep(f'corner:{size}:{w}', RED[t], S, S); keep(f'cornerhot:{size}:{w}', HOTRED[t], S, S)
    for size, r in {'s': 2, 'm': 2.6, 'l': 3.4}.items():
        S = 6; X, Y = np.meshgrid(np.arange(13) - 6, np.arange(13) - 6); d = np.abs(X) + np.abs(Y); t = np.where(d <= r, 2, np.where(d <= r + 1.2, 1, 0)); t[(d <= r) & (X + Y < -r * .4)] = 3; keep(f'dot:{size}', RED[t], 6, 6); keep(f'dothot:{size}', HOTRED[t], 6, 6)
    r = np.random.default_rng(8)
    for i in range(8):
        im = Image.new('L', (13, 13)); dr = ImageDraw.Draw(im); a = i * .8; pts = [(6 + math.cos(a + q) * s, 6 + math.sin(a + q) * s) for q, s in ((0, 4.6), (2.2, 2.2), (3.6, 3.2), (4.6, 1.6))]; dr.polygon(pts, fill=2); t = np.asarray(im).copy(); up = (t > 0) & (np.roll(t, 1, 0) == 0); t[up] = 3; keep(f'splinter:{i}', RED[t], 6, 6)

# ---- THE LASER'S SPOT: a hot splash that never lies still; and the light a thing throws on the floor, in flat steps with torn edges
CY = hexs('#00000000', '#ffffff', '#c8fffa', '#6cf4f0', '#26c4d8c8', '#1490b080')
def spot():
    for i in range(8):
        S = 15; X, Y = np.meshgrid(np.arange(2 * S + 1) - S, np.arange(2 * S + 1) - S); a = np.arctan2(Y, X); d = np.hypot(X, Y) * (1 + .5 * (two(np.cos(a) * 2.2 + 9 + i * 1.7, np.sin(a) * 2.2 + 9 + i, 5 + i) - .5) * 2); t = np.select([d < 2.4, d < 3.8, d < 5.6, (d < 9) & (two(X / 2.6 + 9, Y / 2.6 + 9 + i * 3, 7) > .42), (d < 13) & (two(X / 3 + 9, Y / 3 + 9 + i * 2, 9) > .62)], [1, 2, 3, 4, 5], 0); keep(f'spot:{i}', CY[crumbs(t.astype(np.uint8), 3)], S, S)
    for nm, col, R in (('lightfire', ('#ffb04628', '#ffa03c38', '#ffc05a48'), 46), ('lightcyan', ('#3cdce824', '#5ceef030', '#a0fff840'), 34)):
        pal = np.vstack([np.zeros((1, 4), np.uint8), hexs(*col)]); X, Y = np.meshgrid(np.arange(2 * R + 21) - R - 10, np.arange(R + 13) - R // 2 - 6); d = np.hypot(X / R, Y / (R * .5)) + (noise(X / 12 + 40, Y / 6 + 40, 5) - .5) * .3; keep(nm, pal[np.select([d < .4, d < .72, d < 1], [3, 2, 1], 0)], R + 10, R // 2 + 6)
JOBS = [flames, smoke, corners, spot] + [lambda n=n: blast(n) for n in range(8)] + [lambda n=n: blast(n, .62, 'pop', 18) for n in (1, 3, 6)]
if __name__ == '__main__':
    out, part, parts = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
    for i, j in enumerate(JOBS):
        if i % parts == part: j()
    d = {}
    for k, (a, x, y) in OUT.items():
        ys, xs = np.nonzero(a[..., 3])
        if len(ys): d[k] = a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; d[k + '|at'] = np.array([x - xs.min(), y - ys.min()])
        else: d[k] = np.zeros((1, 1, 4), np.uint8); d[k + '|at'] = np.array([0, 0])
    np.savez(out, **d); print(part, len(OUT))
