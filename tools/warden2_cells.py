#!/usr/bin/env python3
"""THE CELL DOORS OF FLOOR 1: where each barred burial cell stands in the walls of every laying of the floor (src/dev/floor1_look_paint.ts
paints them, a door across two tiles of wall), read off the recorded looks' own pictures, into godot/assets/monsters/warden_cells.json:
{laying: [[x, y, way], ...], "hall": {...}}: the foot of the door's middle in the screen's pixels, way 1 a face turned to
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


HALL = {}


def world(x, y):
    a, b = x / 32, y / 16
    return (a + b) / 2, (b - a) / 2


def hall(name, items, kind, doors):
    """HIS HALL LINED WITH CELLS (his entrance): beside each cell door its two far walls have a second one,
    in the same pictures; not where something hangs on the wall or stands before it."""
    lay = read('godot/assets/%s/layout.json' % name)
    r = [q for q in lay['rooms'] if q['kind'] == 'boss'][0]
    half = {}
    for it in items:
        f = (it.get('frames') or [''])[0]
        if f.startswith('face '):
            way = 1 if 'left' in f else -1
            for h in (0, 1):
                edge = (0 if way == 1 else 32) if h == 0 else (-32 if way == 1 else 0)
                half.setdefault((int(it['x'] * 2 + edge), int(it['y'] * 2 + 32 - abs(edge) // 2), way), set()).add(h)
    near = lambda x, y: r['x'] - 1 <= world(x, y)[0] <= r['x'] + r['w'] + 1 and r['y'] - 1 <= world(x, y)[1] <= r['y'] + r['h'] + 1
    # (the hall's own two far walls: the one its floor lies before, low x (way -1), and low y (way 1))
    far = lambda x, y, w: (abs(world(x, y)[0] - r['x']) < 1.1 if w == -1 else abs(world(x, y)[1] - r['y']) < 1.1)
    mine = [(x, y, w) for x, y, w in doors if near(x, y) and far(x, y, w)]
    hung = [(it['x'] * 2, it.get('d') or 0, it['kind'], (it.get('frames') or [''])[0], it['y'] * 2) for it in items if it.get('layer', '').startswith('stand') and it.get('kind') not in ('wall', None)]
    res = [[x, y, w, 1] for x, y, w in mine]
    gone = {}
    for w in (1, -1):
        have = [world(x, y)[0 if w == 1 else 1] for x, y, k in mine if k == w]
        if not have:
            continue
        for (x, y, k), hs in sorted(half.items()):
            along = world(x, y)[0 if w == 1 else 1]
            if k != w or len(hs) < 2 or not near(x, y) or not far(x, y, w) or abs(min(abs(along - h) for h in have) - 2) > 0.01:
                continue
            block = [h for h in hung if abs(h[0] - x) < 22 and -1.2 < h[1] - y / 16 < 2.2]
            # (what only hangs on that wall gives way to the cell, put out of sight with it; a torch, a gate, what stands does not)
            if block and all(b[2] == 'wallpiece' and not b[3].startswith(('torch', 'cresset')) for b in block):
                gone[(x, y)] = [[b[0], b[4]] for b in block]
                block = []
            if block:
                print('   ', name, 'no cell at', world(x, y), block[0][2:])
                continue
            # (one beside each: on the side toward the hall's middle if it can be, else on the other)
            by = min(have, key=lambda h: abs(along - h))
            took = [q for q in res if q[3] == 0 and q[2] == w and abs(world(q[0], q[1])[0 if w == 1 else 1] - by) < 2.1]
            if took:
                if along < by:
                    continue
                res.remove(took[0])
            res.append([x, y, w, 0])
    HALL[name] = {'doors': sorted(res), 'hide': [q for r4 in res if r4[3] == 0 for q in gone.get((r4[0], r4[1]), [])], 'room': [r['x'], r['y'], r['w'], r['h']], 'gate': [[d['middle']['x'], d['middle']['y'], d['alongX'], d['out']] for d in lay['doors'] if d['kind'] == 'bossgate'][0]}
    print('   ', name, 'his hall:', len(mine), 'cells its own,', len(res) - len(mine), 'new beside them')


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
    items = read(L + name + '.json')['items']
    hall(name, items, kind, out[name])
    clean = {}
    for k, v in kind.items():
        if v[0] >= 0.9 and (v[1] not in clean or v[0] > kind[clean[v[1]]][0]):
            clean[v[1]] = k
    HALL[name]['pics'] = {'%d:%d' % w: k for w, k in clean.items()}
    print(name, len(doors), 'cell doors')
out['hall'] = HALL
json.dump(out, open(OUT, 'w'), separators=(',', ':'))
