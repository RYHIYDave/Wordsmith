# WHAT THE CANNONEER'S POWDER DOES, painted in the game's dots, one byte a dot, as the attacks' own fire is painted (tools/fire_paint.py on art/attacks-anew-2: torn tongues,
# no two alike; white only at once; then soot whose edge still glows). To it: soot that is torn up out of the fire, the floor's slabs thrown up, and one thin low ring of dust.
# Every blast is TWO lists: `over` (fire, smoke, slabs), laid where it stands among the figures; `under` (dust, the slabs' shadows), laid on the floor under everybody.
import math
import numpy as np
from PIL import Image, ImageDraw
HEX = ['#fffbe6', '#ffe98a', '#ffc23a', '#ff8a1e', '#e84a14', '#96221a', '#2c1a26', '#d8481a',    # 1-8 the attacks' fire (blaze): 7 soot, 8 its glowing rim
       '#0e0b13', '#1a1621', '#2a2533', '#423c4e', '#5e2a22',                                     # 9-13 soot: black to dark violet grey; 13 where the fire lights it from below
       '#c4bcc4', '#8c8494', '#5a5468', '#322c44',                                                # 14-17 a slab: its lit top, its top turned away, its side, its edge
       '#0c0a1a', '#b8a894', '#8a7a70', '#ffe2a4', '#e6b468', '#9a5e3a', '#42202e', '#8e98ac', '#3a4062']                                                            # 18 its shadow on the floor, 19-20 dust: the floor is seen through all three
ALPHA = {18: 110, 19: 105, 20: 88}
PAL = np.array([[0, 0, 0, 0]] + [[int(h[i:i + 2], 16) for i in (1, 3, 5)] + [ALPHA.get(n + 1, 255)] for n, h in enumerate(HEX)], np.uint8)
def rgba(a): return Image.fromarray(PAL[a], 'RGBA')
def _hash(x, y, s):
    v = (x.astype(np.int64) * 374761393 + y.astype(np.int64) * 668265263 + s * 974711) & 0xffffffff
    v = ((v ^ (v >> 13)) * 1274126177) & 0xffffffff
    return ((v ^ (v >> 16)) & 0xffff) / 65535.0
def noise(x, y, s):
    xi, yi = np.floor(x), np.floor(y); fx, fy = x - xi, y - yi; fx, fy = fx * fx * (3 - 2 * fx), fy * fy * (3 - 2 * fy)
    a, b, c, d = _hash(xi, yi, s), _hash(xi + 1, yi, s), _hash(xi, yi + 1, s), _hash(xi + 1, yi + 1, s)
    return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy
def two(x, y, s): return np.clip(((noise(x, y, s) * 2 + noise(x * 2, y * 2, s + 7)) / 3 - 0.5) * 1.7 + 0.5, 0, 1)
def crumbs(a, least=7):
    """No scrap smaller than so many dots."""
    from scipy import ndimage
    lab, n = ndimage.label(a > 0)
    if n: a[(np.bincount(lab.ravel())[lab] < least) & (a > 0)] = 0
    return a
def toned(f, heat, cuts=(0.96, 0.76, 0.56, 0.36, 0.17)):
    t = np.full(f.shape, 6, np.uint8)
    for i, c in reversed(list(enumerate(cuts))): t[heat > c] = i + 1
    t[f <= 0] = 0; return t
def tongue(X, Y, ox, oy, way, long, wide, bend, warp):
    """One torn tongue (fire_paint.py): how deep in it each dot lies, and how far along. Y is up."""
    dx, dy = X - ox, Y - oy; v = (dx * np.cos(way) + dy * np.sin(way)) / max(long, 1); c = -dx * np.sin(way) + dy * np.cos(way)
    k = np.clip(v, 0, 1); half = wide * (1 - k) ** 0.8 * (0.55 + 0.75 * np.exp(-((k - 0.24) / 0.22) ** 2)); f = 1 - np.abs(c - bend * k ** 1.7 + warp * (0.25 + k)) / np.maximum(half, 0.5)
    return np.where((v > 1) | (v < -0.12), -1, f - np.where(v < 0, -v * 6, 0)), k
def soot(p, X, Y, plumes, lean, cell, run, seed, tear, glow):
    """Soot laid over a picture, torn as the flames are: `plumes` [(x, y, long, wide, bend, gone)] go up leaning, each to a point; streaks along their way, slits and holes
    through them, more of them the higher they are. Flat tones, no roundness; warm only on the side that looks down at fire near it."""
    from scipy import ndimage
    al, ac = X * math.sin(lean) + Y * math.cos(lean), X * math.cos(lean) - Y * math.sin(lean); w = two(ac / (cell * 2.2) + 40, al / (cell * 2.6) + 40 - run * .5, seed + 9) - .5; ac = ac + w * cell * 2.4
    a, b, c = two(ac / (cell * .8) + 60, al / (cell * 2.1) + 60 - run, seed + 1), two(ac / (cell * .36) + 60, al / (cell * .95) + 60 - run * 1.3, seed + 2), two(ac / (cell * 1.25) + 60, al / (cell * 2.4) + 60 - run * .8, seed + 3)
    d = np.full(X.shape, -1.0)
    for x, y, long, wide, bend, gone in plumes:
        f, k = tongue(X, Y, x, y, math.pi / 2 - lean, long, wide, bend, (a - .5) * wide * 1.7 + (b - .5) * wide * 1.1 + w * wide); d = np.maximum(d, f - k * (b * .75 + a * .35) - np.clip(1 - k / .34, 0, 1) * (.1 + b * 1.1 + a * .5) - gone * (.35 + a * .9 + b * .5))
    slit = np.abs(c - .5) < tear * (.55 + b * .8); d = np.where(slit, -1, d); on = crumbs((d > 0).astype(np.uint8), int(cell * 1.6)) > 0
    # (no round scrap)
    lab, n = ndimage.label(on)
    for m, s in enumerate(ndimage.find_objects(lab)):
        h, wd = s[0].stop - s[0].start, s[1].stop - s[1].start; k = (lab[s] == m + 1).sum()
        if k > .6 * h * wd and max(h, wd) < 1.7 * min(h, wd) and k < (cell * 4) ** 2: on[s] &= lab[s] != m + 1
    g = np.full(X.shape, 10, np.uint8); g[(a < .34) & (d > .12)] = 9; g[a + b * .4 > .7] = 11; g[(a + b * .4 > .92) & (d < .6)] = 12
    fire = crumbs(((p > 0) & (p < 5)).astype(np.uint8), int(cell * cell * .8)) > 0
    if fire.any() and glow > 0:
        far, (iy, ix) = ndimage.distance_transform_edt(~fire, return_indices=True); up = Y - Y[iy, ix]; low = (far < glow * (.1 + b * .95)) & (up > -far * .35); g[low & (b > .42)] = 13; g[low & (far < 2.3) & (b > .3)] = 6
    q = p.copy(); q[on] = g[on]; return q
def slab(a, under, org, at, size, thick, turn, tip, spin):
    """A flat slab of the floor in the air: its broad face, two sides, an edge; and its shadow on the ground."""
    x, y, z = at; W, H = a.shape[1], a.shape[0]; c, s = math.cos(turn), math.sin(turn); ct, st = math.cos(tip), math.sin(tip); cs, ss = math.cos(spin), math.sin(spin)
    def tr(p):
        u, v, w = p; u, v = u * cs - v * ss, u * ss + v * cs; v, w = v * ct - w * st, v * st + w * ct; u, v = u * c - v * s, u * s + v * c; return (u, v, w)
    see = lambda p: (org[0] + x + p[0], org[1] + (y + p[1]) * 0.5 - (z + p[2]) * 0.87); n = tr((0, 0, 1)); up = 1 if n[2] * 0.5 + n[1] * 0.866 > 0 else -1
    Q = [(-size, -size * .72), (size * .86, -size * .8), (size, size * .62), (-size * .5, size * .8), (-size * 1.05, size * .2)]; top = [tr((u, v, up * thick)) for u, v in Q]; low = [tr((u, v, -up * thick)) for u, v in Q]
    im = Image.new('L', (W, H)); d = ImageDraw.Draw(im); m = len(Q)
    d.polygon([see(p) for p in low], fill=17)
    for i in range(m):
        q = [see(top[i]), see(top[(i + 1) % m]), see(low[(i + 1) % m]), see(low[i])]; d.polygon(q, fill=16 if (q[0][0] + q[1][0]) / 2 < org[0] + x else 17)
    nz = (n[0] * -0.55 + n[2] * 0.75 - n[1] * 0.2) * up; d.polygon([see(p) for p in top], fill=14 if nz > 0.38 else 15 if nz > -0.1 else 16); b = np.asarray(im); a[b > 0] = b[b > 0]
    if under is not None:
        im = Image.new('L', (W, H)); k = max(0.45, 1 - z / 260) * size; ImageDraw.Draw(im).ellipse([org[0] + x - k, org[1] + y * .5 - k * .42, org[0] + x + k, org[1] + y * .5 + k * .42], fill=18); b = np.asarray(im); under[(b > 0) & (under == 0)] = 18
def wreck(a, under, org, i, R, seed):
    """THE BARREL GONE TO PIECES: its staves (21-24, bent as they stood in it) and its three hoops (25, 26) flung out of the fire, each turning its own way; they come down and lie there."""
    r = np.random.default_rng(seed * 13 + 1); W, H = a.shape[1], a.shape[0]
    for n in range(12):
        hoop = n % 4 == 3; a0 = n / 12 * 2 * math.pi + r.uniform(-.2, .2); far = R * r.uniform(.5, 1.18); high = r.uniform(34, 74) * (1.15 if hoop else 1); life = r.uniform(15, 21); s0, s1, t0, t1 = r.uniform(0, 6.3), r.uniform(5, 11) * r.choice([-1, 1]), r.uniform(0, 6.3), r.uniform(4, 9); k = (i + .6) / life; m = min(1, k)
        g = .06 + .94 * (1 - (1 - m) ** 1.35); x, y, z = math.cos(a0) * far * g, math.sin(a0) * far * g, 14 * (1 - m) + high * 4 * m * (1 - m); spin, tip = s0 + s1 * m, t0 + t1 * m
        if k >= 1: tip = 1.25 if hoop else 0
        cx, cy = org[0] + x, org[1] + y * .5 - z * .87; im = Image.new('L', (W, H)); d = ImageDraw.Draw(im); c, s = math.cos(spin), math.sin(spin)
        if k >= 1: s *= .5
        if hoop:
            f = max(.16, abs(math.cos(tip))); P = [(cx + c * math.cos(q) * 10 - s * math.sin(q) * 10 * f, cy + s * math.cos(q) * 10 + c * math.sin(q) * 10 * f) for q in np.linspace(0, 2 * math.pi, 25)]; d.line([(px, py + 1) for px, py in P], fill=26, width=3); d.line(P, fill=25, width=1)
        else:
            L = 13 * max(.35, abs(math.cos(tip * .6))); w = 2.5 * (.55 + .45 * abs(math.sin(tip))); B = 1.6 * L / 13; mid = [(-L, 0), (-L * .4, B), (L * .4, B), (L, 0)]; at = lambda u, v: (cx + c * u - s * v, cy + s * u + c * v); face = 22 if math.sin(tip) > -.2 else 23
            d.polygon([at(u, v - w - .8) for u, v in mid] + [at(u, v + w + .8) for u, v in mid[::-1]], fill=24); d.polygon([at(u, v - w) for u, v in mid] + [at(u, v + w) for u, v in mid[::-1]], fill=face); d.line([at(u, v - w) for u, v in mid], fill=21 if face == 22 else 22, width=1)
        b = np.asarray(im); a[b > 0] = b[b > 0]
        if under is not None and k < 1: im = Image.new('L', (W, H)); e = max(.4, 1 - z / 200) * 8; ImageDraw.Draw(im).ellipse([org[0] + x - e, org[1] + y * .5 - e * .4, org[0] + x + e, org[1] + y * .5 + e * .4], fill=18); b = np.asarray(im); under[(b > 0) & (under == 0)] = 18
WRECK = wreck
def burst(R, seed=5, last=22, slabs=9, big=6, reach=1.5, high=1.0, wreck=False):
    """A blast that strikes `R` dots to each side. -> [(over, under)], its middle on the floor. The fire stands on less than a third of that ground; the slabs fly past its edge."""
    rnd = np.random.default_rng(seed); F = 34 + R * 0.62; far = R * reach; W, H = int(max(F * 2.9, far * 2 + big * 4)), int(F * 2.5 + 20 * high + R * .75); org = (W // 2, int(H - R * .62)); out = []
    X, Yd = np.meshgrid(np.arange(W) - org[0] + .5, np.arange(H) - org[1] + .5); Y = -Yd; cell = 6.5 + F * .085
    T = []
    for q in np.linspace(-0.1, np.pi + .1, 9):
        q2 = q + rnd.uniform(-.17, .17); T.append((q2, F * rnd.uniform(.66, 1.14) * (.74 + .4 * np.sin(np.clip(q2, 0, np.pi))), F * rnd.uniform(.15, .27), rnd.uniform(0, .06), rnd.uniform(-.3, .3) * F))
    P = [(x0 * F + rnd.uniform(-.1, .1) * F, rnd.uniform(.05, .5) * F, F * rnd.uniform(.8, 1.45), F * rnd.uniform(.17, .32), rnd.uniform(-.28, .28) * F, rnd.uniform(.0, .16)) for x0 in np.linspace(-.62, .55, 9)]
    L = [(a0 + rnd.uniform(-.25, .25), far * rnd.uniform(.5, 1), (R * .42 + 16) * high * rnd.uniform(.55, 1.15), big * rnd.uniform(.5, 1.05), rnd.uniform(.16, .28), rnd.uniform(0, 6), rnd.uniform(-.6, .6), rnd.uniform(-.5, .5), rnd.uniform(.72, 1)) for a0 in np.linspace(0, 2 * np.pi, slabs, endpoint=False)]
    for i in range(last):
        t = i / 21.0; A = lambda cx, cy, up, s: two(X / cx + 50, (Yd + up) / cy + 50, seed * 13 + s)
        a, b = A(cell, cell * .9, i * F * .09, 1), A(cell * .5, cell * .5, i * F * .13, 2); f = np.full(X.shape, -1.0); R0 = np.hypot(X, Y * 1.25)
        for q, long, wide, at, bend in T:
            g = np.clip((t - at + .1) / .22, 0, 1); g = 1 - (1 - g) ** 2.2; by = F * .5 * max(0, t - .2)
            e, k = tongue(X, Y, np.cos(q) * by, np.sin(q) * by * .9 + F * .25 * max(0, t - .22), q, long * g, wide * (.75 + .45 * g), bend, (a - .5) * F * .25 + (b - .5) * F * .09); f = np.maximum(f, e - k * b * .62)
        f = np.maximum(f, 1 - R0 / max(1, F * .36 * min(1, t / .1 + .5) * (1 - 1.7 * max(0, t - .16)))); f = f - 1.75 * max(0, t - .1) * (a * .75 + b * .65) - np.clip((-F * .2 * np.sqrt(np.clip(1 - (X / (F * .7)) ** 2, 0, 1)) + (a - .5) * F * .2 - Y) * .14, 0, 3)
        heat = f * .75 + (.92 if i < 2 else .6) - 1.05 * max(0, t - .07) - R0 / (F * 2.6) + (b - .5) * .25; p = toned(f, heat)
        if i > 1: p[p == 1] = 2
        cold = (p > 0) & (heat < .07); p[cold] = 7; p[cold & (f < .12)] = 8
        # (the soot: torn up out of the fire, leaning, thinner the higher it is and the longer it lasts)
        if i > 2:
            u = t - .12; pl = [(x0 * (1 + .5 * v) + F * .3 * v, y0 + F * .95 * v, long * (.62 + .6 * min(1, v / .42)), wide * (.42 + .95 * min(1, v / .3)), bend, 1.5 * max(0, t - .4 - at * .6)) for x0, y0, long, wide, bend, at in P for v in [u - at] if v > 0]
            p = soot(p, X, Y, pl, .26 + .2 * t, cell, i * F * .05 / cell, seed * 7, .085 + .15 * t, F * .15)
        p = crumbs(p, int(10 + F * .35 * (1 + 2 * t))); q = np.zeros_like(p)
        # (one thin ring of dust, low, running out over the floor)
        w = i / 13.0
        if 0 < i and w < 1:
            rr = R * 1.32 * (1 - (1 - w) ** 2.4); D = np.hypot(X, Yd * 2); n = two(np.arctan2(Yd * 2, X) * (3 + R / 22) + 30, D / 26 + 30 - i * .2, seed + 3); band = (4.5 + R * .05) * (1 - w * .55); inn = np.abs(D - rr + (n - .5) * band * 1.5) / band; hole = two(X / 7 + 20, Yd / 3.4 + 20, seed + 4) < .2 + .55 * w
            q[(inn < 1) & ~hole] = 20; q[(inn < .55) & ~hole & (D > rr)] = 19; q = crumbs(q, 6)
        for a0, dist, h, s, th, tn, tp, sp, life in L:
            k = (i + .7) / (17 * life)
            if k < 1: g = .12 + .88 * (1 - (1 - k) ** 1.5); slab(p, q, org, (math.cos(a0) * dist * g, math.sin(a0) * dist * g, h * 4 * k * (1 - k)), s, s * th, tn, tp + k * 7 * (1 if sp > 0 else -1), sp * 3 + k * 2)
            elif k < 1.32: slab(p, None, org, (math.cos(a0) * dist, math.sin(a0) * dist, 0), s, s * th, tn, 0.0, sp * 3 + 2)
        if wreck and i: WRECK(p, q, org, i, R, seed)
        out.append((p, q))
    return out, org
def muzzle(dx, dy, k=1.0, seed=2, last=11):
    """The mouth's fire along the gun's way on the picture: one long torn tongue, two jets to the sides, a little smoke. (`dx`, `dy`: a unit's length there; short where the gun looks at us)"""
    a0 = math.atan2(-dy, dx); f0 = .5 + .5 * min(1, math.hypot(dx, dy)); S = 74 * k; W = int(S * 3); org = (W // 2, W // 2); X, Yd = np.meshgrid(np.arange(W) - org[0] + .5, np.arange(W) - org[1] + .5); Y = -Yd; r = np.random.default_rng(seed); out = []; cell = 7.5 * k ** .5
    T = [(0, 1.3 * f0, .2, 0, .03), (.3, .82 * f0, .13, .0, .1), (-.33, .74 * f0, .13, .02, -.1), (1.5, .62, .15, 0, -.1), (-1.5, .58, .145, 0, .12)]
    for i in range(last):
        t = i / 11.0; al, ac = X * math.cos(a0) + Y * math.sin(a0), -X * math.sin(a0) + Y * math.cos(a0)
        a, b = two((al - i * S * .1) / cell / 1.6 + 60, ac / cell + 60, seed + 1), two((al - i * S * .15) / cell / 1.3 * 2 + 60, ac / cell * 2 + 60, seed + 2); f = np.full(X.shape, -1.0)
        for q, long, wide, at, bend in T:
            g = np.clip((t - at + .16) / .26, 0, 1); g = 1 - (1 - g) ** 2.4; by = S * (.5 if abs(q) < 1 else .22) * max(0, t - .18); w = a0 + q
            e, kk = tongue(X, Y, math.cos(w) * by, math.sin(w) * by, w, S * long * g, S * wide * (.8 + .4 * g), bend * S, (a - .5) * S * .13 + (b - .5) * S * .06); f = np.maximum(f, e - kk * b * .6)
        f = f - 1.9 * max(0, t - .12) * (a * .7 + b * .7); heat = f * .75 + (.95 if i < 2 else .62) - 1.15 * max(0, t - .1) - np.hypot(X, Y) / (S * 3.4) + (b - .5) * .25; p = toned(f, heat)
        if i > 1: p[p == 1] = 2
        cold = (p > 0) & (heat < .08); p[cold] = 7; p[cold & (f < .12)] = 8
        if i > 2:
            pl = []
            for q, o, k2 in ((0, .5, 1), (.2, .74, .8), (-.2, .3, .8), (1.45, .3, .8), (-1.45, .26, .7)): w = a0 + q; oo = S * o * (.7 + .5 * t) * (f0 if abs(q) < 1 else 1); pl.append((math.cos(w) * oo, math.sin(w) * oo + S * .2 * t, S * .5 * k2 * (.5 + .7 * t), S * .1 * k2, S * .08 * (1 if q > 0 else -1), 1.5 * max(0, t - .4)))
            p = soot(p, X, Y, pl, .35, cell * .8, i * .5, seed, .05 + .12 * t, S * .1)
        out.append(crumbs(p, 12))
    return out, org
def near(img, at, rx, ry):
    """The piece of a picture within so much of a point: its dots, their places, and how it goes back."""
    W, H = img.size; x0, x1, y0, y1 = max(0, int(at[0] - rx)), min(W, int(at[0] + rx) + 1), max(0, int(at[1] - ry)), min(H, int(at[1] + ry) + 1)
    if x0 >= x1 or y0 >= y1: return None
    Y, X = np.mgrid[y0:y1, x0:x1].astype(float)
    def back(a): img.paste(Image.fromarray(np.clip(a, 0, 255).astype('uint8')), (x0, y0)); return img
    return np.asarray(img.crop((x0, y0, x1, y1)).convert('RGB')).astype(float), Y, X, back
def warm(img, at, r, k=1.0):
    """Its light on the floor: three flat steps, orange, their edges broken by the paving."""
    n = near(img, at, r * 1.15, r * .6)
    if n is None: return img
    a, Y, X, back = n; d = np.hypot((X - at[0]) / r, (Y - at[1]) / (r * 0.52)) + (noise(X / 13, Y / 7, 5) - 0.5) * 0.24
    for lim, f in ((1.0, 0.16), (0.72, 0.18), (0.42, 0.2)):
        m = (d < lim)[..., None]; a = np.where(m, a + (np.array([255, 150, 50]) * (0.25 + a / 255 * 1.1) - a * 0.35) * f * k, a)
    return back(a)
def scorch(img, at, r, k=0.6):
    n = near(img, at, r * 1.3, r * .66)
    if n is None: return img
    a, Y, X, back = n; d = np.hypot((X - at[0]) / r, (Y - at[1]) / (r * 0.5)) + (noise(X / 7, Y / 4, 9) - 0.5) * 0.5
    for lim, f in ((1.0, 0.3), (0.62, 0.4)): a = np.where((d < lim)[..., None], a * (1 - f * k) + np.array([20, 14, 30]) * f * k, a)
    return back(a)
def shade(img, at, w, h, k=0.45):
    """A figure's own shadow on the floor."""
    n = near(img, at, w + 1, h + 1)
    if n is None: return img
    a, Y, X, back = n; m = (np.hypot((X - at[0]) / w, (Y - at[1]) / h) < 1)[..., None]; return back(np.where(m, a * (1 - k) + np.array([10, 8, 24]) * k, a))
