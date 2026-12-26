# THE MIST WOLF'S FOG, ITS BILLOWS: one small picture that joins to itself on every side (1024 by 512 of the game's dots of floor in 256 by 256): a few great soft
# domes and lesser ones between them (red), long thin streaks (green):  python3 tools/mist_wolf_billows.py  ->  godot/assets/fx/wolf_billows.png  (act1/wolf_ground.gd)
import numpy as np
from PIL import Image
TW, TH, N = 1024, 512, 256
yy, xx = np.mgrid[0:N, 0:N].astype(float); X, Y = (xx + .5) * TW / N, (yy + .5) * TH / N; U, V = X / TW, Y / TH
def lat(ix, iy, s): v = np.sin(ix * 127.1 + iy * 311.7 + s * 74.7) * 43758.5453; return v - np.floor(v)
def noise(u, v, nu, nv, s):
    x, y = u * nu, v * nv; ix, iy = np.floor(x), np.floor(y); a, b = x - ix, y - iy; a, b = [k * k * k * (k * (k * 6 - 15) + 10) for k in (a, b)]; L = lambda i, j: lat((ix + i) % nu, (iy + j) % nv, s)
    return (L(0, 0) * (1 - a) + L(1, 0) * a) * (1 - b) + (L(0, 1) * (1 - a) + L(1, 1) * a) * b
def fbm(u, v, nu, nv, s, n): return sum(noise(u, v, nu * 2 ** i, nv * 2 ** i, s + i * 9) / 2 ** (i + 1) for i in range(n)) / (1 - .5 ** n)
wx, wy = 70 * (fbm(U, V, 4, 4, 3, 3) - .5), 26 * (fbm(U, V, 4, 5, 17, 3) - .5)
def domes(n, rx, ry, h, seed):
    r = np.random.default_rng(seed); F = np.zeros((N, N))
    for _ in range(n):
        cx, cy = r.random() * TW, r.random() * TH; a, b, k = r.uniform(*rx), r.uniform(*ry), r.uniform(*h)
        dx, dy = (X + wx - cx + TW / 2) % TW - TW / 2, (Y + wy - cy + TH / 2) % TH - TH / 2
        F = np.maximum(F, k * np.sqrt(np.clip(1 - (dx / a) ** 2 - (dy / b) ** 2, 0, 1)))
    return F
R = np.maximum(domes(30, (110, 210), (26, 46), (.55, 1.0), 11), .8 * domes(110, (34, 80), (9, 19), (.3, .62), 23))
G = fbm(U + wx / TW * .6, V + wy / TH * .6, 10, 26, 31, 3)
Image.fromarray(np.dstack([np.clip(R, 0, 1) * 255, np.clip(G * 255, 0, 255), 0 * R]).astype(np.uint8)).save('godot/assets/fx/wolf_billows.png', optimize=True)
