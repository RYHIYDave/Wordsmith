# THE MIST WOLF'S FOG, its unevenness: one small picture that joins to itself on every side (512 by 256 of the game's dots of floor in 256 by 256), its slow
# heaps (red) and its long torn streaks (green):  python3 tools/mist_wolf_fog_noise.py  ->  godot/assets/fx/wolf_fog.png  (read by godot/scripts/act1/wolf_ground.gd)
import numpy as np
from PIL import Image
yy, xx = np.mgrid[0:256, 0:256] / 256.0
def lat(ix, iy, s): v = np.sin(ix * 127.1 + iy * 311.7 + s * 74.7) * 43758.5453; return v - np.floor(v)
def noise(u, v, nu, nv, s):
    x, y = u * nu, v * nv; ix, iy = np.floor(x), np.floor(y); a, b = x - ix, y - iy; a, b = [k * k * k * (k * (k * 6 - 15) + 10) for k in (a, b)]; L = lambda i, j: lat((ix + i) % nu, (iy + j) % nv, s)
    return (L(0, 0) * (1 - a) + L(1, 0) * a) * (1 - b) + (L(0, 1) * (1 - a) + L(1, 1) * a) * b
def fbm(u, v, nu, nv, s, n): return sum(noise(u, v, nu * 2 ** i, nv * 2 ** i, s + i * 9) / 2 ** (i + 1) for i in range(n)) / (1 - 0.5 ** n)
wx, wy = 0.11 * (fbm(xx, yy, 3, 3, 3, 3) - 0.5), 0.09 * (fbm(xx, yy, 4, 4, 17, 3) - 0.5); u, v = (xx + wx) % 1, (yy + wy) % 1
big, fine = fbm(u, v, 4, 12, 5, 3), fbm(u, v, 15, 48, 31, 3)
Image.fromarray(np.dstack([np.clip(big * 255, 0, 255), np.clip(fine * 255, 0, 255), 0 * big]).astype(np.uint8)).save('godot/assets/fx/wolf_fog.png', optimize=True); print(big.mean(), big.std(), fine.std())
