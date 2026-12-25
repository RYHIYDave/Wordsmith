"""THE WHEEL: the place laid into it, leaves on the wind, and what is drawn by hand. over1.py <pic1.raw> <out.png> [the place's raw]"""
import sys, random, math
from draw import *
P = Page(sys.argv[1]); A = take(sys.argv[3] if len(sys.argv) > 3 else sys.argv[1].replace('full1', 'full1a').replace('pic1', 'pic1a'))
H, W = P.im.shape[:2]; y, x = np.mgrid[0:H, 0:W].astype(np.float32); px, py = x - P.ox, y - P.oy
# --- how the wood goes on behind what is solid: noon in its haze, a mountain, row of spruces before row of spruces ---
B = np.zeros((H, W, 3), np.float32); d = np.hypot((px - 356) / 150, (py - 14) / 110); n26 = noise(W, H, 26, 3)
for lim, c in ((9, 'b4dcae'), (1.02, 'c8e8b4'), (.80, 'daf0ba'), (.60, 'e9f7c4'), (.40, 'f5fbd4'), (.22, 'fefee8')): B[(d + (n26 - .5) * .22) < lim] = rgb(c)
rg = noise(W, 3, 34, 5)[0] * .55 + noise(W, 3, 13, 6)[0] * .3 + noise(W, 3, 5, 7)[0] * .15; top = 62 - 58 * np.exp(-((px[0] - 344) / 40) ** 2) * (.6 + .8 * rg) - 26 * np.exp(-((px[0] - 402) / 34) ** 2) * (.5 + rg)
m = py > top[None, :]; B[m] = rgb('a4ccb8'); fl = noise(W, H, 8, 8) * .6 + noise(W, H, 4, 9) * .4; B[m & (fl + (px - 344) * .006 < .46)] = rgb('c0dfc4'); B[m & (py < top[None, :] + 11 + 9 * (fl - .5)) & (fl < .60)] = rgb('eef8e4')
def spruces(base, high, step, seed, c, hi, lo):
    """One row of them against the light: each its own height, boughs in steps, the sunny side paler."""
    r_ = random.Random(seed); x0 = 296
    while x0 < 560:
        h_ = high * r_.uniform(.66, 1.12); w_ = h_ * r_.uniform(.17, .22); t0 = base - h_ + r_.uniform(-3, 3); per = max(4.0, h_ / 8); ph = r_.random()
        for Y in range(int(t0), int(base) + 8):
            v = max(0, (Y - t0) / h_); saw = ((Y - t0) / per + ph) % 1; hw = w_ * v ** .9 * (.62 + .50 * saw) + .4
            for X in range(int(x0 - hw), int(x0 + hw) + 1):
                Xa, Ya = X + P.ox, Y + P.oy
                if 0 <= Xa < W and 0 <= Ya < H: k = (X - x0) / (hw + .5); B[Ya, Xa] = rgb(hi if k < -.25 and saw > .30 else lo if saw < .22 or k > .72 else c)
        x0 += step * r_.uniform(.6, 1.35)
spruces(104, 62, 11, 5, 'a2cfa2', 'bfe2ae', '92c29c'); spruces(112, 70, 14, 9, '74b088', '98cc92', '619e80')
hole = P.r['who'] == 9; a = A['rgba']; m = a[..., 3] > 0; pl = B.copy(); pl[m] = a[..., :3][m]
z = A['z']
# (haze by how far off a thing is, in three steps; the shafts, over what lies behind the troll)
for lim, k in ((11.5, .10), (14.6, .22), (17.0, .36)): q = m & (z > lim); pl[q] = pl[q] * (1 - k * .55) + np.array(rgb('e0eea8'), np.float32) * k * .55
for cx, w, k in ((338, 13, .14), (366, 9, .20), (388, 16, .10)):
    u = px - (cx - (py - 20) * .42); q = (np.abs(u) < w * (1 + (py + 40) / 260)) & (~m | (z > 10.0)); pl[q] = pl[q] * (1 - k) + np.array(rgb('fdfbd4'), np.float32) * k
P.im[hole] = pl[hole]
# --- a tally on the wall, in chalk: fives, struck through, and the day's ---
random.seed(3); CH = ('b8b4cc', 'd8d4dc', '9a96b8')
def stroke(x0, y0, x1, y1):
    n = int(max(abs(x1 - x0), abs(y1 - y0)))
    for i in range(n + 1):
        if random.random() < .90: P.dot(round(x0 + (x1 - x0) * i / n + random.random() * .5), round(y0 + (y1 - y0) * i / n), random.choice(CH), .80)
X0, Y0 = 34, 104
for row, n in enumerate((7, 7, 6)):
    for k in range(n):
        gx, gy = X0 + k * 24 + random.randint(-1, 1), Y0 + row * 20 + random.randint(-1, 1); last = row == 2 and k == n - 1
        for i in range(3 if last else 4): stroke(gx + i * 4 + random.random(), gy + random.randint(-1, 1), gx + i * 4 - 1 + random.random(), gy + 12 + random.randint(-1, 1))
        if not last: stroke(gx - 3, gy + 10, gx + 15, gy + 2)
# --- LEAVES ON THE WIND: out of the wheel, round and over the hall, the nearer the larger ---
LV = [('7a1f3c', 'c4402e', 'ee7a4a', 'ffb07c'), ('8a3a24', 'd8701f', 'f8a83c', 'ffdc8c'), ('80501f', 'cf9430', 'f4c95c', 'fff0b4'), ('4c1238', '8c2238', 'c8403c', 'f07c5c'), ('46501f', '848c34', 'bcc254', 'eaf0a4')]
def leaf(x, y, l, an, fold, pal):
    ca, sa = math.cos(an), math.sin(an); w = l * .34 * fold
    for j in range(int(-l) - 2, int(l) + 3):
        for i in range(int(-l) - 2, int(l) + 3):
            u, v = (i * ca + j * sa) / l * .5 + .5, -i * sa + j * ca
            if -.18 < u < 0 and abs(v) < .6: P.dot(x + i, y + j, pal[0]); continue
            if not 0 <= u <= 1: continue
            ww = max(.5, w * math.sin(min(1, u ** .8) * 3.0 + .1) * (1.0 if int(u * l * .8) % 3 else .72))
            if abs(v) <= ww: P.dot(x + i, y + j, pal[3] if l > 4 and v < -ww * .5 and u > .3 else pal[1] if abs(v) < .55 and l > 3.4 else pal[2] if v < 0 else pal[1] if l > 3 else pal[2])
random.seed(12); keepout = lambda x, y, l: (392 < x < 512 and 14 < y < 118) or (326 < x < 394 and 112 < y < 238) or (8 < x < 250 and 32 - l < y < 80 + l)
def stream(n, pts, wide, l0, l1):
    """Leaves along a way through the air, spread, small at its beginning, large at its end."""
    q = np.array(pts, np.float32); s_ = np.linspace(0, 1, len(q)); k = 0; tries = 0
    while k < n and tries < n * 12:
        tries += 1; t = random.random(); x_, y_ = np.interp(t, s_, q[:, 0]), np.interp(t, s_, q[:, 1]); x2, y2 = np.interp(min(1, t + .04), s_, q[:, 0]), np.interp(min(1, t + .04), s_, q[:, 1]); w = wide * (.25 + t); x_ += random.gauss(0, w); y_ += random.gauss(0, w * .62); l = (l0 + (l1 - l0) * t) * random.uniform(.55, 1.25)
        if keepout(x_, y_, l): continue
        leaf(x_, y_, l, math.atan2(y2 - y_ if abs(y2 - y_) > .1 else .1, x2 - x_) + random.uniform(-1.1, 1.1), random.uniform(.45, 1.15), LV[random.choice([0, 0, 1, 1, 1, 2, 2, 3, 4])]); k += 1
stream(46, ((352, 44), (318, 82), (262, 104), (196, 122), (120, 152), (40, 196), (-30, 226)), 13, 1.8, 8.5)
stream(20, ((372, 34), (330, 14), (276, 4), (190, 12), (90, 2), (-20, -20)), 11, 1.8, 6.5)
stream(26, ((440, 128), (472, 156), (520, 190), (580, 214), (660, 226)), 13, 1.8, 9.0)
stream(16, ((398, 176), (420, 206), (440, 236), (470, 262), (520, 290)), 14, 2.4, 10.0)
stream(18, ((500, 20), (552, 4), (600, -14), (650, -50)), 14, 1.8, 6.0)
for x_, y_, l, a_ in ((58, 247, 5, .1), (131, 258, 6, .3), (212, 243, 4.5, -.2), (298, 262, 6, 2.9), (548, 246, 5.5, .2), (601, 262, 6.5, 2.8)): leaf(x_, y_, l, a_, .8, LV[(x_ // 7) % 5])
# --- what the children drew on the beam before the wheel ---
CK = {'#': rgb('c8c0d4'), 'o': rgb('9a94b4')}
P.stamp(436, 211, ['.##...##...##...##.', '.##...##...##...##.', '..#....#...#....#..', '####o#####o####o###', '..#....#...#....#..', '.#.#..#.#.#.#..#.#.', '.#.#..#.o.#.#..o.#.'], CK, .72); P.stamp(466, 210, ['.....##..', '....####.', '#######..', '.######..', '.#.#.#.#.', '.#.o.#.o.'], CK, .72)
P.stamp(482, 211, ['#########.', '#..o....##', '#########.', '.##...##..', '#..#.#..#.', '.##...##..'], CK, .72); P.stamp(502, 209, ['..#..', '#####', '.###.', '##.##'], CK, .72); P.stamp(424, 211, ['..#..', '#####', '.###.', '##.##'], CK, .66)
if __name__ == '__main__':
    # (the wheel's light on his edge: helm, shoulder, arm, where they stand against it)
    w = P.r['who'] == 1; lit = np.roll(hole, (1, 0), (0, 1)) | np.roll(hole, (0, -1), (0, 1)); e = w & lit & (py < 176) & (py > 108) & (px < 384); P.im[e] = P.im[e] * .35 + np.array(rgb('fdf6c8'), np.float32) * .65
    e2 = w & ~e & (np.roll(e, (1, 0), (0, 1)) | np.roll(e, (0, -1), (0, 1))) & (py < 176); P.im[e2] = P.im[e2] * .62 + np.array(rgb('d8d49a'), np.float32) * .38
    P.rim(1, '28dcf0', .45, ~((px > 382) & (px < 421) & (py > 134) & (py < 152))); tidy(P.im, (py > 226) & (P.r['who'] == 0)); P.out().save(sys.argv[2])
