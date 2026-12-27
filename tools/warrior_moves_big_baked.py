# HIM READ BACK from his baked files as the game holds them (tools/warrior_moves_big_read.gd), one row a weapon: docs/audit/2026-12-24/heroes6/warrior/baked.png
#   python3 tools/warrior_moves_big_baked.py <read dir> <out.png>
import json, os, sys
import numpy as np
from PIL import Image
R, OUT = sys.argv[1:3]; A = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'godot/assets/heroes')
ARMS = {'warrior_moves': ('', 'millstone', 'windcutter', 'undertow', 'barndoor', 'whettededge'), 'warrior-axe_moves': ('axe', 'gyre', 'redtithe', 'widowfall', 'rotaxe'), 'warrior-hammer_moves': ('hammer', 'deathknell', 'deadweight', 'starbreaker', 'tenderizer')}
SHOW = {'warrior_moves': [('roll', 1), ('roll', 4), ('roll', 7), ('big_1', 0), ('big_2', 0), ('big_3', 0), ('big_go', 4), ('big_end', 2), ('big_slam', 11), ('big_slam', 15)],
        'warrior-axe_moves': [('tap1', 10), ('tap2', 10), ('tap3', 10), ('hold', 9), ('hold_end', 5), ('roll', 4), ('big_3', 0), ('big_go', 7), ('big_end', 0), ('fall', 60)],
        'warrior-hammer_moves': [('tap1', 13), ('tap1', 22), ('tap2', 13), ('tap3', 13), ('hold', 17), ('roll', 4), ('big_on', 6), ('big_on_l', 6), ('big_end', 4), ('fall', 60)]}
W, H = 190, 140; o = Image.new('RGB', (10 * W, 16 * H), (58, 56, 84)); row = 0
for plain, names in ARMS.items():
    J = json.load(open(f'{A}/{plain}.json')); ink = np.array([[int(c[i:i + 2], 16) for i in (1, 3, 5, 7)] for c in J['inks']], np.uint8)
    for w, n in enumerate(names):
        g = plain if not w else f'warrior-{n}_moves'; want = {(str(7 if (w + k) % 3 else 0), str(J['names'][l]), str(i)): k for k, (l, i) in enumerate(SHOW[plain])}; b = open(f'{R}/{g}.bin', 'rb')
        for line in open(f'{R}/{g}.idx'):
            q = line.split(); s = int(q[4]) * int(q[5]); k = want.get(tuple(q[1:4])) if q[0] == 'dungeon' else None
            if k is None: b.seek(s, 1); continue
            p = Image.fromarray(ink[np.frombuffer(b.read(s), np.uint8).reshape(int(q[5]), int(q[4]))], 'RGBA'); c = Image.new('RGB', (W, H), (58, 56, 84)); up = min(0, 0); y = 112 - round(float(q[7]) * 2); y = max(2, y); c.paste(p, (92 - round(float(q[6]) * 2), y), p); o.paste(c, (k * W, row * H))
        row += 1
o.quantize(255).save(OUT, optimize=True); print(OUT, o.size)
