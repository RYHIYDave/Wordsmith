# THE MIST WOLF'S FOG, ITS DRIFTS, as its drawn page has them (docs/audit/2026-12-23/wolf-fight/): one picture that joins to itself on every side, 1024 by 512 of the
# game's dots of floor in 512 by 512. Long flat drifts lying one behind the other across the picture: each rises steeply behind, and goes down gently toward us into a
# hollow before the next. They wander, swell, die out, and a second lot lies aslant among them, so some run into each other.
# How high it stands (red), long thin streaks (green), how light it is there, crest to hollow (blue):
#   python3 tools/mist_wolf_drifts.py  ->  godot/assets/fx/wolf_drifts.png  (act1/wolf_ground.gd)
import numpy as np
from PIL import Image
N = 512
def lat(ix, iy, s): v = np.sin(ix * 127.1 + iy * 311.7 + s * 74.7) * 43758.5453; return v - np.floor(v)
def noise(u, v, nu, nv, s):
    x, y = u * nu, v * nv; ix, iy = np.floor(x), np.floor(y); a, b = x - ix, y - iy; a, b = [k * k * k * (k * (k * 6 - 15) + 10) for k in (a, b)]; L = lambda i, j: lat((ix + i) % nu, (iy + j) % nv, s)
    return (L(0, 0) * (1 - a) + L(1, 0) * a) * (1 - b) + (L(0, 1) * (1 - a) + L(1, 1) * a) * b
def fbm(u, v, nu, nv, s, n): return sum(noise(u, v, nu * 2 ** i, nv * 2 ** i, s + i * 9) / 2 ** (i + 1) for i in range(n)) / (1 - .5 ** n)
def ss(a, b, x): k = np.clip((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k)
y, x = np.mgrid[0:N, 0:N].astype(float); U, V = (x + .5) / N, (y + .5) / N
def lot(rows, s, bend, lo, hi, long):
    """(rows of drifts; how far they wander, in drifts; how low the lowest is; how long)"""
    f = V * rows + bend * (fbm(U, V, 3, 3, s, 2) - .5) * 2 + .20 * (noise(U, V, 13, rows, s + 5) - .5) * 2 + .06 * (noise(U, V, 26, rows * 2, s + 6) - .5) * 2 + .025 * (noise(U, V, 90, rows * 2, s + 7) - .5) * 2; i = np.floor(f); k = f - i; i %= rows
    big = lo + (hi - lo) * ss(.25, .75, noise(U + lat(i, 0 * i, s + 1), (i + .5) / rows, long, rows, s + 2))                    # (each swells and sinks along its length, by itself)
    up = ss(0, .16, k); down = 1 - ss(.02, .98, k)                                                           # (k: from the back of its crest toward us)
    return big * up * down, up * down * (.55 + .45 * big)
h1, t1 = lot(12, 3, .56, .30, 1.0, 4); h2, t2 = lot(7, 71, .50, -.45, 1.0, 3); h3, t3 = lot(17, 37, .8, -.45, .45, 6)
h2 = np.maximum(h2, 0); h3 = np.maximum(h3, 0); R = np.maximum(np.maximum(h1, h2), h3); T = np.where(h1 >= np.maximum(h2, h3), t1, np.where(h2 >= h3, t2, t3 * .9))
G = .62 * fbm(U, V, 7, 46, 31, 3) + .38 * fbm(U, V, 22, 90, 57, 2); G = np.clip((G - G.mean()) / G.std() * .19 + .5, 0, 1)
T = np.clip(T * .80 + .44 * (fbm(U, V, 2, 4, 91, 2) - .38), 0, 1)
Image.fromarray(np.dstack([np.clip(q, 0, 1) * 255 for q in (R, G, T)]).astype(np.uint8)).save('godot/assets/fx/wolf_drifts.png', optimize=True); print('middle height %.2f tone %.2f' % (R.mean(), T.mean()))
