# THE GROUND THROWS UP SAND (tools/bake_cantor_sand.py), as the drawn page has it: out of a torn, pink-lit ring in the rock a thick root, on it a head of rounded lobes of three
# clearly different sizes that rolls over the way it leans, grains raining out of it; it breaks, sinks, and is a soft low cloud. Three different ones (`v`), each thrown toward or
# away from us, half across, across the picture (`lean` 0, 0.5, 1: to the right; the game turns them over). FRAMES moments, 18 a second.
#   python3 tools/cantor_plumes.py <out.png>       a sheet to look at
import math, random, sys
import numpy as np
from PIL import Image
TONES = np.array([(92, 54, 48), (128, 80, 58), (164, 108, 74), (196, 138, 96), (222, 170, 122), (242, 202, 154), (254, 230, 190)], float)
RING = [(150, 44, 66), (232, 92, 104), (255, 168, 136)]
W, H, X, Y, FRAMES = 260, 220, 130, 180, 14
YY, XX = np.mgrid[0:H, 0:W].astype(float)
def lattice(seed):
    return np.random.RandomState(seed).uniform(-1, 1, (64, 64))
def soft(x, y, g):
    i, j = np.floor(x).astype(int), np.floor(y).astype(int); u, v = x - i, y - j; u, v = u * u * (3 - 2 * u), v * v * (3 - 2 * v); a = lambda p, q: g[(j + q) % 64, (i + p) % 64]
    return (a(0, 0) * (1 - u) + a(1, 0) * u) * (1 - v) + (a(0, 1) * (1 - u) + a(1, 1) * u) * v
ease = lambda a, b, t: (lambda q: q * q * (3 - 2 * q))(max(0.0, min(1.0, (t - a) / (b - a))))
# each: how high its head goes, and its lobes: how far to either side of the head's middle and over it (of the head's size), how large, how far toward us
KINDS = [
    dict(high=88, size=21, root=20, lobes=[(0.0, -0.1, 1.0, 0), (0.8, -0.5, 0.6, 5), (-0.55, -0.75, 0.72, -4), (0.3, 0.85, 0.56, -3), (-0.3, 0.55, 0.4, 7), (1.25, -1.3, 0.34, 8), (-0.95, -1.5, 0.42, 4)]),
    # (two heads, the one behind much lower)
    dict(high=60, size=20, root=24, lobes=[(0.65, 0.95, 0.9, -4), (1.2, 0.2, 0.62, 3), (0.35, 1.75, 0.44, -6), (-0.95, -0.55, 0.85, 6), (-1.5, -1.25, 0.46, 9), (-0.75, 0.25, 0.36, 3), (0.5, -0.45, 0.8, 6)]),
    # (a broad low one, that bursts more than it rises)
    dict(high=44, size=24, root=29, lobes=[(-0.2, -0.05, 1.0, 0), (0.85, 0.5, 0.72, -5), (-1.05, -0.35, 0.6, 4), (1.45, -0.3, 0.5, 5), (1.15, 1.3, 0.3, -8), (0.45, -0.5, 0.6, 9)]),
]
def bodies(blobs, seed, t, tall=80, dark=0.38, grain=1.0, side=0.36, crown=0.36, under=0.3):
    """Laid over one another as bodies: how near each dot is to us, and its way; lit from the upper left. -> the picture, its map of what is there, how far each dot looks at us."""
    g1, g2 = lattice(seed), lattice(seed + 1)
    warp = 5.0 if grain == 1 else 7.0; wx = XX + warp * soft(XX / 11, YY / 11 + t * 3, g1) + 2.0 * grain * soft(XX / 4.6, YY / 4.6 + t * 5, g2); wy = YY + warp * soft(XX / 11 + 20, YY / 11 + t * 3, g2) + 2.0 * grain * soft(XX / 4.6 + 9, YY / 4.6, g1)
    Z = np.full((H, W), -1e3); nx = np.zeros((H, W)); ny = np.zeros((H, W)); lo = np.zeros((H, W))
    for x, y, r, z, sq in blobs:
        dx, dy = (wx - x) / r, (wy - y) / (r * sq); d = dx * dx + dy * dy; h = z + r * np.sqrt(np.maximum(0, 1 - d)); m = (d < 1) & (h > Z); Z[m] = h[m]; nx[m] = dx[m]; ny[m] = dy[m]
    on = (Z > -999) & (YY < Y + 5 + 1.5 * soft(XX / 6, XX * 0, g1)); nz = np.sqrt(np.maximum(0, 1 - nx * nx - ny * ny))
    # (its light from the upper left; dark at the foot and where one lobe lies under another; small relief on every lobe)
    deep = np.zeros((H, W)); pad = np.where(on, Z, -40)
    for ox, oy in ((-5, -6), (-9, -10)): deep = np.maximum(deep, np.clip((np.roll(np.roll(pad, -oy, 0), -ox, 1) - pad - 4) / 22, 0, 1))
    lum = 0.5 - side * nx - crown * ny + 0.2 * nz + grain * (0.16 * soft(wx / 4, wy / 9, g2) + 0.13 * soft(wx / 2.2, wy / 4.6, g1)) - under * deep; high = np.clip((Y - YY) / tall, 0, 1); lum += dark * high - 0.6 * dark
    k = np.clip(np.round(lum * 5.0 + 0.6), 0, 6).astype(int); a = np.zeros((H, W, 4), np.uint8); a[on, :3] = TONES[k][on]; a[on, 3] = 255
    return a, on, nz
def plume(lean, v, i):
    K = KINDS[v]; seed = 31 + 17 * v + int(lean * 40); R = random.Random(seed); t = i / 18; dur = FRAMES / 18; g1, g2 = lattice(seed), lattice(seed + 1)
    side = 0.14 + 0.5 * lean; up = ease(-0.09, 0.2, t); sink = ease(0.26, 0.66, t); gone = ease(0.52, dur, t)
    blobs = []
    # THE HEAD: up, and over; as it sinks its lobes roll outward and down, and lie flat
    hz = K['high'] * (0.3 + 0.7 * up) * (1 - 0.8 * sink); hx = side * K['high'] * (0.25 * up + 0.75 * ease(0.05, 0.5, t)); s = K['size'] * (0.62 + 0.38 * up) * (1 + 0.22 * sink)
    turn = 1.15 * ease(0.06, 0.6, t) * (0.6 + 0.5 * lean)
    for n, (a, b, r, z) in enumerate(K['lobes']):
        ca, sa = math.cos(turn), math.sin(turn); x, y = a * ca + b * sa, -a * sa + b * ca
        x *= 1 + 0.75 * sink; y *= 1 - 0.72 * sink; puff = r * s * (1 + 0.1 * math.sin(t * 9 + n * 2)) * (1 - 0.42 * gone)
        if puff > 2: blobs.append((X + hx + x * s, Y - max(puff * (0.5 - 0.3 * gone), hz * (1 - 0.7 * gone) + y * s), puff, z, 1.0 - 0.42 * sink - 0.24 * gone))
    # THE ROOT: thick, a little drawn in under the head, torn off from below as the head sinks
    N = 7
    for n in range(N):
        q = n / (N - 1); off = ease(0.2 + 0.2 * q, 0.5 + 0.16 * q, t)
        r = K['root'] * (1.2 - 0.34 * q - 0.12 * math.sin(math.pi * q) + 0.16 * R.uniform(-1, 1)) * (0.55 + 0.45 * up) * (1 - off)
        if r > 2.5: blobs.append((X + hx * q ** 1.6 + R.uniform(-3, 3), Y - 3 - hz * 0.9 * q, r, 2 + R.uniform(-2, 2), 1.0))
    # THE LOW CLOUD it leaves
    for n in range(5):
        q = (n - 2) / 2; r = (15 + 8 * R.random()) * (0.3 + 0.7 * ease(0.2, 0.46, t)) * (1 + 0.15 * gone)
        if t > 0.2: blobs.append((X + q * (20 + 20 * sink) + side * 26 * sink, Y - r * 0.2, r, 3 + 2 * R.random() - 6 * (1 - sink), 0.42 - 0.12 * gone))
    a, on, nz = bodies(blobs, seed, t)
    # (sinking it grows thin: torn through, first from the edge)
    if gone > 0: a[on & (soft(XX / 15 - t * 2, YY / 5, g2) * 0.5 + 0.5 < gone * 1.05 - 0.3 * nz + 0.1), 3] = 0
    if sink > 0.3: a[(a[..., 3] > 0) & (nz < 0.5 + 0.7 * gone + 0.2 * sink), 3] = 130
    # THE RING IT COMES OUT OF, lit from under the rock: round the foot, under the sand
    rr = K['root'] * 1.55 * (0.7 + 0.3 * up); e = np.sqrt(((XX - X) / rr) ** 2 + ((YY - Y) / (rr * 0.46)) ** 2) + 0.2 * soft(XX / 6, YY / 3.5, g1) + 0.12 * soft(XX / 2.5, YY / 2, g2); lit = 1 - ease(0.16, 0.44, t)
    if lit > 0.02:
        for wide, c in ((0.3, 0), (0.18, 1), (0.07, 2)):
            m = (np.abs(e - 1) < wide * (0.35 + 0.65 * lit)) & ((YY > Y - 2) | (a[..., 3] == 0)) & (soft(XX / 9, YY / 5, g2) < 1.5 * lit - 0.95 + (wide < 0.3) * -0.15 + 0.2); a[m, :3] = RING[c]; a[m, 3] = 255
    # GRAINS, thrown out of the head and raining
    for n in range(26):
        t0, vx, vz, b = R.uniform(0.0, 0.16), R.uniform(-60, 60) + side * 110, R.uniform(60, 190), R.choice((2, 2, 3)); q = t - t0; x0, z0 = R.uniform(-0.8, 0.8) * K['size'], K['high'] * R.uniform(0.3, 0.8); zz = z0 + vz * q - 460 * q * q
        if q < 0 or zz < 0: continue
        x, y = int((X + x0 + hx * 0.6 + vx * q) // 2 * 2), int((Y - zz) // 2 * 2)
        if 0 <= x < W - 3 and 0 <= y < H - 3: a[y:y + b, x:x + b, :3] = TONES[5 if n % 3 else 3]; a[y:y + b, x:x + b, 3] = 255
    return Image.fromarray(a)
def crest(lean, v, i):
    """A piece of the wall that runs out of his mouth: as high as he is, a thick foot lit from the rock it tears along, a head that breaks the way it runs. Moment `i` of five, round
    and round (`lean`: which way it runs on the screen, -1 to 1)."""
    seed = 301 + 23 * v + int(lean * 40); R = random.Random(seed); a = i / 5 * math.tau; blobs = []; high = 112 + 9 * math.sin(a + 2.4 * v) - 14 * v
    for n in range(9):
        q = n / 8; r = (30 - 15 * q + 4 * R.uniform(-1, 1)) * (1 + 0.06 * math.sin(a + n * 1.7)); bow = lean * (12 * q + 56 * q ** 2.4)
        blobs.append((X + bow + R.uniform(-7, 7) - lean * 14, Y - 8 - (high - 24) * q, r, 3 + 3 * R.uniform(-1, 1), 0.95))
    # (its head: three sizes, rolling over)
    for n, (x, y, s) in enumerate(((0.9, 0.0, 15), (0.0, 0.75, 9), (1.7, -0.4, 11), (-0.8, 0.1, 8), (2.35, -1.1, 6), (0.45, -0.9, 13), (2.9, -1.9, 4))):
        w = 0.22 * math.sin(a + n * 2.1); blobs.append((X + lean * 34 + (x if lean >= 0 else -x) * 21 * (0.45 + 0.55 * abs(lean)), Y - high + 12 - (y + w) * 19, s * (1 + 0.1 * math.sin(a + n)), 8 + 3 * (n % 3), 1.0))
    for n in range(4): blobs.append((X + (n - 1.5) * 21 - lean * 8, Y - 5, 17 + 4 * R.random(), 10, 0.62))
    p, on, nz = bodies(blobs, seed + 40, 0, 130, 0.78, 1.25, 0.2, 0.12, 0.13); g1, g2 = lattice(seed + 2), lattice(seed + 3)
    foot = Y + 3 - 0.0016 * (XX - X) ** 2 + 1.6 * soft(XX / 5 + i * 1.3, XX * 0, g1)
    for wide, c in ((6.0, 0), (3.6, 1), (1.4, 2)): m = (np.abs(YY - foot) < wide) & (np.abs(XX - X + lean * 6) < 42 + 4 * soft(YY / 2, XX * 0, g2)) & (soft(XX / 6 + i * 1.3, YY / 3, g2) < 0.35 - 0.2 * c); p[m, :3] = RING[c]; p[m, 3] = 255
    for n in range(16):
        q = (R.random() + i / 5) % 1.0; x, y = int((X + lean * (40 + 44 * q) + R.uniform(-26, 26)) // 2 * 2), int((Y - high - 6 + 74 * q * q - 26 * q) // 2 * 2)
        if 0 <= x < W - 3 and 0 <= y < H - 3: p[y:y + 2, x:x + 2, :3] = TONES[5 if n % 3 else 3]; p[y:y + 2, x:x + 2, 3] = 255
    return Image.fromarray(p)
def wall(lean, v, i):
    """A piece of THE CHORD's wall, all round him: a quarter higher than the hero, broad enough to run into the next; it leans the way it runs and its head rolls over; grains rain behind.
    Three kinds (`v`): a high one, two heads, a low broad one that is torn open. Moment `i` of five, round and round."""
    seed = 501 + 29 * v + int(lean * 40); R = random.Random(seed); a = i / 5 * math.tau; blobs = []; high = (92, 84, 74)[v] + 5 * math.sin(a + 2.1 * v); L = lean if abs(lean) > 0.3 else lean * 0.6
    for n in range(8):
        q = n / 7; r = ((21, 23, 25)[v] - (7, 9, 8)[v] * q + 3.5 * R.uniform(-1, 1)) * (1 + 0.07 * math.sin(a + n * 1.7)); bow = L * (6 * q + 34 * q ** 2.2)
        for s in (-1, 1): blobs.append((X + bow + s * (9 + 4 * R.random()) * (1 - 0.35 * q) - L * 10, Y - 6 - (high - 20) * q * (1 if s > 0 or v != 1 else 0.72), r * 0.86, 2 + 3 * R.uniform(-1, 1), 0.95))
    head = (((0.6, 0.1, 15), (-0.5, 0.35, 11), (1.4, -0.35, 9), (-1.2, -0.2, 7), (1.9, -1.0, 5), (0.2, -0.7, 13)), ((1.0, 0.25, 13), (0.3, 0.6, 7), (1.7, -0.4, 9), (-1.1, -0.95, 13), (-1.8, -1.35, 7), (2.2, -1.1, 4)), ((0.1, 0.0, 14), (1.2, 0.35, 9), (-1.1, 0.1, 11), (1.9, -0.3, 7), (-1.8, -0.5, 5), (0.7, -0.6, 12)))[v]
    for n, (x, y, s) in enumerate(head):
        w = 0.24 * math.sin(a + n * 2.1); blobs.append((X + L * 28 + (x if L >= 0 else -x) * 17 * (0.7 + 0.3 * abs(L)), Y - high + 10 - (y + w) * 16, s * (1 + 0.12 * math.sin(a + n)), 7 + 3 * (n % 3), 1.0))
    for n in range(5): blobs.append((X + (n - 2) * 15 - L * 7, Y - 4, 13 + 4 * R.random(), 9, 0.6))
    p, on, nz = bodies(blobs, seed + 40, 0, 96, 0.72, 1.2, 0.24, 0.17, 0.16); g1, g2 = lattice(seed + 2), lattice(seed + 3)
    foot = Y + 3 - 0.0022 * (XX - X) ** 2 + 1.8 * soft(XX / 5 + i * 1.3, XX * 0, g1)
    for wide, c in ((5.0, 0), (3.2, 1), (1.3, 2)): m = (np.abs(YY - foot) < wide) & (np.abs(XX - X + L * 5) < 36 + 5 * soft(YY / 2, XX * 0, g2)) & (soft(XX / 6 + i * 1.3, YY / 3, g2) < 0.38 - 0.2 * c); p[m, :3] = RING[c]; p[m, 3] = 255
    # (the rock's light on its lower edge)
    low = np.clip((YY - (Y - 15)) / 15, 0, 1) * (0.5 + 0.5 * soft(XX / 9, YY / 5, g1)) * 0.5; m = (p[..., 3] > 0) & (YY < foot - 4) & (low > 0.12); p[m, :3] = (p[m, :3] * (1 - low[m, None]) + np.array(RING[1]) * low[m, None]).astype(np.uint8)
    for n in range(18):
        q = (R.random() + i / 5) % 1.0; x, y = int((X + L * (26 - 58 * q) + R.uniform(-30, 30)) // 2 * 2), int((Y - high * (1.06 - q * q)) // 2 * 2)
        if 0 <= x < W - 3 and 0 <= y < H - 3: p[y:y + 2, x:x + 2, :3] = TONES[5 if n % 3 else 3]; p[y:y + 2, x:x + 2, 3] = 255
    return Image.fromarray(p)
WOOD = [(70, 52, 62), (150, 128, 112), (206, 188, 158), (240, 228, 200)]; ROBE = [(44, 22, 84), (78, 42, 138), (116, 70, 184), (164, 118, 222)]
def splinter(i):
    """What is left of a pipe: a sliver of it, lying (`i` 0 to 5)."""
    from PIL import ImageDraw
    R = random.Random(80 + i); im = Image.new('RGBA', (W, H)); D = ImageDraw.Draw(im); g = (-0.42, 0.3, 0.05, 0.52, -0.18, -0.6)[i]; l = (15, 11, 18, 9, 13, 8)[i]; w = (3.4, 2.6, 3.8, 2.4, 3.0, 2.6)[i]; c, s = math.cos(g), math.sin(g) * 0.62
    at = lambda u, z, d=0: (X + c * u - s * z, Y + s * u + c * z * 0.8 + d)
    D.polygon([at(-l, -w, 3), at(l * 0.7, -w, 3), at(l, w, 3), at(-l, w, 3)], fill=(60, 34, 44, 150))
    D.polygon([at(-l, -w), at(l * 0.55, -w), at(l * 1.1, -w * 0.2), at(l * 0.7, w * 0.3), at(l, w), at(-l, w)], fill=WOOD[1] + (255,)); D.polygon([at(-l, -w), at(l * 0.55, -w), at(l * 0.9, -w * 0.3), at(-l, 0)], fill=WOOD[3] + (255,)); D.polygon([at(-l, 0), at(l * 0.9, -w * 0.3), at(l * 0.7, w * 0.35), at(-l, w * 0.5)], fill=WOOD[2] + (255,))
    D.ellipse([at(-l, 0)[0] - w * 0.6, at(-l, 0)[1] - w * 0.9, at(-l, 0)[0] + w * 0.6, at(-l, 0)[1] + w * 0.9], fill=WOOD[0] + (255,)); return im
def rag(i):
    """A scrap of his robe, lying in its folds (`i` 0 to 4): soft cloth, a torn hem at one end."""
    w = (25, 18, 20, 12, 29)[i]; h = w * 0.34; g1, g2 = lattice(140 + i), lattice(150 + i); C = ROBE
    x, y = (XX - X) / w, (YY - Y) / h; bow = 0.45 * soft(XX / 13, XX * 0, g1); e = np.abs(x) ** 2.6 + np.abs(y - bow) ** 2.2 + 0.4 * soft(XX / 6, YY / 4, g2) + np.where(x > 0.45, 0.5 * soft(YY / 1.6, XX * 0, g1), 0)
    fold = np.sin(x * (5.2 + i % 3) + 1.4 * soft(XX / 9, YY / 7, g1) + y * 0.9 + i); a = np.zeros((H, W, 4), np.uint8); m = np.roll(np.roll(e < 0.92, 3, 0), 2, 1); a[m] = (60, 34, 44, 150)
    k = np.clip(np.round(1.55 + 1.35 * fold - 0.5 * (y - bow)), 0, 3).astype(int); m = e < 0.92; a[m, :3] = np.array(C)[k][m]; a[m, 3] = 255; return Image.fromarray(a)
if __name__ == '__main__':
    out = Image.new('RGB', (W * FRAMES // 2, H * 9), (178, 122, 98)); 
    for v in range(3):
        for d in range(3):
            for i in range(0, FRAMES, 2): im = plume(d / 2, v, i); out.paste(im, (W * (i // 2), H * (v * 3 + d)), im)
    if len(sys.argv) > 2:
        out = Image.new('RGB', (W * 5, H * 7), (178, 122, 98))
        for q, lean in enumerate((-0.8, 0.12, 0.8)):
            for v in range(2):
                for i in range(5): im = (wall if sys.argv[2] == 'wall' else crest)(lean, (q + v) % 3 if sys.argv[2] == 'wall' else v, i); out.paste(im, (W * i, H * (q * 2 + v)), im)
        for i in range(6): im = splinter(i); out.paste(im, (100 * i - 80, H * 6 - 80), im)
        for i in range(5): im = rag(i); out.paste(im, (100 * i + 520, H * 6 - 80), im)
    out.save(sys.argv[1])
