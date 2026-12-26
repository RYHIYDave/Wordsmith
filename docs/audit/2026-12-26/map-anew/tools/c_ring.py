"""C. THE RING THAT POINTS: the portal's wheel in small. No map in the corner: twelve stones in a ring, and what one looks for lights the stone that lies its way."""
import numpy as np
from scipy import ndimage as nd
import level as L, model as M
from b_stone import STONE, FIRE, SUN, bearing

HOME = M.hexs('0e3a52 14698a 22a8bc 62e4e4 a8f8f0 ffffff')


def ring(out, cx, cy, R=58, r0=35, lights=(), n=12, seed=4):
    """`lights`: (which way, how near 0 to 1, its colours)"""
    s = 2 * R + 60
    x0, y0 = int(cx - s / 2), int(cy - s / 2)
    q = np.random.default_rng(seed)
    Y, X = np.mgrid[0:s, 0:s] - s / 2 + .5
    r, a = np.hypot(X, Y), np.arctan2(Y, X)
    # (each stone as broad as it came out of the rock, its joint slanting a little)
    cuts = np.sort((np.arange(n) + q.uniform(-.13, .13, n)) / n * 2 * np.pi - np.pi)
    i = (np.searchsorted(cuts, a.ravel()) % n).reshape(a.shape)
    lo, hi = cuts[(i - 1) % n], cuts[i % n]
    da, db = np.abs((a - lo + np.pi) % (2 * np.pi) - np.pi) * r, np.abs((hi - a + np.pi) % (2 * np.pi) - np.pi) * r
    o, z = R + q.uniform(-2.5, 2.5, n)[i], r0 + q.uniform(-2, 2.5, n)[i]
    wob = (M.noise(s, s, 6, 3) - .5) * 2.4
    e = np.minimum(np.minimum(da, db) - 1.0, np.minimum(o - r, r - z)) + wob * .5
    m = e > 0
    tone = q.integers(0, 3, n)[i]
    gy, gx = np.gradient(np.clip(nd.gaussian_filter(np.where(m, e, 0), .6), 0, 4.5))
    t = np.clip(np.round(2.6 + tone * .55 - 1.5 * (-gx - gy * 1.3)), 0, 6)
    t = 2.6 + tone * .5 + 2.0 * (gx + gy * 1.3)
    t = np.clip(np.round(np.where(m, t, 0)), 1, 6).astype(int)
    p = np.zeros((s, s, 3))
    H, W = out.shape[:2]
    b = np.s_[max(0, y0):min(H, y0 + s), max(0, x0):min(W, x0 + s)]
    w = np.s_[max(0, -y0):max(0, -y0) + b[0].stop - b[0].start, max(0, -x0):max(0, -x0) + b[1].stop - b[1].start]
    p[w] = out[b]
    band = (r < R + 1) & (r > r0 - 1)
    sh = np.roll(np.roll(band, 6, 0), 3, 1) & ~band
    p[sh] *= .55
    p[band] = M.hexs('221d46')[0]
    p[m] = STONE[t][m]
    for to, near, ramp in lights:
        d = np.abs((a - to + np.pi) % (2 * np.pi) - np.pi)
        j = i.ravel()[np.argmin(np.where(band, d, 9).ravel())]
        # (its own stone all alight, with its broken face; near, the ones beside it take fire too)
        own = m & (i == j)
        tt = np.clip(np.round(3.0 + 1.5 * (gx + gy * 1.3)), 1, 5).astype(int)
        seam = band & ~m & nd.binary_dilation(own, iterations=2)
        p[seam] = ramp[0]
        p[own] = ramp[tt][own]
        k = np.where(m & ~own, 1 - (d * R - 13) / (15 + 26 * near), 0)
        for lim, al in ((0.02, .26), (.40, .10 + .55 * near)):
            f = k > lim
            p[f] = p[f] * (1 - al) + ramp[2] * al * (.7 + .15 * t[f][:, None])
        g = np.hypot(X - np.cos(to) * (R - 11), Y - np.sin(to) * (R - 11) * 1.0) + (M.noise(s, s, 9, 8) - .5) * 10
        f = ~band & (g < 25 + 14 * near)
        p[f] = p[f] * .74 + ramp[3] * .26 * (.4 + .6 * (p[f] @ M.LUM)[:, None] / 160)
    np.clip(p, 0, 255, out=p)
    out[b] = p[w]
