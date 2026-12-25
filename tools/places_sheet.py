#!/usr/bin/env python3
"""TODAY left, NEW right, for a floor painted anew, out of check_places.gd's pictures; under each how much of it is nearly black (brightest channel
   under 16), how much light (128 and over) and its middle value, reckoned without the HUD. places_sheet.py <today dir> <new dir> <out dir> <N> <view=caption> ..."""
import os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
today, new, out, n, *views = sys.argv[1:]
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 22)
# (WS_FIRST=<dir>: a middle column, the first try's pictures)
FIRST = os.environ.get('WS_FIRST'); COLS = [(today, 'today', 'TODAY')] + ([(FIRST, 'new', 'FIRST')] if FIRST else []) + [(new, 'new', 'SECOND' if FIRST else 'NEW')]
def numbers(p):
    a = np.asarray(Image.open(p).convert('RGB')).max(2)
    return f'nearly black {(a < 16).mean() * 100:.1f}%   light {(a >= 128).mean() * 100:.1f}%   in shade (under 110) {(a < 110).mean() * 100:.0f}%   middle {int(np.median(a))}'
W, H = 1266, 584
o = Image.new('RGB', (W * len(COLS) + 12 * (len(COLS) - 1), (H + 44) * len(views)), (24, 20, 38)); d = ImageDraw.Draw(o)
for i, q in enumerate(views):
    v, cap = q.split('=', 1)
    for k, (D, tag, word) in enumerate(COLS):
        a = Image.open(f'{D}/{v}_{tag}.png').convert('RGB').crop((0, 0, W, H)); x, y = k * (W + 12), i * (H + 44)
        o.paste(a, (x, y))
        t = numbers(f'{D}/{v}_{tag}_bare.png')
        d.text((x + 6, y + H + 8), (cap + ' ' if not k else '') + word + ':   ' + t, fill=(236, 230, 220), font=F)
        print(v, tag, t)
        if k == len(COLS) - 1: a.save(f'{out}/floor{n}_{v}.png', optimize=True)
o.save(f'{out}/floor{n}_look{2 if FIRST else ""}.png', optimize=True)
