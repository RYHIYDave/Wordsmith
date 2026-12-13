#!/usr/bin/env python3
"""Art-monsters audit: the frames around each jump the gallery's frame check flagged, placed on their anchors (a line at the floor
point), so a jump can be told from a wing beat."""
import json, sys
from PIL import Image, ImageDraw
G = 'godot/assets/monsters'; OUT = sys.argv[1]
CASES = [('bat4', 0, 0, 0, 12), ('bat4', 0, 1, 0, 8), ('fleshmancer', 0, 0, 22, 30), ('fleshmancer', 2, 0, 21, 29), ('stag', 1, 1, 21, 29),
         ('stag', 4, 1, 21, 29), ('queen', 0, 1, 0, 8), ('vulture', 1, 1, 10, 16), ('moth', 2, 0, 10, 18), ('reflection_4', 1, 0, 13, 19)]
rows = []
for fig, side, li, a, b in CASES:
    d = json.load(open(f'{G}/{fig}.json')); at = d['at']
    m = {(at[i], at[i + 1], at[i + 2]): at[i + 3] for i in range(0, len(at), 4)}
    ims = []
    for i in range(a, b):
        f = d['frames'][m[(side, li, i)]]; p = d['parts'][f[5]]
        im = Image.open(f"{G}/{d['sheets'][f[0]]}").convert('RGBA').crop((f[1], f[2], f[1] + f[3], f[2] + f[4]))
        ims.append((im, p['ax'] * p.get('density', 2), p['ay'] * p.get('density', 2), i))
    up = max(x[2] for x in ims); dn = max(x[0].height - x[2] for x in ims); lw = max(x[1] for x in ims); rw = max(x[0].width - x[1] for x in ims)
    W = int((lw + rw + 8) * len(ims)); H = int(up + dn + 30)
    can = Image.new('RGBA', (W, H), (21, 18, 27, 255)); dr = ImageDraw.Draw(can)
    dr.text((2, 2), f'{fig} side {side} list {li} frames {a}-{b - 1}', fill=(240, 230, 210, 255))
    for k, (im, ax, ay, i) in enumerate(ims):
        ox = int(k * (lw + rw + 8) + lw); oy = int(14 + up)
        can.alpha_composite(im, (int(ox - ax), int(oy - ay)))
        dr.line([(ox - 6, oy), (ox + 6, oy)], fill=(80, 200, 120, 255)); dr.text((ox - 6, H - 12), str(i), fill=(150, 200, 210, 255))
    s = 0.5 if H > 400 else 1
    rows.append(can.resize((int(W * s), int(H * s)), Image.NEAREST))
W = max(r.width for r in rows); H = sum(r.height for r in rows)
out = Image.new('RGBA', (W, H), (21, 18, 27, 255)); y = 0
for r in rows: out.alpha_composite(r, (0, y)); y += r.height
out.convert('RGB').save(f'{OUT}/frame-jumps.png', optimize=True)
