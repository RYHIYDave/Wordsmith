# HER BAKED PICTURES READ BACK out of the files the game reads (colours laid on from the lists), as sheets to look at; and the table for the seats.
#   python3 tools/heroes6_necromancer_baked.py <out dir>
import json, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
D = 'godot/assets/heroes/'; OUT = sys.argv[1]; F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 16)
class Baked:
    def __init__(b, g): b.j = json.load(open(f'{D}{g}.json')); b.names = list(b.j['lists']); b.sh = {}; b.at = {}; b.g = g
    def pic(b, name, side, i, dead=None):
        j = b.j; L = b.names.index(name)
        if not b.at:
            for n, pk in enumerate(j['packs']):
                a = pk['at']
                for k in range(0, len(a), 5): b.at[(a[k + 1], a[k + 2], a[k + 3])] = (n, a[k + 4])
        n, f = b.at[(side, L, i)]; pk = j['packs'][n]
        if n not in b.sh: b.sh[n] = np.asarray(Image.open(D + pk['sheet']))
        x, y, w, h, p = pk['frames'][f]; q = j['parts'][p]; d = b.sh[n][y:y + h, x:x + w]; inks = j['inks'] if dead is None else j['inks_by_dead'][dead]
        c = np.array([[int(k[v:v + 2], 16) for v in (1, 3, 5)] for k in inks], np.uint8)[d]; return Image.fromarray(np.dstack([c, np.where(d > 0, 255, 0).astype(np.uint8)])), round(q['ax'] * 2), round(q['ay'] * 2)
def sheet(rows, cw, ch, foot, name, k=1):
    o = Image.new('RGB', (130 + max(len(r[1]) for r in rows) * cw * k, len(rows) * ch * k), (58, 56, 84)); d = ImageDraw.Draw(o)
    for r, (t, ps) in enumerate(rows):
        d.text((6, r * ch * k + 6), t, font=F, fill=(240, 236, 220))
        for i, (im, ax, ay) in enumerate(ps): im = im.resize((im.width * k, im.height * k), 0); o.paste(im, (130 + i * cw * k + (cw // 2 - ax) * k, r * ch * k + (foot - ay) * k), im)
    o.save(f'{OUT}/{name}.png', optimize=True); print(name, o.size)
P = Baked('necromancer_anew'); hit = lambda n: P.j['lists'][n].get('hit_picture', 0)
sheet([(n, [P.pic(n, s, i, 3) for s in range(8)]) for n, i in (('stand', 0), ('run', 0), ('town_stand', 0), ('tap1', 8), ('tap2', 9), ('tap3', 9), ('hold', 6), ('roll', 4), ('fall', 24))], 150, 118, 88, 'baked_eight_sides', 2)
sheet([(f'{n} dead', [P.pic('stand', s, 0, n) for s in range(8)]) for n in range(6)], 120, 100, 80, 'baked_halo', 2)
sheet([(g or 'plain', [Baked('necromancer_anew' + g).pic(n, s, i, 3) for n, i in (('stand', 0), ('tap1', 8)) for s in (0, 1, 6, 7)]) for g in ('', '-thorn', '-moon', '-spine')], 150, 118, 88, 'baked_scythes', 2)
W, B = Baked('necromancer_anew_wheel'), Baked('necromancer_anew_dead')
sheet([(f'big_{k}', [P.pic(f'big_{k}', s, 4) for s in range(8)]) for k in (1, 2, 3)] + [(f'wheel_{k}', [W.pic(f'wheel_{k}', s, s) for s in range(8)]) for k in (1, 2, 3)], 240, 180, 150, 'baked_harvest')
sheet([(n, [B.pic(n, s, i) for s in range(8)]) for n, i in (('dead_stand', 0), ('dead_strike', 8), ('dead_run', 2), ('dead_leap', 8), ('dead_burst', 4))], 100, 80, 62, 'baked_dead', 2)
G, Z = Baked('necromancer_anew_giant'), Baked('necromancer_anew_small')
sheet([(n, [G.pic(n, s, i) for s in range(8)]) for n, i in (('giant_stand', 0), ('giant_run', 0), ('giant_strike', 5), ('giant_strike', 8), ('giant_rise', 14))], 210, 160, 130, 'baked_giant')
sheet([(n, [Z.pic(n, s, i) for s in range(8)]) for n, i in (('dead_stand', 0), ('dead_strike', 8), ('dead_run', 2))], 80, 60, 48, 'baked_small', 2)
t = ['| file | list | pictures | seconds | lands: picture, second | goes round from | next tap from | tip at the blow, from the right side |', '|---|---|---|---|---|---|---|---|']
for g in ('necromancer_anew', 'necromancer_anew_dead', 'necromancer_anew_small', 'necromancer_anew_giant', 'necromancer_anew_wheel'):
    j = json.load(open(f'{D}{g}.json'))
    for n, l in j['lists'].items():
        h = l.get('hit_picture'); t.append(f"| {g} | {n} | {l['n']} | {l['n'] / 30:.2f} | {'' if h is None else f'{h}, ' + format(l['hit'], '.2f')} | {l.get('loop', '')} | {l.get('next', '')} | {l['tip'][7][h] if h is not None and 'tip' in l else ''} |")
open(f'{OUT}/BAKED.md', 'w').write('# The Necromancer, baked: the table for the seats\n\nThirty pictures a second in every list. `tip` and `root` (the point of the blade and where it leaves the haft) stand in the file for every picture and side, in game pixels from her foot (one is two dots).\n\n' + '\n'.join(t) + '\n'); print(len(t) - 2, 'lists')
