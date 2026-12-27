#!/usr/bin/env python3
"""NO "IT" LEFT: every text about words, melds, talents, attacks and items that does not name what it speaks of.
python3 no_it.py <root> > list. One line a text: where | text. `--all`: every text, not only the faulty. Prints the count last."""
import json, re, sys, glob, os
ROOT = sys.argv[1]; G = ROOT + '/godot/'; ALL = '--all' in sys.argv
BAD = re.compile(r"\b(it|its|itself|it's|it'll|they|them|their|theirs|themselves|they're|those|these|he|him|his|she|her)\b|\b(half|a third|two thirds|twice|double|a quarter|a fifth|a tenth|three times|as much again)\b"
    r"|\b(?:the|this|that|each|every|last|first|new|old|another|next|any|no|a \w+) ones?\b|\bones\b|\bone (?:that|is|in|at|dies|falls|goes|hits|beside|of (?:it|them|those|these)|more[.,;])|(?<!\bon )\bone[.,;:]|\bthat(?:'s)?(?:[.,;:]| (?:enemy|blow|much|many|long|place|word|attack|way|time|damage|cooldown|first|lasts?|lingers|reaches|heals|is yours)\b)|(?:^|[.;:,] )(?:that|this) (?:is|hit|way)\b", re.I)
# (and metres, never tiles: 1 tile = 1m, written "2.5m")
TILE = re.compile(r"\btiles?\b", re.I)
def bad(s): return BAD.search(s) is not None or ' ' in s and TILE.search(s) is not None
rows = []
def add(where, s):
    if ' ' in s.strip() and (ALL or bad(s)): rows.append((where, s))
TEXT = {'about', 'frontText', 'behindText', 'monsterText', 'desc', 'blurb', 'gear', 'note', 'gearMana', 'text', 'body', 'grows', 'lines', 'bend', 'bends', 'effect'}
def walk(f, x, p, on):
    if isinstance(x, dict):
        for k, v in x.items(): walk(f, v, p + [k], on or k in TEXT)
    elif isinstance(x, list):
        for i, v in enumerate(x): walk(f, v, p + [str(i)], on)
    elif isinstance(x, str) and on and '_note' not in p: add(f + ' ' + '.'.join(p), x)
for f in ['words/words', 'words/melds52', 'words/class_melds', 'words/class_words', 'words/melds3', 'talents', 'loot/items', 'loot/imbue', 'loot/gold_sinks', 'loot/trials']:
    p = f'{G}assets/{f}.json'
    if os.path.exists(p): walk(f, json.load(open(p, encoding='utf-8')), [], f == 'loot/trials')
S = re.compile(r'"((?:[^"\\]|\\.)*)"')
CODE = ['words', 'melds', 'class_words', 'class_melds', 'melds52', 'big_talents', 'talents', 'talents_true', 'talents_page', 'talents_anew', 'cards_true', 'unique_texts', 'uniques', 'hold_rings', 'guide', 'burn_tut', 'door_words', 'free_roll_words', 'practice', 'loot', 'inventory', 'inventory_anew', 'row_anew', 'pages_anew', 'main', 'hud']
files = [f'{G}scripts/{c}.gd' for c in CODE] + sorted(glob.glob(G + 'scripts/heroes/*.gd') + glob.glob(G + 'scripts/heroes/big/*.gd'))
for p in files:
    if not os.path.exists(p): continue
    for n, l in enumerate(open(p, encoding='utf-8'), 1):
        s = l.strip()
        if s.startswith('#') or 'print(' in s: continue
        for m in S.finditer(l):
            t = m.group(1)
            if l[:m.start()].count('"') % 2 == 0 and not '# ' in S.sub('', l[:m.start()]) and not t.startswith('res://'): add(f'{os.path.relpath(p, G + "scripts")}:{n}', t)
for w, s in rows: print(f'{w} | {s}')
print(f'COUNT {len(rows)} texts, {len(set(s for _, s in rows))} different')
