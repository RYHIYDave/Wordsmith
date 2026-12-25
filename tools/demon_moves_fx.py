# WHAT THE DEMON'S MOVES DO TO THE FLOOR, in the game's dots, one byte a dot, in the attack kit's hellfire (art/attacks-anew-2, attack_materials.gd `hell`): the fire is the kit's own pictures
# (assets/attacks/fire.png); here are the floor gone soft under him, the gate, and the floor's pieces thrown up.
import json, math, os
import numpy as np
from PIL import Image, ImageDraw
HELL = ['#e8ffff', '#b0fbf6', '#5eeef0', '#22d0e0', '#1396ac', '#0c5468', '#0e1c2a', '#12829a']          # 1-8 the kit's hellblaze: 7 soot, 8 its glowing rim
WALL = ['#081018', '#0f2230', '#17384a', '#205a70']                                                      # 9-12 the floor's broken edge, lit from below by it
SLAB = ['#d8b98a', '#a8855c', '#6c5242', '#2c2430', '#1ea4b8']                                           # 13-17 a piece of the floor: top lit, top turned away, side, edge, the side that looks at the fire
SHADE = ['#0a0c1a']                                                                                      # 18 half clear: a shadow; the floor sagging
HEX = HELL + WALL + SLAB + SHADE
PAL = np.array([[0, 0, 0, 0]] + [[int(h[i:i + 2], 16) for i in (1, 3, 5)] + [96 if n == 17 else 255] for n, h in enumerate(HEX)], np.uint8)
def rgba(a, slab=None):
    p = PAL.copy()
    if slab:
        for i, h in enumerate(slab): p[13 + i, :3] = [int(h[j:j + 2], 16) for j in (1, 3, 5)]
    return Image.fromarray(p[a], 'RGBA')
def _hash(x, y, s):
    v = (x.astype(np.int64) * 374761393 + y.astype(np.int64) * 668265263 + s * 974711) & 0xffffffff; v = ((v ^ (v >> 13)) * 1274126177) & 0xffffffff
    return ((v ^ (v >> 16)) & 0xffff) / 65535.0
def noise(x, y, s):
    xi, yi = np.floor(x), np.floor(y); fx, fy = x - xi, y - yi; fx, fy = fx * fx * (3 - 2 * fx), fy * fy * (3 - 2 * fy)
    a, b, c, d = _hash(xi, yi, s), _hash(xi + 1, yi, s), _hash(xi, yi + 1, s), _hash(xi + 1, yi + 1, s)
    return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy
def two(x, y, s): return np.clip(((noise(x, y, s) * 2 + noise(x * 2, y * 2, s + 7)) / 3 - 0.5) * 1.7 + 0.5, 0, 1)
def crumbs(a, least=9):
    from scipy import ndimage
    lab, n = ndimage.label(a > 0, np.ones((3, 3)))
    if n: a[(np.bincount(lab.ravel())[lab] < least) & (a > 0)] = 0
    return a
def grid(W, H, org): X, Y = np.meshgrid(np.arange(W) - org[0] + .5, np.arange(H) - org[1] + .5); return X, Y
def gate(R, wall, t=0.0, seed=3, cracks=7, hot=0.5, sag=0.0):
    """A hole in the floor `R` dots to each side with the fire in it: its broken edge (`wall` dots of it seen on the far side), cracks that run out from it. `hot`: how bright it burns. Its middle on the floor."""
    rnd = np.random.default_rng(seed); W, H = int(R * 5.4), int(R * 2.9); org = (W // 2, H // 2); X, Yp = grid(W, H, org); a = np.zeros((H, W), np.uint8)
    n = 17; an = np.sort((np.arange(n) + rnd.uniform(-.3, .3, n)) / n * 2 * np.pi); rr = R * rnd.uniform(.82, 1.06, n)
    pts = [(org[0] + math.cos(q) * r, org[1] + math.sin(q) * r * .5) for q, r in zip(an, rr)]
    im = Image.new('L', (W, H)); ImageDraw.Draw(im).polygon(pts, fill=1); hole = np.asarray(im) > 0
    if sag > 0:
        D = np.hypot(X, Yp * 2); k = np.hypot(X, Yp * 2) / R + (noise(X / 15 + 9, Yp / 8 + 9, seed) - .5) * .16
        for b0, b1 in ((1.0, 1.1), (1.24, 1.31), (1.5, 1.545)): a[(k > b0) & (k < b0 + (b1 - b0) * sag * 1.5) & ~hole] = 18
    # (its cracks: few, long, none as long as the next, at uneven distances: torn open wide at the hole, narrowing in jerks to one point. The two longest let one long splinter go near their root)
    d = Image.new('L', (W, H)); g = ImageDraw.Draw(d); rc = np.random.default_rng(seed * 31 + 7)
    def crack(x, y, q, long, wide, split):
        n = max(4, int(long / max(7, R * .13))); P = [(x, y)]; turn = q
        for k in range(n): turn = q + (turn - q) * .4 + rc.uniform(.25, .8) * (1 if k % 2 else -1); l = long / n * rc.uniform(.55, 1.5); P.append((P[-1][0] + math.cos(turn) * l, P[-1][1] + math.sin(turn) * l * .5))
        half = [wide * (1 - k / n) ** 1.25 * (1 if k == 0 else rc.uniform(.55, 1.3)) for k in range(n + 1)]; ox, oy = -math.sin(q), math.cos(q) * .5
        def body(more, upto): return [(px + ox * (h + more), py + oy * (h + more) - (more > 0) * .5) for (px, py), h in list(zip(P, half))[:upto + 1]] + [(px - ox * (h + more) * .8, py - oy * (h + more) * .8 + (more > 0) * .5) for (px, py), h in list(zip(P, half))[:upto + 1]][::-1]
        if split: m = 1 + n // 5; crack(*P[m], q + rc.choice([-1, 1]) * rc.uniform(.45, .7), long * rc.uniform(.4, .6), wide * .6, False)
        g.polygon(body(1.3, n), fill=7); g.line(P, fill=7, width=1)
        for upto, tone in ((n, 5), (max(1, n * 2 // 3), 4), (max(1, n // 3), 3)): g.polygon(body(0, upto), fill=tone); g.line(P[:upto + 1], fill=tone, width=1)
    k = max(3, round(cracks * .6)) if cracks else 0; far_ = np.array([1.25, .3, .85, .45, 1.05, .22, .6])[:k] * (1 if R > 30 else .8); rc.shuffle(far_); qs = np.cumsum(rc.uniform(.55, 1.6, max(1, k))); qs = qs / (qs[-1] + rc.uniform(.6, 1.3)) * 2 * np.pi + rc.uniform(0, 6)
    for q, f in zip(qs[:k], far_[:k]): crack(org[0] + math.cos(q) * R * .88, org[1] + math.sin(q) * R * .44, q, R * f, max(1.2, min(5, R * .045)) * (.7 + f * .5), f > 1 and R > 30)
    c = np.asarray(d); a = np.where(c > 0, c, a)
    # (what burns in it: long slow swirls, dark between, white only in its heart)
    u, v = X / R, Yp * 2 / R; w = two(u * 2 + 20, v * 2 + 20 - t, seed + 2) - .5; f = two(u * 2.6 + w * 2.2 + 40, v * 3.4 - w * 1.6 + 40 + t, seed + 5); f = 1 - np.abs(f - .5) * 2.6
    heat = f * .72 + (1 - np.hypot(u, v)) * .55 + hot - .5; p = np.full(a.shape, 7, np.uint8)
    for lim, k in ((.2, 6), (.38, 5), (.56, 4), (.74, 3), (.94, 2), (1.14, 1)): p[heat > lim] = k
    a[hole] = p[hole]
    # (the broken edge, seen on the side away from us, lit from below; a lip of light where it stops)
    up = np.zeros_like(hole); far = np.zeros(hole.shape, np.int32)
    for i in range(1, wall + 1): m = hole & ~np.roll(hole, i, 0) & (far == 0); far[m] = i
    j = noise(X / 5 + 50, Yp * 0 + 3, seed) ; m = far > 0; a[m] = np.where(far[m] > wall * .72, 12, np.where(far[m] > wall * .4, 11, 10)); a[m & (j > .72)] = 9
    lip = hole & ~np.roll(hole, -1, 0); a[lip] = 8
    lip = ~hole & np.roll(hole, -1, 0); a[lip] = 13 if wall > 4 else 8
    return crumbs(a, 14), org
def slab(a, under, org, at, size, thick, turn, tip, spin):
    """A flat piece of the floor in the air: its broad face, its sides, an edge the fire under it lights; and its shadow on the ground."""
    x, y, z = at; W, H = a.shape[1], a.shape[0]; c, s = math.cos(turn), math.sin(turn); ct, st = math.cos(tip), math.sin(tip); cs, ss = math.cos(spin), math.sin(spin)
    def tr(p): u, v, w = p; u, v = u * cs - v * ss, u * ss + v * cs; v, w = v * ct - w * st, v * st + w * ct; u, v = u * c - v * s, u * s + v * c; return (u, v, w)
    see = lambda p: (org[0] + x + p[0], org[1] + (y + p[1]) * .5 - (z + p[2]) * .87); n = tr((0, 0, 1)); up = 1 if n[2] * .5 + n[1] * .866 > 0 else -1
    Q = [(-size, -size * .72), (size * .86, -size * .8), (size, size * .62), (-size * .5, size * .8), (-size * 1.05, size * .2)]; top = [tr((u, v, up * thick)) for u, v in Q]; low = [tr((u, v, -up * thick)) for u, v in Q]
    im = Image.new('L', (W, H)); d = ImageDraw.Draw(im); m = len(Q); d.polygon([see(p) for p in low], fill=17)
    for i in range(m): q = [see(top[i]), see(top[(i + 1) % m]), see(low[(i + 1) % m]), see(low[i])]; d.polygon(q, fill=15 if (q[0][0] + q[1][0]) / 2 < org[0] + x else 16)
    nz = (n[0] * -.55 + n[2] * .75 - n[1] * .2) * up; d.polygon([see(p) for p in top], fill=13 if nz > .38 else 14 if nz > -.1 else 15); b = np.asarray(im); a[b > 0] = b[b > 0]
    if under is not None:
        im = Image.new('L', (W, H)); k = max(.45, 1 - z / 260) * size; ImageDraw.Draw(im).ellipse([org[0] + x - k, org[1] + y * .5 - k * .42, org[0] + x + k, org[1] + y * .5 + k * .42], fill=18); b = np.asarray(im); under[(b > 0) & (under == 0)] = 18
def thrown(R, k, n, big, high, seed=7, inner=.5, clear=0):
    """The floor's pieces out of a burst `R` dots round, `k` of the way through their flight (0 to 1). -> (over, under), org"""
    rnd = np.random.default_rng(seed); W, H = int(R * 4 + 60), int(R * 1.4 + high * 1.1 + 60); org = (W // 2, int(H - R * .8 - 12)); a, u = np.zeros((H, W), np.uint8), np.zeros((H, W), np.uint8)
    L = []
    for i in range(n):
        q = (i + rnd.uniform(-.35, .35)) / n * 2 * np.pi; far = R * rnd.uniform(.95, 1.7); h = high * rnd.uniform(.35, 1); s = big * rnd.uniform(.4, 1); g = inner + (1 - inner) * k; L.append((math.sin(q) * far * g, math.cos(q) * far * g, h * 4 * k * (1 - k), s, rnd.uniform(0, 6), rnd.uniform(-.7, .7) + k * 5 * rnd.choice([-1, 1]), rnd.uniform(0, 6)))
    for y, x, z, s, tn, tp, sp in sorted(L):
        if abs(x) < clear and y > -R * .8: continue
        slab(a, u, org, (x, y, z), s, s * .24, tn, tp, sp)
    return a, u, org
class Fire:
    """The kit's own fire pictures, by name and number."""
    def __init__(s, sheet, table): s.a = np.asarray(Image.open(sheet).convert('L')) // 25; s.j = json.load(open(table))['pics']
    def pic(s, n, i, flip=False, k=1.0):
        p = s.j[n]; i = min(i, len(p['at']) // 2 - 1); x, y = p['at'][2 * i:2 * i + 2]; t = s.a[y:y + p['h'], x:x + p['w']]; ax, ay = p['ax'], p['ay']
        if n == 'column':
            # (its foot is torn and round: it does not stand on a line)
            Y, X = np.mgrid[0:t.shape[0], 0:t.shape[1]]; low = ay - 20 * (np.abs(X - ax) / 62.0) ** 2 - 9 * noise(X / 4.0 + 7, X * 0 + 2.0 + i, 5); t = np.where(Y > low, 0, t)
        if flip: t = t[:, ::-1]; ax = p['w'] - ax
        if k != 1: h, w = int(t.shape[0] * k), int(t.shape[1] * k); t = t[(np.arange(h) / k).astype(int)][:, (np.arange(w) / k).astype(int)]; ax, ay = ax * k, ay * k
        return t, (int(ax), int(ay))
def near(img, at, rx, ry):
    W, H = img.size; x0, x1, y0, y1 = max(0, int(at[0] - rx)), min(W, int(at[0] + rx) + 1), max(0, int(at[1] - ry)), min(H, int(at[1] + ry) + 1)
    if x0 >= x1 or y0 >= y1: return None
    Y, X = np.mgrid[y0:y1, x0:x1].astype(float)
    def back(a): img.paste(Image.fromarray(np.clip(a, 0, 255).astype('uint8')), (x0, y0)); return img
    return np.asarray(img.crop((x0, y0, x1, y1)).convert('RGB')).astype(float), Y, X, back
def lit(img, at, r, k=1.0):
    """Its light on the floor: three flat steps, cyan, their edges broken by the paving."""
    n = near(img, at, r * 1.15, r * .6)
    if n is None: return img
    a, Y, X, back = n; d = np.hypot((X - at[0]) / r, (Y - at[1]) / (r * .52)) + (noise(X / 13, Y / 7, 5) - .5) * .24
    for lim, f in ((1.0, .13), (.72, .15), (.42, .17)): a = np.where((d < lim)[..., None], a + (np.array([40, 200, 220]) * (.22 + a / 255 * 1.0) - a * .5) * f * k, a)
    return back(a)
def shade(img, at, w, h, k=.45):
    n = near(img, at, w + 1, h + 1)
    if n is None: return img
    a, Y, X, back = n; m = (np.hypot((X - at[0]) / w, (Y - at[1]) / h) < 1)[..., None]; return back(np.where(m, a * (1 - k) + np.array([10, 8, 24]) * k, a))
def dusk(img, k, keep=None):
    """The hall goes darker while his gate burns."""
    a = np.asarray(img).astype(float); a = a * (1 - k) + a * np.array([.55, .8, .95]) * k * .7; return Image.fromarray(np.clip(a, 0, 255).astype('uint8'))
