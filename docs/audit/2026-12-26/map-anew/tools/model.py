"""A. THE LITTLE WORLD: the level itself in small, grown out of a slab of slate as far as one has seen it.
   model(k)  one dot of it is k by k dots of the level: (picture, what is there, where a tile's dot comes to lie)"""
import numpy as np
from PIL import Image
from scipy import ndimage as nd
import level as L

rng = np.random.default_rng(7)
hexs = lambda s: np.array([[int(c[i:i + 2], 16) for i in (0, 2, 4)] for c in s.split()], float)
# (the menus' own slate, slate.gd, in five steps)
SLATE = hexs('0a0a1c 12122e 1a1b40 252854 343a70 4d58a0 7480d0')
LUM = np.array([.3, .59, .11])


def noise(h, w, cell, seed):
    r = np.random.default_rng(seed)
    g = r.random((h // cell + 3, w // cell + 3))
    y, x = np.mgrid[0:h, 0:w] / cell
    i, j = y.astype(int), x.astype(int)
    a, b = y - i, x - j
    a, b = a * a * (3 - 2 * a), b * b * (3 - 2 * b)
    return (g[i, j] * (1 - a) + g[i + 1, j] * a) * (1 - b) + (g[i, j + 1] * (1 - a) + g[i + 1, j + 1] * a) * b


def small(k, tones=34):
    """The level at one dot for k by k: of each block the dot a little lighter than its middle one, in a short list of colours, lone dots gone."""
    im, night, x0, y0 = L.place()
    H, W = im.shape[0] // k * k, im.shape[1] // k * k
    rgb = night[im[:H, :W]].reshape(H // k, k, W // k, k, 3).transpose(0, 2, 1, 3, 4).reshape(H // k, W // k, k * k, 3).astype(float)
    i = np.argsort(rgb @ LUM, axis=2)[:, :, int(k * k * .6)]
    a = np.take_along_axis(rgb, i[:, :, None, None].repeat(3, 3), 2)[:, :, 0]
    # (more colour, so that the few dots that are left still say what they are of)
    g = (a @ LUM)[:, :, None]
    a = np.clip(g + (a - g) * 1.18, 0, 255)
    p = a[(a.sum(2) > 0)]
    # the list: k means, a stuff that is rare but its own (the trodden way, the water, embers) counted more
    w = 1 + 5 * ((p[:, 0] > p[:, 1] * 1.12) & (p[:, 0] > 70)) + 3 * (p[:, 2] > p[:, 1] * .82) * (p[:, 1] > 60)
    r = np.random.default_rng(3)
    q = p[r.choice(len(p), 24000, p=w / w.sum())]
    c = q[r.choice(len(q), tones, replace=False)]
    for _ in range(14):
        n = ((q[:, None] - c[None]) ** 2).sum(2).argmin(1)
        c = np.array([q[n == m].mean(0) if (n == m).any() else c[m] for m in range(tones)])
    flat = a.reshape(-1, 3)
    n = np.concatenate([((flat[s:s + 40000, None] - c[None]) ** 2).sum(2).argmin(1) for s in range(0, len(flat), 40000)]).reshape(a.shape[:2])
    for _ in range(2):
        n = mode(n, tones)
    return n, c, x0, y0


def mode(n, tones, own=1.6):
    """Every dot what most of the nine round it are, its own voice counted a little more: no lone dots."""
    best, out = np.full(n.shape, -1.0), n.copy()
    for m in range(tones):
        v = nd.uniform_filter((n == m).astype(float), 3) * 9 + own * (n == m)
        b = v > best + 1e-6
        best[b] = v[b]
        out[b] = m
    return out


class Lie:
    """Where a tile of the level comes to lie in a picture of it, and which tile a dot lies on."""
    def __init__(s, k, x0, y0, shape):
        s.k, s.x0, s.y0 = k, x0, y0
        Y, X = np.mgrid[0:shape[0], 0:shape[1]]
        a, b = ((X + .5) * k + x0) / 32, ((Y + .5) * k + y0) / 16
        s.tx, s.ty = (a + b) / 2, (b - a) / 2

    def at(s, x, y):
        return ((x - y) * 32 - s.x0) / s.k, ((x + y) * 16 - s.y0) / s.k

    def of(s, grid):
        i, j = np.clip(s.ty.astype(int), 0, grid.shape[0] - 1), np.clip(s.tx.astype(int), 0, grid.shape[1] - 1)
        return grid[i, j] & (s.tx >= 0) & (s.ty >= 0) & (s.tx < grid.shape[1]) & (s.ty < grid.shape[0])



# --- the stone -----------------------------------------------------------------------------------------------------------------------------------
def facets(h, w, cell, seed, deep=1.0):
    """Hewn stone: broad broken planes, each leaning its own way: how light each dot is (0 to 1), and where one plane ends."""
    r = np.random.default_rng(seed)
    n = int(h * w / (cell * cell * .42)) + 6
    px, py = r.random(n) * (w + 60) - 30, r.random(n) * (h + 40) - 20
    lean = np.clip(r.normal(0, .5, (n, 2)), -.85, .85) * deep
    up = r.normal(0, .07 * cell, n)
    Y, X = np.mgrid[0:h, 0:w]
    X = X + (noise(h, w, 13, seed + 1) - .5) * 9
    Y = Y + (noise(h, w, 11, seed + 2) - .5) * 7
    best, who = np.full((h, w), -1e9), np.zeros((h, w), int)
    for i in range(n):  # (each a plane; what is highest is seen: true edges between them)
        z = up[i] - .055 * ((X - px[i]) ** 2 + 3.2 * (Y - py[i]) ** 2) ** .5 * 6 + lean[i, 0] * (X - px[i]) * .2 + lean[i, 1] * (Y - py[i]) * .36
        b = z > best
        best[b], who[b] = z[b], i
    v = .5 - .30 * lean[who, 0] - .36 * lean[who, 1] + .10 * r.normal(0, 1, n)[who]
    return v, who


def stone(h, w, cell, seed, ramp, lo=0, hi=3, lines=False):
    v, who = facets(h, w, cell, seed)
    t = np.clip(np.floor(lo + (hi - lo + 1) * np.clip(v, 0, .999)), lo, hi).astype(int)
    # (where a plane ends toward the light its edge is lit, a dot or two; where it ends away from it, it is dark)
    d = np.roll(who, (2, 2), (0, 1)) != who
    b = np.roll(who, (-2, -2), (0, 1)) != who
    part = noise(h, w, 17, seed + 5) > .45
    if lines:
        t = np.where(d & part, np.minimum(t + 1, hi + 1), t)
        t = np.where(b & ~d & part, np.maximum(t - 1, 0), t)
    return ramp[t]


def hull(mask, grow, cut, seed, wide=.36):
    """The outline of a hewn slab round a shape: grown, then its edge cut into straight pieces."""
    from PIL import ImageDraw
    d = nd.distance_transform_edt(~mask, sampling=(1, wide)) < grow
    ys, xs = np.nonzero(d)
    cx, cy = xs.mean(), ys.mean()
    a = np.arctan2((ys - cy) * 1.3, xs - cx)
    r = np.random.default_rng(seed)
    P = []
    # (its outermost point in each of so many directions)
    for i in range(cut):
        t = (i + r.uniform(-.22, .22)) / cut * 2 * np.pi
        P.append(max(range(0, len(xs), 7), key=lambda j: (xs[j] - cx) * np.cos(t) + (ys[j] - cy) * np.sin(t)))
    pts = [(int(xs[j]), int(ys[j])) for j in dict.fromkeys(P)]
    m = Image.new('L', mask.shape[::-1])
    ImageDraw.Draw(m).polygon(pts, fill=1)
    m = np.array(m) > 0
    # (its edge as it broke: long shallow bites, and here and there a corner gone)
    e = nd.distance_transform_edt(np.pad(m, 1))[1:-1, 1:-1]
    H, W = m.shape
    bite = np.clip(noise(H, W, 46, seed + 1) - .52, 0, 1) * 26 + (noise(H, W, 9, seed + 2) - .5) * 3.5
    m = e > np.maximum(bite, .5)
    lab = nd.label(m)[0]
    return lab == 1 + np.argmax(np.bincount(lab.ravel())[1:])


def under(mask, n):
    """The dots within n under a shape, and how far under it each lies (0: not under it)."""
    o = np.zeros(mask.shape, int)
    for i in range(n, 0, -1):
        o[np.roll(mask, i, 0) & ~mask] = i
    return o


if __name__ == '__main__':
    n, c, x0, y0 = small(6)
    Image.fromarray(c[n].astype(np.uint8)).save(L.TMP + '/small6.png')
    n, c, x0, y0 = small(9)
    Image.fromarray(c[n].astype(np.uint8)).save(L.TMP + '/small9.png')
