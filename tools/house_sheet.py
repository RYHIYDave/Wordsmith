#!/usr/bin/env python3
"""Floor 14's pictures out of check_house_anew.gd's: TODAY left, NEW right, the three numbers under each (floor14_look.png and each new one alone), and the proof
   of its scale (scale/floor14.png): a wall and the ground, at one times and four times enlarged beside a ruler. house_sheet.py <today dir> <new dir> <out dir>"""
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
today, new, out = sys.argv[1:4]
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 22)
def numbers(p):
    a = np.asarray(Image.open(p).convert('RGB')).max(2)
    return f'nearly black {(a < 16).mean() * 100:.1f}%   light {(a >= 128).mean() * 100:.1f}%   middle {int(np.median(a))}'
W, H = 1266, 584
V = [('first', 'a. Where he comes in'), ('fight', 'b. A fight: a pack of eight'), ('great', 'c. The glass vein, on its way to him'), ('hall', "d. The Physician's Theatre")]
o = Image.new('RGB', (W * 2 + 12, (H + 44) * len(V)), (24, 20, 38)); d = ImageDraw.Draw(o)
for i, (v, cap) in enumerate(V):
    for k, (D, tag) in enumerate(((today, 'today'), (new, 'new'))):
        a = Image.open(f'{D}/{v}_{tag}.png').convert('RGB').crop((0, 0, W, H)); x, y = k * (W + 12), i * (H + 44)
        o.paste(a, (x, y)); t = numbers(f'{D}/{v}_{tag}_bare.png')
        d.text((x + 6, y + H + 8), (f'{cap}, TODAY:   ' if not k else 'NEW:   ') + t, fill=(236, 230, 220), font=F); print(v, tag, t)
        if k: a.save(f'{out}/places/floor14_{v}.png', optimize=True)
o.save(f'{out}/places/floor14_look.png', optimize=True)
# the scale: today over new, the same place; then pieces of both four times enlarged, each step of the ruler ten dots
CUT = {'a wall, a door': ('first', (752, 120, 912, 280)), 'the ground': ('first', (560, 330, 720, 490)), 'a wall, beds': ('fight', (150, 180, 310, 340)), 'the boards': ('fight', (330, 380, 490, 540))}
o = Image.new('RGB', (W * 2 + 12, 2 * (H + 40) + 2 * 690 + 110), (24, 20, 38)); d = ImageDraw.Draw(o)
for i, v in enumerate(('first', 'fight')):
    for k, (D, tag) in enumerate(((today, 'today'), (new, 'new'))):
        x, y = i * (W + 12), k * (H + 40)
        d.text((x + 6, y + 6), tag.upper(), fill=(236, 230, 160), font=F); o.paste(Image.open(f'{D}/{v}_{tag}.png').convert('RGB').crop((0, 0, W, H)), (x, y + 36))
y0 = 2 * (H + 40)
for i, (name, (v, box)) in enumerate(CUT.items()):
    for k, (D, tag) in enumerate(((today, 'today'), (new, 'new'))):
        x, y = i * 636, y0 + k * 690
        d.text((x + 26, y + 8), f'{tag.upper()}: {name}', fill=(236, 230, 160), font=F)
        a = Image.open(f'{D}/{v}_{tag}_bare.png').convert('RGB').crop(box); o.paste(a.resize((610, 640), 0).crop((0, 0, 610, 640)) if False else a.resize((640, 640), 0).crop((0, 0, 606, 640)), (x + 20, y + 40))
        for r in range(16): d.rectangle((x + 4, y + 40 + r * 40, x + 15, y + 79 + r * 40), fill=(230, 40, 40) if r & 1 else (250, 230, 60))
for i, t in enumerate(sys.argv[4:]): d.text((10, y0 + 1390 + i * 32), t, fill=(236, 230, 220), font=F)
o.save(f'{out}/scale/floor14.png', optimize=True)
