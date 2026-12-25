# HOW HE AND THE HERO STAND OUT (docs/audit/2026-12-24/briefs/dark-halls.md: by at least 35 of 255, in grey, over half of the outline): python3 tools/physician_stand_out.py <dir before> <dir now>
#   from the pictures of check_physician_fight.gd --what=page --masks=1: each moment, and the same without him (_him) and without the hero (_hero): what differs is the figure
import os, sys
import numpy as np
from PIL import Image, ImageFilter
G = lambda f: np.asarray(Image.open(f).convert('L')).astype(float)
def out(d, n, who):
    a, b = f'{d}/{n}.png', f'{d}/{n}_{who}.png'
    if not (os.path.exists(a) and os.path.exists(b)): return None
    A, B = np.asarray(Image.open(a).convert('RGB')).astype(int), np.asarray(Image.open(b).convert('RGB')).astype(int); m = np.abs(A - B).sum(2) > 24
    M = Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(5)); m = np.asarray(M) > 0
    if m.sum() < 300: return None
    big = lambda k: np.asarray(M.filter(ImageFilter.MaxFilter(k))) > 0; small = lambda k: np.asarray(M.filter(ImageFilter.MinFilter(k))) > 0
    inn, ring = m & ~small(7), big(9) & ~big(3); g, bare = G(a), G(b)
    ys, xs = np.nonzero(m & ~small(3)); hit = 0; tot = 0; H, W = m.shape
    for y, x in zip(ys[::3], xs[::3]):
        Y, X = slice(max(0, y - 5), y + 6), slice(max(0, x - 5), x + 6); i, o = inn[Y, X], ring[Y, X]
        if i.sum() < 6 or o.sum() < 6: continue
        tot += 1; hit += abs(g[Y, X][i].mean() - bare[Y, X][o].mean()) >= 35 or abs(np.percentile(g[Y, X][i], 80) - bare[Y, X][o].mean()) >= 35 or abs(np.percentile(g[Y, X][i], 20) - bare[Y, X][o].mean()) >= 35
    ys, _ = np.nonzero(m); return 100 * hit / max(1, tot), ys.max() - ys.min() + 1
def f(q): return '-' if q is None else f'{q[0]:.0f} % ({q[1]} high)'
print('| moment | him before | him now | the hero before | the hero now |\n|---|---|---|---|---|')
for n in ('look', 'rap_up', 'rap_down', 'lens', 'red', 'club_up', 'green', 'blue', 'leeches', 'bed_run', 'op_down', 'end_held2'):
    print(f'| {n} | ' + ' | '.join(f(out(d, n, w)) for w in ('him', 'hero') for d in sys.argv[1:3]) + ' |')
