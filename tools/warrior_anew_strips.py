#!/usr/bin/env python3
# THE WARRIOR PAINTED ANEW, LAID OUT FROM HIS BAKE (godot/assets/heroes/*-anew, tools/warrior_anew_bake.mjs), beside today's.
#   warrior_anew_strips.py strips <out.png>    his lists as strips, picture after picture, from in front, at two times: sword, axe, hammer
#   warrior_anew_strips.py uniques <out.png>   each unique weapon of his, today over new, standing, from in front and from the side, at three times
import json, sys
from PIL import Image, ImageDraw, ImageFont
D, BG = 'godot/assets/heroes/', '#1b1840'
F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
class Group:
    def __init__(s, g):
        s.j = json.load(open(f'{D}{g}.json')); s.sh = [Image.open(D + n).convert('RGBA') for n in s.j['sheets']]
        k = next(q for q in s.j['keys'] if not q['place'].lower().endswith('town'))
        s.lens = k['lens']; s.at = {tuple(k['at'][i:i + 3]): k['at'][i + 3] for i in range(0, len(k['at']), 4)}
    def cell(s, side, l, i, W, H, AX, AY):
        o = Image.new('RGBA', (W, H)); n = s.at.get((side, l, i))
        if n is None: return o
        sh, x, y, w, h, pt = s.j['frames'][n]; p = s.j['parts'][pt]
        o.alpha_composite(s.sh[sh].crop((x, y, x + w, y + h)).crop((max(0, -(X := round(AX - p['ax'] * 2))), max(0, -(Y := round(AY - p['ay'] * 2))), w, h)), (max(0, X), max(0, Y)))
        return o
what, out = sys.argv[1:3]
if what == 'strips':
    W, H, C, k = 132, 122, 15, 2
    rows = [('warrior-anew', 'STANDING', 0, range(0, 60, 4)), ('warrior-anew', 'RUN', 2, range(15)), ('warrior-anew', 'STRIKE', 14, range(5, 35, 2)), ('warrior-anew', 'SECOND', 19, range(0, 28, 2)),
            ('warrior-anew', 'SLAM', 20, range(4, 34, 2)), ('warrior-anew', 'LEAP', 39, range(15)), ('warrior-anew', 'WHIRL', 44, range(13)), ('warrior-anew', 'LANDS', 45, range(15)), ('warrior-anew', 'STRUCK', 46, range(8)), ('warrior-anew', 'FALL', 57, range(0, 45, 3)),
            ('warrior-axe-anew', 'CLEAVE', 14, range(4, 34, 2)), ('warrior-axe-anew', 'THROW', 20, range(4, 19)), ('warrior-hammer-anew', 'SMASH', 14, range(5, 35, 2)), ('warrior-hammer-anew', 'QUAKE', 20, range(4, 34, 2))]
    o = Image.new('RGBA', (W * k * C, H * k * len(rows)), BG); d = ImageDraw.Draw(o); G = {}
    for r, (g, name, l, ns) in enumerate(rows):
        gr = G.setdefault(g, Group(g) if g not in G else None)
        for c, i in enumerate(ns): o.alpha_composite(gr.cell(0, l, i, W, H, 62, 104).resize((W * k, H * k), 0), (c * W * k, r * H * k))
        d.text((8, r * H * k + 4), name, font=F(20), fill='#f2ecff')
else:
    U = ['whettededge', 'windcutter', 'undertow', 'barndoor', 'millstone', 'gyre', 'redtithe', 'widowfall', 'rotaxe', 'tenderizer', 'deathknell', 'deadweight', 'starbreaker']
    W, H, k = 132, 118, 3
    o = Image.new('RGBA', (5 * (W * 2 * k + 12), 3 * (H * 2 * k + 40)), BG); d = ImageDraw.Draw(o)
    for n, u in enumerate(U):
        X, Y = n % 5 * (W * 2 * k + 12), n // 5 * (H * 2 * k + 40)
        for r, g in enumerate((f'warrior-{u}', f'warrior-{u}-anew')):
            gr = Group(g)
            for c, (side, l, i) in enumerate(((0, 0, 0), (7, 0, 0))): o.alpha_composite(gr.cell(side, l, i, W, H, 72, 100).resize((W * k, H * k), 0), (X + c * W * k, Y + 34 + r * H * k))
            d.text((X + 10, Y + 38 + r * H * k), ('TODAY', 'NEW')[r], font=F(18), fill='#9d92d8')
        d.text((X + 10, Y + 6), u.upper(), font=F(24), fill='#f2ecff')
o.convert('RGB').save(out, optimize=True); print(out, o.size)
