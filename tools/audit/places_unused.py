#!/usr/bin/env python3
"""Audit (art-places): the looks and floor folders the game no longer loads, with sizes on disk.
USED is what main.gd files_of/look_of pick today (OPEN_ROOMS 1,3,4,5 -> v4; LONGER 2,6,7,8,10 -> v3; LEVELS2 19 -> v2;
CITY_TOWN_CLEAR -> campclear; NEW_FLOOR layings from assets/newfloor/layouts.json; LOOKOUT_ART -> floor7v3_lookouts) plus
floor2_nightsky.png (look.gd names it by itself). Run from the repository root."""
import os, re, json, collections
looks = 'godot/assets/looks'
lay = json.load(open('godot/assets/newfloor/layouts.json'))
used = set()
for k, v in lay.items():
    for e in v['layings']:
        used.add(e['name'])
used |= {'floor%d' % n for n in range(11, 21) if n != 19} | {'floor19v2', 'campclear', 'town', 'rim', 'practice', 'final', 'floor7v3_lookouts'}
def base(name):
    # the laying a look file belongs to: longest used/known prefix
    m = re.match(r'^(floor\d+(?:v\d+)?(?:_n\d+)?|camp(?:clear)?|town|rim|practice|final)', name)
    return m.group(1) if m else name
G = collections.defaultdict(lambda: [0, 0, set()])
for f in os.listdir(looks):
    if f.endswith('.import') or f == 'floor2_nightsky.png':
        continue
    stem = re.sub(r'\.(png|webp|json|json\.gz)$', '', f)
    b = base(stem)
    if stem.startswith('floor7v3_lookouts'):
        b = 'floor7v3_lookouts'
    if b in used and not stem.endswith('_preview'):
        continue
    key = b + (' (preview)' if stem.endswith('_preview') else '')
    p = os.path.join(looks, f)
    G[key][0] += 1; G[key][1] += os.path.getsize(p)
    imp = p + '.import'
    if os.path.exists(imp):
        G[key][1] += 0
tot = 0
print('unused look\tfiles\tMB on disk')
for k in sorted(G):
    print(f'{k}\t{G[k][0]}\t{G[k][1]/1e6:.2f}'); tot += G[k][1]
print(f'TOTAL\t{sum(v[0] for v in G.values())}\t{tot/1e6:.2f}')
# the floors' own folders not used
t2 = 0
print('\nunused place folder\tMB')
for d in sorted(os.listdir('godot/assets')):
    if re.match(r'^(floor\d+.*|camp)$', d) and d not in used:
        s = sum(os.path.getsize(os.path.join(r, f)) for r, _, fs in os.walk(os.path.join('godot/assets', d)) for f in fs)
        t2 += s; print(f'{d}\t{s/1e6:.2f}')
print(f'TOTAL\t{t2/1e6:.2f}')
