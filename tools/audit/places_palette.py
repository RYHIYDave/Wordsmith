#!/usr/bin/env python3
"""Audit (art-places): one ground block from the middle of each place's recorded look, side by side, with each place's
mean colour and colourfulness of its ground blocks (non-transparent pixels), to see whether every floor has a palette of its own.
Usage: python3 tools/audit/places_palette.py <out.png>"""
import os, re, sys, glob, colorsys
from PIL import Image, ImageDraw
L = 'godot/assets/looks'
names = ['campclear', 'floor6v3', 'floor7v3', 'floor8v3', 'floor9', 'floor10v3'] + ['floor%d' % n for n in range(11, 19)] + ['floor19v2', 'floor20']
tiles = []
for nm in names:
    fs = [f for f in glob.glob(f'{L}/{nm}_g_*.png')]
    if not fs:
        continue
    co = [tuple(map(int, re.search(r'_g_(-?\d+)_(-?\d+)\.png$', f).groups())) for f in fs]
    mx = sorted(c[0] for c in co)[len(co)//2]; my = sorted(c[1] for c in co)[len(co)//2]
    f = min(zip(fs, co), key=lambda z: abs(z[1][0]-mx)+abs(z[1][1]-my))[0]
    # mean colour over all blocks (sampled)
    rs = gs = bs = n = sat = 0
    for p in fs[::max(1, len(fs)//12)]:
        im = Image.open(p).convert('RGBA').resize((64, 64))
        for r, g, b, a in im.getdata():
            if a > 200:
                rs += r; gs += g; bs += b; n += 1
                sat += colorsys.rgb_to_hsv(r/255, g/255, b/255)[1]
    m = (rs//max(n,1), gs//max(n,1), bs//max(n,1))
    tiles.append((nm, Image.open(f).convert('RGBA').resize((256, 256)), m, sat/max(n,1)))
W = 256*len(tiles)
out = Image.new('RGB', (W, 330), (20, 20, 28))
d = ImageDraw.Draw(out)
for i, (nm, im, m, s) in enumerate(tiles):
    out.paste(im, (i*256, 0), im)
    d.rectangle([i*256, 260, i*256+255, 290], fill=m)
    d.text((i*256+4, 296), f'{nm}', fill=(255, 255, 255))
    d.text((i*256+4, 312), f'mean {m} sat {s:.2f}', fill=(200, 200, 200))
    print(nm, m, round(s, 2))
out.save(sys.argv[1])
