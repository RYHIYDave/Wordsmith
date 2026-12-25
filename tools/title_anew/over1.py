"""THE WHEEL: the place laid into it, leaves on the wind, and what is drawn by hand. over1.py <pic1.raw> <out.png> [the place's raw]"""
import sys, random, math
from draw import *
P = Page(sys.argv[1]); A = take(sys.argv[3] if len(sys.argv) > 3 else sys.argv[1].replace('full1', 'full1a').replace('pic1', 'pic1a'))
H, W = P.im.shape[:2]; y, x = np.mgrid[0:H, 0:W].astype(np.float32); px, py = x - P.ox, y - P.oy
# --- how the jungle goes on behind what is solid: noon in its haze, one wall of leaves before the other, three broad shafts ---
B = np.zeros((H, W, 3), np.float32); d = np.hypot((px - 372) / 150, (py - 22) / 120)
for lim, c in ((9, 'a8cc84'), (1.02, 'bedc92'), (.80, 'd2e8a0'), (.60, 'e4f2b0'), (.40, 'f2f9c4'), (.22, 'fcfde0')): B[(d + (noise(W, H, 26, 3) - .5) * .22) < lim] = rgb(c)
def wall(base, amp, s, seed, c, hi):
    n = noise(W, H, s, seed) * .65 + noise(W, H, max(3, s // 3), seed + 1) * .35; e = py - (base + amp * (noise(W, 1 + H, s * 2, seed + 2)[:H][0][None, :] - .5) * 2 + (n - .5) * s * .9); m = e > 0; B[m] = rgb(c); t = (e > 0) & (e < 2.2) & (n > .45); B[t] = rgb(hi)
wall(52, 16, 22, 11, 'a4cc88', 'c4e09c'); wall(74, 14, 17, 21, '7cb478', 'a0d084'); wall(92, 10, 13, 31, '569a68', '7cbc74')
def up(base, s, seed, c):
    n = noise(W, H, s, seed) * .6 + noise(W, H, 5, seed + 1) * .4; m = py < base + 26 * (np.abs(px - 380) / 130) ** 1.6 + (n - .5) * s * 1.7; B[m] = rgb(c)
up(-34, 26, 41, '6cac74'); up(-58, 22, 51, '3c7e62')
hole = P.r['who'] == 9; a = A['rgba']; m = a[..., 3] > 0; pl = B.copy(); pl[m] = a[..., :3][m]
z = A['z']
# (haze by how far off a thing is, in three steps; the shafts, over what lies behind the troll)
for lim, k in ((10.5, .16), (12.6, .30), (14.6, .42)): q = m & (z > lim); pl[q] = pl[q] * (1 - k * .55) + np.array(rgb('e0eea8'), np.float32) * k * .55
for cx, w, k in ((330, 15, .20), (362, 10, .26), (386, 20, .16)):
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
if __name__ == '__main__':
    P.rim(1, '28dcf0', .45); P.out().save(sys.argv[2])
