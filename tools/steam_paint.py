#!/usr/bin/env python3
"""SCALD'S STEAM (godot/scripts/fx_melds3.gd "boil"): wisps of real steam, painted once, played as pictures.
A wisp is thirty thousand specks let go at torn slits of the floor and carried up by eddies, as real steam is: it is drawn out into threads and veils, folds, tears
and thins; cut into three flat tones by how thick it lies. Nothing round, no tube. Each of the KINDS is a round of FRAMES pictures: born low at the
floor, climbing, gone. Writes godot/assets/fx/steam_wisps.png, three tones, the shade the thinnest, and prints its weight.
  python3 tools/steam_paint.py [sheet to look at.png]"""
import os, sys
import numpy as np
from PIL import Image

W, H, FRAMES, KINDS, LIVES = 112, 100, 20, 3, 1.15
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "godot", "assets", "fx", "steam_wisps.png")


def noise(seed, x, y):
    """smooth noise of a grid of random numbers, -1 to 1"""
    g = np.random.default_rng(seed).random((64, 64)) * 2 - 1
    xi, yi = np.floor(x).astype(int), np.floor(y).astype(int)
    u, v = x - xi, y - yi
    u, v = u * u * (3 - 2 * u), v * v * (3 - 2 * v)
    at = lambda a, b: g[b % 64, a % 64]
    return (at(xi, yi) * (1 - u) + at(xi + 1, yi) * u) * (1 - v) + (at(xi, yi + 1) * (1 - u) + at(xi + 1, yi + 1) * u) * v


def fbm(seed, x, y, n=4):
    return sum(noise(seed + i, x * 2 ** i, np.asarray(y) * 2 ** i) * 0.5 ** i for i in range(n)) / 1.6


def curl(seed, x, y, t, big):
    """a flow that neither swells nor thins (the turn of a hill of noise), its eddies `big` dots across; after a whole round of `t` it is the same again"""
    e = 0.05
    cx, cy = 1.1 * np.cos(t * 2 * np.pi), 1.1 * np.sin(t * 2 * np.pi)
    f = lambda a, b: noise(seed, a / big + cx, b / big + cy) + 0.55 * noise(seed + 1, a / big * 2.3 - cy, b / big * 2.3 + cx)
    return (f(x, y + e * big) - f(x, y - e * big)) / (2 * e), -(f(x + e * big, y) - f(x - e * big, y)) / (2 * e)


def veils(kind):
    """every picture of one kind: specks let go all the time along the floor, here thick, there none, carried up through the eddies; where they lie thick it is white. The round has no seam."""
    rng = np.random.default_rng(500 + kind)
    n, sub = 110000, 4
    N = FRAMES * sub
    born = rng.integers(0, N, n)
    x = W / 2 + np.clip(rng.normal(0, 0.19, n), -0.36, 0.36) * W
    tb = born / N * 2 * np.pi
    thick = fbm(700 + 10 * kind, x / 9 + 1.5 * np.cos(tb), 7 + 1.5 * np.sin(tb), 3)
    keep = thick > rng.normal(0.16, 0.05, n)
    x, born = x[keep], born[keep]
    n = len(x)
    y = rng.normal(0, 1.5, n)
    fast = rng.normal(1.0, 0.05, n)
    life = int(N * LIVES)
    d = np.zeros((FRAMES, H, W))
    dt = 1.0 / N
    side = 1 if kind % 2 else -1
    for a in range(life):
        t = ((born + a) % N) / N
        u, v = curl(900 + 10 * kind, x, y - 0.0 * t, t, 19.0)
        hi = np.clip(0.25 + y / 30, 0.2, 1.0)
        x += dt * (u * 19 * hi + side * 7 * hi)
        y += dt * (78 * fast + v * 16 * hi)
        now = (born + a + 1) % N
        on = now % sub == 0
        age = a / life
        w = min(1.0, 0.25 + age * 2.6) * (1 - age) ** 1.1
        inside = (x > 2) & (x < W - 2) & (y < H - 5)
        on &= inside
        edge = np.clip(np.minimum(x[on], W - x[on]) / 14, 0, 1)
        np.add.at(d, (now[on] // sub, np.clip((H - 3 - y[on]), 0, H - 1).astype(int), np.clip(x[on], 0, W - 1).astype(int)), w * edge)
    k = np.array([1, 2, 1]) / 4.0
    for ax in (1, 2):
        d = np.apply_along_axis(lambda r: np.convolve(r, k, "same"), ax, d)
    d[:, 0, :] = d[:, :, 0] = d[:, :, -1] = 0
    return d / d[d > 0].mean()


def tones(d):
    out = np.zeros(d.shape, np.uint8)
    out[d > 0.7] = 85
    out[d > 1.6] = 170
    out[d > 3.3] = 255
    # (no single dots, no single holes)
    for _ in range(2):
        p = np.pad(out, 1)
        on = sum((np.roll(np.roll(p, a, 0), b, 1) > 0).astype(int) for a, b in ((0, 1), (0, -1), (1, 0), (-1, 0)))[1:-1, 1:-1]
        same = sum((np.roll(np.roll(p, a, 0), b, 1) == p).astype(int) for a, b in ((0, 1), (0, -1), (1, 0), (-1, 0)))[1:-1, 1:-1]
        out[(out > 0) & (on < 2)] = 0
        out[(out == 255) & (same < 1)] = 170
        out[(out == 170) & (same < 1)] = 85
    return out


sheet = np.zeros((H * KINDS, W * FRAMES), np.uint8)
for k in range(KINDS):
    for f, d in enumerate(veils(k)):
        sheet[k * H:(k + 1) * H, f * W:(f + 1) * W] = tones(d)
ink = np.array([[0, 0, 0, 0], [134, 158, 180, 120], [188, 210, 224, 170], [246, 251, 253, 225]], np.uint8)      # shade, body, lit: and how much one sees through each
Image.fromarray(ink[sheet // 85]).quantize(4).save(OUT, optimize=True)
print("steam_wisps.png", sheet.shape[::-1], os.path.getsize(OUT), "bytes")
if len(sys.argv) > 1:
    pal = np.array([[46, 50, 58], [126, 146, 164], [186, 206, 218], [244, 250, 252]], np.uint8)
    im = Image.fromarray(pal[sheet // 85][:, ::1])
    w = [im.crop((f * W, 0, f * W + W, H * KINDS)) for f in range(1, FRAMES, 3)]
    c = Image.new("RGB", (W * len(w), H * KINDS))
    for i, p in enumerate(w):
        c.paste(p, (i * W, 0))
    c.resize((c.width * 2, c.height * 2), 0).save(sys.argv[1])
