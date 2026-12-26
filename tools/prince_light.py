#!/usr/bin/env python3
"""HOW THE PRINCE AND THE HERO STAND OUT from the ground round them (docs/audit/2026-12-24/briefs: at one time and in grey, each by 35 of 255 or more over half of his outline).
   python3 tools/prince_light.py <dir> [<dir>]     the pictures of `--only=princefight --what=light` (check_prince_fight.gd); two: before and after, side by side"""
import json, os, sys
import numpy as np
from PIL import Image

def grey(p): a = np.asarray(Image.open(p).convert('RGB')).astype(np.float32); return a @ np.array([.299, .587, .114], np.float32), a
def box(a, r):
    """the sum of `a` over (2r+1) squared round each dot"""
    p = np.pad(a, ((r + 1, r), (r + 1, r))).cumsum(0).cumsum(1); n = 2 * r + 1
    return p[n:, n:] - p[:-n, n:] - p[n:, :-n] + p[:-n, :-n]
def still(a, b):
    """`b` laid on `a` where a kick of the camera has moved it"""
    c = lambda x, y: (np.abs(a[60:-60:3, 60:-60:3] - np.roll(b, (y, x), (0, 1))[60:-60:3, 60:-60:3]).max(2) > 6).mean()
    if c(0, 0) < 0.08: return b
    x, y = min(((x, y) for x in range(-10, 11) for y in range(-10, 11)), key=lambda q: c(*q)); return np.roll(b, (y, x), (0, 1))
def out(d, n, who):
    g, a = grey(f'{d}/{n}_all.png'); _, b = grey(f'{d}/{n}_{who}.png'); b = still(a, b)
    m = np.abs(a - b).max(2) > 6
    m = box(m.astype(np.float32), 1) >= 5                       # (a dot alone is none; small holes, where he has the ground's own colour, are his)
    if m.sum() < 60: return None
    # (only he: not the picture's border where a kick has moved it, nor a mote of dust somewhere)
    m[:14] = m[-14:] = False; m[:, :14] = m[:, -14:] = False
    cy, cx = np.unravel_index(np.argmax(box(m.astype(np.float32), 30)), m.shape); Y, X = np.ogrid[:m.shape[0], :m.shape[1]]; m &= (abs(Y - cy) < 150) & (abs(X - cx) < 190)
    other = '_hero' if who == 'his' else '_his'; _, c = grey(f'{d}/{n}{other}.png'); c = still(a, c); o = np.abs(a - c).max(2) > 6
    edge = m & (box(m.astype(np.float32), 1) < 9)
    free = ~m & ~o
    w = lambda k, r: box(g * k, r) / np.maximum(1, box(k.astype(np.float32), r))
    dif = np.abs(w(m, 3) - w(free, 6)); ok = edge & (box(free.astype(np.float32), 6) > 12)
    return float((dif[ok] >= 35).mean() * 100), float(g[m].mean()), float(np.median(w(free, 6)[ok]))
dirs = sys.argv[1:]; names = [l for l in ('stands walks cut turn lunge bow dance six dart clock mask last end_1 end_2 end_3').split() if all(os.path.exists(f'{d}/{l}_all.png') for d in dirs)]
print('moment | he stands out over % of his outline (his lightness, the ground\'s) | the hero | the picture: middle, brightest tenth over, darker than 40 %')
sums = {d: [0, 0, 0] for d in dirs}
for n in names:
    row = []
    for d in dirs:
        H, W = out(d, n, 'his'), out(d, n, 'hero'); g, _ = grey(f'{d}/{n}_all.png')
        if not n.startswith('end'):
            sums[d][0] += bool(H and H[0] >= 50); sums[d][1] += bool(W and W[0] >= 50); sums[d][2] += 1
        t = lambda q: f'{q[0]:3.0f} ({q[1]:3.0f}, {q[2]:3.0f})' if q else '  not seen  '
        row.append(f'{t(H)} | {t(W)} | {np.median(g):3.0f} {np.percentile(g, 90):4.0f} {(g < 40).mean() * 100:3.0f}')
    print(f'{n:7s} | ' + '   >>   '.join(row))
for d in dirs: print(f'{os.path.basename(d.rstrip("/"))}: he stands out in {sums[d][0]} of {sums[d][2]}, the hero in {sums[d][1]}')
