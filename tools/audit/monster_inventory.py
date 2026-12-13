#!/usr/bin/env python3
"""Art-monsters audit: every baked monster figure, its sides, lists, frames, fps, seconds, picture size; floors it is laid on.
Run from the repo root: python3 tools/audit/monster_inventory.py > out.json"""
import json, glob, os, re, sys
G = 'godot/assets'
lists = json.load(open(f'{G}/monsters/lists.json'))
for extra in glob.glob(f'{G}/monsters/*_lists.json'):
    lists[os.path.basename(extra)[:-11]] = json.load(open(extra))
for sub in ['cellrow', 'climber', 'breach']:
    p = f'{G}/{sub}/lists.json'
    if os.path.exists(p):
        for k, v in json.load(open(p)).items():
            lists.setdefault(k, v)
# floors: figure -> set of floor dirs
floors = {}
names = {}
for f in glob.glob(f'{G}/*/monsters.json') + glob.glob(f'{G}/*/boss.json'):
    dirn = f.split('/')[-2]
    try:
        d = json.load(open(f))
    except Exception:
        continue
    for m in d.get('monsters', []) if isinstance(d, dict) else []:
        fig = m.get('figure') or m.get('kind')
        floors.setdefault(fig, set()).add(dirn)
        if m.get('boss'):
            names.setdefault(fig, set()).add('BOSS:' + str(m.get('name')))
        else:
            k = d.get('defs', {}).get(m.get('kind'), {}).get('name')
            if k: names.setdefault(fig, set()).add(k)
# the floors' files as the game lays them today (main.gd _files_today: OPEN_ROOMS_FLOORS 1,3,4,5 -> v4; LONGER 2..8,10 -> v3;
# LEVELS2 1,7,8,10,19 -> v2; else plain), and each one's new layings (new_floor.gd: _nN)
import os.path
def live_dir(n):
    for suf, on in (('v4', n in (1, 3, 4, 5)), ('v3', n in (2, 3, 4, 5, 6, 7, 8, 10)), ('v2', n in (1, 7, 8, 10, 19))):
        if on and os.path.exists(f'{G}/floor{n}{suf}/layout.json'): return f'floor{n}{suf}'
    return f'floor{n}'
LIVE = '^(' + '|'.join(live_dir(n) for n in range(1, 21)) + r')(_n\d+)?$'
out = []
for jf in sorted(glob.glob(f'{G}/monsters/*.json')):
    fig = os.path.basename(jf)[:-5]
    if fig.endswith('_lists') or fig == 'lists':
        continue
    d = json.load(open(jf))
    if 'lens' not in d:
        continue
    info = lists.get(fig)
    lens = d['lens']
    parts = d['parts']
    tb = d.get('trueBack', -1)
    sides = len(lens) - (1 if tb >= 0 else 0)
    maxw = max(p['w'] for p in parts) if parts else 0
    maxh = max(p['h'] for p in parts) if parts else 0
    ls = []
    if info:
        for i, l in enumerate(info['lists']):
            per = [lens[s][i] if i < len(lens[s]) else None for s in range(len(lens))]
            fps = l.get('fps')
            n = per[0] or 0
            ls.append({'name': l['name'], 'fps': fps, 'frames': per, 'secs': round(n / fps, 3) if fps and n else None})
    live = sorted({int(re.match(r'floor(\d+)', x).group(1)) for x in floors.get(fig, []) if re.match(LIVE, x)} | ({'final'} if 'final' in floors.get(fig, []) else set()), key=str)
    out.append({'figure': fig, 'live_floors': live, 'sides': sides, 'trueBack': tb, 'lists_declared_sides': info.get('sides') if info else None,
                'w': maxw, 'h': maxh, 'sheets': len(d.get('sheets', [])), 'lazy': 'groups' in d,
                'floors': sorted(floors.get(fig, [])), 'names': sorted(names.get(fig, []))[:6], 'lists': ls, 'has_lists': bool(info)})
json.dump(out, sys.stdout, indent=1)
