#!/usr/bin/env python3
# THE DUST OF THE ONE ARM'S FIGHT, BAKED (tools/flesh_onearm_page.py `burst`: the stills that were passed): one lump of ground stone after another, scalloped like a cloud, no two alike, three
# flat tones, the lit one a smaller cloud on its shoulder. White where it is lightest, so that the game can lay the floor's own light on it: godot/assets/fx/flesharm.png, .json ({r: [[x, y, w, h] ...]}).
#   python3 tools/flesh_onearm_props.py
import json, os
import numpy as np
from PIL import Image
OUT = os.path.dirname(os.path.abspath(__file__)) + '/../godot/assets/fx/flesharm'
SIZES, KINDS = [5, 8, 12, 17, 23], 8
def lump(s, sd):
    W, H = int(s * 2.3) + 4, int(s * 1.7) + 4; yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); dx, dy = (xx - W / 2 + 0.5) / s, (yy - H / 2 + 0.5) / (s * 0.66); d, t = np.hypot(dx, dy), np.arctan2(dy, dx); k = 5 + sd % 3; f = sd * 0.7 + 0.3
    m = d < 0.74 + 0.27 * np.abs(np.sin(k * t / 2 + f)) * (0.75 + 0.25 * np.sin(t * 2 + sd)) + 0.05 * np.sin(t * 9 + sd)
    e, t2 = np.hypot(dx + 0.2, dy + 0.34), np.arctan2(dy + 0.34, dx + 0.2); top = e < 0.6 * (0.76 + 0.3 * np.abs(np.sin((k - 1) * t2 / 2 + f + 1))); low = np.hypot(dx + 0.1, dy + 0.3) > 0.98 * (0.8 + 0.2 * np.abs(np.sin(k * t / 2 + f + 0.6)))
    q = np.zeros((H, W, 4), np.uint8); q[..., :3] = np.where(top, 255, np.where(low, 137, 194))[..., None]; q[..., 3] = np.where(m, 255, 0); return q
sheet, at, y = np.zeros((256, 512, 4), np.uint8), {}, 0
for s in SIZES:
    x, row = 0, 0; at[s] = []
    for sd in range(KINDS):
        q = lump(s, sd * 5 + 1); h, w = q.shape[:2]; sheet[y:y + h, x:x + w] = q; at[s].append([x, y, w, h]); x += w + 1; row = max(row, h)
    y += row + 1
Image.fromarray(sheet[:y]).save(OUT + '.png', optimize=True); json.dump({'sizes': SIZES, 'at': [at[s] for s in SIZES]}, open(OUT + '.json', 'w')); print('dust', sheet[:y].shape, os.path.getsize(OUT + '.png'), 'bytes')
