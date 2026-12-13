#!/usr/bin/env python3
"""Audit (art-places): an exact export exclude filter for the places' files the game never loads, proved against the files:
every file the patterns match is unused, every unused file is matched, and nothing the game uses or tests is matched.
Unused: the looks of places_unused.py (keeping floor2_nightsky.png, named by look.gd itself); in the old floor folders
everything but layout.json (main.gd has_floor and go_down test assets/floor<N>/layout.json; home_place tests
assets/camp/layout.json). Prints the filter line and what it saves in the app (the imported copies, md5 of the res:// path).
Run from the repository root after an import."""
import os, re, json, fnmatch, hashlib
G = 'godot'
lay = json.load(open(f'{G}/assets/newfloor/layouts.json'))
used = {e['name'] for v in lay.values() for e in v['layings']}
used |= {'floor%d' % n for n in range(11, 21) if n != 19} | {'floor19v2', 'campclear', 'town', 'rim', 'practice', 'final'}
OLD_LOOKS = ['camp', 'floor1', 'floor1v2', 'floor2', 'floor3', 'floor3v3', 'floor4', 'floor4v3', 'floor5', 'floor5v3', 'floor6', 'floor7', 'floor7v2',
             'floor8', 'floor8v2', 'floor10', 'floor10v2', 'floor19']
OLD_DIRS = ['camp', 'floor1', 'floor1v2', 'floor2', 'floor3', 'floor3v3', 'floor4', 'floor4v3', 'floor5', 'floor5v3', 'floor6', 'floor7', 'floor7v2',
            'floor8', 'floor8v2', 'floor10', 'floor10v2', 'floor19']
pats = []
for n in OLD_LOOKS:
    pats += [f'assets/looks/{n}.*']
    if n == 'floor2':
        # (floor 2's own, by name: its night sky, floor2_nightsky.png, is still the game's)
        fams = sorted({re.sub(r'(_g_-?\d+_-?\d+|_\d+_\d+)?\.(png|webp|json|json\.gz)$', '', f) for f in os.listdir(f'{G}/assets/looks')
                       if f.startswith('floor2_') and not f.endswith('.import') and not f.startswith('floor2_nightsky')})
        pats += [f'assets/looks/{x}.*' if not x.endswith(('_rock', '_under')) else f'assets/looks/{x}*' for x in fams]
    else:
        pats += [f'assets/looks/{n}_*']
pats += [f'assets/looks/{n}_preview.png' for n in ['floor1v4', 'floor2v3', 'town']]
for d in OLD_DIRS:
    for f in sorted(os.listdir(f'{G}/assets/{d}')):
        if f != 'layout.json' and not f.endswith('.import'):
            pats.append(f'assets/{d}/{f}')
KEEP = {'assets/looks/floor2_nightsky.png'}
def is_used_look(rel):
    stem = re.sub(r'\.(png|webp|json|json\.gz)(\.import)?$', '', os.path.basename(rel))
    if stem.endswith('_preview'): return False
    if stem.startswith('floor7v3_lookouts'): return True
    m = re.match(r'^(floor\d+(?:v\d+)?(?:_n\d+)?|camp(?:clear)?|town|rim|practice|final)', stem)
    return (m.group(1) if m else stem) in used
matched, wrong, saved = [], [], 0
for root, _, fs in os.walk(f'{G}/assets'):
    for f in fs:
        rel = os.path.relpath(os.path.join(root, f), G)
        base = rel[:-7] if rel.endswith('.import') else rel
        if not any(fnmatch.fnmatchcase(base, p) for p in pats):
            continue
        matched.append(rel)
        top = base.split('/')[1]
        bad = base in KEEP or (top == 'looks' and is_used_look(base)) or base.endswith('/layout.json')
        if bad: wrong.append(base)
        if not rel.endswith('.import'):
            if f.endswith(('.png', '.webp')):
                c = f'{G}/.godot/imported/{f}-{hashlib.md5(("res://" + rel).encode()).hexdigest()}.ctex'
                saved += os.path.getsize(c) if os.path.exists(c) else 0
            else:
                saved += os.path.getsize(os.path.join(root, f))
# every unused look file matched?
missed = []
for f in os.listdir(f'{G}/assets/looks'):
    rel = f'assets/looks/{f}'
    if f.endswith('.import') or rel in KEEP: continue
    if not is_used_look(rel) and not any(fnmatch.fnmatchcase(rel, p) for p in pats):
        missed.append(rel)
print(f'patterns: {len(pats)}; files matched (with their .import): {len(matched)}; wrongly matched (used or tested): {len(wrong)} {wrong[:5]}; unused looks not matched: {len(missed)} {missed[:5]}')
print(f'saved in the app: {saved/1e6:.1f} MB')
print('exclude_filter add-on (comma-separated, after the preset\'s own "*_check.json, assets/words/check.json"):')
print(', '.join(pats))
