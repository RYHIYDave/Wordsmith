#!/usr/bin/env python3
"""The pair painted anew, its still pictures put together: tools/pair_anew_sheets.py <shots> <out dir>
   <shots>/{own,flat}.png by tools/pair_anew_look.ts; <shots>/<run>/*.png by --only=pairpainted (see the names below)."""
import glob, sys
from PIL import Image, ImageDraw, ImageFont
S, OUT = sys.argv[1].rstrip('/') + '/', sys.argv[2].rstrip('/') + '/'
FONT = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 17)
def grid(cells, cols, name, w, crop=None, bg=(24, 22, 30)):
    ims = []
    for f, t in cells:
        m = Image.open(f).convert('RGB') if isinstance(f, str) else f
        if crop: m = m.crop(crop)
        m = m.resize((w, round(m.height * w / m.width)), Image.LANCZOS if m.width > w else Image.NEAREST)
        ims.append((m, t))
    h = max(m.height for m, _ in ims) + 26
    o = Image.new('RGB', (w * cols, h * ((len(ims) + cols - 1) // cols)), bg)
    d = ImageDraw.Draw(o)
    for i, (m, t) in enumerate(ims):
        x, y = i % cols * w, i // cols * h
        o.paste(m, (x, y + 26)); d.text((x + 8, y + 3), t, (240, 232, 214), font=FONT)
    o.save(OUT + name)
def pick(run, every): return sorted(glob.glob(f'{S}{run}'))[::every]
if __name__ == '__main__':
    P = []
    names = {'snap': 'claw snap', 'scour': 'the scour', 'rush': 'the backward rush', 'stab': 'the stab', 'lines': 'lines of thread'}
    for k, at in [('snap', [0, 1, 2]), ('scour', [0, 2, 4]), ('rush', [0, 2, 4]), ('stab', [0, 2, 3]), ('lines', [0, 2, 4])]:
        P += [(f'{S}p_{k}/{k}_{i}.png', names[k]) for i in at]
    P += [(f'{S}p_sheet/sheet_{i:02d}.png', 'their ultimate: the sheet') for i in SHEET] if (SHEET := [int(v) for v in (sys.argv[3].split(',') if len(sys.argv) > 3 else [20, 24, 26, 29, 31, 32])]) else []
    P += [(f'{S}p_sew/sew_{i:02d}.png', 'it sews its plates shut') for i in (12, 17, 24)]
    P += [(f'{S}p_die_scraper/die_scraper_{i:02d}.png', "the Scraper's death") for i in (1, 4, 11)] + [(f'{S}p_die_quill/die_quill_{i:02d}.png', "the Quill's death") for i in (1, 4, 8)]
    P += [(f'{S}intro/{n}.png', 'their entrance') for n in ('i0', 'i1', 'i2', 'i3')] if glob.glob(S + 'intro/i0.png') else []
    grid(P, 3, 'poses.png', 620, (190, 40, 1076, 500))
