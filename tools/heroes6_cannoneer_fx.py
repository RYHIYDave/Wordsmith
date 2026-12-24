# WHAT THE CANNONEER'S POWDER DOES, painted in the game's dots: one byte a dot, which of these colours (0 nothing). A blast is lobes of burning powder that
# are thrown out, tear, go from white through orange to black smoke, and are eaten away from their tails: never round beads, never a clean ring.
#   blast(...)[t] for the pages and films; the bake writes the same lists (tools/heroes6_cannoneer_bake.*)
import math
import numpy as np
from PIL import Image
HEX = ['#fffbe6', '#ffe98a', '#ffc23a', '#ff8a1e', '#e84a14', '#96221a', '#2c1a26',      # 1-7 fire, as the attack kit's blaze
       '#d9c4b4', '#a8979c', '#7c7088', '#574e70', '#393353', '#221d38',                 # 8-13 smoke, from lit to dark
       '#8f8a9c', '#5d586e', '#35304a',                                                  # 14-16 stone thrown up
       '#d8fffa', '#8af4f4', '#3cdce8', '#0f7f9c',                                       # 17-20 his own light
       '#26284a', '#8e98ac']                                                             # 21-22 iron
PAL = np.array([[0, 0, 0, 0]] + [[int(h[i:i + 2], 16) for i in (1, 3, 5)] + [255] for h in HEX], np.uint8)
def rgba(a): return Image.fromarray(PAL[a], 'RGBA')
def _hash(x, y, s): 
    v = (x.astype(np.int64) * 374761393 + y.astype(np.int64) * 668265263 + s * 974711) & 0xffffffff
    v = ((v ^ (v >> 13)) * 1274126177) & 0xffffffff
    return ((v ^ (v >> 16)) & 0xffff) / 65535.0
def noise(x, y, s):
    xi, yi = np.floor(x), np.floor(y); fx, fy = x - xi, y - yi
    a, b, c, d = _hash(xi, yi, s), _hash(xi + 1, yi, s), _hash(xi, yi + 1, s), _hash(xi + 1, yi + 1, s)
    return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy
class Lobe:
    """Thrown from (x, y) the way (vx, vy) (dots it goes in all), from size r0 to r1, stretched `long` along its way; `heat` it starts with; `born` pictures late."""
    def __init__(s, x, y, vx, vy, r0, r1, long=1.0, heat=1.0, born=0, rise=0.0): s.__dict__.update(x=x, y=y, vx=vx, vy=vy, r0=r0, r1=r1, long=long, heat=heat, born=born, rise=rise)
def paint(lobes, t, size, org, seed, last, fine=9.0, cool=0.17, quick=0.45):
    """Picture `t` of a blast on a canvas `size`, its middle at `org`; gone after `last` pictures."""
    W, H = size; Y, X = np.mgrid[0:H, 0:W].astype(float); X += 0.5 - org[0]; Y += 0.5 - org[1]
    best = np.full((H, W), -9.0); hot = np.full((H, W), -9.0)
    for i, l in enumerate(lobes):
        u = t - l.born
        if u < 0: continue
        k = 1 - math.exp(-quick * (u + 1)); cx, cy = l.x + l.vx * k, l.y + l.vy * k - l.rise * u; r = l.r0 + (l.r1 - l.r0) * (1 - math.exp(-0.4 * u))
        a = math.atan2(l.vy, l.vx) if l.vx or l.vy else -math.pi / 2; stretch = 1 + (l.long - 1) * math.exp(-0.22 * u)
        m = int(r * stretch * 1.9 + 6); xa, xb, ya, yb = max(0, int(cx + org[0]) - m), min(W, int(cx + org[0]) + m), max(0, int(cy + org[1]) - m), min(H, int(cy + org[1]) + m)
        if xa >= xb or ya >= yb: continue
        bx = (slice(ya, yb), slice(xa, xb)); dx, dy = X[bx] - cx, Y[bx] - cy; al, ac = dx * math.cos(a) + dy * math.sin(a), -dx * math.sin(a) + dy * math.cos(a)
        # (torn along its way: long rents where it is still flying, lumps once it hangs)
        n = noise(al / (fine * stretch) + 40 + i * 7 - u * 0.25, ac / fine + 40, seed + i) * 0.62 + noise(al / (fine * 0.42 * stretch) + 90, ac / (fine * 0.42) + 90 + u * 0.2, seed + 31 + i) * 0.38
        eat = max(0.0, (u + l.born * 0.6) / (last - 0.5)) ** 1.6
        v = 1 - np.hypot(al / (r * stretch), ac / r) + (n - 0.5) * (1.0 + eat * 1.5) - eat * 0.95
        h = v * 0.75 + l.heat - cool * u + (n - 0.5) * 0.35
        m = v > best[bx]; best[bx] = np.where(m, v, best[bx]); hot[bx] = np.where(m, h, hot[bx])
    out = np.zeros((H, W), np.uint8); on = best > 0
    # (smoke: lit from the upper left, broad flat steps)
    o = max(3, int(fine / 2.6)); sh = np.zeros_like(best); sh[o:, o:] = np.clip(best[o:, o:], 0, 9) - np.clip(best[:-o, :-o], -0.3, 9); g = 10.8 + min(1.2, t / last * 1.5) - np.clip(sh * (5.0 - 2.4 * t / last), -2.4, 2.2)
    out[on] = np.clip(np.round(g[on]), 8, 13).astype(np.uint8)
    for lim, tone in ((0.30, 7), (0.40, 6), (0.52, 5), (0.68, 4), (0.86, 3), (1.05, 2), (1.3, 1)): out[on & (hot > lim)] = tone
    # (a thin dark edge where it ends, away from the light)
    e = on.copy(); e[:-1, :] &= on[1:, :]; e[:, :-1] &= on[:, 1:]; rim = on & ~e; out[rim & (out >= 8)] = 13; out[rim & (out < 6)] = 6
    return crumbs(out, int((9 if fine < 12 else 26) * (1 + 5 * (t / last) ** 2)))
def crumbs(a, least=7):
    """No scrap smaller than so many dots."""
    from scipy import ndimage
    lab, n = ndimage.label(a > 0)
    if n: a[(np.bincount(lab.ravel())[lab] < least) & (a > 0)] = 0
    return a
def stones(a, org, t, n, reach, high, seed, life=14, big=3):
    """Pieces of the floor thrown up, turning, falling back; each lit on its upper left."""
    r = np.random.RandomState(seed); H, W = a.shape
    for i in range(n):
        an, d, up, s, l = r.rand() * 2 * math.pi, reach * (0.35 + 0.65 * r.rand()), high * (0.4 + 0.6 * r.rand()), 1.2 + r.rand() * big, life * (0.7 + 0.3 * r.rand())
        k = t / l
        if k > 1: continue
        g = 0.22 + 0.78 * (1 - (1 - k) ** 1.7); x, y = org[0] + math.cos(an) * d * g, org[1] + math.sin(an) * d * 0.5 * g - up * 4 * k * (1 - k); q = an + t * 0.7
        pts = [(x + math.cos(q + j * 2.1 + r.rand() * 0.5) * s * (0.8 + r.rand() * 0.5), y + math.sin(q + j * 2.1) * s) for j in range(3)] if s < 2.4 else [(x + math.cos(q + j * 1.57) * s * (0.8 + 0.35 * (j % 2)), y + math.sin(q + j * 1.57) * s * 0.85) for j in range(4)]
        im = Image.new('L', (W, H), 0)
        from PIL import ImageDraw
        dr = ImageDraw.Draw(im); dr.polygon(pts, fill=15); dr.line([pts[0], pts[1]], fill=14 if math.sin(q) < 0.3 else 16)
        b = np.asarray(im); a[b > 0] = b[b > 0]
    return a
def spray(seed, n, r, up, wide=1.0, heat=1.05):
    """The lobes of a blast on the floor: tongues of all sizes, up and out, a low skirt of dust round its foot."""
    R = np.random.RandomState(seed); L = [Lobe(0, -r * 0.18, 0, -r * 0.25 * up, r * 0.42, r * 0.6, 1.0, heat + 0.25)]
    for i in range(n):
        a = math.pi * (0.06 + 0.88 * (i + 0.2 + 0.6 * R.rand()) / n); d = r * (0.55 + 0.6 * R.rand())
        L.append(Lobe(math.cos(a) * r * 0.1, -r * 0.08, math.cos(a) * d * wide, -math.sin(a) * d * up, r * (0.13 + 0.14 * R.rand()), r * (0.2 + 0.16 * R.rand()), 1.5 + 1.6 * R.rand(), heat - 0.25 * R.rand(), int(R.rand() * 1.7), r * 0.02 * R.rand()))
    m = n * 2
    for i in range(m):
        a = 2 * math.pi * (i + R.rand() * 0.5) / m; d = 0.42 + 0.3 * R.rand()
        L.append(Lobe(math.cos(a) * r * 0.4, math.sin(a) * r * 0.2, math.cos(a) * r * d, math.sin(a) * r * d * 0.5, r * 0.15, r * (0.17 + 0.1 * R.rand()), 1.8, -0.5, 1 + int(R.rand() * 1.5), 0.35))
    return L
def blast(r, up=1.2, seed=5, last=16, n=9, rocks=16, big=3):
    """A list of pictures: (tones, its middle on the floor)."""
    W, H = int(r * 3.3), int(r * (1.75 + up * 1.35)); org = (W // 2, int(H - r * 0.95)); L = spray(seed, n, r, up); out = []
    for t in range(last): out.append(stones(paint(L, t, (W, H), org, seed, last, fine=max(6, r * 0.17)), org, t + 0.6, rocks, r * 1.35, r * up * 0.95, seed + 3, last, big))
    return out, org
def muzzle(dx, dy, k=1.0, seed=2, last=12):
    """The mouth's own fire and smoke along the gun's way on the picture (`dx`, `dy`: a unit's length there; foreshortened when the gun looks at us)."""
    long = math.hypot(dx, dy); a = math.atan2(dy, dx); R = np.random.RandomState(seed); S = 78 * k; W = int(S * 3.2); L = []
    c, s = math.cos(a), math.sin(a)
    for d, r0, r1, lo, h, b, side in ((0.95, .15, .13, 3.0, 1.45, 0, 0), (0.62, .2, .24, 1.9, 1.35, 0, 0), (0.55, .10, .16, 2.6, 1.0, 0, .5), (0.55, .10, .17, 2.6, .95, 0, -.5), (0.25, .16, .24, 1.2, .8, 0, 1.6), (0.25, .15, .22, 1.2, .8, 0, -1.6), (0.8, .12, .2, 1.4, .7, 1, .25), (0.98, .1, .19, 1.3, .6, 1, -.2)):
        q = side; vx, vy = math.cos(a + q) * S * d, math.sin(a + q) * S * d * (0.8 if q else 1); f = 0.45 + 0.55 * min(1, long)
        L.append(Lobe(c * 2, s * 2, vx * f, vy * f - S * 0.05 * b, S * r0, S * r1, lo * f if lo > 1.5 else lo, h, b, 0.8))
    return [paint(L, t, (W, W), (W // 2, W // 2), seed, last, fine=8 * k, cool=0.2, quick=0.7) for t in range(last)], (W // 2, W // 2)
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
