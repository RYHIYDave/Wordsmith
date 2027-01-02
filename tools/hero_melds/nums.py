#!/usr/bin/env python3
"""The melds' worth out of nums.sh's logs: python3 tools/hero_melds/nums.py <logs..> [--all]. Of each: its harm (no word = 1) on one enemy, a crowd, a boss (on the tap; Lurking's on the hold); life healed and
barrier given a second in hundredths of his life; what reaches him of a crowd's blows (no word = 1). Its worth: the three harms' mean, and with it a tenth for each hundredth of his life a second it heals or shields him."""
import collections, json, os, sys
T = json.load(open(os.path.join(os.path.dirname(__file__), '../../godot/assets/words/hero_melds.json')))
Q = collections.defaultdict(dict)
for f in sys.argv[1:]:
    if f.startswith('--'): continue
    for l in open(f, errors='replace'):
        if l.startswith('MELDNUM '):
            d = json.loads(l[8:]); Q[d['id'], d['side']].setdefault(d['scene'], []).append(d['k'])
def row(k):
    v = {s: [sum(x) / len(x) for x in zip(*q)] for s, q in Q[k].items()}; m = [sum(v[s][i] for s in v) / len(v) for i in range(3)] + [v.get('crowd', [0, 0, 0, 0])[3]]
    return v, m, m[0] + 10 * (min(.05, m[1]) + .5 * min(.1, m[2]))
R = {k: row(k) for k in Q}; old = {k for k in R if k[0] not in T['order']}
for side in ('front', 'behind'):
    o = [R[k][2] for k in R if k[1] == side and k in old]; n = sorted((R[k][2] for k in R if k[1] == side and k not in old))
    if n: print(f'{side}: today\'s {min(o, default=0):.2f} to {max(o, default=0):.2f}, mean {sum(o) / max(1, len(o)):.2f}; the new {n[0]:.2f} to {n[-1]:.2f}, mean {sum(n) / len(n):.2f}, middle {n[len(n) // 2]:.2f} ({len(n)})')
def show(k): v, m, w = R[k]; print(f"{w:5.2f} {k[1]:6} {k[0]:16} " + ' '.join(f'{s} {v[s][0]:.2f}' for s in v) + f"  heals {m[1] * 100:.1f} barrier {m[2] * 100:.1f} reaches {m[3]:.2f}  {'+'.join(T['of'].get(k[0], ['today']))}")
new = sorted((k for k in R if k not in old), key=lambda k: -R[k][2])
for k in sorted(old, key=lambda k: -R[k][2]): show(k)
n = len(new) if '--all' in sys.argv else 12
print('THE STRONGEST'); [show(k) for k in new[:n]]
if '--all' not in sys.argv: print('THE WEAKEST'); [show(k) for k in new[::-1][:n]]
