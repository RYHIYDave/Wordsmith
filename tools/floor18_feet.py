#!/usr/bin/env python3
"""FLOOR 18: what src/art/gallery_anew.ts sets down that the first layout did not know (its LAMPS and HER_PLACE) stops the feet: their tiles taken out of the layout's walk grid.
Run again whenever one of the two lists changes, or the layout is laid anew.   python3 tools/floor18_feet.py"""
import json, re
src = open('src/art/gallery_anew.ts').read()
P = [tuple(map(int, q)) for name in ('LAMPS', 'HER_PLACE') for q in re.findall(r'\[(\d+), (\d+)\]', re.search(r'const %s: .*? = (\[.*\]);' % name, src).group(1))]
at = 'godot/assets/floor18/layout.json'; L = json.load(open(at)); W = L['w']
for i, j in P:
    assert L['tiles'][j * W + i] == 1, (i, j)
    L['walk'][j * W + i] = 0
open(at, 'w').write(json.dumps(L, separators=(',', ':'), ensure_ascii=False))
# (every place one could walk to before can still be walked to)
walk = {(k % W, k // W) for k, v in enumerate(L['walk']) if v}; seen, go = set(), [next(iter(walk))]
while go:
    a, b = go.pop()
    if (a, b) in walk and (a, b) not in seen: seen.add((a, b)); go += [(a + 1, b), (a - 1, b), (a, b + 1), (a, b - 1)]
print(len(P), 'tiles;', len(walk), 'to walk on,', len(walk - seen), 'cut off')
