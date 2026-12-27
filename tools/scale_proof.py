#!/usr/bin/env python3
"""The proof that a floor's stones are at today's size (docs/audit/2026-12-23/scale/THE_SCALE.md): places today | as it was | now, one under another, then pieces of
wall and floor four times enlarged beside a ruler of ten dots, then a line of numbers.
scale_proof.py <out.png> <numbers> <wall x,y> <floor x,y> <today> <was> <now> [<today> <was> <now> ...]   (the pieces are cut from the first place)"""
import sys
from PIL import Image, ImageDraw, ImageEnhance, ImageFont

out, told, wall, floor = sys.argv[1:5]
f = sys.argv[5:]
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 20)
W, H, C, w, h = 1266, 584, 34, 150, 95
N = ['TODAY', 'NEW, AS IT WAS', "NEW, AT TODAY'S SIZE"]
G = (h * 4 + C) * 2
o = Image.new('RGB', (max(W, 3 * (w * 4 + 20)), len(f) * (H + C) + G + 34 * (told.count('\n') + 1) + 10), (24, 18, 32))
d = ImageDraw.Draw(o)
P = [Image.open(q).convert('RGB').crop((0, 0, W, H)) for q in f]
for k, p in enumerate(P):
    d.text((8, k * (H + C) + 6), N[k % 3], (255, 236, 190), F)
    o.paste(p, (0, k * (H + C) + C))
y = len(f) * (H + C)
for r, (at, what) in enumerate([(wall, 'wall'), (floor, 'floor')]):
    for k in range(3):
        X, Y = [int(v) for v in at.split(';')[k % len(at.split(';'))].split(',')]
        c = P[k].crop((X, Y, X + w, Y + h)).resize((w * 4, h * 4), 0)
        if k == 0:
            c = ImageEnhance.Brightness(c).enhance(2.2)
        x = k * (w * 4 + 20)
        d.text((x + 8, y + 6), f'{N[k]}: {what}, x4', (255, 236, 190), F)
        o.paste(c, (x + 12, y + C))
        for q in range(0, h, 10):
            d.rectangle((x, y + C + q * 4, x + 7, y + C + min(h, q + 10) * 4 - 1), fill=(255, 0, 0) if q % 20 else (255, 255, 0))
    y += h * 4 + C
d.text((8, y + 6), told, (225, 222, 235), F)
o.save(out, optimize=True)
