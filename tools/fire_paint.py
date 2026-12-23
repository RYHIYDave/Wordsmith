# FIRE, PAINTED (FIRE_ANEW, godot/scripts/attack_kit.gd): one byte a dot, which tone of eight (0 nothing; 1 white hot .. 6 dark red; 7 soot; 8 its glowing rim),
# so that any word's row of colours can be laid on the same pictures. Flat tones, hard edges, no two flames alike.
#   python3 tools/fire_paint.py [preview.png]      writes godot/assets/attacks/fire.png and fire.json ({name: [x, y, w, h, frames, ax, ay, fps]}; the frames in a row)
import json, sys, os
import numpy as np
from PIL import Image

rng = np.random.default_rng(23)
def noise(w, h, cx, cy, seed, octaves=2):
    """Soft noise 0..1, w x h dots, cx by cy cells, its edges meeting."""
    r = np.random.default_rng(seed); out = np.zeros((h, w)); amp = 1.0; tot = 0
    for o in range(octaves):
        a, b = cx * 2 ** o, cy * 2 ** o
        g = r.random((b, a))
        x = np.arange(w) / w * a; y = np.arange(h) / h * b
        x0 = np.floor(x).astype(int); y0 = np.floor(y).astype(int); fx = x - x0; fy = y - y0
        fx = fx * fx * (3 - 2 * fx); fy = (fy * fy * (3 - 2 * fy))[:, None]
        g00 = g[np.ix_(y0 % b, x0 % a)]; g01 = g[np.ix_(y0 % b, (x0 + 1) % a)]; g10 = g[np.ix_((y0 + 1) % b, x0 % a)]; g11 = g[np.ix_((y0 + 1) % b, (x0 + 1) % a)]
        out += amp * ((g00 * (1 - fx) + g01 * fx) * (1 - fy) + (g10 * (1 - fx) + g11 * fx) * fy); tot += amp; amp *= 0.5
    out /= tot; return np.clip((out - 0.5) * 1.7 + 0.5, 0, 1)
def scrolled(n, up, w, h):
    """The noise as it has risen `up` dots (its height is its period)."""
    return n[(np.arange(h) + int(round(up))) % n.shape[0]][:, :w]
def clean(p, least):
    """Shreds of a few dots go."""
    p = p.copy(); seen = np.zeros(p.shape, bool); H, W = p.shape
    for y in range(H):
        for x in range(W):
            if p[y, x] and not seen[y, x]:
                own = [(y, x)]; seen[y, x] = True
                for a, b in own:
                    for c, d in ((a + 1, b), (a - 1, b), (a, b + 1), (a, b - 1)):
                        if 0 <= c < H and 0 <= d < W and p[c, d] and not seen[c, d]: seen[c, d] = True; own.append((c, d))
                if len(own) < least:
                    for a, b in own: p[a, b] = 0
    return p
def toned(f, heat, cuts=(0.96, 0.76, 0.56, 0.36, 0.17)):
    t = np.full(f.shape, 6, np.uint8)
    for i, c in reversed(list(enumerate(cuts))): t[heat > c] = i + 1
    t[f <= 0] = 0; return t

PICS = {}
def flame(k, w=48, h=68, n=12):
    r = np.random.default_rng(100 + k); per = 72
    wide, lean, tall = [(13, 4, 0.98), (10, -7, 0.86), (16, 2, 0.74), (8, 5, 1.0), (14, -4, 0.9)][k]
    two = [(0.5, 9), (0.42, -10), (0.7, 10), (0.0, 0), (0.6, -8)][k]
    big, fine = noise(w, per, 3, 3, 300 + k, 2), noise(w, per, 6, 5, 330 + k, 1)
    X, Y = np.meshgrid(np.arange(w) - w / 2 + 0.5, h - 1 - np.arange(h)); u = Y / (h * tall); out = []
    for i in range(n):
        a, b = scrolled(big, i * per / n, w, h), scrolled(fine, i * per / n * 2 % per, w, h)
        x = X + (a - 0.5) * 26 * np.clip(u, 0, 1.2) ** 0.9
        def lobe(c, ww, top):
            v = np.clip(u / top, 0, 1.3); half = ww * np.clip(1 - v, 0, 1) ** 0.62 * (0.72 + 0.55 * np.exp(-((v - 0.2) / 0.2) ** 2))
            return 1 - np.abs(x - c - lean * v ** 1.6) / np.maximum(half, 0.6) - np.where(v >= 1, 9, 0)
        f = lobe(0, wide, 1.0)
        if two[0]: f = np.maximum(f, lobe(two[1], wide * 0.62, two[0]))
        f = f - np.clip(u, 0, 1) ** 1.1 * (b * 0.95 + a * 0.35) * 0.95
        # (its foot is round, and torn too)
        f = f - np.where(Y < 5, ((5 - Y) / 5) ** 2 * (0.35 + 0.5 * np.abs(X) / wide + 0.4 * b), 0)
        heat = f * 0.95 + 0.42 - u * 0.62 + (a - 0.5) * 0.25
        out.append(clean(toned(f, heat), 7))
    return out
for k in range(5): PICS[f'flame{k}'] = (flame(k), 24, 66, 16)

def soot(p, f, heat, cold, rim):
    """Where it has gone cold it is soot, dark, its edge still aglow."""
    c = (p > 0) & (heat < cold); p = p.copy(); p[c] = 7; p[c & (f < rim)] = 8; return p
def tongue(X, Y, ox, oy, way, long, wide, bend, warp):
    """One torn tongue: from (ox, oy) the way `way` (radians, up is pi/2), so long, bent, pointed: how deep in it each dot lies (1 its heart, 0 its edge), and how far along."""
    dx, dy = X - ox, Y - oy; v = (dx * np.cos(way) + dy * np.sin(way)) / max(long, 1); c = -dx * np.sin(way) + dy * np.cos(way)
    k = np.clip(v, 0, 1); half = wide * (1 - k) ** 0.8 * (0.55 + 0.75 * np.exp(-((k - 0.24) / 0.22) ** 2))
    f = 1 - np.abs(c - bend * k ** 1.7 + warp * (0.25 + k)) / np.maximum(half, 0.5)
    return np.where((v > 1) | (v < -0.12), -1, f - np.where(v < 0, -v * 6, 0)), k
def column(w=140, h=212, n=17):
    mid, fine = noise(w, 256, 7, 9, 72, 2), noise(w, 256, 12, 16, 73, 1); r = np.random.default_rng(31)
    X, Y = np.meshgrid(np.arange(w) - w / 2 + 0.5, h - 4 - np.arange(h)); out = []
    # (where each stands, how it leans, how tall, how broad, when it shoots up)
    T = [(0, 0.02, 200, 21, 0, 10), (-9, 0.16, 158, 16, 0.03, -16), (10, -0.15, 170, 17, 0.02, 14), (-17, 0.36, 104, 13, 0.0, -12), (18, -0.38, 96, 13, 0.01, 15), (-22, 0.72, 60, 10, 0.02, -8), (24, -0.75, 56, 10, 0.03, 8), (4, -0.06, 132, 18, 0.12, -14)]
    for i in range(n):
        t = i / (n - 1); a, b = scrolled(mid, i * 19, w, h), scrolled(fine, i * 27, w, h); f = np.full(X.shape, -1.0); V = Y / 200
        for x0, lean, tall, wide, at, bend in T:
            g = np.clip((t - at + 0.05) / 0.2, 0, 1); g = 1 - (1 - g) ** 2.3
            lift = 150 * max(0, t - 0.34 - at) ** 1.25
            q, k = tongue(X, Y, x0 * (1 + 0.5 * t), lift, np.pi / 2 + lean, tall * g * (1 - 0.45 * max(0, t - 0.45)), wide * (0.7 + 0.5 * g), bend, (a - 0.5) * 30 + (b - 0.5) * 9)
            f = np.maximum(f, q - k * b * 0.75)
        f = f - 1.5 * max(0, t - 0.24) ** 1.15 * (a * 0.7 + b * 0.75)
        heat = f * 0.8 + 0.6 - 0.4 * V - 0.95 * max(0, t - 0.14) + (b - 0.5) * 0.3
        p = toned(f, heat); out.append(clean(soot(p, f, heat, -0.05 if t < 0.3 else 0.12, 0.12), 14))
    return out
PICS['column'] = (column(), 70, 207, 22)
def blast(w=140, h=104, n=13, seed=0):
    mid, fine = noise(w, 256, 8, 14, 82 + seed, 2), noise(w, 256, 14, 25, 83 + seed, 1); r = np.random.default_rng(9 + seed)
    X, Y = np.meshgrid(np.arange(w) - w / 2 + 0.5, h - 20 - np.arange(h)); out = []
    # (a fan of tongues, thrown out low to both sides and high in the middle; none like its neighbour)
    T = []
    for q in np.linspace(-0.12, np.pi + 0.12, 9):
        q2 = q + r.uniform(-0.14, 0.14); T.append((q2, r.uniform(38, 60) * (0.8 + 0.35 * np.sin(max(0, min(np.pi, q2)))), r.uniform(8, 13), r.uniform(0, 0.06), r.uniform(-14, 14)))
    for i in range(n):
        t = i / (n - 1); a, b = scrolled(mid, i * 9, w, h), scrolled(fine, i * 13, w, h); f = np.full(X.shape, -1.0); R0 = np.hypot(X, Y * 1.3)
        for q, long, wide, at, bend in T:
            g = np.clip((t - at + 0.1) / 0.3, 0, 1); g = 1 - (1 - g) ** 2.2; out_by = 34 * max(0, t - 0.26)
            e, k = tongue(X, Y, np.cos(q) * out_by, np.sin(q) * out_by * 0.8 + 10 * max(0, t - 0.3), q, long * g, wide * (0.75 + 0.45 * g), bend, (a - 0.5) * 17 + (b - 0.5) * 6)
            f = np.maximum(f, e - k * b * 0.6)
        f = np.maximum(f, 1 - R0 / max(1, 24 * min(1, t / 0.12 + 0.4) * (1 - 1.6 * max(0, t - 0.2))))
        f = f - 1.6 * max(0, t - 0.2) * (a * 0.7 + b * 0.7) - np.where(Y < -9, (-9 - Y) * 0.2, 0)
        heat = f * 0.75 + 0.68 - 0.95 * max(0, t - 0.08) - R0 / 120 + (b - 0.5) * 0.25
        out.append(clean(soot(toned(f, heat), f, heat, 0.06, 0.12), 11))
    return out
PICS['blast0'] = (blast(), 70, 84, 24)
PICS['blast1'] = (blast(seed=5), 70, 84, 24)
def pool(w=152, h=80, n=14):
    r = np.random.default_rng(5); X, Y = np.meshgrid(np.arange(w) - w / 2 + 0.5, (np.arange(h) - h / 2 + 0.5) * 2); a, b = noise(w, h, 6, 4, 91, 2), noise(w, h, 10, 7, 92, 1)
    pts = np.stack([r.uniform(-w / 2, w / 2, 30), r.uniform(-h, h, 30)], 1); size = r.uniform(-7, 7, 30); out = []
    for i in range(n):
        t = i / (n - 1); q = pts + np.stack([np.sin(t * 7 + np.arange(30)) * 3, np.cos(t * 6 + np.arange(30) * 2) * 3], 1)
        d = np.stack([np.hypot(X + (a - 0.5) * 18 - p[0], Y + (b - 0.5) * 18 - p[1]) + s for p, s in zip(q, size)]); d.sort(0)
        seam = d[1] - d[0]; R = 60 * (0.55 + 0.45 * min(1, t / 0.12)) * (1 - 0.3 * max(0, t - 0.7) / 0.3); edge = 1 - np.hypot(X, Y) / (R * (0.8 + 0.4 * a))
        # (it lies open and white, a crust closes over it, breaks twice, closes and dies)
        gap = 26 * max(0, 1 - t / 0.2) + 5.5 + 6.5 * np.exp(-((t - 0.42) / 0.07) ** 2) + 5 * np.exp(-((t - 0.7) / 0.06) ** 2) - 5 * max(0, t - 0.75) / 0.25
        heat = 1.02 - seam / max(gap, 0.8) * 0.8 - 0.55 * max(0, t - 0.1) + edge * 0.25
        p = toned(edge, heat); crust = (seam > gap) & (edge > 0); p[crust] = 7; p[crust & (seam < gap + 2.2) & (b > 0.35)] = 6
        p[(edge > 0) & (edge < 0.05)] = 6; out.append(clean(p, 10))
    return out
PICS['pool'] = (pool(), 76, 40, 0)

# laid out: each picture's frames in one row, broken over rows of 2048
W = 2048; rows = []; x = y = tall = 0; at = {}; put = []
for name, (fr, ax, ay, fps) in PICS.items():
    h, w = fr[0].shape; cells = []
    for f in fr:
        if x + w + 1 > W: x = 0; y += tall + 1; tall = 0
        put.append((x, y, f)); cells += [x, y]; x += w + 1; tall = max(tall, h)
    at[name] = {'w': w, 'h': h, 'ax': ax, 'ay': ay, 'fps': fps, 'at': cells}
H = y + tall + 1; sheet = np.zeros((H, W), np.uint8)
for a, b, f in put: sheet[b:b + f.shape[0], a:a + f.shape[1]] = f * 25
here = os.path.join(os.path.dirname(__file__), '..', 'godot', 'assets', 'attacks')
Image.fromarray(sheet, 'L').save(os.path.join(here, 'fire.png'), optimize=True)
json.dump({'size': [W, H], 'pics': at}, open(os.path.join(here, 'fire.json'), 'w'), separators=(',', ':'))
print('fire.png', W, H, 'one byte a dot:', W * H, 'bytes')
if len(sys.argv) > 1:
    PAL = np.array([[70, 66, 92]] + [[int(c[i:i + 2], 16) for i in (1, 3, 5)] for c in ('#fffbe6', '#ffe98a', '#ffc23a', '#ff8a1e', '#e84a14', '#96221a', '#2c1a26', '#d8481a')], np.uint8)
    im = Image.fromarray(PAL[sheet // 25]); im.save(sys.argv[1])

# THE SAIL: the burn map of a sheet of fire (sheet.gdshader): along the blade's way across, out along the blade down, a third past its tip. Its shreds are great tongues
# that lie back against the way the blade goes; it burns through in a few big holes, so that it breaks into three or four pieces.
w, h = 256, 72
big, mid, fine = noise(w, h, 3, 2, 501, 1), noise(w, h, 7, 3, 502, 2), noise(w, h, 16, 5, 503, 1)
u, v = np.meshgrid(np.arange(w) / w, (np.arange(h) + 0.5) / h * 1.4)
long = noise(w, h, 4, 9, 504, 2)                                       # (streaks along the way)
life = 0.5 + 0.55 * (big - 0.4) + 0.32 * (long - 0.5) + 0.2 * (mid - 0.5)
# (it breaks into pieces: slanted rents, bent like the letter S, no two the same way apart, burn through early and eat into what is left from their edges)
rents = np.ones_like(u) * 9
for c0, lean, bend, broad in [(0.06, 0.12, 0.05, 1.0), (0.27, -0.09, 0.06, 0.8), (0.56, 0.16, -0.05, 1.15), (0.79, -0.05, 0.05, 0.9)]:
    d = ((u - c0 - lean * (v - 0.5) - bend * np.sin(v * 5.2) - (mid - 0.5) * 0.09 + 0.5) % 1) - 0.5
    rents = np.minimum(rents, np.abs(d) / broad)
life = np.minimum(life + 0.12, 0.36 + rents * 5.6 + (fine - 0.5) * 0.12)
fringe = np.full_like(u, 1.02)                                         # (its outer edge: tongues of every size, each steep before and long behind, bent back)
tr = np.random.default_rng(77); at0 = 0.0
while at0 < 1:
    long_ = tr.choice([0.05, 0.08, 0.13, 0.19]) * tr.uniform(0.8, 1.2); high = tr.uniform(0.35, 1.0) * min(0.4, 0.1 + long_ * 1.9)
    k = ((u - at0 + (v - 1) * tr.uniform(0.12, 0.34)) % 1) / long_
    fringe = np.maximum(fringe, np.where(k < 1, 1 + high * np.where(k > 0.86, (1 - k) / 0.14, (k / 0.86) ** 1.9), 0)); at0 += long_ * tr.uniform(0.75, 1.5)
fringe += (fine - 0.5) * 0.06
life = np.where(v > 1, np.minimum(life, 0.95) * np.clip((fringe - v) * 9, 0, 1), life + 0.1 * np.clip(v - 0.6, 0, 1))
life = np.where(v < 0.3, life * (0.5 + v * 1.7), life)
on = (long - 0.5) * 0.46 + (fine - 0.5) * 0.16 + (0.62 - v) * 0.16 - 0.42 * np.exp(-((v - 0.56 - 0.13 * np.sin(u * 2 * np.pi * 3 + 1)) / 0.045) ** 2) * (long > 0.4)
Image.fromarray(np.dstack([np.clip(life, 0, 1) * 255, np.clip(0.5 + on, 0, 1) * 255, np.zeros_like(u), np.full_like(u, 255)]).astype(np.uint8), 'RGBA').save(os.path.join(here, 'sail.png'), optimize=True)
print('sail.png', w, h)
