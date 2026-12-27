#!/usr/bin/env python3
"""Floor 4 today and new, side by side, its three numbers under each (taken without the HUD: brightest channel under 16; 128 and over; the middle):
   python3 tools/floor4_look_sheet.py <shots dir> <out dir>"""
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
src, out = sys.argv[1:3]
WHAT = {'first': 'a. Where he comes in: the way down, the break-in', 'fight': 'b. A fight: eight of them under the chandelier', 'edge': 'c. Where the wall has come down: the charnel pit', 'hall': "d. The Amalgamation's hall and its gate"}
W, H, B = 1266, 584, 44
sheet = Image.new('RGB', (W * 2 + 12, (H + B) * 4), (22, 18, 34))
d = ImageDraw.Draw(sheet)
f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 23)
for i, (v, t) in enumerate(WHAT.items()):
    for k, tag in enumerate(['today', 'new']):
        im = Image.open(f'{src}/{v}_{tag}.png').convert('RGB').crop((0, 0, W, H))
        a = np.asarray(Image.open(f'{src}/{v}_{tag}_bare.png').convert('RGB').crop((0, 0, W, H))).max(2)
        n = f'nearly black {(a < 16).mean() * 100:.1f}%   light {(a >= 128).mean() * 100:.1f}%   middle {int(np.median(a))}'
        print(v, tag, n)
        sheet.paste(im, (k * (W + 12), i * (H + B)))
        d.text((k * (W + 12) + 8, i * (H + B) + H + 8), (t + ', TODAY:   ' if k == 0 else 'NEW:   ') + n, font=f, fill=(222, 214, 200))
        if tag == 'new':
            im.save(f'{out}/floor4_{v}.png', optimize=True)
sheet.save(f'{out}/floor4_look.png', optimize=True)
