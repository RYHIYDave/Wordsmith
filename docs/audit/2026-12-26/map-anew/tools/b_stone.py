"""B. CUT IN STONE: the way one has gone, cut into a stone out of the portal's wheel and full of light. All of it is worked out from two things the game has
   at any moment: which tiles are open and seen, and where he has walked. Nothing of it is painted for a level."""
import sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
import level as L, model as M, figures as F

STONE = M.hexs('0d0a20 1a1636 2a2552 3c376e 534e8c 716eac 9a9acc c6cae8')
LIGHT = M.hexs('0e3a52 14698a 22a8bc 62e4e4 c8fffa')
FIRE = M.hexs('4a0c3e 8e1450 d8246c ff4a88 ff8cae ffdcb4')
SUN = M.hexs('4a2a14 8a5018 cc8426 ffbe44 ffdc7c fff4c4')
CYAN = (70, 226, 230)


def field(k, W, H, mid, smooth=1.0):
    """For every dot of the picture: how far it lies (dots) from the walked line and from the seen floor (less than 0: in it), and where a tile lies."""
    d, tiles = L.layout()
    seen = np.load(L.TMP + '/seen.npy') & (tiles == 1)
    ox, oy = W / 2 - (mid[0] - mid[1]) * 32 / k, H / 2 - (mid[0] + mid[1]) * 16 / k
    at = lambda p: ((p[0] - p[1]) * 32 / k + ox, (p[0] + p[1]) * 16 / k + oy)
    Y, X = np.mgrid[0:H, 0:W]
    a, b = (X + .5 - ox) * k / 32, (Y + .5 - oy) * k / 16
    tx, ty = (a + b) / 2, (b - a) / 2
    g = nd.gaussian_filter(nd.zoom(nd.binary_opening(seen, iterations=1).astype(float), 4, order=1), 3.2 * smooth)
    i, j = np.clip((ty * 4).astype(int), 0, g.shape[0] - 1), np.clip((tx * 4).astype(int), 0, g.shape[1] - 1)
    room = (g[i, j] > .5) & (tx > 0) & (ty > 0) & (tx < tiles.shape[1]) & (ty < tiles.shape[0])
    room = nd.binary_opening(room, iterations=2)
    P = np.array(L.WAY, float)
    for _ in range(3):  # (no corner in it)
        P = np.concatenate([P[:1], np.stack([P[:-1] * .75 + P[1:] * .25, P[:-1] * .25 + P[1:] * .75], 1).reshape(-1, 2), P[-1:]])
    im = Image.new('L', (W, H), 255)
    ImageDraw.Draw(im).line([at(p) for p in P], fill=0, width=1)
    line = nd.distance_transform_edt(np.array(im) > 0)
    ins, out = nd.distance_transform_edt(room), nd.distance_transform_edt(~room)
    return line, np.where(room, -ins, out), at


def relief(z, ramp, flat=3.0, hard=1.0, seed=0, lo=0, hi=None):
    """A stone's face, light from the upper left: its slope in clear steps."""
    gy, gx = np.gradient(z)
    v = flat + hard * (gx * 1.15 + gy * 1.5) * .9
    hi = len(ramp) - 1 if hi is None else hi
    return np.clip(np.floor(v + .5), lo, hi).astype(int)


def carve(out, stone_mask, line, room, at, W, H, seed, big=1.0, rim=12, cell=70):
    """The stone with everything cut into it, laid on `out`."""
    edge = nd.distance_transform_edt(np.pad(stone_mask, 1))[1:-1, 1:-1]
    v, who = M.facets(H, W, cell, seed)
    z = np.zeros((H, W))
    wob = (M.noise(H, W, 8, seed + 3) - .5) * 5 * big
    chip = np.where(v > .62, 9, np.where(v < .40, -5, 0)) * big ** .5
    e = np.clip((edge + wob * .7) / (rim + chip), 0, 1)
    z += (1 - e) ** 1.2 * -(rim + chip) * .9
    # the rooms, shallow hollows with a broken edge
    r = np.clip((-room + wob * .6 + 1.0) / (6.0 * big), 0, 1)
    z -= r * 7 * big
    # the way, cut deeper, broad where he stands, never of one breadth
    wide = (5.4 + 2.4 * (M.noise(H, W, 14, seed + 7) - .4)) * big
    c = np.clip((wide - line) / 2.6, 0, 1)
    t = relief(z, STONE, 3.0, 1.0)
    # (the face between: broad broken planes, no more than a step apart)
    v = v + ((np.mgrid[0:H, 0:W][1] / W + np.mgrid[0:H, 0:W][0] / H) - 1) * -.34
    plane = (v > .73).astype(int) - (v < .24).astype(int)
    calm = (e >= 1) & (r <= 0)
    t = np.where(calm, 3, t)
    inside = r >= 1
    t = np.where(inside, 1, t)
    # a hollow's own edge: dark where it turns from the light, lit along its foot
    gy, gx = np.gradient(nd.gaussian_filter(r, .7))
    slope = (r > .02) & (r < .98)
    s = -(gx * .6 + gy) * 9 * big
    t = np.where(slope, np.clip(np.round(2.6 + np.clip(s * 1.5, -2.6, 3.4)), 0, 6), t)
    t = M.mode(t.astype(int), 8, 1.2)
    t = np.where(e < 1, nd.median_filter(np.clip(t, 0, 5), 5), t)
    pic = STONE[t]
    up = calm & (t == 3) & (plane > 0)
    pic[up] = (STONE[3] * .45 + STONE[4] * .55)
    dn = calm & (t == 3) & (plane < 0)
    pic[dn] = (STONE[3] * .5 + STONE[2] * .5)
    # THE LIGHT IN THE CUT: it lights the walls and the floor of the hollow, in three steps
    near = line + wob * .8
    for lim, a in ((38 * big, .16), (23 * big, .20), (13 * big, .30)):
        m = (near < lim) & (r > .2)
        pic[m] = pic[m] * (1 - a) + np.array(CYAN) * a * (.35 + pic[m] @ M.LUM / 190)[:, None]
    f = wide - line
    for lim, n in ((-1.6 * big, 0), (0, 1), (1.6 * big, 2), (3.2 * big, 3), (5.0 * big, 4)):
        m = f > lim
        pic[m] = LIGHT[n] if n else M.hexs('0f2440')[0]
    out[stone_mask] = pic[stone_mask]
    return z


def cut_shape(out, fig, x, y, spill, keep, r):
    """A figure cut into the stone and burning, its light on the stone round it; the cut's upper edge dark, its lower one lit."""
    F.pool(out, x, y - fig[1].shape[0] * .35, r, spill, ((1.0, .14), (.74, .20), (.48, .32)), keep)
    m = np.zeros(out.shape[:2], bool)
    h, w = fig[1].shape
    X, Y = int(round(x - w * .5)), int(round(y - h + 1))
    for j, i in zip(*np.nonzero(fig[1])):
        if 0 <= Y + j < m.shape[0] and 0 <= X + i < m.shape[1]:
            m[Y + j, X + i] = True
    lip = nd.binary_dilation(m, iterations=2) & ~m
    out[lip] = M.hexs('38103c')[0]
    out[lip & np.roll(np.roll(m, 2, 0), 1, 1)] = STONE[6]
    F.put(out, fig, x, y)


def large(W=1266, H=584, k=6, back=None):
    out = back.copy() if back is not None else np.zeros((H, W, 3)) + 14
    line, room, at = field(k, W, H, (54.4, 92.4))
    m = shape(W, H)
    sh = np.zeros((H, W), bool)
    for i in range(1, 15):
        sh[i + 12:, i:] |= m[:-i - 12, :-i]
    out[sh & ~m] *= .4
    side = M.under(m, 20)
    s = STONE[1 + (M.noise(H, W, 26, 8) > .55)]
    out[side > 0] = s[side > 0]
    out[(side > 15)] = STONE[0]
    carve(out, m, line, room, at, W, H, 5, 1.0, 20, 120)
    pieces(out, at, m)
    return out


def shape(W, H):
    """One of the wheel's own stones, laid on its side: its short end left, its long and rounded one right, its corners gone."""
    P = [(196, 236), (222, 206), (470, 132), (720, 62), (950, 14), (988, 22), (1036, 120), (1058, 236), (1060, 350), (1044, 470), (1014, 548), (980, 560), (760, 562), (520, 560), (300, 556), (232, 546), (206, 520), (188, 430), (182, 330)]
    im = Image.new('L', (W, H))
    ImageDraw.Draw(im).polygon([(x * W / 1266, y * H / 584) for x, y in P], fill=1)
    return np.array(im) > 0


BURNS = '5a0c3e 8e1450 c4246a ffc07c'


def him(k=1.75):
    """He himself: his own shape, all light."""
    c, q = F.hero(k)
    return M.hexs('0d5c7a 25b4c8 86f2ee ffffff')[np.digitize(c @ M.LUM, [68, 118, 188])], q


def pieces(out, at, m, big=1.0, only='bch', bk=3.2):
    if 'b' in only:
        x, y = at(L.BOSS)
        c, q = F.boss(bk, ramp=BURNS)
        # (his shape cut out, the fire in it brightest where it licks the stone; his antlers and his eyes the hottest of him)
        d = nd.distance_transform_edt(np.pad(q, 1))[1:-1, 1:-1] + (M.noise(*q.shape, 5, 3) - .5) * 1.4
        cool = c[:, :, 1] < 150
        c[cool & (d < 1.6)] = M.hexs('ff6a94')[0]
        c[~cool & (c[:, :, 1] > 205)] = (255, 252, 220)
        b = c, q
        cut_shape(out, b, x, y + 30 * big, (255, 62, 138), m, 96 * big)
    if 'c' in only:
        x, y = at(L.CHEST)
        F.pool(out, x, y, 26 * big, (255, 206, 92), ((1.0, .22), (.6, .36)), m)
        F.put(out, F.chest(), x, y + 5, (255, 236, 160))
    if 'h' in only:
        x, y = at(L.HERO)
        F.pool(out, x, y, 50 * big, (110, 246, 240), ((1.0, .22), (.72, .30), (.42, .45)), m)
        F.put(out, him(), x, y + 6, tuple(LIGHT[1]))


def corner(out, cx, cy, R=86, k=11):
    """The same carving in a small round stone, he always in its middle; on its rim a light toward the boss, and one toward a chest left behind."""
    s = 2 * R + 40
    line, room, at = field(k, s, s, L.HERO, .8)
    Y, X = np.mgrid[0:s, 0:s] - s / 2
    a = np.arctan2(Y, X)
    r = np.hypot(X, Y)
    n = R - 2.2 * np.abs(np.sin(a * 5.5 + .4)) - 1.5 * (np.sin(a * 13) > .7)
    m = r < n
    x0, y0 = int(cx - s / 2), int(cy - s / 2)
    pic = np.zeros((s, s, 3))
    H, W = out.shape[:2]
    back = out[max(0, y0):y0 + s, max(0, x0):min(W, x0 + s)]
    yy, xx = max(0, -y0), max(0, -x0)
    pic[yy:yy + back.shape[0], xx:xx + back.shape[1]] = back
    sh = np.zeros((s, s), bool)
    for i in range(1, 7):
        sh |= np.roll(np.roll(m, i + 2, 0), i, 1)
    pic[sh & ~m] *= .5
    pic[M.under(m, 6) > 0] = STONE[1]
    carve(pic, m, line, room, at, s, s, 5, .62, 9, 46)
    pieces(pic, at, m, .62, 'c')
    F.pool(pic, *at(L.HERO), 34, (110, 246, 240), ((1.0, .22), (.72, .30), (.42, .45)), m)
    x, y = at(L.HERO)
    F.put(pic, him(2.1), x, y + 5, tuple(LIGHT[1]))
    rim_light(pic, m, r, a, R, bearing(L.HERO, L.BOSS), .34, FIRE)
    rim_light(pic, m, r, a, R, bearing(L.HERO, L.CHEST), .17, SUN)
    out[max(0, y0):y0 + s, max(0, x0):min(W, x0 + s)] = pic[yy:yy + back.shape[0], xx:xx + back.shape[1]]


def bearing(p, q):
    return np.arctan2(((q[0] + q[1]) - (p[0] + p[1])) * 16, ((q[0] - q[1]) - (p[0] - p[1])) * 32)


def rim_light(pic, m, r, a, R, to, half, ramp, broad=15):
    """A stone let into the rim, alight: its own broken face in fire's colours, and a little of it on the stone beside it."""
    d = np.abs((a - to + np.pi) % (2 * np.pi) - np.pi)
    wob = (M.noise(*m.shape, 6, 9) - .5) * 3
    e = np.minimum(np.minimum((half - d) * r, r - (R - broad)), R - 3 - r) + wob * .5
    w = m & (e > 0)
    gy, gx = np.gradient(np.clip(nd.gaussian_filter(np.where(w, e, 0), .6), 0, 4.5))
    n = np.clip(np.round(3.0 + 1.5 * (gx + gy * 1.3)), 1, 5).astype(int)
    glow = m & ~w & (e > -13)
    pic[glow & (e <= -6)] = pic[glow & (e <= -6)] * .72 + ramp[2] * .28
    pic[glow & (e > -6)] = pic[glow & (e > -6)] * .48 + ramp[2] * .52
    pic[m & ~w & (e > -2)] = ramp[0]
    pic[w] = ramp[n][w]


if __name__ == '__main__':
    o = large()
    Image.fromarray(np.clip(o, 0, 255).astype(np.uint8)).save(L.TMP + '/b_large.png')
