import sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
import level as L, model as M, figures as F

CYAN, PINK, GOLD = (90, 240, 236), (255, 62, 138), (255, 206, 92)
MID = (50.2, 95.6)  # (what stands in the middle of the large picture)
SLAB = M.hexs('1d1f4a 262a5e 303670 3e4688')  # (bare stone: a step lighter than the night round it)
LEAF = M.hexs('0b1c2a 0f3034 17503f 2c7a40 5aa845 a4d254')
EARTH = M.hexs('6e8a34 8a5a34 5e3a2c 3c2628 241a26 171426')


def forest(n, c, lie, tiles, keep):
    """The forest in calm clumps: the level's own light on it, in the level's own greens, no leaf smaller than three dots."""
    rgb = c[n]
    v = rgb @ M.LUM
    green = ((rgb[:, :, 1] >= rgb[:, :, 0] * 1.02) | (v < 34)) & ~((rgb[:, :, 2] > rgb[:, :, 1] * .82) & (rgb[:, :, 1] > 78))
    s = nd.gaussian_filter(v, 1.5) * .75 + v * .25
    t = np.digitize(s, [24, 44, 66, 92, 124])
    for _ in range(2):
        t = M.mode(t, 6, 1.0)
    return LEAF[t], green


def world(k, shape=None):
    """The little world at k dots to one, and what one needs to lay it down."""
    d, tiles = L.layout()
    seen = np.load(L.TMP + '/seen.npy')
    n, c, x0, y0 = M.small(k)
    lie = M.Lie(k, x0, y0, n.shape)
    open_ = nd.zoom((tiles == 1).astype(float), 4, order=1)
    been = nd.zoom((seen & (tiles == 1)).astype(float), 4, order=1)
    far = nd.distance_transform_edt(been < .5) / 4
    ragged = lambda g: g[np.clip((lie.ty * 4).astype(int), 0, g.shape[0] - 1), np.clip((lie.tx * 4).astype(int), 0, g.shape[1] - 1)]
    far, op = ragged(far), ragged(open_) > .5
    trees, green = forest(n, c, lie, tiles, None)
    pic = c[n].copy()
    walk = nd.binary_dilation(op, iterations=max(1, round(5 / k * 1.5)))
    m = green & ~walk
    pic[m] = trees[m]
    # (the ground a step lighter than the forest, so that the way is seen before anything else)
    pic[op] = np.clip(pic[op] * 1.10 + 8, 0, 255)
    H, W = n.shape
    wob = (M.noise(H, W, 9, 4) - .5) * 1.5 + (M.noise(H, W, 4, 5) - .5) * .8
    ground = far + wob < 2.7
    up = ground.copy()
    for i in range(1, int(120 / k) + 1):  # (what stands behind a place stands up into the picture)
        up |= np.roll(ground, -i, 0) & ~(op & (far > .2))
    up &= ~(op & (far + wob * .5 > .6))
    lab, q = nd.label(up)
    if q > 1:
        z = nd.sum(up, lab, range(1, q + 1))
        up = lab == 1 + int(np.argmax(z))
    up = nd.binary_fill_holes(up)
    return pic, up, lie, op, far, tiles



def crown(size, seed):
    """One treetop as the jungle's own are: broad fronds out of one middle, each lit along its upper left, its foot in the dark. (tone a dot, -1 none)"""
    r = np.random.default_rng(seed)
    w, h = int(size * 2 + 5), int(size * 1.7 + 5)
    t = np.full((h, w), -1)
    cx, cy = w / 2, h * .56
    Y, X = np.mgrid[0:h, 0:w]
    n = r.integers(7, 10)
    order = sorted(range(n), key=lambda i: np.sin((i + .5) / n * 2 * np.pi))
    for i in order:
        a = (i + r.uniform(.2, .8)) / n * 2 * np.pi
        ln = size * r.uniform(.78, 1.08)
        ux, uy = np.cos(a), np.sin(a) * .72
        u = ((X - cx) * ux + (Y - cy) * uy) / (ux * ux + uy * uy) / ln
        s = np.abs((X - cx) * uy - (Y - cy) * ux) / np.hypot(ux, uy)
        side = (X - cx) * uy - (Y - cy) * ux
        thick = size * .30 * np.sqrt(np.clip(1 - u, 0, 1)) * np.clip(u * 3 + .5, 0, 1) + .55
        m = (u > -.1) & (u < 1) & (s < thick)
        lit = 2.35 - 1.5 * uy - .8 * ux + 1.0 * np.clip(u, 0, 1) - .5 * (side * np.sign(uy + 1e-6) > 0)
        t[m] = np.clip(np.round(lit[m]), 0, 5)
    return t


def plant(pic, mask, t, x, y, dark=0):
    h, w = t.shape
    H, W = mask.shape
    X, Y = int(x - w / 2), int(y - h * .56)
    for j, i in zip(*np.nonzero(t >= 0)):
        a, b = Y + j, X + i
        if 0 <= a < H and 0 <= b < W:
            pic[a, b] = LEAF[max(0, t[j, i] - dark)]
            mask[a, b] = True


def wood(pic, up, op, far, size, seed=11):
    """Treetops along the edge of what one has seen: tall ones behind, low ones before it; three sizes, never in a row."""
    r = np.random.default_rng(seed)
    H, W = up.shape
    calm = nd.binary_dilation(op & (far < 1.2), iterations=max(1, int(size * .18)))
    rim = up & ~nd.binary_erosion(up, iterations=max(2, int(size * .55)))
    ys, xs = np.nonzero(rim & ~nd.binary_dilation(calm, iterations=int(size * .62)))
    put = []
    for j in r.permutation(len(ys)):
        x, y = xs[j], ys[j]
        s = size * r.choice([.72, 1.0, 1.32], p=[.35, .4, .25])
        if all((x - a) ** 2 + 2.4 * (y - b) ** 2 > (1.02 * (s + q)) ** 2 * .62 for a, b, q in put):
            put.append((x, y, s))
    for x, y, s in sorted(put, key=lambda q: q[1]):
        t = crown(s, int(x * 131 + y))
        plant(pic, up, t, x, y, 0 if r.random() < .6 else 1)


def lay(k, size, W, H, mid=None, slab=True, back=None):
    """The whole of it laid on its slate, in a picture W by H, the level's own middle (or `mid`, a tile) in the picture's middle."""
    pic, up, lie, op, far, tiles = world(k)
    # (calm ground: of the grass's many greens three)
    v = pic @ M.LUM
    grass = op & (pic[:, :, 1] > pic[:, :, 0] * 1.04) & (pic[:, :, 1] > pic[:, :, 2] * 1.5)
    g = nd.gaussian_filter(np.where(grass, v, 0), 2.2) / np.maximum(nd.gaussian_filter(grass * 1.0, 2.2), .05)
    G = M.hexs('6c9436 8aae3e a8c94a')
    q = M.mode(np.digitize(g, [118, 146]), 3, 1.0)
    pic[grass] = G[q][grass]
    wet = (pic[:, :, 2] > pic[:, :, 1] * .82) & (pic[:, :, 1] > 78) & (pic[:, :, 1] > pic[:, :, 0] * 1.5)
    wet = nd.binary_opening(wet, iterations=1)
    a, b = lie.tx * .5 + lie.ty * .86, lie.tx * .86 - lie.ty * .5  # (along the stream, across it)
    g = np.random.default_rng(77).random((400, 400))
    f = nd.map_coordinates(g, [np.abs(b) * 1.5 % 398, np.abs(a) * .34 % 398], order=1)
    pic[wet] = M.hexs('1b6672 2c9c96 74d4c0')[M.mode(np.digitize(f, [.34, .74]), 3, .8)][wet]
    wood(pic, up, op, far, size)
    a, b = lie.at(*(mid or (46, 92)))
    ox, oy = int(W / 2 - a), int(H / 2 - b)
    def sit(m, fill=0.):
        o = np.full((H, W) + m.shape[2:], fill, m.dtype)
        y0, x0 = max(0, oy), max(0, ox)
        y1, x1 = min(H, oy + m.shape[0]), min(W, ox + m.shape[1])
        o[y0:y1, x0:x1] = m[y0 - oy:y1 - oy, x0 - ox:x1 - ox]
        return o
    return sit(pic), sit(up, False), sit(op, False), sit(far, 99.), (ox, oy, lie), tiles


def under_world(out, up, thick, r=3):
    """What the little world stands on: a broken edge of its own earth, then its shade on the slate."""
    H, W = up.shape
    d = M.under(up, thick)
    wob = (M.noise(H, W, 7, 31) - .5) * thick * .8
    t = d + wob
    deep = (d > 0) & (t < thick * .92)
    v = np.clip((t / thick * 5).astype(int), 0, 5)
    out[deep] = EARTH[v][deep]
    # (stones in it, two dots and more)
    s = (M.noise(H, W, 5, 33) > .66) & deep & (d > 2)
    out[s] = np.clip(out[s] * 1.35 + 6, 0, 255)
    return up | deep


def large(W=1266, H=584, k=6, back=None):
    size = 9.5
    pic, up, op, far, (ox, oy, lie), tiles = lay(k, size, W, H, MID)
    allop = lie.of(tiles == 1)
    whole = np.zeros((H, W), bool)
    y0, x0 = max(0, oy), max(0, ox)
    s = allop[y0 - oy:min(H, oy + allop.shape[0]) - oy, x0 - ox:min(W, ox + allop.shape[1]) - ox]
    whole[y0:y0 + s.shape[0], x0:x0 + s.shape[1]] = s
    bx, by = [int(v) for v in (lie.at(*L.BOSS)[0] + ox, lie.at(*L.BOSS)[1] + oy)]
    whole[max(0, by - 44):by + 12, bx - 40:bx + 62] = True
    slab = M.hull(whole | up, 32, 13, 5)
    slab[-30:] = False
    out = back.copy() if back is not None else np.zeros((H, W, 3)) + 14
    st = M.stone(H, W, 86, 21, SLAB, 0, 2)
    # (the slab's own thickness, and its shade on whatever is under it)
    sh = np.zeros((H, W), bool)
    for i in range(1, 17):
        sh[i + 18:, i:] |= slab[:-i - 18, :-i]
    sh &= ~slab
    out[sh] *= .45
    side = M.under(slab, 24)
    e = M.stone(H, W, 46, 9, M.SLATE, 1, 2)
    out[side > 0] = e[side > 0]
    out[side > 17] = M.SLATE[0]
    out[slab] = st[slab]
    ed = slab & ~np.roll(np.roll(slab, 3, 0), 3, 1)
    out[ed] = M.SLATE[5]
    # the world's shade on the slate
    d = np.zeros((H, W), bool)
    for i in range(1, 13):
        d |= np.roll(np.roll(up, i + 8, 0), i, 1)
    d &= slab & ~up
    out[d] = out[d] * .52
    solid = under_world(out, up, 9)
    out[up] = pic[up]
    at = lambda p: (lie.at(*p)[0] + ox, lie.at(*p)[1] + oy)
    marks(out, at, up, slab)
    return out


def marks(out, at, up, slab, big=1.0, only='bch'):
    if 'b' in only:
        x, y = at(L.BOSS)
        F.pool(out, x, y - 2, 92 * big, PINK, ((1.0, .18), (.74, .26), (.48, .46)), slab)
        F.put(out, F.boss(3.3), x, y + 14, PINK)
    if 'c' in only:
        x, y = at(L.CHEST)
        F.pool(out, x, y, 26 * big, GOLD, ((1.0, .22), (.6, .40)))
        F.put(out, F.chest(), x, y + 5, (255, 236, 160))
    if 'h' in only:
        x, y = at(L.HERO)
        F.pool(out, x, y, 38 * big, CYAN, ((1.0, .20), (.72, .24), (.42, .34)))
        F.put(out, F.hero(1.75), x - 1, y + 6, CYAN)


def corner(out, x0, y0, W=212, H=142, k=11):
    """A small window of cut stone with the same little world in it, he always in the middle; in its frame a light toward the boss."""
    pic, up, op, far, (ox, oy, lie), tiles = lay(k, 6.4, W, H, L.HERO)
    ins = np.zeros((H, W), bool)
    P = [(17, 11), (W - 40, 12), (W - 16, 11), (W - 12, 16), (W - 13, 60), (W - 12, H - 17), (W - 16, H - 12), (90, H - 13), (17, H - 12), (12, H - 17), (13, 70), (12, 16)]
    im = Image.new('L', (W, H)); ImageDraw.Draw(im).polygon(P, fill=1); ins = np.array(im) > 0
    P = [(7, 1), (70, 0), (74, 2), (W - 9, 0), (W - 1, 8), (W - 2, 52), (W - 1, H - 10), (W - 10, H - 2), (120, H - 1), (116, H - 3), (9, H - 1), (1, H - 9), (2, 60), (0, 9)]
    im = Image.new('L', (W, H)); ImageDraw.Draw(im).polygon(P, fill=1); all_ = np.array(im) > 0
    g = M.stone(H, W, 60, 21, SLAB, 0, 1)
    d = np.zeros((H, W), bool)
    for i in range(1, 9):
        d |= np.roll(np.roll(up, i + 5, 0), i, 1)
    g[d & ~up] *= .55
    under_world(g, up, 6)
    g[up] = pic[up]
    at = lambda p: (lie.at(*p)[0] + ox, lie.at(*p)[1] + oy)
    marks(g, at, up, ins, .72, 'c')
    x, y = at(L.HERO)
    F.pool(g, x, y, 26, CYAN, ((1.0, .20), (.72, .24), (.42, .34)))
    F.put(g, F.hero(2.1), x - 1, y + 5, CYAN)
    # (the frame: four hewn stones, lit from the upper left; it throws its shade into the window)
    e1 = nd.distance_transform_edt(np.pad(all_, 1))[1:-1, 1:-1]
    e2 = nd.distance_transform_edt(~ins)
    fr = all_ & ~ins
    Y, X = np.mgrid[0:H, 0:W]
    t = np.full((H, W), 3)
    t[(e1 <= 2) & (X + Y * 1.5 < (W + H * 1.5) / 2)] = 5
    t[(e1 <= 2) & (X + Y * 1.5 >= (W + H * 1.5) / 2)] = 1
    t[(e2 <= 2) & (X + Y * 1.5 < (W + H * 1.5) / 2)] = 1
    t[(e2 <= 2) & (X + Y * 1.5 >= (W + H * 1.5) / 2)] = 5
    v = M.noise(H, W, 15, 4)
    t[(t == 3) & (v > .62)] = 4
    t[(t == 3) & (v < .34)] = 2
    for cut in ((62, 0), (138, 0), (48, 1), (122, 1)):
        c = np.abs(X - cut[0] - (Y % 5 > 2)) < 1.2
        t[c & ((Y < H / 2) if cut[1] == 0 else (Y > H / 2))] = 0
    sh = ins & ~np.roll(np.roll(ins, 5, 0), 4, 1)
    g[sh] *= .6
    g[fr] = M.SLATE[t][fr]
    side_light(g, fr, t, at(L.BOSS), W, H, PINK_FIRE)
    side_light(g, fr, t, at(L.CHEST), W, H, SUN, 14)
    b = out[y0:y0 + H + 10, x0:x0 + W]
    m = np.zeros(b.shape[:2], bool); m[:H] = all_
    b[np.roll(m, 7, 0) & ~m] = b[np.roll(m, 7, 0) & ~m] * .25 + M.SLATE[0] * .5
    b[:H][all_] = g[all_]


PINK_FIRE = M.hexs('4a0c3e 8e1450 d8246c ff4a88 ff8cae ffdcb4')
SUN = M.hexs('4a2a14 8a5018 cc8426 ffbe44 ffdc7c fff4c4')


def side_light(g, fr, t, to, W, H, ramp, half=21):
    """Where the straight way to it crosses the frame, that stone of the frame is alight, and a little of it falls inside."""
    dx, dy = to[0] - W / 2, to[1] - H / 2
    f = min((W / 2 - 6) / abs(dx), (H / 2 - 6) / abs(dy))
    x, y = W / 2 + dx * f, H / 2 + dy * f
    flat = abs(dy) * (W / 2 - 6) > abs(dx) * (H / 2 - 6)  # (top or bottom of the frame)
    Y, X = np.mgrid[0:H, 0:W]
    s, o = (X - x, np.abs(Y - y)) if flat else (Y - y, np.abs(X - x))
    s = np.abs(s + ((Y if flat else X) % 7 > 3))
    m = fr & (s < half) & (o < 20)
    g[m] = ramp[np.array([3, 2, 2, 3, 3, 4])[t]][m]
    g[fr & (s >= half) & (s < half + 2) & (o < 20)] = M.SLATE[0]
    n = fr & (s >= half + 2) & (s < half + 9) & (o < 20)
    g[n] = g[n] * .6 + ramp[2] * .4
    d = o + np.maximum(s - half, 0) * 1.3 + (M.noise(H, W, 7, 5) - .5) * 5
    for lim, al in ((24, .16), (17, .24)):
        q = ~fr & (d < lim)
        g[q] = g[q] * (1 - al) + ramp[3] * al


if __name__ == '__main__':
    o = large()
    Image.fromarray(np.clip(o, 0, 255).astype(np.uint8)).save(L.TMP + '/a_large.png')
