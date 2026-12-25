"""THE WHOLE MOUNTAIN: its sky, and what is drawn by hand over it. over4.py <pic4a.raw> <pic4.raw or -> <out.png>"""
import sys, random
from draw import *
FAR, NEAR, OUT = sys.argv[1:4]
r = take(FAR); H, W = r['z'].shape; ox, oy = 35, 132; y, x = np.mgrid[0:H, 0:W].astype(np.float32); px, py = x - ox, y - oy
im = np.zeros((H, W, 3), np.float32); C = lambda h: np.array(rgb(h), np.float32)
MX, MY, MR = 432, 62, 37
# --- THE SKY: night in five flat depths round the moon, their edges like torn paper, a little darker each ---
n1 = noise(W, H, 60, 3) * .6 + noise(W, H, 23, 4) * .3 + noise(W, H, 9, 5) * .1; d = np.hypot(px - MX, (py - MY) * 1.15) + (n1 - .5) * 90
im[:] = C('090b26')
for R, c in ((470, '0b0f2e'), (330, '0e1539'), (215, '121d48'), (128, '182859'), (76, '20366c')): im[d < R] = C(c)
# (a river of stars, one lighter cloud of them)
b = np.abs((px * .42 + py * 1.0) - 118 + (n1 - .5) * 70); im[(b < 26) & (d > 150)] = im[(b < 26) & (d > 150)] * .72 + C('26306a') * .28; im[(b < 11) & (d > 170)] = im[(b < 11) & (d > 170)] * .72 + C('343c7c') * .28
random.seed(8)
for i in range(430):
    X, Y = random.randrange(W), random.randrange(H); 
    if np.hypot(X - ox - MX, Y - oy - MY) < MR + 30: continue
    k = random.random(); near = b[Y, X] < 20
    if not near and k < .42: continue
    im[Y, X] = C('46529a') if k < .72 else C('8494cc') if k < .92 else C('dce8fa')
    if k > .982:
        for a, c in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            if 0 <= X + a < W and 0 <= Y + c < H: im[Y + c, X + a] = C('5a68ae')
# --- THE MOON: worn, pale, its seas; the dark side only just seen ---
q = np.hypot(px - MX, py - MY); m = q < MR; hi = noise(W, H, 15, 21) * .6 + noise(W, H, 7, 22) * .4; v = 1 - q / MR * .28 + ((px - MX) * .4 - (py - MY) * .55) / MR * .20 - (hi > .56) * .22 - (hi > .68) * .10
for lo, c in ((-9, '7f92bc'), (.46, 'a9bcd8'), (.62, 'cddcea'), (.78, 'eaf3f6'), (.95, 'fffef4')): im[m & (v > lo)] = C(c)
for cx, cy, cr in ((-15, 12, 5), (9, 17, 3.4), (-4, -20, 3), (19, -5, 4), (-22, -6, 2.6)):
    e = np.hypot(px - MX - cx, py - MY - cy); im[(e < cr)] = C('a9bcd8'); im[(np.abs(e - cr) < .7) & (px - MX - cx + py - MY - cy > 0)] = C('fffef4'); im[(np.abs(e - cr) < .7) & (px - MX - cx + py - MY - cy <= 0)] = C('8a9cc4')
im[(q >= MR) & (q < MR + 1.1)] = C('5a78ac'); im[(q >= MR + 1.1) & (q < MR + 5)] = im[(q >= MR + 1.1) & (q < MR + 5)] * .55 + C('3c5a92') * .45
# --- THE LAND, further and further into the haze: four flat steps ---
a = r['rgba'][..., 3] > 0; z = r['z']; col = r['rgba'][..., :3].astype(np.float32); glow = (col.max(-1) > 200) & (col[..., 0] > col[..., 2] + 40)
for lo, k in ((30, .10), (40, .26), (50, .40), (58, .52)):
    s = a & (z > lo) & ~glow; col[s] = r['rgba'][..., :3][s] * (1 - k) + C('2a4680') * k
im[a] = col[a]
P = Page(FAR); P.im = im
if NEAR != '-':
    n = take(NEAR); m = n['rgba'][..., 3] > 0; P.im[m] = n['rgba'][..., :3][m]; P.r = n
P.out().save(OUT)
