# HOW HE AND THE HERO STAND OUT (docs/audit/2026-12-24/briefs/dark-halls.md: by at least 35 of 255, in grey, over half of the outline): python3 tools/physician_stand_out.py <dir before> <dir now>
#   from the pictures of check_physician_fight.gd --what=page --masks=1: each moment, and the same without him (_him) and without the hero (_hero): what differs, where he stands
#   (the runs' logs say where), is the figure. Along its outline: the lightest or the darkest or the middle of its own rim, seven dots deep, against what lies right outside it.
import glob, os, re, sys
import numpy as np
from PIL import Image, ImageFilter
L = lambda f: np.asarray(Image.open(f).convert('RGB')).astype(np.float32)
def blur(a, r):
    c = np.pad(np.cumsum(np.cumsum(np.pad(a.astype(np.float64), r, mode='edge'), 0), 1), ((1, 0), (1, 0))); k = 2 * r + 1; return (c[k:, k:] - c[:-k, k:] - c[k:, :-k] + c[:-k, :-k]) / (k * k)
def where(d):
    o = {}
    for f in glob.glob(f'{d}/log_*.txt'):
        for m in re.finditer(r'PAGE (\w+) him \(([-\d.]+), ([-\d.]+)\) hero \(([-\d.]+), ([-\d.]+)\) zoom ([\d.]+)', open(f, errors='replace').read()): o[m[1]] = [float(v) for v in m.groups()[1:]]
    return o
def out(d, W, n, who):
    a, b = f'{d}/{n}.png', f'{d}/{n}_{who}.png'
    if n not in W or not (os.path.exists(a) and os.path.exists(b)): return None
    x, y = W[n][:2] if who == 'him' else W[n][2:4]; z = W[n][4]; r, u = (95, 150) if who == 'him' else (42, 78)
    x0, x1, y0, y1 = max(0, int(x - r * z)), min(1266, int(x + r * z)), max(0, int(y - u * z)), min(585, int(y + 14 * z))
    A, B = L(a)[y0:y1, x0:x1], L(b)[y0:y1, x0:x1]; m = Image.fromarray(((np.abs(A - B).sum(2) > 45) * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(5))
    s = np.asarray(m) > 0
    if s.sum() < 300: return None
    big = lambda k: np.asarray(m.filter(ImageFilter.MaxFilter(k))) > 0; small = lambda k: np.asarray(m.filter(ImageFilter.MinFilter(k))) > 0
    w = np.array([0.299, 0.587, 0.114], np.float32); g, bare = A @ w, B @ w; inn, ring, edge = s & ~small(7), big(11) & ~big(3), s & ~small(3)
    mi, mo = blur(inn * 1.0, 4), blur(ring * 1.0, 4); ok = edge & (mi > 0.03) & (mo > 0.03); I, O = blur(g * inn, 4) / np.maximum(mi, 1e-3), blur(bare * ring, 4) / np.maximum(mo, 1e-3)
    sd = np.sqrt(np.maximum(0, blur(g * g * inn, 4) / np.maximum(mi, 1e-3) - I * I)); far = np.maximum(np.abs(I - O), np.maximum(np.abs(I + sd - O), np.abs(I - sd - O)))
    ys = np.nonzero(s.sum(1) > 3)[0]; return 100 * float((far[ok] >= 35).mean()), int(ys.max() - ys.min() + 1)
f = lambda q: '-' if q is None else f'{q[0]:.0f} %'
D = sys.argv[1:3]; W = [where(d) for d in D]
print('| moment | him before | him now | the hero before | the hero now |\n|---|---|---|---|---|')
for n in ('look', 'rap_up', 'rap_down', 'lens', 'red', 'club_up', 'green', 'blue', 'leeches', 'bed_run', 'op_down', 'end_held2'):
    print(f'| {n} | ' + ' | '.join(f(out(d, w, n, k)) for k in ('him', 'hero') for d, w in zip(D, W)) + ' |')
