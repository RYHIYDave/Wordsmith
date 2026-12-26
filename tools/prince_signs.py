#!/usr/bin/env python3
"""THE PRINCE'S TWO SIGNS ON THE FLOOR AGAINST THE BLOWS THEMSELVES (HELPERS 41.1): python3 tools/prince_signs.py <dir>      the pictures and numbers of `--only=princefight --what=signs`
What burns (gold in the picture with the warning, not in the one without) against what is struck (act3/prince_fight.gd: within `half` of the line he lunges; within 2 tiles of where the six points meet)."""
import json, sys
import numpy as np
from PIL import Image
d = sys.argv[1]; J = json.load(open(d + '/signs.json'))
for n, q in J.items():
    A, B = (np.asarray(Image.open(f'{d}/{n}_{k}.png').convert('RGB')).astype(int) for k in ('told', 'bare'))
    H, W = A.shape[:2]; ox, oy, z = q['cam']; X, Y = np.meshgrid((np.arange(W) + 0.5 - ox) / z, (np.arange(H) + 0.5 - oy) / z); x, y = (X / 32 + Y / 16) / 2, (Y / 16 - X / 32) / 2
    room = (x > 114.1) & (y > 24.1) & (x < 134.9) & (y < 41.9)
    if 'a' in q['sign']:
        a, b = np.array(q['from']), np.array(q['to']); v = b - a; k = np.clip(((x - a[0]) * v[0] + (y - a[1]) * v[1]) / (v @ v), 0, 1); hit = np.hypot(x - a[0] - k * v[0], y - a[1] - k * v[1]) <= q['half']
    else: hit = np.hypot(x - q['sign']['at'][0], y - q['sign']['at'][1]) < q['r']
    hit &= room
    # (burning: lit far beyond the bare floor there, the bars and the leads between its lights with it)
    on = ((A - B).max(2) > 24) & (A[..., 0] > 150) & (A[..., 1] > 60)
    p = np.pad(on.astype(float), ((4, 3), (4, 3))).cumsum(0).cumsum(1); on = (p[7:, 7:] - p[:-7, 7:] - p[7:, :-7] + p[:-7, :-7]) >= 22
    print(f'{n}: {100 * (hit & on).sum() / hit.sum():.0f} of 100 of what is struck is covered; beside it {100 * (on & ~hit).sum() / hit.sum():.0f} of 100 as much ({hit.sum()} dots)')
