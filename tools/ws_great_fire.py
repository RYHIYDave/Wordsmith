# THE WARPED WORDSMITH'S FIRE: the heroes' own (tools/fire_paint.py on art/attacks-anew-2: the same torn tongues, the same eight tones, white at the foot, soot last), at HIS size: walls as high as he is.
#   python3 tools/ws_great_fire.py [preview.png]     writes godot/assets/act3/ws_great_fire.png and .json: {size, pics: {name: {w, h, ax, ay, fps, at}}}, one byte a dot, which tone (0 nothing)
# wall0..2: a piece of a wall, played once: it shoots up, stands, leans over, is torn off its foot and goes to soot. mid0..2: the same, half as high. low0..2: what goes on burning, a loop.
import sys, os, json
import numpy as np
from PIL import Image
from paint_kit import HERE, noise, scrolled, clean, toned

def soot(p, f, heat, cold, rim):
    c = (p > 0) & (heat < cold); p = p.copy(); p[c] = 7; p[c & (f < rim)] = 8; return p
def tongue(X, Y, ox, oy, way, long, wide, bend, warp):
    dx, dy = X - ox, Y - oy; v = (dx * np.cos(way) + dy * np.sin(way)) / max(long, 1); c = -dx * np.sin(way) + dy * np.cos(way)
    k = np.clip(v, 0, 1); half = wide * (1 - k) ** 0.8 * (0.55 + 0.75 * np.exp(-((k - 0.24) / 0.22) ** 2))
    f = 1 - np.abs(c - bend * k ** 1.7 + warp * (0.25 + k)) / np.maximum(half, 0.5)
    return np.where((v > 1) | (v < -0.12), -1, f - np.where(v < 0, -v * 6, 0)), k
def wall(w, h, n, seed, S):
    """`S`: its size over the heroes' column. Broad at the foot: neighbours grow into one another."""
    mid, fine = noise(w, 256, max(3, w // 22), 9, 172 + seed, 2), noise(w, 256, max(5, w // 11), 16, 173 + seed, 1); r = np.random.default_rng(131 + seed)
    X, Y = np.meshgrid(np.arange(w) - w / 2 + 0.5, h - 5 - np.arange(h)); out = []; H = h - 8; T = []
    # (one great tongue, two more beside it, and low ones at their feet: no two the same height)
    lead = r.uniform(-0.12, 0.12) * w
    T.append((lead, r.uniform(-0.12, 0.12), H * 0.98, w * 0.2, 0.0, r.uniform(-20, 20) * S))
    for q in (-1, 1): T.append((lead + q * w * r.uniform(0.17, 0.26), -q * r.uniform(0.02, 0.2), H * r.uniform(0.5, 0.8), w * 0.15, r.uniform(0, 0.05), q * r.uniform(8, 18) * S))
    for q in (-1, 1): T.append((q * w * r.uniform(0.3, 0.38), -q * r.uniform(0.1, 0.4), H * r.uniform(0.24, 0.42), w * 0.12, r.uniform(0, 0.06), q * 8 * S))
    for i in range(n):
        t = i / (n - 1); a, b = scrolled(mid, i * 13, w, h), scrolled(fine, i * 19, w, h); f = np.full(X.shape, -1.0); V = Y / H; go = max(0, t - 0.52)
        for x0, lean, tall, wide, at, bend in T:
            g = np.clip((t - at + 0.03) / 0.13, 0, 1); g = 1 - (1 - g) ** 2.3; sway = 0.05 * np.sin(t * 17 + x0)
            q, k = tongue(X, Y, x0, H * 0.75 * go ** 1.3, np.pi / 2 + lean + sway, tall * g * (0.9 + 0.1 * np.sin(t * 23 + x0)) * (1 - 0.5 * go), wide * (0.7 + 0.5 * g), bend * (1 + t), ((a - 0.5) * 34 + (b - 0.5) * 11) * S)
            f = np.maximum(f, q - k * b * 0.8)
        f = f - 1.75 * go ** 1.1 * (a * 0.7 + b * 0.75) - np.where(Y < 6, ((6 - Y) / 6) ** 2 * (0.3 + 0.8 * b), 0)
        f = f - np.clip((np.abs(X) - w * 0.36) / (w * 0.14), 0, 1) * 1.1 * (0.55 + b)
        heat = f * 0.66 + 0.47 - 0.66 * V - 0.42 * max(0, t - 0.12) - 0.75 * go + (b - 0.5) * 0.42 + (a - 0.5) * 0.36
        out.append(clean(soot(toned(f, heat), f, heat, -0.1 if t < 0.5 else 0.1, 0.12), 12))
    return out[:-3]
def low(k, w=118, h=66, n=12):
    """One ragged bank of low fire: its tongues grow out of one another, no drops in a row."""
    per = 72; big, fine = noise(w, per, 5, 3, 400 + k, 2), noise(w, per, 13, 6, 430 + k, 1); r = np.random.default_rng(210 + k)
    X, Y = np.meshgrid(np.arange(w) - w / 2 + 0.5, h - 2 - np.arange(h)); out = []; tops = [[0.3, 0.95, 0.5, 0.26, 0.42], [0.24, 0.4, 0.34, 0.86, 0.3], [0.5, 0.28, 0.66, 0.42, 0.2]][k]
    L = [((j - 2) * w * 0.155 + r.uniform(-4, 4), r.uniform(15, 21), tops[j] * h, r.uniform(-14, 14)) for j in range(5)]
    for i in range(n):
        a, b = scrolled(big, i * per / n, w, h), scrolled(fine, i * per / n * 2 % per, w, h); x = X + (a - 0.5) * 34 * np.clip(Y / h, 0, 1.2) ** 0.8 + (b - 0.5) * 7; f = np.full(X.shape, -9.0)
        for c, ww, top, lean in L:
            v = np.clip(Y / top, 0, 1.3); half = ww * np.clip(1 - v, 0, 1) ** 0.8 * (0.62 + 0.5 * np.exp(-((v - 0.12) / 0.2) ** 2)); f = np.maximum(f, 1 - np.abs(x - c - lean * v ** 1.6) / np.maximum(half, 0.6) - np.where(v >= 1, 9, 0))
        f = f - np.clip(Y / h, 0, 1) ** 1.0 * (b * 1.0 + a * 0.4) * 0.95 - np.where(Y < 7, ((7 - Y) / 7) ** 2 * (0.2 + 1.0 * b), 0); out.append(clean(toned(f, f * 0.7 + 0.24 - Y / h * 0.55 + (a - 0.5) * 0.4), 8))
    return out
PICS = {}
for k in range(3): PICS[f'wall{k}'] = (wall(132, 206, 20, k, 1.0), 66, 201, 0)
for k in range(3): PICS[f'mid{k}'] = (wall(96, 122, 18, 10 + k, 0.62), 48, 117, 0)
for k in range(3): PICS[f'low{k}'] = (low(k), 59, 64, 14)
SW, x, y, row, at = 2048, 0, 0, 0, {}
for name, (F, ax, ay, fps) in PICS.items():
    at[name] = {'w': F[0].shape[1], 'h': F[0].shape[0], 'ax': ax, 'ay': ay, 'fps': fps, 'at': []}
    for p in F:
        h, w = p.shape
        if x + w > SW: x, y, row = 0, y + row + 1, 0
        at[name]['at'] += [x, y]; x += w + 1; row = max(row, h)
sheet = np.zeros((y + row, SW), np.uint8)
for name, (F, *_z) in PICS.items():
    for i, p in enumerate(F): X0, Y0 = at[name]['at'][2 * i:2 * i + 2]; sheet[Y0:Y0 + p.shape[0], X0:X0 + p.shape[1]] = p * 25
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'godot', 'assets', 'act3', 'ws_great_fire')
Image.fromarray(sheet).save(out + '.png', optimize=True); open(out + '.json', 'w').write(json.dumps({'size': [SW, sheet.shape[0]], 'pics': at}))
print('ws_great_fire', sheet.shape, round(sheet.size / 1e6, 2), 'MB held')
if len(sys.argv) > 1:
    PAL = np.array([[40, 40, 46]] + [[int(c[i:i + 2], 16) for i in (1, 3, 5)] for c in ('#fffbe6', '#ffe98a', '#ffc23a', '#ff8a1e', '#e84a14', '#96221a', '#2c1a26', '#d8481a')], np.uint8); Image.fromarray(PAL[sheet // 25]).save(sys.argv[1])
