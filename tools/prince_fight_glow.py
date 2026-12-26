#!/usr/bin/env python3
"""WHERE HIS CLOAK IS IN EACH OF HIS PICTURES (godot/assets/monsters/prince_fight*.png, tools/prince_fight_bake.ts): so its light lies on the floor under it, in the same picture.
   python3 tools/prince_fight_glow.py      -> prince_fight_glow.json: for each picture, in the order of `frames`: [its middle across, its middle up and down, its lowest dot, how much of it: hundreds of
   dots], dots from the floor point he stands on"""
import json, sys
import numpy as np
from PIL import Image
D = (sys.argv[1] if len(sys.argv) > 1 else 'godot/assets/monsters').rstrip('/') + '/'
j = json.load(open(D + 'prince_fight.json')); sheets = [np.asarray(Image.open(D + s)) for s in j['sheets']]
out = []
for n, x, y, w, h, p in j['frames']:
    a = sheets[n][y:y + h, x:x + w]; a = a if a.ndim == 2 else a[..., 0]
    q = j['parts'][p]; ax, ay = q['ax'] * q['density'], q['ay'] * q['density']
    ys, xs = np.nonzero((a >= 158) & (a < 158 + 91))
    out.append([round(float(xs.mean() - ax)), round(float(ys.mean() - ay)), int(np.percentile(ys, 97) - ay), round(len(xs) / 100)] if len(xs) else [0, 0, 0, 0])
json.dump(out, open(D + 'prince_fight_glow.json', 'w'), separators=(',', ':'))
v = np.array(out); print(len(out), 'pictures; across', v[:, 0].min(), v[:, 0].max(), 'lowest', v[:, 2].min(), v[:, 2].max(), 'dots', v[:, 3].min() * 100, v[:, 3].max() * 100)
