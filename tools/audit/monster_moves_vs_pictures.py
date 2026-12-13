#!/usr/bin/env python3
"""Art-monsters audit: each of monster_moves.gd MOVES' moves (wind-up + recovery, seconds, as the game times it) against the
picture it plays (its own list, else the attack: monster_moves.gd's header), at the list's pace. A picture shorter than its
wind-up holds its last frame before the blow lands; one much longer than wind-up + recovery is cut off. Run from the repo root."""
import json, re, sys
src = open('godot/scripts/monster_moves.gd').read()
body = src[src.index('const MOVES := {'):]
depth = 0
for i, ch in enumerate(body):
    if ch == '{': depth += 1
    elif ch == '}':
        depth -= 1
        if depth == 0: body = body[len('const MOVES := '):i + 1]; break
body = re.sub(r'#.*', '', body)
body = re.sub(r'(\d+(?:\.\d+)?)\s*/\s*(\d+(?:\.\d+)?)', lambda m: str(float(m.group(1)) / float(m.group(2))), body)
body = re.sub(r',(\s*[\]}])', r'\1', body)
body = body.replace('true', 'true').replace('false', 'false')
try:
    moves = json.loads(body)
except Exception as e:
    print('could not read MOVES:', e); sys.exit(1)
inv = {f['figure']: f for f in json.load(open(sys.argv[1]))}
REDRAWN = {'bat': 'bat4', 'brute': 'brute4', 'qgolem': 'qgolem4', 'wolf': 'wolf4', 'rubbling': 'rubbling4', 'leech': 'leech4',
           'devil': 'devil4', 'spawn': 'spawn4', 'inkling': 'inkling4', 'bruteRampage': 'brute4', 'crawler': 'centipede'}
for kind, ms in moves.items():
    fig = inv.get(REDRAWN.get(kind, kind))
    if fig is None or not fig['lists']:
        print(json.dumps({'kind': kind, 'note': 'no figure of that name'})); continue
    L = {l['name']: l for l in fig['lists']}
    for m in ms:
        if not isinstance(m, dict) or 'windup' not in m: continue
        l = L.get(m['id']) or L.get('attack')
        if not l or not l['fps']: continue
        pic = (l['frames'][0] or 0) / l['fps']
        w, r = float(m['windup']), float(m.get('recover', 0))
        flag = 'HOLDS before the blow' if pic < w - 0.05 else ('CUT OFF' if pic > w + r + 0.35 else '')
        print(json.dumps({'kind': kind, 'figure': fig['figure'], 'move': m['id'], 'list': l['name'], 'picture_s': round(pic, 2), 'windup_s': round(w, 2), 'recover_s': round(r, 2), 'flag': flag}))
