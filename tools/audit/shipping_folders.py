#!/usr/bin/env python3
"""Shipping audit (13 Dec 2026): what fills godot/assets, and which folders the game's own scripts name.
For each folder (top level, and second level under the big ones): size on disk of the source files (not .import), file count,
and how many lines of the game's scripts (godot/scripts and scenes, not check_*/film_*/ci_* scripts, not godot/checks) name it.
Run from the repository root: python3 tools/audit/shipping_folders.py > docs/audit/2026-12-13/shipping/folders.tsv"""
import os, re, sys
ROOT = 'godot'
A = os.path.join(ROOT, 'assets')
def is_game_script(n):
    return not re.match(r'(check_|film_|ci_)', n)
texts = []
for d in ('scripts', 'scenes'):
    for dp, _, fs in os.walk(os.path.join(ROOT, d)):
        for f in fs:
            if f.endswith(('.gd', '.tscn', '.tres')):
                p = os.path.join(dp, f)
                texts.append((p, is_game_script(f), open(p, encoding='utf-8', errors='replace').read()))
def size(path):
    t = n = 0
    for dp, _, fs in os.walk(path):
        for f in fs:
            if f.endswith('.import'):
                continue
            t += os.path.getsize(os.path.join(dp, f)); n += 1
    return t, n
def refs(rel):
    # the folder named as a path piece: assets/<rel>/ or "<last>/" or "<last>" quoted
    last = rel.split('/')[-1]
    pats = [re.compile(r'assets/' + re.escape(rel) + r'(/|"|$)'), re.compile(r'["/]' + re.escape(last) + r'["/]')]
    g = c = 0
    for p, game, s in texts:
        if any(x.search(s) for x in pats):
            if game: g += 1
            else: c += 1
    return g, c
rows = []
for top in sorted(os.listdir(A)):
    p = os.path.join(A, top)
    if not os.path.isdir(p):
        continue
    t, n = size(p)
    g, c = refs(top)
    rows.append((top, t, n, g, c))
    if t > 20e6:
        for sub in sorted(os.listdir(p)):
            q = os.path.join(p, sub)
            if os.path.isdir(q):
                t2, n2 = size(q)
                g2, c2 = refs(top + '/' + sub)
                rows.append((top + '/' + sub, t2, n2, g2, c2))
print('folder\tMB\tfiles\tgame_scripts_naming_it\tcheck_scripts_naming_it')
for r in rows:
    print('%s\t%.1f\t%d\t%d\t%d' % (r[0], r[1] / 1e6, r[2], r[3], r[4]))
