#!/usr/bin/env python3
"""THE QUIET TOWER'S FOG (godot/scripts/quiet_anew.gd): one picture of 512 x 256 numbers that closes on itself both ways, how thick the fog is at a place.
Cut off at a height it gives torn sheets, long from side to side, ragged at their ends; no round heaps. godot/assets/quiet_anew/fog.solid (a WebP).
  python3 tools/quiet_fog.py"""
import numpy as np
from PIL import Image
W, H = 512, 256
rng = np.random.default_rng(20)
def noise(nx, ny):
    g = rng.random((ny, nx)); X = np.arange(W) * nx / W; Y = np.arange(H) * ny / H
    i, j = X.astype(int), Y.astype(int); fx, fy = X - i, Y - j; u, v = fx * fx * (3 - 2 * fx), (fy * fy * (3 - 2 * fy))[:, None]
    a, b = g[j][:, i], g[j][:, (i + 1) % nx]; c, d = g[(j + 1) % ny][:, i], g[(j + 1) % ny][:, (i + 1) % nx]
    return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v
big = 0.62 * noise(4, 5) + 0.38 * noise(8, 11)
# (torn: each place takes its thickness from one a little to the side, further where the fine noise says so: the ends of the sheets run out in tongues)
tear = (noise(20, 40) - 0.5) * 46 + (noise(64, 90) - 0.5) * 22
yy, xx = np.mgrid[0:H, 0:W]
a = big[(yy + (noise(12, 16) * 9).astype(int)) % H, (xx + tear.astype(int)) % W] + 0.16 * (np.abs(noise(16, 44) * 2 - 1) - 0.5) + 0.05 * noise(70, 80)
r = a.argsort(axis=None).argsort().reshape(H, W) / (W * H)  # (every height as often as every other: a cut at 0.7 covers three tenths)
Image.fromarray(np.dstack([(r * 255).astype('uint8')] * 3)).save('godot/assets/quiet_anew/fog.solid', 'WEBP', lossless=True, quality=100, method=6)
