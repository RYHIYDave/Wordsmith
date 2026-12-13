#!/usr/bin/env python3
"""Art-monsters audit: each figure's standing head height (game px over the floor point, idle frame 0 front, measured from its
picture) against the height the game puts its bar and name at (fx_looks.gd FIGURE_SIZE[figure] or, missing, its kind's;
monster.gd _head). Run from the repo root."""
import json, sys
from PIL import Image
G = 'godot/assets'
fs = json.load(open(f'{G}/fx/looks.json'))['FIGURE_SIZE']
inv = json.load(open(sys.argv[1]))
KIND = {'bat4': 'bat', 'brute4': 'brute', 'chief4': 'chieftain', 'qgolem4': 'qgolem', 'wolf4': 'wolf', 'rubbling4': 'rubbling',
        'leech4': 'leech', 'devil4': 'devil', 'spawn4': 'spawn', 'inkling4': 'inkling', 'warchief8': 'warchief',
        'unfinished2': 'unfinished', 'centipede': 'crawler'}
for f in inv:
    fig = f['figure']
    if not f['lists']: continue
    d = json.load(open(f'{G}/monsters/{fig}.json'))
    at = d['at']; idx = next(at[i + 3] for i in range(0, len(at), 4) if at[i] == 0 and at[i + 1] == 0 and at[i + 2] == 0)
    fr = d['frames'][idx]; part = d['parts'][fr[5]]; dn = part.get('density', 2)
    im = Image.open(f"{G}/monsters/{d['sheets'][fr[0]]}").convert("RGBA").crop((fr[1], fr[2], fr[1] + fr[3], fr[2] + fr[4]))
    bb = im.getchannel('A').point(lambda a: 255 if a > 100 else 0).getbbox()
    top = (part['ay'] * dn - bb[1]) / dn
    kind = KIND.get(fig, fig.split('_')[0])
    used = fs.get(fig) or fs.get(kind)
    ut = used['top'] if used else 30
    print(json.dumps({'figure': fig, 'measured_top': round(top, 1), 'bar_top': ut, 'from': fig if fig in fs else (kind if kind in fs else 'default 30'), 'diff': round(ut - top, 1)}))
