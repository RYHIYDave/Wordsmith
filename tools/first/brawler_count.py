# THE GATE'S COUNTS on all of the Brawler's baked pictures: black outline (outlines.py: line at most 8, edge at most 60) and whether anything of him is cut off by its canvas.
#   python3 -I tools/first/brawler_count.py <outlines.py>
import json, sys, importlib.util
import numpy as np
from PIL import Image
spec = importlib.util.spec_from_file_location('o', sys.argv[1]); o = importlib.util.module_from_spec(spec); spec.loader.exec_module(o)
D = 'godot/assets/first/brawler/'; d = json.load(open(D + 'brawler.json'))
im = [np.array(Image.open(D + s)) for s in d['sheets']]
ink = np.array([[int(c[i:i + 2], 16) for i in (1, 3, 5, 7)] if len(c) == 9 else [int(c[i:i + 2], 16) for i in (1, 3, 5)] + [255] for c in d['inks']], np.uint8)
worst = 0
# (nobody is ever nothing: a side painted under a wrong name comes out empty)
empty = [(n, s, i) for n, L in d['lists'].items() if not n.endswith(('_floor', '_air')) for s, row in enumerate(L['at']) for i, k in enumerate(row) if d['frames'][k * 7 + 3] < 8]
print('EMPTY PICTURES:', len(empty), empty[:6])
for n, L in d['lists'].items():
    if n.endswith(('_floor', '_air')): continue
    ks = sorted({k for s in L['at'] for k in s})[::4]; r = []
    for k in ks:
        f = d['frames'][k * 7:k * 7 + 7]; r.append(o.count(Image.fromarray(ink[im[f[0]][f[2]:f[2] + f[4], f[1]:f[1] + f[3]]], 'RGBA'))[1:])
    a = np.array(r); worst = max(worst, a[:, 0].max()); print(f'{n:18s} {len(ks):4d} looked at  line {a[:,0].mean():4.1f} (worst {a[:,0].max():4.1f})  edge {a[:,1].mean():4.1f} (worst {a[:,1].max():4.1f})  dark {a[:,2].mean():4.1f}')
print('worst line', round(worst, 1), 'of 8')
