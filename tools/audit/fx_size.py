#!/usr/bin/env python3
"""Audit (art-heroes): the films of check_auditfx.gd measured. In a box round the hero and the pack (REGION, screen px), the
pixels bright enough to be an effect (brightest channel over 150 and coloured, or near white), in each of the 24 frames; the
most in any frame, less the plain strike's most: the effect's footprint, in hero figures (HERO_PX screen pixels a figure).
python3 fx_size.py <dir>"""
import sys, os, glob
import numpy as np
from PIL import Image
d = sys.argv[1]; F = os.path.join(d, 'fx')
HERO_PX = float(os.environ.get('HERO_PX', '700'))
X0, Y0, X1, Y1 = [int(v) for v in os.environ.get('REGION', '300,150,1000,500').split(',')]
def bright(n, i):
    a = np.array(Image.open(f'{F}/{n}_{i:02d}.jpg').convert('RGB'))[Y0:Y1, X0:X1].astype(int)
    mx = a.max(2); mn = a.min(2)
    return ((mx > 150) & ((mx - mn) > 70) | (mn > 200))
def counts(n): return [bright(n, i).sum() for i in range(24)]
base = counts('none'); b0 = max(base)
names = sorted(set(os.path.basename(p)[:-7] for p in glob.glob(F + '/*.jpg')) - {'none'})
rows = []
for n in names:
    c = counts(n); i = int(np.argmax(c))
    m = bright(n, i); ys, xs = np.nonzero(m)
    rows.append((n, max(c) - b0, i, (xs.max() - xs.min()) if len(xs) else 0, (ys.max() - ys.min()) if len(ys) else 0, int(np.mean(c) - np.mean(base))))
rows.sort(key=lambda r: r[1])
print('case\textra_bright_px\thero_figures\tpeak_frame\tbright_box_w_px\tbright_box_h_px\tmean_extra_px')
print(f'(plain strike)\t{b0}\t{b0/HERO_PX:.1f}\t{int(np.argmax(base))}\t\t\t')
for n, c, i, w, h, mean in rows:
    print(f'{n}\t{c}\t{c/HERO_PX:.1f}\t{i}\t{w}\t{h}\t{mean}')
