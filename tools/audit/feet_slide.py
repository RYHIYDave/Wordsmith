#!/usr/bin/env python3
"""Art-monsters audit (Movement 8, feet grip the floor): for a walk, how far a planted foot slides per step, from the pictures and
the monster's own speed (its kind's `speed` in the floors' files, tiles a second). Walking toward world +x (the figure's side 0),
the body moves (32, 16) picture px a tile (iso.gd); a planted foot must move back across the picture as fast. What touches the floor in
each frame is the opaque pixels within 3 px of the walk's lowest row (on the anchor); how far the feet reach across a loop is the
front-most of them less the rear-most, less the narrowest contact (a foot's own length). A step's travel the feet do not cover is
slide: max(0, body's travel a step - reach), in GAME px (screen x). A robe that sweeps the floor has no feet: read its number as glide."""
import json, glob, sys
import numpy as np
from PIL import Image
G = 'godot/assets'
speed = {}
for f in glob.glob(f'{G}/*/monsters.json'):
    try:
        for k, d in json.load(open(f)).get('defs', {}).items():
            speed.setdefault(k, d.get('speed'))
    except Exception:
        pass
lists = json.load(open(f'{G}/monsters/lists.json'))
for e in glob.glob(f'{G}/monsters/*_lists.json'):
    lists[e.split('/')[-1][:-11]] = json.load(open(e))
CASES = sys.argv[1:]
for c in CASES:
    fig, kind = c.split(':')
    d = json.load(open(f'{G}/monsters/{fig}.json')); at = d['at']
    names = [l['name'] for l in lists[fig]['lists']]; li = names.index('walk'); fps = lists[fig]['lists'][li]['fps']
    m = {(at[i + 2]): at[i + 3] for i in range(0, len(at), 4) if at[i] == 0 and at[i + 1] == li}
    n = len(m); v = speed[kind]
    body = 32.0 * v / fps  # picture px a frame, screen x
    lows = []; pics = []
    for i in range(n):
        fr = d['frames'][m[i]]; p = d['parts'][fr[5]]; dn = p.get('density', 2)
        a = np.asarray(Image.open(f"{G}/monsters/{d['sheets'][fr[0]]}").convert('RGBA').crop((fr[1], fr[2], fr[1] + fr[3], fr[2] + fr[4])))[..., 3] > 100
        pics.append((a, p['ax'] * dn, p['ay'] * dn))
        lows.append(np.where(a.any(1))[0].max() - p['ay'] * dn)
    floor = max(lows)
    fronts, rears, widths = [], [], []
    for a, ax, ay in pics:
        y0 = int(round(floor + ay)) - 3; band = a[max(0, y0):int(round(floor + ay)) + 1]
        cols = np.where(band.any(0))[0]
        if len(cols) == 0: continue
        fronts.append(cols.max() - ax); rears.append(cols.min() - ax); widths.append(cols.max() - cols.min())
    step = body * n / 2  # picture px of screen x the body moves in one step
    reach = (max(fronts) - min(rears)) - min(widths) if fronts else 0.0
    slide = max(0.0, step - reach) / 2
    print(json.dumps({'figure': fig, 'kind': kind, 'speed': v, 'walk': f'{n}@{fps}', 'body_game_px_per_step': round(step / 2, 1),
                      'feet_reach_game_px': round(reach / 2, 1), 'slide_game_px_per_step': round(slide, 1), 'frames_touching': len(fronts)}))
