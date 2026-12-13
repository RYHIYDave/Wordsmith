#!/usr/bin/env python3
"""Audit (art-heroes, second pass): check_auditfx2.gd's films measured. Each word's film against the plain film of the same kind
(hit or kill), frame against frame: pixels changed (RGB summed over 90) in the play area (the HUD bars left out), per frame. The
two plain films against each other give the floor (what moves with no word). Reported per film: the most changed in any frame
(and when), how long the change stays over 3x the floor's most, the box it fills, and in hero figures (HERO_PX).
python3 fx2_measure.py <dir> [out.tsv]"""
import sys, os, glob
import numpy as np
from PIL import Image
d = sys.argv[1]; F = os.path.join(d, 'fx2')
HERO_PX = float(os.environ.get('HERO_PX', '700'))
X0, Y0, X1, Y1 = [int(v) for v in os.environ.get('REGION', '300,160,1000,500').split(',')]
def film(n):
    fs = sorted(glob.glob(f'{F}/{n}_[0-9][0-9].jpg'))
    return [np.array(Image.open(f).convert('RGB')).astype(np.int16) for f in fs]
def shift_of(x, y):
    # the camera's offset between two frames: the whole-pixel shift (within 16) that best lays y's background on x's
    gx = x.sum(2)[::2, ::2]; gy = y.sum(2)[::2, ::2]
    best = (1e18, 0, 0)
    for dy in range(-8, 9):
        for dx in range(-8, 9):
            a = gx[20 + dy:-20 + dy, 20 + dx:-20 + dx]; b = gy[20:-20, 20:-20]
            v = np.abs(a - b).mean()
            if v < best[0]: best = (v, dx * 2, dy * 2)
    return best[1], best[2]
def diffs(a, b):
    out = []
    for x, y in zip(a, b):
        m = np.abs(x - y).sum(2) > 90
        keep = np.zeros_like(m); keep[Y0:Y1, X0:X1] = True; m &= keep
        out.append(m)
    return out
base = {k: film('none_' + k) for k in ('hit', 'kill')}
floor = {}
for k in ('hit', 'kill'):
    two = film('none2_' + k)
    floor[k] = max(int(m.sum()) for m in diffs(base[k], two)) if two else 0
names = sorted(set(os.path.basename(p)[:-7] for p in glob.glob(F + '/*.jpg')) - {'none_hit', 'none_kill', 'none2_hit', 'none2_kill'})
rows = []
for n in names:
    kind = n.rsplit('_', 1)[1]
    ds = diffs(film(n), base[kind]); c = [int(m.sum()) for m in ds]
    i = int(np.argmax(c)); thr = max(3 * floor[kind], 300)
    lasting = sum(1 for v in c if v > thr) * 2 / 30.0
    last_i = max([j for j, v in enumerate(c) if v > thr], default=-1)
    ys, xs = np.nonzero(ds[i])
    box = (int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())) if len(xs) else (0, 0, 0, 0)
    rows.append((n, c[i], i * 2 / 30.0, lasting, (last_i + 1) * 2 / 30.0, box))
out = open(sys.argv[2], 'w') if len(sys.argv) > 2 else sys.stdout
print(f'# floor (plain film against plain film, most pixels in a frame): hit {floor["hit"]}, kill {floor["kill"]}', file=out)
print('film\tpeak_px\thero_figures\tpeak_at_s\tseconds_over_3x_floor\tlast_seen_s\tbox_x0\tbox_y0\tbox_x1\tbox_y1', file=out)
for n, p, t, l, last, b in sorted(rows, key=lambda r: r[1]):
    print(f'{n}\t{p}\t{p/HERO_PX:.1f}\t{t:.2f}\t{l:.2f}\t{last:.2f}\t' + '\t'.join(map(str, b)), file=out)
