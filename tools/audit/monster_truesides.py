#!/usr/bin/env python3
"""Art-monsters audit: whether a figure's left-facing sides are true paintings or its right-facing pictures flipped
(Monsters 9). For each figure of 4 sides: idle frame 0 of side 2 against side 0 mirrored, side 3 against side 1 mirrored;
of 8 sides: frontL (3) against toward (2)... the pairs the hero art turns through. Share of pixels that differ."""
import json, sys
from PIL import Image, ImageChops
G = 'godot/assets'
inv = json.load(open(sys.argv[1]))
def frame(d, side, li, i=0):
    at = d['at']
    for k in range(0, len(at), 4):
        if at[k] == side and at[k + 1] == li and at[k + 2] == i:
            f = d['frames'][at[k + 3]]
            return Image.open(f"{G}/monsters/{d['sheets'][f[0]]}").convert('RGBA').crop((f[1], f[2], f[1] + f[3], f[2] + f[4]))
def diff(a, b):
    if a is None or b is None: return None
    b = b.transpose(Image.FLIP_LEFT_RIGHT)
    if a.size != b.size: return 1.0
    dd = ImageChops.difference(a, b).convert('L').point(lambda v: 255 if v > 24 else 0)
    n = sum(1 for p in a.getchannel('A').getdata() if p > 100) or 1
    return round(sum(1 for p in dd.getdata() if p) / n, 3)
for f in inv:
    if f['sides'] not in (4, 8) or not f['lists']: continue
    d = json.load(open(f'{G}/monsters/{f["figure"]}.json'))
    li = [l['name'] for l in f['lists']].index('attack') if any(l['name'] == 'attack' for l in f['lists']) else 0
    if f['sides'] == 4:
        pairs = [(0, 2), (1, 3)]
    else:  # EIGHT_ORDER front0 back1 toward2 frontL3 sideL4 backL5 away6 side7: mirror pairs front/frontL? toward is straight down
        pairs = [(0, 3), (7, 4), (6, 5)]
    print(json.dumps({'figure': f['figure'], 'sides': f['sides'], 'idle': [diff(frame(d, a, 0), frame(d, b, 0)) for a, b in pairs],
                      'attack_mid': [diff(frame(d, a, li, f['lists'][li]['frames'][0] // 2), frame(d, b, li, f['lists'][li]['frames'][0] // 2)) for a, b in pairs]}))
