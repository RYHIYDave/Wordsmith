#!/usr/bin/env python3
"""ONE SHEET A BOSS, each cut moment before its mend and after, as the phone shows it (scripts/check_cut_pictures.gd run before and after).
  python3 tools/cut_pictures_sheet.py <before folder> <after folder> <kind> <name to write on it> <out.png>"""
import glob
import os
import sys

from PIL import Image, ImageDraw, ImageFont

before, after, kind, name, out = sys.argv[1:6]
files = sorted((os.path.basename(f) for f in glob.glob(os.path.join(after, kind + '_*.png'))), key=lambda f: (f.split('_')[1] if kind == 'eye' else '', int(f[:-4].split('_')[-2])))
W, H, T = 1266, 585, 34
sheet = Image.new('RGB', (W * 2 + 10, (H + T) * len(files)), (18, 18, 22))
pen = ImageDraw.Draw(sheet)
font = ImageFont.load_default(20)
for r, f in enumerate(files):
    part = f[:-4].split('_')
    for c, (folder, word) in enumerate(((before, 'BEFORE'), (after, 'AFTER'))):
        x, y = c * (W + 10), r * (H + T)
        im = Image.open(os.path.join(folder, f)).convert('RGB')
        sheet.paste(im, (x, y + T))
        pen.text((x + 8, y + 4), '%s: %s, %s, frame %s' % (word, name, part[1], part[-1]), fill=(255, 255, 255), font=font)
sheet.save(out, optimize=True)
print(out, sheet.size, len(files), 'moments')
