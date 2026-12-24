# THE WARRIOR'S PAGE AND FILM: what they are painted with: the game's own monsters out of their baked sheets, floors healed where a figure stood, shadows, slabs of
# the floor, cracks, and the sheet his weapon itself sweeps. (foe, heal, put, noise, slab, shade: as on art/hero-cannoneer, tools/heroes6_cannoneer_{kit,fx}.py.)
import json, math, os, warnings
import numpy as np
from PIL import Image, ImageDraw, ImageFont
warnings.filterwarnings('ignore')
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = os.path.join(ROOT, 'godot/assets')
_m = {}
def foe(kind, face, lst, f):
    """One picture of a monster: (picture, its foot's place in it). face 0..3, lst: 0 stand 1 walk 2 strike 3 struck 4 fall"""
    if kind not in _m:
        d = json.load(open(f'{A}/monsters/{kind}.json')); _m[kind] = (d, {}, {tuple(d['at'][i:i + 3]): d['at'][i + 3] for i in range(0, len(d['at']), 4)})
    d, sh, at = _m[kind]; fr = at[(face, lst, f)]; s, x, y, w, h, p = d['frames'][fr]
    if s not in sh: sh[s] = Image.open(f"{A}/monsters/{d['sheets'][s]}").convert('RGBA')
    P = d['parts'][p]; k = P.get('density', 2)
    return sh[s].crop((x, y, x + w, y + h)), (round(P['ax'] * k), round(P['ay'] * k))
def heal(img, box, look=((-420, 420), (-230, 230)), avoid=(), step=2, b=8):
    """The floor put back where a figure stood: the piece of the same picture whose edge fits best."""
    a = np.asarray(img.convert('RGB')).astype(np.int32); H, W, _ = a.shape; x0, y0, x1, y1 = box
    X0, Y0, X1, Y1 = x0 - b, y0 - b, x1 + b, y1 + b; ring = np.ones((Y1 - Y0, X1 - X0), bool); ring[b:-b, b:-b] = False
    want = a[Y0:Y1, X0:X1][ring]; best = None
    for dy in range(look[1][0], look[1][1], step):
        for dx in range(look[0][0], look[0][1], step):
            if abs(dx) < x1 - x0 and abs(dy) < y1 - y0: continue
            u0, v0, u1, v1 = X0 + dx, Y0 + dy, X1 + dx, Y1 + dy
            if u0 < 0 or v0 < 0 or u1 > W or v1 > H: continue
            if any(u0 < q[2] and u1 > q[0] and v0 < q[3] and v1 > q[1] for q in avoid): continue
            e = np.abs(a[v0:v1, u0:u1][ring] - want).sum()
            if best is None or e < best[0]: best = (e, dx, dy)
    _, dx, dy = best; out = img.copy(); q = 7; yy, xx = np.mgrid[y0 - q:y1 + q, x0 - q:x1 + q]; e = np.minimum(np.minimum(xx - x0 + q, x1 + q - xx), np.minimum(yy - y0 + q, y1 + q - yy)) / (2 * q); m = (np.random.default_rng(3).random(e.shape) < e).astype('uint8') * 255
    out.paste(img.crop((x0 - q + dx, y0 - q + dy, x1 + q + dx, y1 + q + dy)), (x0 - q, y0 - q), Image.fromarray(m)); return out
def put(img, pic, foot, at, dark=0):
    if dark: 
        p = np.asarray(pic).astype(float); p[..., :3] *= 1 - dark; pic = Image.fromarray(p.astype('uint8'), 'RGBA')
    img.paste(pic, (round(at[0] - foot[0]), round(at[1] - foot[1])), pic)
HEX = ['#fffbe6', '#ffe98a', '#ffc23a', '#ff8a1e', '#e84a14', '#96221a', '#2c1a26', '#d8481a',    # 1-8 the attacks' fire (blaze): 7 soot, 8 its glowing rim
       '#0e0b13', '#1a1621', '#2a2533', '#423c4e', '#5e2a22',                                     # 9-13 soot: black to dark violet grey; 13 where the fire lights it from below
       '#c4bcc4', '#8c8494', '#5a5468', '#322c44',                                                # 14-17 a slab: its lit top, its top turned away, its side, its edge
       '#0c0a1a', '#b8a894', '#8a7a70']                                                            # 18 its shadow on the floor, 19-20 dust: the floor is seen through all three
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

def near(img, at, rx, ry):
    """The piece of a picture within so much of a point: its dots, their places, and how it goes back."""
    W, H = img.size; x0, x1, y0, y1 = max(0, int(at[0] - rx)), min(W, int(at[0] + rx) + 1), max(0, int(at[1] - ry)), min(H, int(at[1] + ry) + 1)
    if x0 >= x1 or y0 >= y1: return None
    Y, X = np.mgrid[y0:y1, x0:x1].astype(float)
    def back(a): img.paste(Image.fromarray(np.clip(a, 0, 255).astype('uint8')), (x0, y0)); return img
    return np.asarray(img.crop((x0, y0, x1, y1)).convert('RGB')).astype(float), Y, X, back

def shade(img, at, w, h, k=0.45):
    """A figure's own shadow on the floor."""
    n = near(img, at, w + 1, h + 1)
    if n is None: return img
    a, Y, X, back = n; m = (np.hypot((X - at[0]) / w, (Y - at[1]) / h) < 1)[..., None]; return back(np.where(m, a * (1 - k) + np.array([10, 8, 24]) * k, a))

CYAN = [(8, 66, 92), (15, 112, 140), (28, 166, 196), (74, 222, 232), (170, 250, 248), (255, 255, 255)]
FIRE = [(110, 24, 26), (170, 40, 20), (226, 84, 20), (255, 146, 34), (255, 206, 96), (255, 248, 214)]
def sweep(size, path, at, k=1.0, inner=.28, ramp=CYAN, seed=3, last=26, thin=1.0):
    """THE SHEET THE WEAPON SWEEPS: from its root and its head in every eighth of a picture (path, newest first), torn by a burn map: oldest and innermost goes first.
    -> (behind him, before him): two pictures of the whole size."""
    W, H = size; o = [np.zeros((H, W, 4), np.uint8) for _ in (0, 1)]; best = np.full((H, W), 9.0)
    n = min(last, len(path) - 1)
    while n > 2 and math.hypot(path[n][2] - path[n - 1][2], path[n][3] - path[n - 1][3]) < 1.1: n -= 1
    P = np.array(path[:n + 1], float)
    run = np.concatenate([[0], np.cumsum(np.hypot(np.diff(P[:, 2]), np.diff(P[:, 3])))]); full = max(1.0, run[-1])
    for i in range(n):
        a, b = P[i], P[i + 1]; steps = max(2, int(run[i + 1] - run[i]) * 2 + 1)
        for t in np.linspace(0, 1, steps, endpoint=False):
            q = a + (b - a) * t; u = (run[i] + (run[i + 1] - run[i]) * t) / full; L = math.hypot(q[2] - q[0], q[3] - q[1]); m = int(L * 2) + 2
            v = np.linspace(inner, 1, m); x = at[0] + q[0] + (q[2] - q[0]) * v; y = at[1] + q[1] + (q[3] - q[1]) * v
            c, along = np.full(m, 0.0), np.full(m, u * full)
            # (streaks that run its way, rags torn out of its inner side, holes; the edge itself breaks up behind him)
            n1 = noise(along / 42 + 7, v * 11 + seed, seed); n2 = noise(along / 15 + 3, v * 23 + seed, seed + 5); n3 = noise(along / 9 + 11, np.full(m, seed * 1.7), seed + 9)
            edge = inner + (1 - inner) * u ** 1.15; f = (v - edge) / max(.05, 1 - inner) * 1.25 + (1 - u) * .5 * thin - (n1 * .8 + n2 * .5) * (.32 + u * 1.15) + .1
            f = np.where((np.abs(n1 - .5) < .05 + .1 * u) & (v < .93), -1, f); rim = v > .95 + .03 * u
            on = f > 0; on = on | (rim & (n3 > u * 1.25 - .28)); tone = np.clip(f * 2.2 + (v - .6) * 3.2 + (1 - u) * .9 + n2 * .8 - .6, 0, 4).astype(int); tone[rim] = 5 if u < .32 else 4 if u < .6 else 3
            X, Y = np.floor(x).astype(int), np.floor(y).astype(int); ok = on & (X >= 0) & (Y >= 0) & (X < W) & (Y < H)
            z = 1 if q[4] > 0 else 0
            for xx, yy, tt in zip(X[ok], Y[ok], tone[ok]):
                if u < best[yy, xx]: best[yy, xx] = u; o[z][yy, xx] = (*ramp[tt], 255); o[1 - z][yy, xx] = 0
    out = []
    for p in o:
        m = p[..., 3] > 0; near4 = sum(np.roll(np.roll(m, dy, 0), dx, 1).astype(int) for dx in (-1, 0, 1) for dy in (-1, 0, 1)) - m; p[(near4 < 3) & m] = 0
        hole = (~m) & (near4 >= 7)
        ys, xs = np.nonzero(hole)
        for y, x in zip(ys, xs):
            for dy, dx in ((0, 1), (1, 0), (0, -1), (-1, 0)):
                if 0 <= y + dy < H and 0 <= x + dx < W and m[y + dy, x + dx]: p[y, x] = p[y + dy, x + dx]; break
        out.append(Image.fromarray(p, 'RGBA'))
    return out
def bite(img, at, way=0, r=17, seed=1, ramp=CYAN):
    """Where it strikes: a torn gash along the way the weapon goes, and a few splinters off its far end. No star."""
    d = ImageDraw.Draw(img); g = np.random.default_rng(seed); a = math.radians(way); ux, uy = math.cos(a), -math.sin(a); nx, ny = -uy, ux
    n = 9; T = np.linspace(-1, .8, n)
    for w, c, l in ((3.4, 1, 1.0), (2.4, 3, .84), (1.1, 5, .5)):
        up = [(at[0] + ux * t * r * l + nx * w * (1 - t * t) * g.uniform(.5, 1.3), at[1] + uy * t * r * l + ny * w * (1 - t * t) * g.uniform(.5, 1.3)) for t in T]; dn = [(at[0] + ux * t * r * l - nx * w * (1 - t * t) * g.uniform(.3, 1), at[1] + uy * t * r * l - ny * w * (1 - t * t) * g.uniform(.3, 1)) for t in T[::-1]]
        d.polygon(up + dn, fill=ramp[c])
    for i in range(5):
        q = a + g.normal(0, .34); s0, l = r * g.uniform(.8, 1.3), g.uniform(3, 8); x, y = at[0] + math.cos(q) * s0, at[1] - math.sin(q) * s0; d.line([(x, y), (x + math.cos(q) * l, y - math.sin(q) * l)], fill=ramp[[3, 2, 4, 2, 3][i]], width=1 + (i % 2))
    return img
def shatter(img, at, rx, seed=2, ry=None, lit=(60, 214, 228), rings=(5, 8, 11), deep=1.0):
    """The paving broken: long shards round the blow, each shoved and tilted, dark clefts between them, wide in the middle, closing outward; a light only at their bottom."""
    ry = ry or rx * .5; p = near(img, at, rx * 1.15, ry * 1.15)
    if p is None: return img
    a, Y, X, back = p; g = np.random.default_rng(seed); u, v = (X - at[0]) / rx, (Y - at[1]) / ry; wob = noise(X / 5, Y / 3, seed) - .5; u, v = u + wob * .05, v + wob * .05; pts = [(g.uniform(-.06, .06), g.uniform(-.06, .06), 0)]
    for k, n in enumerate(rings):
        q0 = g.uniform(0, 6.28)
        for i in range(n): q = q0 + (i + g.uniform(-.28, .28)) / n * 6.283; R = (k + .9) / (len(rings) + .25) * g.uniform(.86, 1.14); pts.append((math.cos(q) * R, math.sin(q) * R, k + 1))
    A = np.array(pts); D = np.stack([np.hypot(u - x, v - y) * (1 + .1 * (k == 0)) for x, y, k in pts]); o = np.argsort(D, 0); d1 = np.take_along_axis(D, o[:1], 0)[0]; d2 = np.take_along_axis(D, o[1:2], 0)[0]; me = o[0]
    far = np.hypot(u, v); on = np.array([k < len(rings) or g.random() < .55 for _, _, k in pts])[me] & (far < 1.1); gap = (.075 * (1 - far * .8)).clip(.012) * deep; sh = g.uniform(-1, 1, (len(pts), 3))[me]
    H, W = a.shape[:2]; yy, xx = np.mgrid[0:H, 0:W]; b = a[np.clip(yy + np.round(sh[..., 0] * 5).astype(int), 0, H - 1), np.clip(xx + np.round(sh[..., 1] * 7).astype(int), 0, W - 1)]
    # (each shard is tilted: lighter toward the side it lifts, its upper lip catching the light)
    tilt = 1 + sh[..., 2] * .3 * (1.15 - far); b = b * tilt[..., None]; e = d2 - d1; ed = np.roll(e, 1, 0); lip = (e > gap) & (ed <= np.roll(gap, 1, 0)); b = np.where(lip[..., None], b * 1.45 + 26, b)
    hole = e <= gap; bot = hole & (e < gap * .45) & (far < .62); c = np.array(lit if lit else (0, 0, 0), float); b = np.where(hole[..., None], a * .2 + np.array([4, 3, 12]), b)
    if lit: b = np.where(bot[..., None], b * .4 + c * (.75 - far)[..., None].clip(0), b)
    return back(np.where(on[..., None], b, a))
def stones(img, at, r, n=9, high=46, big=7, seed=4, tones=None):
    """Slabs of this very floor thrown up."""
    g = np.random.default_rng(seed); W, H = img.size; lay = np.zeros((H, W), np.uint8); und = np.zeros((H, W), np.uint8); t = tones or np.asarray(img.convert('RGB')).reshape(-1, 3).mean(0)
    pal = PAL.copy(); t = np.array(t, float)
    for i, k in ((14, 1.6), (15, 1.2), (16, .75), (17, .4)): pal[i, :3] = np.clip(t * k + (24 if i == 14 else 8), 0, 255)
    for i in range(n): q = g.uniform(0, 6.28); d = r * g.uniform(.35, 1.1); s = big * g.uniform(.5, 1.1); slab(lay, und, at, (math.cos(q) * d, math.sin(q) * d, high * g.uniform(.3, 1.1)), s, s * g.uniform(.16, .28), g.uniform(0, 6), g.uniform(-1.4, 1.4), g.uniform(0, 6))
    return Image.fromarray(pal[und], 'RGBA'), Image.fromarray(pal[lay], 'RGBA')
def dust(img, at, r, seed=1, k=.4, tone=None, n=14, flat=.42, thick=1.0):
    """What the floor gives off: low torn rags of its own colour, the floor seen through them."""
    p = near(img, at, r * 1.4, r * .9)
    if p is None: return img
    a, Y, X, back = p; q = np.hypot((X - at[0]) / r, (Y - at[1]) / (r * flat)); v = two(X / 9 + 40, Y / 5 + 40, seed) - np.abs(q - .8) * 1.5 * (2 - thick)
    c = np.array(tone if tone is not None else a.reshape(-1, 3).mean(0) * 1.5 + 34, float)
    for lim, f in ((.12, .5), (.34, .5)): a = np.where((v > lim)[..., None], a * (1 - k * f) + c * k * f, a)
    return back(a)
def glow(img, at, r, k=.5, c=(60, 220, 232)):
    """His light on the floor, in three flat steps, its edge broken by the paving."""
    p = near(img, at, r * 1.15, r * .62)
    if p is None: return img
    a, Y, X, back = p; d = np.hypot((X - at[0]) / r, (Y - at[1]) / (r * .52)) + (noise(X / 13, Y / 7, 5) - .5) * .24
    for lim, f in ((1, .13), (.72, .15), (.42, .17)): a = np.where((d < lim)[..., None], a + (np.array(c) * (.2 + a / 255 * 1.2) - a * .15) * f * k * 2, a)
    return back(a)

def wake(size, at, long, high, seed=3, ramp=CYAN):
    """The air a lunge tears open behind its point: long thin shards along its line, none over him."""
    W, H = size; im = Image.new('RGBA', size); d = ImageDraw.Draw(im); g = np.random.default_rng(seed)
    for i in range(15):
        y = at[1] + g.normal(0, .42) * high; x = at[0] - g.uniform(0, .75) * long; l = long * g.uniform(.14, .45); w = g.uniform(.8, 2.6)
        d.polygon([(x, y), (x - l * .3, y - w), (x - l, y + g.uniform(-1, 1)), (x - l * .35, y + w * .8)], fill=(*ramp[[2, 1, 3, 2, 4, 1, 2, 3, 1, 2, 3, 0, 2, 1, 3][i]], 255))
    return im
def ghost(pic, k, c=(48, 206, 224)):
    """Himself a moment ago: one flat shape in the friend's light, torn along the way he went, its edge brighter."""
    a = np.asarray(pic).copy(); on = a[..., 3] > 0; Y, X = np.mgrid[0:a.shape[0], 0:a.shape[1]]; inner = on & np.roll(on, 1, 0) & np.roll(on, -1, 0) & np.roll(on, 1, 1) & np.roll(on, -1, 1); dark = a[..., :3].mean(2) < 90
    a[on, :3] = [int(v * .52) for v in c]; a[on & dark, :3] = [int(v * .34) for v in c]; a[on & ~inner, :3] = c; keep = on & (noise(X / 26, Y / 2.3, 3) < k); a[..., 3] = np.where(keep, np.where(inner, 105, 215), 0); return Image.fromarray(a, 'RGBA')
def furrow(img, a, b, wide=15, seed=3):
    """Where he ploughed: a dark trench, and on both sides of it the floor's own slabs heaved up and leaning outward, small where it began, great at his heels."""
    g = np.random.default_rng(seed); W, H = img.size; (x0, y0), (x1, y1) = a, b; n = int((x1 - x0) / 10); t0 = np.asarray(img.crop((int(x0), int(y0 - 10), int(x1), int(y0 + 10))).convert('RGB')).reshape(-1, 3).mean(0)
    d = ImageDraw.Draw(img); T = np.linspace(0, 1, 26); top = [(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t - wide * .5 * (.25 + .6 * t) + g.uniform(-1.5, 1.5)) for t in T]; low = [(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + wide * .5 * (.25 + .6 * t) + g.uniform(-1.5, 1.5)) for t in T]
    d.polygon(top + low[::-1], fill=tuple(int(v * .34) for v in t0)); d.polygon([(x, y + 2) for x, y in top] + [(x, y - 1) for x, y in low[::-1]], fill=tuple(int(v * .5) for v in t0))
    pal = PAL.copy()
    for i, k in ((14, 1.28), (15, 1.08), (16, .7), (17, .42)): pal[i, :3] = np.clip(t0 * k + (12 if i == 14 else 6), 0, 255)
    for side in (-1, 1):
        lay, und = np.zeros((H, W), np.uint8), np.zeros((H, W), np.uint8)
        for i in range(n):
            t = (i + g.uniform(.2, .8)) / n; s = (4.5 + 6.5 * t) * g.uniform(.65, 1.3); x = x0 + (x1 - x0) * t; y = y0 + (y1 - y0) * t + side * wide * (.35 + .55 * t) * g.uniform(.75, 1.3)
            slab(lay, und, (x, y), (0, 0, s * .45), s, s * .26, g.uniform(-.7, .7), (g.uniform(.5, 1.05) if side < 0 else g.uniform(-.75, -.2)), g.uniform(-.9, .9))
        for q in (und, lay): im = Image.fromarray(pal[q], 'RGBA'); img.paste(im, (0, 0), im)
    return img
