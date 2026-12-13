#!/usr/bin/env python3
"""Art-monsters audit: the inventory table (markdown) from monster_inventory.py's output."""
import json, sys
inv = json.load(open(sys.argv[1]))
REDRAWN = {'bat4': 'bat', 'brute4': 'brute', 'chief4': 'chieftain', 'qgolem4': 'qgolem', 'wolf4': 'wolf', 'rubbling4': 'rubbling',
           'leech4': 'leech', 'devil4': 'devil', 'spawn4': 'spawn', 'inkling4': 'inkling', 'warchief8': 'warchief',
           'unfinished2': 'unfinished', 'centipede': 'crawler'}
REPLACED = {v: k for k, v in REDRAWN.items()}
NEW = {'climber8', 'irons8', 'turnkey8', 'breachfm'}
print('| Figure (file) | Name in game | Floors laid (today\'s files) | Art | True sides (rule: 4 monster / 8 boss) | Mirrored | Size (game px, w×h) | Animations: frames @ frames a second = seconds |')
print('|---|---|---|---|---|---|---|---|')
for f in inv:
    fig = f['figure']
    floors = ', '.join(str(x) for x in f['live_floors'])
    if fig in REDRAWN:
        floors = f"as {REDRAWN[fig]}: " + ', '.join(str(x) for x in next(g for g in inv if g['figure'] == REDRAWN[fig])['live_floors'])
    if fig in REPLACED:
        art = f'old, NOT SHOWN (drawn as {REPLACED[fig]})'
    elif fig in REDRAWN or fig in NEW:
        art = 'redrawn (new rules)'
    else:
        art = 'not in the redrawn list' + ('' if f['sides'] >= 4 else ', old two-sided')
    if not floors: floors = 'called up / variant / unused (see notes)'
    mir = 'front & back mirrored for the left' if f['sides'] == 2 else '—'
    anims = '; '.join(f"{l['name']} {l['frames'][0]}@{(round(l['fps'], 1) if l['fps'] else '–')}={l['secs'] if l['secs'] is not None else '–'}s" for l in f['lists']) or '(lists made in code)'
    name = ', '.join(n.replace('BOSS:', 'boss: ') for n in f['names'][:2])
    print(f"| {fig} | {name} | {floors} | {art} | {f['sides']} | {mir} | {f['w']}×{f['h']} | {anims} |")
