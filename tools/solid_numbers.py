#!/usr/bin/env python3
"""How dark and how light a place's screens are (check_prison.gd --part=walk): of each picture given the share nearly black (its brightest channel
under 16), the share light (128 and over), the middle value; then the worst of each. solid_numbers.py <picture> ..."""
import sys
import numpy as np
from PIL import Image

R = []
for f in sys.argv[1:]:
    a = np.asarray(Image.open(f).convert('RGB')).max(axis=2)
    R.append(((a < 16).mean() * 100, (a >= 128).mean() * 100, int(np.median(a)), f.split('/')[-1]))
for b, l, m, f in R:
    print(f'{f}: nearly black {b:.1f}%  light {l:.1f}%  middle {m}')
if len(R) > 1:
    print(f'WORST of {len(R)}: nearly black {max(r[0] for r in R):.1f}%, light {min(r[1] for r in R):.1f}% ({min(R, key=lambda r: r[1])[3]}), middle {min(r[2] for r in R)}; all of them: light {np.mean([r[1] for r in R]):.1f}%, middle {np.median([r[2] for r in R]):.0f}')
