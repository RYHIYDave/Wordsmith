#!/usr/bin/env python3
"""What gold a floor brings, reckoned from the game's own files (no game is run). python3 docs/audit/2027-01-02/gold/reckon.py
Each dealt floor's monsters, chests and barrels are counted in all its layings; packs are made as big as floor N has them; each drop is
worth its mean in godot/scripts/loot.gd on_kill, from_chest, from_breakable; gear is sold at a quarter of its price, at most a bag of 24."""
import json, gzip, os
from statistics import mean
G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../../godot/assets/')
def read(p):
    return json.load(open(G + p)) if os.path.exists(G + p) else json.loads(gzip.open(G + p + '.gz').read())
I = read('loot/items.json'); CH = I['uniques']['chances']
CARDS = [1, 2, 3, 4, 6, 7, 8, 9, 11, 12, 13, 14, 16, 17, 18, 19]
LATE = [13, 17]
FIRST = {1: 'floor1v4', 2: 'floor2v3', 3: 'floor3v4', 4: 'floor4v4', 5: 'floor5v4', 6: 'floor6v3', 7: 'floor7v3', 8: 'floor8v3', 9: 'floor9', 10: 'floor10v3', 19: 'floor19v2'}
LAY = {k: [l['name'] for l in v['layings']] for k, v in read('newfloor/layouts.json').items()}
grow = lambda n: min(2.0, 1 + .05 * (n - 1))
C = {}
for f in range(1, 21):
    rows = []
    for name in LAY.get(FIRST.get(f, 'floor%d' % f), [FIRST.get(f, 'floor%d' % f)]):
        try: M = read(name + '/monsters.json')['monsters']; P = read(name + '/layout.json')['props']
        except FileNotFoundError: continue
        r = dict(plain=0, elite=0, champion=0, chest=sum(p['kind'] == 'chest' for p in P), broken=sum(p['kind'] in ('barrel', 'urn') for p in P))
        for m in M:
            if not m.get('boss'): r['champion' if m.get('champion') else 'elite' if m.get('elite') else 'plain'] += 1
        rows.append(r)
    C[f] = {k: mean(r[k] for r in rows) for k in rows[0]}; C[f]['layings'] = len(rows)
VAL = {}
def worth(n, q):
    """(what a piece of quality q found on floor n sells for, on average)"""
    p = min(20, n)
    if p not in VAL:
        V = [[], [], []]
        for L in read('loot/depth/%d.json' % p).values():
            for it in L:
                if it['rarity'] < 3: V[it['rarity']].append(it['value'])
        VAL[p] = [mean(v) for v in V]
    w = CH[str(p)]; l = [1, 1] if q == 0 else [1.5, 2] if q == 1 else [3, 4]
    if p >= 6: l = [x * 1.25 for x in l]
    w = [w[0], w[1] * l[0], w[2] * l[1]]; s = sum(w); w = [x / s for x in w]
    if q == 4: w = [0, 0, 1] if p >= 6 else [0, w[0] + w[1], w[2]]
    return .25 * sum(a * b for a, b in zip(w, VAL[p]))
def floor(f, n, part=1.0):
    """Floor n of the portal laid as place f; part: the share of the ordinary enemies, chests and barrels he takes."""
    c = C[f]; plain = c['plain'] * grow(n) / grow(f) * part; el = c['elite'] * part; ch = c['champion'] * part
    gold = {'enemies': n * (plain * .25 * 5.5 + el * 12 + ch * 20), 'boss': n * 35, 'chests': c['chest'] * part * 15 + c['broken'] * part * .4 * 3}
    deep = n >= 6
    things = [(4, 1), (2 if deep else 1, 2 + (n % 5 == 0 and n <= 20)), (2, ch), (2 if deep else 0, ch), (1, el * .75), (1, c['chest'] * part), (0, plain * .04)]
    things.sort(key=lambda t: -worth(n, t[0])); room = 24; sold = 0
    for q, k in things:
        k = min(k, room); room -= k; sold += k * worth(n, q)
    gold['gear'] = sold; gold['pieces'] = 24 - room; gold['laid'] = plain + el + ch
    return gold
def at(n, part=1.0):
    """Floor n, the mean of the places that can be dealt for it. Every 25th is the last hall: its boss alone, 90 gold and 6 pieces."""
    if n % 25 == 0:
        g = 6 * worth(n, 4); return dict(enemies=0, boss=90 * n, chests=0, gear=g, pieces=6, laid=0, all=90 * n + g, least=90 * n + g, most=90 * n + g)
    places = [1] if n == 1 else [n % 25] if n % 5 == 0 else [f for f in CARDS if f != 1 and (n >= 6 or f not in LATE)]
    R = [floor(f, n, part) for f in places]
    out = {k: mean(r[k] for r in R) for k in R[0]}
    out['all'] = sum(out[k] for k in ('enemies', 'boss', 'chests', 'gear')); S = [sum(r[k] for k in ('enemies', 'boss', 'chests', 'gear')) for r in R]
    out['least'], out['most'] = min(S), max(S); return out
if __name__ == '__main__':
    print('place: ' + '; '.join('%d %s' % (f, {k: round(v) for k, v in c.items()}) for f, c in C.items()))
    for part in (1.0, .7):
        print('\nSHARE OF THE FLOOR TAKEN %d%%\nfloor enemies boss chests gear(pieces) ALL least most' % (part * 100)); run = 0
        for n in range(1, 51):
            a = at(n, part); run += a['all']
            if n in (1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 12, 15, 20, 24, 25, 26, 28, 30, 34, 40, 44, 45, 46, 50):
                print(n, *(round(a[k]) for k in ('enemies', 'boss', 'chests', 'gear')), '(%d)' % a['pieces'], '|', round(a['all']), round(a['least']), round(a['most']), '| sum from floor 1:', round(run))
