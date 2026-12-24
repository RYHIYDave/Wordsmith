#!/usr/bin/env python3
"""THE TWO BEHIND THE WASHING (floor 13, godot/scripts/millrace_anew.gd): the Scraper's and the Quill's outlines, out of their own pictures, small.
   1. the game writes them down:  godot ... -- --only=places --part=shadows --moves=walk,idle,attack,write --floor=13 --shots=<dir>   (check_places.gd)
   2. python3 tools/millrace_shadows.py <dir>   ->  godot/assets/millrace_anew/shadows.solid (one sheet, 255 where they are; of each its place on it and its foot)"""
import glob, gzip, io, json, struct, sys
import numpy as np
from PIL import Image
D = sys.argv[1]
T = json.load(open(D + '/shadows.json'))
P, L = [], {}
def solid(n):
    return np.asarray(Image.open(f'{D}/{n}.png').convert('RGBA'))[:, :, 3] > 127
def lump(a):
    """What hangs together with the figure; the loose drops of ink go."""
    from collections import deque
    h, w = a.shape; seen = np.zeros_like(a); best = None
    for y, x in zip(*np.nonzero(a)):
        if seen[y, x]: continue
        q, own = deque([(y, x)]), []; seen[y, x] = True
        while q:
            j, i = q.popleft(); own.append((j, i))
            for v, u in ((j + 1, i), (j - 1, i), (j, i + 1), (j, i - 1)):
                if 0 <= v < h and 0 <= u < w and a[v, u] and not seen[v, u]: seen[v, u] = True; q.append((v, u))
        if best is None or len(own) > len(best): best = own
    o = np.zeros_like(a)
    for j, i in best: o[j, i] = True
    return o
def claw(a, size, deg, pad=60):
    """The lifted claw, drawn anew at its wrist: a palm and two hooked fingers, `deg` apart. It is held nearer the sun than the rest: so its shadow is the larger."""
    from PIL import ImageDraw
    a = np.pad(a, pad); Q = 4
    a[:40 + pad, 158 + pad:] &= False
    im = Image.new('L', (a.shape[1] * Q, a.shape[0] * Q)); d = ImageDraw.Draw(im)
    wx, wy = 152 + pad, 14 + pad
    def pts(P, turn=0, hx=0, hy=0):
        o = []
        for x, y in P:
            t = np.radians(turn); u, v = x - hx, y - hy; x, y = hx + u * np.cos(t) - v * np.sin(t), hy + u * np.sin(t) + v * np.cos(t)
            o.append(((wx + x * size) * Q, (wy + y * size) * Q))
        return o
    d.polygon(pts([(-7, -4), (4, -12), (20, -16), (36, -13), (42, -4), (41, 8), (32, 15), (16, 15), (2, 9), (-6, 5)]), fill=255)
    d.polygon(pts([(30, -14), (46, -15), (62, -10), (74, -1), (79, 7), (68, 2), (62, 1), (58, -3), (50, -2), (46, -5), (36, -2)], -deg * 0.8, 36, -8), fill=255)
    d.polygon(pts([(30, 13), (44, 16), (58, 14), (69, 9), (76, 6), (66, 6), (61, 4), (56, 7), (50, 4), (45, 6), (36, 2)], deg * 0.35, 36, 9), fill=255)
    return a | (np.asarray(im.resize((a.shape[1], a.shape[0]), Image.BOX)) > 127)
# THE GREAT MOMENT, on the great row: the Scraper lifts one claw (its own blow's first pictures) and opens it, slowly; the Quill bends down to it (as it
# writes) and its beak opens and shuts once. (The jaws of claw and beak are cut out of the same pictures and turned at their hinge.)
def great():
    out = []
    for n in ('00', '02', '04'):
        out.append(('scraper', f'scraper_on_attack_{n}', lump(solid(f'scraper_on_attack_{n}')), 0))
    c = lump(solid('scraper_on_attack_08'))
    for size, deg in ((1.0, 0), (1.2, 0), (1.4, 4), (1.5, 14), (1.5, 26), (1.5, 38), (1.5, 50)):
        out.append(('scraper', 'scraper_on_attack_08', claw(c, size, deg), 60))
    for n in ('attack_33', 'attack_30', 'attack_27'):
        out.append(('quill', f'quill_on_{n}', lump(solid(f'quill_on_{n}')), 0))
    b = lump(solid('quill_on_write_00'))
    for k in range(4):
        out.append(('quill', 'quill_on_write_00', beak(b, 5 * k), 30))
    return out
def beak(a, deg):
    """The beak parted along its own middle, from its root (95, 74) to its tip (114, 99)."""
    pad = 30; a = np.pad(a, pad); h, w = a.shape; Y, X = np.mgrid[0:h, 0:w]
    ux, uy = 19 / 31.4, 25 / 31.4; along = (X - 95 - pad) * ux + (Y - 74 - pad) * uy; side = (X - 95 - pad) * uy - (Y - 74 - pad) * ux
    jaw = a & (along > 0) & (abs(side) < 12); o = a & ~jaw
    for s in (1, -1):
        q = jaw & (side * s >= -0.5)
        o |= np.asarray(Image.fromarray(q.astype(np.uint8) * 255).rotate(s * deg, center=(95 + pad, 74 + pad), resample=Image.NEAREST)) > 127
    return o
G = {}
if glob.glob(D + '/scraper_on_attack_08.png'):
    for i, (kind, n, a, pad) in enumerate(great()):
        ox, oy, k, *_ = T[n]
        G.setdefault(kind, []).append((f'great{i}', a.astype(np.uint8) * 255, ox - pad, oy - pad, k))
for n in sorted(T):
    kind, way, what, i = n.split('_')
    if what not in ('walk', 'idle') or (what == 'idle' and int(i) % 6):
        continue
    P.append((n, (np.asarray(Image.open(f'{D}/{n}.png').convert('RGBA'))[:, :, 3] > 127).astype(np.uint8) * 255))
for F in G.values():
    P += [(q[0], q[1]) for q in F]
W, x, y, row = 1024, 0, 0, 0
at = {}
for n, a in sorted(P, key=lambda q: -q[1].shape[0]):
    h, w = a.shape
    if x + w > W:
        x, y, row = 0, y + row + 1, 0
    at[n] = (x, y)
    x, row = x + w + 1, max(row, h)
s = np.zeros((y + row, W), np.uint8)
for n, a in P:
    X, Y = at[n]
    s[Y:Y + a.shape[0], X:X + a.shape[1]] = a
    if n.startswith('great'):
        continue
    kind, way, what, _ = n.split('_')
    ox, oy, k, fps, _n = T[n]
    L.setdefault(kind, {}).setdefault(f'{way}_{what}', []).append([X, Y, a.shape[1], a.shape[0], ox, oy, k])
for kind, F in G.items():
    L[kind]['great'] = [[*at[n], a.shape[1], a.shape[0], ox, oy, k] for n, a, ox, oy, k in F]
b = io.BytesIO()
Image.fromarray(np.dstack([s] * 3)).save(b, 'WEBP', lossless=True, quality=100, method=6)
j = json.dumps({'at': [0, len(b.getvalue())], 'figures': L}, separators=(',', ':')).encode()
z = gzip.compress(j, 9)
open('godot/assets/millrace_anew/shadows.solid', 'wb').write(b'SOLD' + struct.pack('<II', len(z), len(j)) + z + b.getvalue())
Image.fromarray(s).save(D + '/sheet.png'); json.dump(L, open(D + '/figures.json', 'w'))
print(s.shape, len(P), 'pictures', len(b.getvalue()) + len(z), 'bytes')
