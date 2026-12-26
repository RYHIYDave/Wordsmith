"""What is drawn by hand over the solid things: dots out of letters, lines, the friend's and the enemy's edge."""
import os
import numpy as np
from raw import take, big
from PIL import Image
PX, PY = 67, 132
def rgb(h): h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))
SKIN = dict(zip('abcdefgh', map(rgb, ['ffe6bc', 'ffd0a0', 'f2b488', 'dc926c', 'c0705a', '96504e', '6c3446', '42203c'])))
HAIR = dict(zip('1234567', map(rgb, ['d8a874', 'b88456', '946044', '704438', '4e2c38', '361e34', '241428'])))
GOLD = dict(zip('opqstuv', map(rgb, ['54202e', '84382a', 'c0742a', 'f0a838', 'ffd060', 'fff0a4', 'fffdea'])))
BASE = {**SKIN, **HAIR, 'k': rgb('140c1e'), 'w': rgb('fff6e6'), 'n': rgb('1e1230')}
class Page:
    """The whole picture, 768 x 512; places are told in the phone's own dots (633 x 292), which begin at (PX, PY)."""
    def __init__(s, raw, back=(10, 8, 24)):
        r = take(raw); s.r = r; a = r['rgba']; s.im = np.zeros((*a.shape[:2], 3), np.float32); s.im[:] = back; m = a[..., 3] > 0; s.im[m] = a[..., :3][m]; s.ox, s.oy = PX - r['x0'], PY - r['y0']
    def at(s, x, y): return int(x) + s.ox, int(y) + s.oy
    def dot(s, x, y, c, k=1.0):
        X, Y = s.at(x, y)
        if 0 <= X < s.im.shape[1] and 0 <= Y < s.im.shape[0]: s.im[Y, X] = s.im[Y, X] * (1 - k) + np.array(c if not isinstance(c, str) else rgb(c), np.float32) * k
    def stamp(s, x, y, rows, pal, k=1.0):
        for j, row in enumerate(rows):
            for i, ch in enumerate(row):
                if ch not in '. ': s.dot(x + i, y + j, pal[ch], k)
    def line(s, pts, c, k=1.0):
        for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
            n = max(abs(x1 - x0), abs(y1 - y0), 1)
            for i in range(int(n) + 1): s.dot(round(x0 + (x1 - x0) * i / n), round(y0 + (y1 - y0) * i / n), c, k)
    def rim(s, who, c, k, over=None):
        """One dot of light outside whoever it is, where nothing nearer stands."""
        w = s.r['who'] == who; z = s.r['z']; n = np.zeros_like(w); near = np.full(z.shape, 1e9, np.float32)
        for a, b in ((0, 1), (0, -1), (1, 0), (-1, 0)):
            q = np.roll(w, (a, b), (0, 1)); n |= q; near = np.where(q, np.minimum(near, np.roll(z, (a, b), (0, 1))), near)
        m = n & ~w & (z > near + .02); 
        if over is not None: m &= over
        s.im[m] = s.im[m] * (1 - k) + np.array(rgb(c), np.float32) * k
    def out(s):
        if os.environ.get('TITLE_WHO'): np.save(os.environ['TITLE_WHO'], s.r['who'])  # (whose dot each is: for the pages that show the figures by themselves)
        return Image.fromarray(np.clip(s.im + .5, 0, 255).astype(np.uint8))
def phone(im): return im.crop((PX, PY, PX + 633, PY + 292))
def noise(w, h, s, seed):
    """Smooth noise 0 to 1, s dots a lump."""
    g = np.random.default_rng(seed).random((h // s + 3, w // s + 3)); y, x = np.mgrid[0:h, 0:w] / s; i, j = y.astype(int), x.astype(int); fy, fx = y - i, x - j; fy = fy * fy * (3 - 2 * fy); fx = fx * fx * (3 - 2 * fx)
    return (g[i, j] * (1 - fx) + g[i, j + 1] * fx) * (1 - fy) + (g[i + 1, j] * (1 - fx) + g[i + 1, j + 1] * fx) * fy
def wisps(P, strands, tones, behind=None, warm=70):
    """STEAM off water: strands that rise, sway, widen and thin out, each torn here and there, its left edge lit; near its foot (`warm` dots) in the hot water's light.
    A strand: (x, y of its foot, how high, how wide, how far it drifts, how much it sways, how often, from where in its sway, how thick). `tones`: shade, middle, edge, warm middle, warm edge."""
    H, W = P.im.shape[:2]; y, x = np.mgrid[0:H, 0:W].astype(np.float32); px, py = x - P.ox + .5, y - P.oy + .5; m = np.ones((H, W), bool) if behind is None else P.r['z'] > behind; T = [np.array(rgb(q), np.float32) for q in tones]
    for i, (x0, y0, high, wide, drift, sway, often, phase, k) in enumerate(strands):
        t = (y0 - py) / high; tc = np.clip(t, 0, 1); way = lambda s: x0 + drift * s ** 1.3 + sway * s ** .55 * np.sin(often * s * 6.2832 + phase) + .35 * sway * s * np.sin(often * s * 15.1 + 2 * phase)
        w = wide * (.95 - .55 * np.clip(tc * 7, 0, 1) + 1.05 * tc ** .8) * (1 - tc) ** .42 * (1 + .34 * np.sin(tc * 21 + 3 * phase) + .20 * np.sin(tc * 47 + phase)); u = (px - way(tc)) / np.maximum(w, .01); on_ = (t > 0) & (t < 1) & (np.abs(u) < 1) & m & (w > .45)
        thin = np.where(tc > .72, .42, np.where(tc > .42, .70, 1.0)) * k; near = (y0 - py) < warm * (1 + .25 * np.sin(px * .31 + phase))
        for sel, c, a_ in ((on_, 1, .26), (on_ & (u > .38), 0, .20), (on_ & (u < -.55), 2, .24), (on_ & near & (u <= .38), 3, .20), (on_ & near & (u < -.55), 4, .24)): q = (a_ * thin)[sel][:, None]; P.im[sel] = P.im[sel] * (1 - q) + T[c] * q
def tidy(im, where, n=2):
    """A dot that has not two of its own colour round it takes the colour most of its neighbours have."""
    for _ in range(n):
        k = im.astype(np.int64); key = (k[..., 0] << 16) + (k[..., 1] << 8) + k[..., 2]; nb = np.stack([np.roll(key, (a, b), (0, 1)) for a in (-1, 0, 1) for b in (-1, 0, 1) if a or b]); same = (nb == key).sum(0); bad = where & (same < 2); ys, xs = np.nonzero(bad)
        for y, x in zip(ys, xs): v, c = np.unique(nb[:, y, x], return_counts=True); q = int(v[c.argmax()]); im[y, x] = (q >> 16, q >> 8 & 255, q & 255)
def wisps(P, strands, tones, behind=None, warm=70):
    """STEAM off water: strands that rise, sway, widen and thin out, each torn here and there, its left edge lit; near its foot (`warm` dots) in the hot water's light.
    A strand: (x, y of its foot, how high, how wide, how far it drifts, how much it sways, how often, from where in its sway, how thick). `tones`: shade, middle, edge, warm middle, warm edge."""
    H, W = P.im.shape[:2]; y, x = np.mgrid[0:H, 0:W].astype(np.float32); px, py = x - P.ox + .5, y - P.oy + .5; m = np.ones((H, W), bool) if behind is None else P.r['z'] > behind; T = [np.array(rgb(q), np.float32) for q in tones]
    for i, (x0, y0, high, wide, drift, sway, often, phase, k) in enumerate(strands):
        t = (y0 - py) / high; tc = np.clip(t, 0, 1); way = lambda s: x0 + drift * s ** 1.3 + sway * s ** .55 * np.sin(often * s * 6.2832 + phase) + .35 * sway * s * np.sin(often * s * 15.1 + 2 * phase)
        w = wide * (.95 - .55 * np.clip(tc * 7, 0, 1) + 1.05 * tc ** .8) * (1 - tc) ** .42 * (1 + .34 * np.sin(tc * 21 + 3 * phase) + .20 * np.sin(tc * 47 + phase)); u = (px - way(tc)) / np.maximum(w, .01); on_ = (t > 0) & (t < 1) & (np.abs(u) < 1) & m & (w > .45)
        thin = np.where(tc > .72, .42, np.where(tc > .42, .70, 1.0)) * k; near = (y0 - py) < warm * (1 + .25 * np.sin(px * .31 + phase))
        for sel, c, a_ in ((on_, 1, .26), (on_ & (u > .38), 0, .20), (on_ & (u < -.55), 2, .24), (on_ & near & (u <= .38), 3, .20), (on_ & near & (u < -.55), 4, .24)): q = (a_ * thin)[sel][:, None]; P.im[sel] = P.im[sel] * (1 - q) + T[c] * q
def tidy(im, where, n=2):
    """A dot that has not two of its own colour round it takes the colour most of its neighbours have."""
    for _ in range(n):
        k = im.astype(np.int64); key = (k[..., 0] << 16) + (k[..., 1] << 8) + k[..., 2]; nb = np.stack([np.roll(key, (a, b), (0, 1)) for a in (-1, 0, 1) for b in (-1, 0, 1) if a or b]); same = (nb == key).sum(0); bad = where & (same < 2); ys, xs = np.nonzero(bad)
        for y, x in zip(ys, xs): v, c = np.unique(nb[:, y, x], return_counts=True); q = int(v[c.argmax()]); im[y, x] = (q >> 16, q >> 8 & 255, q & 255)
def plume(P, foot, high, w0, w1, drift, tones, seed=1, ks=(.20, .38, .56), behind=None, light=(-1, .7), thin=.0):
    """STEAM off water: one torn column that widens and leans as it goes up, its folds with an edge to them, lit from one side (`light`: from where), thinner and thinner."""
    H, W = P.im.shape[:2]; y, x = np.mgrid[0:H, 0:W].astype(np.float32); px, py = x - P.ox, y - P.oy; x0, y0 = foot; t = (y0 - py) / high; tc = np.clip(t, 0, 1)
    A = noise(W + 40, H + 40, 26, seed) - .5; B = noise(W + 40, H + 40, 11, seed + 1) - .5
    def at(N, a, b): return N[np.clip(b + 20, 0, H + 39).astype(int), np.clip(a + 20, 0, W + 39).astype(int)]
    cx = x0 + drift * tc ** 1.25 + 7 * np.sin(tc * 6.5 + seed) * tc; w = w0 + (w1 - w0) * tc ** .75; sx, sy = x + 26 * at(A, x, y) + 9 * at(B, x, y), y * .72 + 30 * at(A, y % W, x % H)
    n1, n2, n3 = noise(W + 40, H + 40, 21, seed + 2), noise(W + 40, H + 40, 10, seed + 3), noise(W + 40, H + 40, 5, seed + 4)
    b = np.abs(2 * at(n1, sx, sy) - 1) * .58 + np.abs(2 * at(n2, sx, sy) - 1) * .29 + np.abs(2 * at(n3, sx, sy) - 1) * .13
    v = 1 - np.abs((px - cx) / w) ** 1.7 + (b - .36) * 2.3 - .26 - (.30 + thin) * tc; v -= 4.0 * np.clip(t - .92, 0, 1); v[(t < -.02) | (t > 1.45)] = -1; L = np.roll(v, (int(np.sign(light[1])) * 2, int(np.sign(light[0])) * 2), (0, 1)) - v
    m = np.ones((H, W), bool) if behind is None else P.r['z'] > behind; T = np.array([rgb(q) for q in tones], np.float32)
    for i, (lo, k) in enumerate(zip((.0, .30, .62), ks)):
        q = m & (v > lo); tn = np.clip(1.2 + i * .8 + np.sign(L) * -1 * (np.abs(L) > .07) + (L < -.22) * 1.0, 0, len(tones) - 1).round().astype(int); a = k if i == 0 else (k - ks[i - 1]) / (1 - ks[i - 1]); a = np.where(tc > .78, a * .6, a)[..., None]; P.im[q] = (P.im * (1 - a) + T[tn] * a)[q]
