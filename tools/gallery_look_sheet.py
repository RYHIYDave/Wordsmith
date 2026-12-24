#!/usr/bin/env python3
"""Floor 18's four stills beside today's (check_gallery.gd): docs/audit/2026-12-23/places/floor18_look.png and each new one alone, the three numbers
under each (tools/solid_numbers.py).   gallery_look_sheet.py <the check's shots> <the shots of the hall with her new figure> [k: which of the six]"""
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

shots, hall, k = sys.argv[1], sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else '3'
OUT = 'docs/audit/2026-12-23/places/floor18_'
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 20)
sheet = Image.new('RGB', (2544, 2512), (24, 22, 34)); d = ImageDraw.Draw(sheet)
def told(f):
    a = np.asarray(Image.open(f).convert('RGB')).max(axis=2)
    return f'nearly black {(a < 16).mean() * 100:.1f}%   light {(a >= 128).mean() * 100:.1f}%   middle {int(np.median(a))}'
for i, (v, name) in enumerate([('first', 'a. Where he comes in'), ('fight', 'b. A fight: a pack of eight'), ('glasses', 'c. She walks in the mirrors'), ('hall', "d. The Queen's hall")]):
    for j, tag in enumerate(['today', 'new']):
        at = hall if v == 'hall' and tag == 'new' else shots
        p = Image.open(f'{at}/{v}_{tag}_{k}.png').convert('RGB').crop((0, 0, 1266, 584))
        if tag == 'new': p.save(f'{OUT}{v}.png', optimize=True)
        sheet.paste(p, (j * 1278, i * 628)); d.text((j * 1278 + 8, i * 628 + 592), (f'{name}, TODAY:   ' if j == 0 else 'NEW:   ') + told(f'{at}/{v}_{tag}_bare.png'), font=font, fill=(228, 226, 236))
sheet.save(OUT + 'look.png', optimize=True)
