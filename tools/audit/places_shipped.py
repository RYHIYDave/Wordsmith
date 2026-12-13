#!/usr/bin/env python3
"""Audit (art-places): what each place's looks weigh IN THE APP. Godot ships the imported copy of a picture
(.godot/imported/<name>.<ext>-<hash>.ctex), not the PNG, plus the JSON files as they are. Needs an imported project.
Per look: pictures shipped (ctex MB), JSON shipped (MB), source PNG/WebP MB; used or not (as places_unused.py).
Then the 15 biggest single shipped pictures. Run from the repository root."""
import os, re, json, collections
L = 'godot/assets/looks'; I = 'godot/.godot/imported'
lay = json.load(open('godot/assets/newfloor/layouts.json'))
used = {e['name'] for v in lay.values() for e in v['layings']}
used |= {'floor%d' % n for n in range(11, 21) if n != 19} | {'floor19v2', 'campclear', 'town', 'rim', 'practice', 'final'}
def base(stem):
    if stem.startswith('floor7v3_lookouts'): return 'floor7v3_lookouts'
    m = re.match(r'^(floor\d+(?:v\d+)?(?:_n\d+)?|camp(?:clear)?|town|rim|practice|final)', stem)
    b = m.group(1) if m else stem
    return b + ' (preview)' if stem.endswith('_preview') else b
ct = {}
for f in os.listdir(I):
    m = re.match(r'^(.*\.(?:png|webp))-[0-9a-f]+\.ctex$', f)
    if m and os.path.exists(f'{L}/{m.group(1)}'):
        ct[m.group(1)] = os.path.getsize(f'{I}/{f}')
G = collections.defaultdict(lambda: [0, 0.0, 0.0, 0.0])
big = []
for f in os.listdir(L):
    if f.endswith('.import'): continue
    p = f'{L}/{f}'; stem = re.sub(r'\.(png|webp|json|json\.gz)$', '', f); b = base(stem)
    if f == 'floor2_nightsky.png': b = 'floor2v3'
    g = G[b]; g[0] += 1
    if f.endswith(('.png', '.webp')):
        g[1] += ct.get(f, 0) / 1e6; g[3] += os.path.getsize(p) / 1e6; big.append((ct.get(f, 0), f))
    else:
        g[2] += os.path.getsize(p) / 1e6
print('look\tused\tfiles\tpictures shipped MB\tjson shipped MB\tsource pictures MB')
tu = tn = 0
for k in sorted(G, key=lambda k: -(G[k][1] + G[k][2])):
    g = G[k]; u = k in used or k == 'floor7v3_lookouts'
    if u: tu += g[1] + g[2]
    else: tn += g[1] + g[2]
    print(f'{k}\t{"yes" if u else "NO"}\t{g[0]}\t{g[1]:.2f}\t{g[2]:.2f}\t{g[3]:.2f}')
print(f'USED total shipped MB\t{tu:.1f}\nUNUSED total shipped MB\t{tn:.1f}')
print('\nbiggest single pictures shipped (MB): ')
for s, f in sorted(big, reverse=True)[:15]: print(f'{f}\t{s/1e6:.2f}')
