#!/usr/bin/env python3
"""Audit (art-heroes): per hero group, each list the game uses: its name, frames per side (the 8 sides), distinct pictures,
the rate the game plays it at (clips.json; idle and walk from idleFps/walkFps), and its length. Reads hero_frames.py output."""
import json, sys, csv, os, collections
D = os.path.join(os.path.dirname(__file__), '..', '..', 'godot', 'assets', 'heroes')
NAMES = {0: 'stand (idle)', 1: 'set off', 2: 'run', 3: 'run way1', 4: 'run way2', 5: 'run way3'}
for k in range(8): NAMES[6 + k] = f'stop{k}'
NAMES[14] = 'attack'
for k in range(4): NAMES[15 + k] = f'attack walking{k}'
NAMES[19] = 'attack 2'; NAMES[20] = 'heavy'
for k in range(14): NAMES[21 + k] = f'punch{k}'
for k in range(4): NAMES[35 + k] = f'heavy walking{k}'
for i, n in enumerate(['leap/dodge', 'roll', 'hold', 'hold start', 'release', 'whirl', 'land', 'reel', 'lurch']): NAMES[39 + i] = n
for k in range(4): NAMES[48 + k] = f'reel walking{k}'
for k in range(4): NAMES[52 + k] = f'lurch walking{k}'
NAMES[56] = 'change'; NAMES[57] = 'fall'
clips = json.load(open(os.path.join(D, 'clips.json')))
rows = list(csv.DictReader(open(sys.argv[1]), delimiter='\t'))
by = collections.OrderedDict()
for r in rows:
    if r.get('key') in (None, 'ERROR'): continue
    by.setdefault((r['group'], int(r['list'])), []).append(r)
print('| group | list | name | sides | frames (per side) | distinct | rate (a second) | length (s) | note |')
print('|---|---|---|---|---|---|---|---|---|')
for (g, li), rs in by.items():
    cls = g.split('-')[0]
    if cls == 'cards': continue
    c = clips.get(cls, {})
    fps = None
    if li == 0: fps = c.get('idleFps')
    elif li in (2, 3, 4, 5): fps = ('by stride' if c.get('walkStride') else c.get('walkFps'))
    else:
        L = (c.get('lists') or {}).get(str(li))
        if L: fps = L.get('fps')
    if fps is None and cls == 'warrior': fps = 30
    ns = sorted(set(int(r['n']) for r in rs)); ds = sorted(set(int(r['distinct']) for r in rs))
    n = max(ns)
    length = round(n / float(fps), 2) if isinstance(fps, (int, float)) and fps else ''
    note = []
    if len(rs) < 8: note.append(f'only {len(rs)} sides')
    if len(ns) > 1: note.append('frame counts differ by side')
    if min(ds) < n: note.append(f'held frames (distinct {min(ds)}..{max(ds)} of {n})')
    if isinstance(fps, (int, float)):
        want = 10 if li == 0 else 30
        if abs(fps - want) > 0.5 and li not in (2, 3, 4, 5): note.append(f'rulebook {want}')
    if any(int(r['missing']) for r in rs): note.append('MISSING frames')
    nm = NAMES.get(li, f'list {li}')
    fr = ns[0] if len(ns) == 1 else f'{ns[0]}..{ns[-1]}'
    di = ds[0] if len(ds) == 1 else f'{ds[0]}..{ds[-1]}'
    print(f'| {g} | {li} | {nm} | {len(rs)} | {fr} | {di} | {fps if fps is not None else "?"} | {length} | {"; ".join(note)} |')
