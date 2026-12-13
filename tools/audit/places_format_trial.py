#!/usr/bin/env python3
"""Audit (art-places): what one floor's pictures would weigh in other forms, and how they look. All of a look's pictures
(sheet and ground blocks) encoded as: lossless WebP (about what Godot ships today: its .ctex for compress/mode=0), lossy WebP
at quality 90 and 75 (Godot compress/mode=1 with lossy_quality 0.9 / 0.75), and at half size (lossless; memory a quarter).
Prints the sizes and the share of pixels changed by more than 12 of 255; writes a side-by-side of one crop at 3x.
Usage: python3 tools/audit/places_format_trial.py <look> <out.png>"""
import sys, glob, io, os
from PIL import Image, ImageChops, ImageDraw
look, out = sys.argv[1], sys.argv[2]
L = 'godot/assets/looks'
fs = [f'{L}/{look}.png'] + sorted(glob.glob(f'{L}/{look}_g_*.png'))
def enc(im, **kw):
    b = io.BytesIO(); im.save(b, 'WEBP', **kw); return b.getvalue()
tot = {'lossless webp': 0, 'lossy q90': 0, 'lossy q75': 0, 'half size lossless': 0}
mem = {'full': 0, 'half': 0}
chg = {'lossy q90': [0, 0], 'lossy q75': [0, 0], 'half size lossless': [0, 0]}
def changed(a, b):
    d = ImageChops.difference(a.convert('RGB'), b.convert('RGB')).convert('L')
    h = d.histogram(); return sum(h[13:]), a.width * a.height
for f in fs:
    im = Image.open(f).convert('RGBA'); w, h = im.size
    mem['full'] += w * h * 4; mem['half'] += (w // 2) * (h // 2) * 4
    tot['lossless webp'] += len(enc(im, lossless=True, method=6))
    for q in (90, 75):
        data = enc(im, quality=q, method=6); tot[f'lossy q{q}'] += len(data)
        c = changed(im, Image.open(io.BytesIO(data)).convert('RGBA')); chg[f'lossy q{q}'][0] += c[0]; chg[f'lossy q{q}'][1] += c[1]
    half = im.resize((max(1, w // 2), max(1, h // 2)), Image.NEAREST)
    tot['half size lossless'] += len(enc(half, lossless=True, method=6))
    c = changed(im.crop((0, 0, (w // 2) * 2, (h // 2) * 2)), half.resize(((w // 2) * 2, (h // 2) * 2), Image.NEAREST)); chg['half size lossless'][0] += c[0]; chg['half size lossless'][1] += c[1]
print(f'{look}: {len(fs)} pictures; in memory {mem["full"]/1e6:.1f} MB full, {mem["half"]/1e6:.1f} MB at half size')
for k, v in tot.items():
    extra = f', pixels changed by more than 12/255: {100*chg[k][0]/chg[k][1]:.1f}%' if k in chg else ''
    print(f'  {k}: {v/1e6:.2f} MB{extra}')
# side by side: the middle of the sheet, 280 x 160 px, at 3x
im = Image.open(fs[len(fs) // 2]).convert("RGBA"); cx, cy = im.width // 2, im.height // 2
box = (cx - 140, cy - 80, cx + 140, cy + 80); crop = im.crop(box)
vers = [('today (lossless)', crop)]
for q in (90, 75):
    vers.append((f'lossy WebP q{q}', Image.open(io.BytesIO(enc(crop, quality=q, method=6))).convert('RGBA')))
vers.append(('half size, shown at full', crop.resize((140, 80), Image.NEAREST).resize((280, 160), Image.NEAREST)))
W = 280 * 3; sheet = Image.new('RGB', (W * 2 + 10, (160 * 3 + 24) * 2), (12, 12, 16)); d = ImageDraw.Draw(sheet)
for i, (name, v) in enumerate(vers):
    x, y = (i % 2) * (W + 10), (i // 2) * (160 * 3 + 24)
    bg = Image.new('RGBA', v.size, (20, 20, 28, 255)); bg.alpha_composite(v)
    sheet.paste(bg.convert('RGB').resize((W, 160 * 3), Image.NEAREST), (x, y + 24)); d.text((x + 4, y + 6), name, fill=(255, 255, 0))
sheet.save(out)
