#!/usr/bin/env python3
"""A floor's stills laid side by side: TODAY left, NEW right, the three numbers under each (of the pictures without the HUD).
prison_look_sheet.py <dir of shots> <out.png> <view>=<caption> ..."""
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
d, out = sys.argv[1:3]
V = [a.split('=', 1) for a in sys.argv[3:]]
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 22)
def nums(f):
    a = np.asarray(Image.open(f).convert('RGB')).max(axis=2)
    return f'nearly black {(a < 16).mean() * 100:.1f}%   light {(a >= 128).mean() * 100:.1f}%   middle {int(np.median(a))}'
W, H = 1266, 584
o = Image.new('RGB', (W * 2 + 12, (H + 44) * len(V)), (22, 18, 34))
D = ImageDraw.Draw(o)
for i, (v, c) in enumerate(V):
    y = i * (H + 44)
    for k, (tag, x) in enumerate((('today', 0), ('new', W + 12))):
        o.paste(Image.open(f'{d}/{v}_{tag}.png').convert('RGB').crop((0, 0, W, H)), (x, y))
        D.text((x + 10, y + H + 8), (f'{c}, TODAY:   ' if k == 0 else 'NEW:   ') + nums(f'{d}/{v}_{tag}_bare.png'), font=F, fill=(230, 226, 240))
o.save(out, optimize=True)
