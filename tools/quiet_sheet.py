#!/usr/bin/env python3
"""Floor 20's look sheet: today left, new right, the three numbers under each (check_quiet_anew.gd's pictures): quiet_sheet.py <today dir> <new dir> <out dir>"""
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
old, new, out = sys.argv[1:]
V = [('first', 'where he comes in'), ('fight', 'a fight, a pack of eight'), ('great', 'the wingbeat: she goes by behind the windows'), ('hall', 'the top, and the Moth')]
F = ImageFont.load_default(22)
o = Image.new('RGB', (1266 * 2 + 12, 624 * 4), (24, 24, 32)); d = ImageDraw.Draw(o)
for r, (v, w) in enumerate(V):
    for c, (D, t) in enumerate(((old, 'today'), (new, 'new'))):
        p = Image.open(f'{D}/{v}_{t}_2.png').convert('RGB').crop((0, 0, 1266, 584)); o.paste(p, (c * 1278, r * 624))
        a = np.asarray(Image.open(f'{D}/{v}_{t}_bare.png').convert('RGB')).max(axis=2)
        d.text((c * 1278 + 10, r * 624 + 590), f'{t.upper()}: {w}.   nearly black {(a < 16).mean() * 100:.0f}%, light {(a >= 128).mean() * 100:.0f}%, middle {int(np.median(a))}', fill=(220, 220, 214), font=F)
        if t == 'new': p.save(f'{out}/floor20_{v}.png', optimize=True)
o.save(f'{out}/floor20_look.png', optimize=True)
