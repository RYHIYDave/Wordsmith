#!/usr/bin/env python3
"""THE WARDEN DRAWN ANEW, HIS MOVES SIDE BY SIDE: cut from the pictures the game plays (godot/assets/monsters/warden2.json), the picture that
strikes ringed.   python3 tools/warden2_whole_sheet.py <out.png> [side 0..7, else 0: facing you, turned right]"""
import json, sys
from PIL import Image, ImageDraw, ImageFont
M = 'godot/assets/monsters/'
d = json.load(open(M + 'warden2.json'))
names = [l['name'] for l in json.load(open(M + 'warden2_lists.json'))['lists']]
side = int(sys.argv[2]) if len(sys.argv) > 2 else 0
at = {(d['at'][i], d['at'][i + 1], d['at'][i + 2]): d['at'][i + 3] for i in range(0, len(d['at']), 4)}
ROWS = [('swing', 'THE SWING', [2, 9, 18, 20, 21, 24, 31], 21), ('lockdown', 'LOCKDOWN', [9, 17, 27, 33, 35, 36, 44], 36), ('attack', 'THE BOLTS', [5, 9, 12, 19, 20, 21, 24], 21),
        ('summon', 'THE SUMMON', [9, 14, 22, 28, 30, 33, 37], 33), ('hurt', 'HURT, STAGGERED', [2, 5], -1), ('die', 'HIS DEATH', [3, 9, 18, 25, 31, 37, 44], -1)]
W, H, AX, AY = 270, 250, 128, 200
img = Image.new('RGB', (W * 7 + 150, H * len(ROWS)), (44, 42, 56))
dr = ImageDraw.Draw(img)
try:
    font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 15)
except OSError:
    font = ImageFont.load_default()
open_ = {}


def put(name, f, x, y):
    r = d['frames'][at[(side, names.index(name), f)]]
    s = open_.setdefault(r[0], Image.open(M + d['sheets'][r[0]]).convert('RGBA'))
    p = d['parts'][r[5]]
    c = s.crop((r[1], r[2], r[1] + r[3], r[2] + r[4]))
    k = p.get('density', 1)
    lay = Image.new('RGBA', (W, H))
    lay.paste(c, (int(AX - p['ax'] * k), int(AY - p['ay'] * k)))
    img.paste(lay, (x, y), lay)


for i, (name, said, fs, hit) in enumerate(ROWS):
    y = i * H
    dr.rectangle((0, y, img.width, y), fill=(80, 76, 100))
    dr.multiline_text((10, y + 100), said.replace(', ', ',\n'), fill='white', font=font)
    row = [(name, f) for f in fs] + ([('stagger', f) for f in (3, 7, 11, 17, 21)] if name == 'hurt' else [])
    for j, (n, f) in enumerate(row):
        x = 150 + j * W
        dr.ellipse((x + AX - 60, y + AY - 24, x + AX + 60, y + AY + 24), fill=(60, 58, 74))
        put(n, f, x, y)
        dr.text((x + 6, y + 6), str(f), fill=(255, 210, 90) if f == hit else (170, 165, 190), font=font)
        if f == hit:
            dr.rectangle((x + 2, y + 3, x + W - 3, y + H - 3), outline=(255, 210, 90), width=2)
img.save(sys.argv[1], optimize=True)
print(img.size)
