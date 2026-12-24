#!/usr/bin/env python3
"""What stands where on the four layings of floor 6 (the Quarry), read once from today's recorded looks, whose things have only picture numbers:
   each picture is known by its dots. Writes tools/quarry_things.json, read by tools/solid_places.ts. Nothing else needs this."""
import gzip, hashlib, json, os
from PIL import Image
NAMES = {1450: 'brazier', 1451: 'gatehouse', 1452: 'banner', 1453: 'altar', 1454: 'way on', 1455: 'great face', 1456: 'brazier', 1457: 'barrel', 1458: 'banner', 1459: 'crate', 1460: 'sacks', 1461: 'block',
         1462: 'scaffolding', 1463: 'basket', 1464: 'sledge', 1465: 'chest', 1466: 'tent', 1467: 'block', 1468: 'campfire', 1469: 'rack', 1470: 'skulls', 1471: 'tent', 1472: 'bags', 1473: 'block',
         1474: 'obelisk', 1475: 'cart', 1476: 'cart full', 1478: 'crane', 1479: 'cart full', 1480: 'way in', 1481: 'rope', 1482: 'ladder', 1483: 'brazier', 1484: 'cult obelisk', 1448: 'stacked', 1445: 'stone', 1446: 'stone', 1449: 'stone',
         1443: 'pine', 1444: 'pine', 1447: 'pine'}
# (what only one of the other layings has, by its own numbers)
MORE = {'floor6v3': {'1485': 'brazier'}, 'floor6v3_n1': {'1497': 'cart', '1501': 'campfire', '1508': 'brazier'},
        'floor6v3_n2': {'1411': 'hand', '1433': 'way in x', '1439': 'drum', '1440': 'campfire', '1444': 'way on x', '1447': 'brazier'},
        'floor6v3_n3': {'1425': 'hand', '1449': 'cart', '1453': 'way in x', '1454': 'cage', '1456': 'campfire', '1458': 'drum', '1459': 'way on x', '1462': 'brazier'}}
def rd(f): return json.load(open(f)) if os.path.exists(f) else json.load(gzip.open(f + '.gz'))
L = 'godot/assets/looks/'
def pics(n):
    p = L + n + '.png'
    return rd(L + n + '_pics.json'), Image.open(p if os.path.exists(p) else p.replace('.png', '.webp')).convert('RGBA')
def h(im, p): return hashlib.md5(im.crop((p[0], p[1], p[0] + p[2], p[1] + p[3])).tobytes() + str(p[2:4]).encode()).hexdigest()
P, im = pics('floor6v3')
by = {h(im, P[str(k)]): v for k, v in NAMES.items()}
out = {}
for n in ['floor6v3', 'floor6v3_n1', 'floor6v3_n2', 'floor6v3_n3']:
    P, im = pics(n); lost = {}; T = []
    lay = rd(f'godot/assets/{n}/layout.json')
    for i in rd(L + n + '.json')['items']:
        k = next((q for q in i['f'] if q), None)
        if k is None: continue
        w = MORE[n].get(k) or by.get(h(im, P[k]))
        if not w:
            lost[k] = lost.get(k, 0) + 1
            if lost[k] == 1: im.crop((P[k][0], P[k][1], P[k][0] + P[k][2], P[k][1] + P[k][3])).save(f"{os.environ.get('WS_TMP', '/tmp')}/lost_{n}_{k}.png")
            continue
        a, b = i['x'] / 16, i['y'] / 8
        x, y = (a + b) / 2, (b - a) / 2
        t = lay['tiles'][int(y) * lay['w'] + int(x)] if 0 <= x < lay['w'] and 0 <= y < lay['h'] else 0
        if w in ('pine', 'stone', 'stacked') and t != 1: continue
        T.append([w, round(x, 2), round(y, 2)])
    out[n] = T
    print(n, len(T), 'not known:', lost)
json.dump(out, open('tools/quarry_things.json', 'w'), separators=(',', ':'))
