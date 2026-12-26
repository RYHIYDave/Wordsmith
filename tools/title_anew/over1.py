"""THE WHEEL: the place laid into it, leaves on the wind, and what is drawn by hand. over1.py <pic1.raw> <out.png> [the place's raw]
(live.py, which makes the picture move, takes its pieces from here: the place's far end, its haze and shafts, the chalk stroke by stroke, the leaves.)"""
import sys, random, math
from draw import *
SHIFT = 20  # (as pic1.cpp: all of it that much to the right)
LV = [('7a1f3c', 'c4402e', 'ee7a4a', 'ffb07c'), ('8a3a24', 'd8701f', 'f8a83c', 'ffdc8c'), ('80501f', 'cf9430', 'f4c95c', 'fff0b4'), ('4c1238', '8c2238', 'c8403c', 'f07c5c'), ('46501f', '848c34', 'bcc254', 'eaf0a4')]
SHAFTS = ((338, 13, .14), (366, 9, .20), (388, 16, .10)); SHAFT = 'fdfbd4'
FLOOR = ((58, 247, 5, .1), (131, 258, 6, .3), (212, 243, 4.5, -.2), (298, 262, 6, 2.9), (548, 246, 5.5, .2), (601, 262, 6.5, 2.8))
def backdrop(H, W, px, py):
    """How the wood goes on behind what is solid: noon in its haze, a mountain, row of spruces before row of spruces."""
    B = np.zeros((H, W, 3), np.float32); d = np.hypot((px - 356) / 150, (py - 14) / 110); n26 = noise(W, H, 26, 3)
    for lim, c in ((9, 'b4dcae'), (1.02, 'c8e8b4'), (.80, 'daf0ba'), (.60, 'e9f7c4'), (.40, 'f5fbd4'), (.22, 'fefee8')): B[(d + (n26 - .5) * .22) < lim] = rgb(c)
    rg = noise(W, 3, 34, 5)[0] * .55 + noise(W, 3, 13, 6)[0] * .3 + noise(W, 3, 5, 7)[0] * .15; top = 62 - 58 * np.exp(-((px[0] - 344) / 40) ** 2) * (.6 + .8 * rg) - 26 * np.exp(-((px[0] - 402) / 34) ** 2) * (.5 + rg)
    m = py > top[None, :]; B[m] = rgb('a4ccb8'); fl = noise(W, H, 8, 8) * .6 + noise(W, H, 4, 9) * .4; B[m & (fl + (px - 344) * .006 < .46)] = rgb('c0dfc4'); B[m & (py < top[None, :] + 11 + 9 * (fl - .5)) & (fl < .60)] = rgb('eef8e4')
    ox, oy = -int(round(px[0, 0])), -int(round(py[0, 0]))
    def spruces(base, high, step, seed, c, hi, lo):
        """One row of them against the light: each its own height, boughs in steps, the sunny side paler."""
        r_ = random.Random(seed); x0 = 296
        while x0 < 560:
            h_ = high * r_.uniform(.66, 1.12); w_ = h_ * r_.uniform(.17, .22); t0 = base - h_ + r_.uniform(-3, 3); per = max(4.0, h_ / 8); ph = r_.random()
            for Y in range(int(t0), int(base) + 8):
                v = max(0, (Y - t0) / h_); saw = ((Y - t0) / per + ph) % 1; hw = w_ * v ** .9 * (.62 + .50 * saw) + .4
                for X in range(int(x0 - hw), int(x0 + hw) + 1):
                    Xa, Ya = X + ox, Y + oy
                    if 0 <= Xa < W and 0 <= Ya < H: k = (X - x0) / (hw + .5); B[Ya, Xa] = rgb(hi if k < -.25 and saw > .30 else lo if saw < .22 or k > .72 else c)
            x0 += step * r_.uniform(.6, 1.35)
    spruces(104, 62, 11, 5, 'a2cfa2', 'bfe2ae', '92c29c'); spruces(112, 70, 14, 9, '74b088', '98cc92', '619e80'); return B
def haze(pl, m, z):
    """The air between, by how far off a thing is, in three steps."""
    for lim, k in ((11.5, .10), (14.6, .22), (17.0, .36)): q = m & (z > lim); pl[q] = pl[q] * (1 - k * .55) + np.array(rgb('e0eea8'), np.float32) * k * .55
def shaft(px, py, cx, w): return np.abs(px - (cx - (py - 20) * .42)) < w * (1 + (py + 40) / 260)
CH = ('b8b4cc', 'd8d4dc', '9a96b8')
def tally():
    """The chalk on the wall, stroke by stroke as it was put there: four, and the fifth through them; each a list of (x, y, colour)."""
    random.seed(3); out = []
    def stroke(x0, y0, x1, y1):
        n = int(max(abs(x1 - x0), abs(y1 - y0))); q = []; out.append(q)
        for i in range(n + 1):
            if random.random() < .90: q.append((round(x0 + (x1 - x0) * i / n + random.random() * .5), round(y0 + (y1 - y0) * i / n), random.choice(CH)))
    X0, Y0 = 34, 104
    for row, n in enumerate((7, 7, 6)):
        for k in range(n):
            gx, gy = X0 + k * 24 + random.randint(-1, 1), Y0 + row * 20 + random.randint(-1, 1); last = row == 2 and k == n - 1
            for i in range(3 if last else 4): stroke(gx + i * 4 + random.random(), gy + random.randint(-1, 1), gx + i * 4 - 1 + random.random(), gy + 12 + random.randint(-1, 1))
            if not last: stroke(gx - 3, gy + 10, gx + 15, gy + 2)
    return out
def leaf(P, x, y, l, an, fold, pal):
    ca, sa = math.cos(an), math.sin(an); w = l * .34 * fold
    for j in range(int(-l) - 2, int(l) + 3):
        for i in range(int(-l) - 2, int(l) + 3):
            u, v = (i * ca + j * sa) / l * .5 + .5, -i * sa + j * ca
            if -.18 < u < 0 and abs(v) < .6: P.dot(x + i, y + j, pal[0]); continue
            if not 0 <= u <= 1: continue
            ww = max(.5, w * math.sin(min(1, u ** .8) * 3.0 + .1) * (1.0 if int(u * l * .8) % 3 else .72))
            if abs(v) <= ww: P.dot(x + i, y + j, pal[3] if l > 4 and v < -ww * .5 and u > .3 else pal[1] if abs(v) < .55 and l > 3.4 else pal[2] if v < 0 else pal[1] if l > 3 else pal[2])
def lying(P):
    """The few that lie on the floor."""
    for x_, y_, l, a_ in FLOOR: leaf(P, x_, y_, l, a_, .8, LV[(x_ // 7) % 5])
WAYS = (((352, 44), (318, 82), (262, 104), (196, 122), (120, 152), (40, 196), (-30, 226)), ((372, 34), (330, 14), (276, 4), (190, 12), (90, 2), (-20, -20)), ((440, 128), (472, 156), (520, 190), (580, 214), (660, 226)), ((398, 176), (420, 206), (440, 236), (470, 262), (520, 290)), ((500, 20), (552, 4), (600, -14), (650, -50)))
STREAMS = ((46, 0, 13, 1.8, 8.5), (20, 1, 11, 1.8, 6.5), (26, 2, 13, 1.8, 9.0), (16, 3, 14, 2.4, 10.0), (18, 4, 14, 1.8, 6.0))
def air():
    """LEAVES ON THE WIND: out of the wheel, round and over the hall, the nearer the larger: which way each is on and how far along it, where it is, how large, how turned, how folded, its colours."""
    random.seed(12); keepout = lambda x, y, l: (392 < x < 512 and 14 < y < 118) or (326 < x < 394 and 112 < y < 238) or (-16 < x < 268 and y < 87 + l); out = []
    for n, way, wide, l0, l1 in STREAMS:  # (leaves along a way through the air, spread, small at its beginning, large at its end)
        q = np.array(WAYS[way], np.float32); s_ = np.linspace(0, 1, len(q)); k = 0; tries = 0
        while k < n and tries < n * 12:
            tries += 1; t = random.random(); x_, y_ = np.interp(t, s_, q[:, 0]), np.interp(t, s_, q[:, 1]); x2, y2 = np.interp(min(1, t + .04), s_, q[:, 0]), np.interp(min(1, t + .04), s_, q[:, 1]); w = wide * (.25 + t); x_ += random.gauss(0, w); y_ += random.gauss(0, w * .62); l = (l0 + (l1 - l0) * t) * random.uniform(.55, 1.25)
            if keepout(x_, y_, l): continue
            out.append((way, t, x_, y_, l, math.atan2(y2 - y_ if abs(y2 - y_) > .1 else .1, x2 - x_) + random.uniform(-1.1, 1.1), random.uniform(.45, 1.15), random.choice([0, 0, 1, 1, 1, 2, 2, 3, 4]))); k += 1
    return out
def flying(P):
    for way, t, x, y, l, an, fold, c in air(): leaf(P, x, y, l, an, fold, LV[c])
def lit(im, w, hole, px, py):
    """The wheel's light on his edge: helm, shoulder, arm, where they stand against it."""
    near = np.roll(hole, (1, 0), (0, 1)) | np.roll(hole, (0, -1), (0, 1)); e = w & near & (py < 176) & (py > 108) & (px < 384); im[e] = im[e] * .35 + np.array(rgb('fdf6c8'), np.float32) * .65
    e2 = w & ~e & (np.roll(e, (1, 0), (0, 1)) | np.roll(e, (0, -1), (0, 1))) & (py < 176); im[e2] = im[e2] * .62 + np.array(rgb('d8d49a'), np.float32) * .38
if __name__ == '__main__':
    P = Page(sys.argv[1]); A = take(sys.argv[3] if len(sys.argv) > 3 else sys.argv[1].replace('full1', 'full1a').replace('pic1', 'pic1a'))
    H, W = P.im.shape[:2]; y, x = np.mgrid[0:H, 0:W].astype(np.float32); P.ox += SHIFT; px, py = x - P.ox, y - P.oy
    hole = P.r['who'] == 9; a = A['rgba']; m = a[..., 3] > 0; pl = backdrop(H, W, px, py); pl[m] = a[..., :3][m]; z = A['z']; haze(pl, m, z)
    # (the shafts, over what lies behind the troll)
    for cx, w, k in SHAFTS: q = shaft(px, py, cx, w) & (~m | (z > 10.0)); pl[q] = pl[q] * (1 - k) + np.array(rgb(SHAFT), np.float32) * k
    P.im[hole] = pl[hole]
    for q in tally():
        for x_, y_, c in q: P.dot(x_, y_, c, .80)
    flying(P); lying(P)
    lit(P.im, P.r['who'] == 1, hole, px, py)
    P.rim(3, '0b0a1e', .8)  # (the name's own dark line, on whatever hangs behind it)
    P.rim(1, '28dcf0', .45, ~((px > 382) & (px < 421) & (py > 134) & (py < 152))); tidy(P.im, (py > 226) & (P.r['who'] == 0)); P.out().save(sys.argv[2])
