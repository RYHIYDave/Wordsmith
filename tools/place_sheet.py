#!/usr/bin/env python3
"""A floor's look sheet: today left, new right, the same place and camera, the three numbers under each (solid_numbers.py's, taken without the HUD).
place_sheet.py <out.png> <dir today> <dir new> <view>=<words>[@<which of the six>] ..."""
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

out, old, new = sys.argv[1:4]
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 19)
V = [a.split('=', 1) for a in sys.argv[4:]]
W, H, C, G = 1266, 584, 44, 12
o = Image.new('RGB', (2 * W + G, len(V) * (H + C)), (24, 18, 32))
d = ImageDraw.Draw(o)


def told(f):
    a = np.asarray(Image.open(f).convert('RGB')).max(axis=2)
    return f'nearly black {(a < 16).mean() * 100:.1f}%   light {(a >= 128).mean() * 100:.1f}%   middle {int(np.median(a))}'


for k, (v, words) in enumerate(V):
    words, n = (words.split('@') + ['3'])[:2]
    for i, (where, tag) in enumerate([(old, 'today'), (new, 'new')]):
        o.paste(Image.open(f'{where}/{v}_{tag}_{n}.png').convert('RGB').crop((0, 0, W, H)), (i * (W + G), k * (H + C)))
        d.text((i * (W + G) + 8, k * (H + C) + H + 10), (f'{chr(97 + k)}. {words}, TODAY:   ' if i == 0 else 'NEW:   ') + told(f'{where}/{v}_{tag}_bare.png'), (225, 222, 235), F)
o.save(out, optimize=True)
