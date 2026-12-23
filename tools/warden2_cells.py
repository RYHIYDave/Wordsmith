#!/usr/bin/env python3
"""THE CELL DOORS OF FLOOR 1: where each barred burial cell stands in the walls of every laying of the floor (src/dev/floor1_look_paint.ts
paints them, a door across two tiles of wall), read off the recorded looks' own pictures, into godot/assets/monsters/warden_cells.json:
{laying: [[x, y, way], ...]}: the foot of the door's middle in the screen's pixels, way 1 a face turned to
screen-left (its foot falls to the right), -1 one turned to screen-right. The Warden drawn anew makes them jump (act1/warden2_cells.gd).
    python3 tools/warden2_cells.py [--sheet=<png>]     (a few seconds)"""
import gzip, json, os, sys
import numpy as np
from PIL import Image

L = 'godot/assets/looks/'
OUT = 'godot/assets/monsters/warden_cells.json'


def read(p):
    if os.path.exists(p + '.gz'):
        return json.load(gzip.open(p + '.gz'))
    return json.load(open(p))


def pics(o):
    if isinstance(o, dict):
        if 'face right 4' in o:
            return o
        for v in o.values():
            r = pics(v)
            if r:
                return r


def door(img):
    """How much of the cell's dark is where it would be in this face, for (way, which half): each half's bars between the lines."""
    best = (0, None)
    for way in (1, -1):
        for half in (0, 1):
            n = hit = bars = seen = 0
            for m in range(-16, 16):
                if (m < 0) != (half == 0) or (m + 16) % 6 == 1:
                    continue
                # (m along the wall from the door's middle; the half left of it ends at the tile's right edge, and the other way about)
                x = m + 32 if half == 0 else m
                foot = 96 + x / 2 if way == 1 else 112 - x / 2
                px = int(x if way == 1 else x + 32)
                for up in range(28, 42):
                    if abs(m) <= 4 and up < 36:
                        continue
                    y = int(foot - up)
                    if (m + 16) % 6 == 0:
                        bars += 1
                        seen += int(img[y, px, :3].max()) >= 30
                        continue
                    n += 1
                    if img[y, px, 3] > 0 and int(img[y, px, :3].max()) < 30:
                        hit += 1
            k = min(hit / n, seen / bars)
            if k > best[0]:
                best = (k, (way, half))
    return best


out = {}
for name in ('floor1v4', 'floor1v4_n1', 'floor1v4_n2', 'floor1v4_n3'):
    p = pics(read(L + name + '_pics.json'))
    sheet = np.asarray(Image.open(L + name + ('.png' if os.path.exists(L + name + '.png') else '.webp')).convert('RGBA'))
    kind = {}
    for k, r in p.items():
        if k.startswith('face '):
            im = np.zeros((112, 64, 4), np.uint8)
            c = sheet[r[1]:r[1] + r[3], r[0]:r[0] + r[2]]
            im[:c.shape[0], :c.shape[1]] = c
            s, what = door(im)
            kind[k] = (round(s, 2), what, r[4:6])
    if '-v' in sys.argv:
        print(name, sorted(((v[0], k) for k, v in kind.items()), reverse=True)[:12])
    doors = set()
    for it in read(L + name + '.json')['items']:
        f = it.get('frames') or it.get('f') or ['']
        if f[0] not in kind or kind[f[0]][0] < 0.6:
            continue
        way, half = kind[f[0]][1]
        edge = (0 if way == 1 else 32) if half == 0 else (-32 if way == 1 else 0)
        foot = 32 - abs(edge) // 2
        doors.add((int(it['x'] * 2 + edge), int(it['y'] * 2 + foot), way))
    out[name] = sorted(doors)
    print(name, len(doors), 'cell doors')
json.dump(out, open(OUT, 'w'), separators=(',', ':'))
