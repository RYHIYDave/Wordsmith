#!/usr/bin/env python3
"""python3 table.py <root>: table.md from done.json (apply.py): every text before and after, by the screen it stands on."""
import json, re, os, sys
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H)
import cards
d = json.load(open(H + '/done.json')); S = re.compile(r'"((?:[^"\\]|\\.)*)"')
def lit(c):
    if '"' not in c: return [c]
    c = re.sub(r'\["[a-z_0-9]+"\]|res://[^"]*|"(?:wslot|text|name)": |== "[a-z]*"', '', c)
    return [x.replace('\\"', '"').replace("%%", "%") for x in S.findall(c) if re.search(r'[A-Za-z]{2}', x) and x != 'name']
esc = lambda s: s.replace('|', '/')
out = ['# EVERY TEXT IN THE GAME SAYS WHAT HAPPENS: before and after', '',
 '`%s`, `%d` and `{...}` are filled in by the game (a name, a number). Where two texts belong to one place (tap / click, one / several), both stand in the row.', '']
n = 0; by = {}
for s, f, a, b in d:
    if not s.startswith('CARDS OF RUNES'): by.setdefault(s, []).append((f, a, b))
for s, L in by.items():
    out += ['## ' + s, '', '| Before | After |', '|---|---|']
    for f, a, b in L:
        A, B = lit(a), lit(b)
        same = set(A) & set(B); A = [x for x in A if x not in same]; B = [x for x in B if x not in same]
        if not B: continue
        row = '| %s | %s |' % (' <br> '.join(map(esc, dict.fromkeys(A))) or '(as before)', ' <br> '.join(map(esc, dict.fromkeys(B))))
        if row in out[-len(L) - 2:]: continue
        n += 1; out.append(row)
    out.append('')
C = [(s.split(': ')[1], w, a, b) for s, w, a, b in d if s.startswith('CARDS OF RUNES')]
for side, title in (('frontText', 'IN FRONT OF AN ATTACK'), ('behindText', 'BEHIND AN ATTACK'), ('monsterText', 'ON A MONSTER')):
    rules = {'frontText': cards.FRONT, 'behindText': cards.BEHIND, 'monsterText': cards.FOE}[side]
    out += ['## CARDS OF MELDED RUNES, %s: the short phrases, with the numbers the game gives' % title, '', '| Before | After | Cards |', '|---|---|---|']
    cnt = {}
    for sd, w, a, b in C:
        if sd != side: continue
        t = a
        for i, (x, y) in enumerate(rules):
            for m in re.finditer(x, t):
                k = (m[0][0].upper() + m[0][1:], (lambda v: v[0].upper() + v[1:])(m.expand(y)))
                k = (i, *k) if len(k[0]) < 90 else (i, 'Effects last longer. ... Effects last 50% longer.', 'Effects last 50% longer.')
                cnt[k] = cnt.get(k, 0) + 1
            t = re.sub(x, y, t)
    for (i, a, b), c in sorted(cnt.items()): n += 1; out.append('| %s | %s | %d |' % (esc(a), esc(b.replace('of attack damage', "of the monster's damage") if side == 'monsterText' else b), c))
    out.append('')
out += ['## CARDS OF RUNES AND MELDS: single sentences', '', '| Before | After | Card |', '|---|---|---|']
for a, b in cards.ONE:
    w = sorted({x[1].split(' (')[0] for x in C if a in x[2]} | {x[1].split(' (')[0] for x in C if b in x[3]})
    if w: n += 1; out.append('| %s | %s | %s |' % (esc(a), esc(b), ', '.join(w[:4]) + (' and %d more' % (len(w) - 4) if len(w) > 4 else '')))
out += ['| 50% stronger than Power. | 50% stronger than Power\'s. | the gear page of every Rank II rune |', '| Two Twin, melded: Twin at level 2. | Two Twin, melded: Twin, Rank II. | every Rank II rune |', '']
open(H + '/table.md', 'w', encoding='utf-8').write('\n'.join(out)); print(n, 'rows')
