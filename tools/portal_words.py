#!/usr/bin/env python3
"""HOW MANY WORDS A HERO FINDS: the table of godot/scripts/check_portal_words.gd's logs: tools/portal_words.py <log> [<log> ...]
A line a level, the mean of all lives of a mode; under it what single lives had: when the first word, the third, the first meld."""
import json, sys, collections
rows = collections.defaultdict(list); ends = {}
for p in sys.argv[1:]:
    for l in open(p, errors='replace'):
        if l.startswith('PORTALWORDS {'):
            r = json.loads(l[12:]); rows[r['mode'], r['n']].append(r)
        elif l.startswith('PORTALWORDS'): ends[p] = l.strip()
modes = [m for m in ('portal', 'floors') if any(k[0] == m for k in rows)]
mean = lambda L, f: sum(f(r) for r in L) / max(1, len(L))
def num(v): return f'{v:.1f}' if v < 100 else f'{v:.0f}'
for m in modes:
    lives = {(r['cls'], r['turn']) for (a, n), L in rows.items() if a == m for r in L}
    print(f"\n{'THE PORTAL' if m == 'portal' else 'TODAY, FLOOR BY FLOOR'}: {len(lives)} lives ({', '.join(f'{c} {sum(1 for x in lives if x[0] == c)}' for c in sorted({x[0] for x in lives}))})")
    print(f"{'after':>5} {'words':>6} {'differ':>7} {'slots':>6} {'set':>5} {'melds':>6} {'dust':>5} {'gold':>6} {'a word':>7} {'hero':>5} {'better':>7} | {'fell':>5} {'given':>6} {'bought':>7} {'falls':>6} {'lives':>6}")
    for n in range(1, 41):
        L = rows.get((m, n))
        if not L: continue
        print(f"{n:>5} " + ' '.join(f'{num(mean(L, f)):>{w}}' for f, w in [(lambda r: r['words'], 6), (lambda r: r['kinds'], 7), (lambda r: r['slots'], 6), (lambda r: r['set'], 5), (lambda r: r['melds'], 6), (lambda r: r['dust'], 5),
            (lambda r: r['gold'], 6), (lambda r: r['price'], 7), (lambda r: r['level'], 5), (lambda r: r['fine'], 7)]) + ' | ' + ' '.join(f'{num(mean(L, f)):>{w}}' for f, w in [(lambda r: r['fell'], 5), (lambda r: r['given'], 6), (lambda r: r['bought'], 7), (lambda r: r['falls'], 6)]) + f' {len(L):>6}')
    for what, f in [('first word', lambda r: r['words'] >= 1), ('third word', lambda r: r['words'] >= 3), ('third different word', lambda r: r['kinds'] >= 3), ('first pair that melds', lambda r: r['melds'] >= 1), ('first meld he can make (the Meldstone given, dust)', lambda r: r['melds'] >= 1 and r['meld_open'] and r['dust'] > 0)]:
        got = [min((r['n'] for (a, n), L in rows.items() if a == m for r in L if (r['cls'], r['turn']) == x and f(r)), default=None) for x in sorted(lives)]
        print(f"  {what}: after level {', '.join('-' if g is None else str(g) for g in got)}")
    bad = [f"{r['cls']} {r['turn']} level {r['n']}" for (a, n), L in sorted(rows.items()) if a == m for r in L if r['helped']]
    print(f"  the hand helped to its boss: {len(bad)} of {sum(len(L) for (a, n), L in rows.items() if a == m)}{' (' + ', '.join(bad) + ')' if bad else ''}")
print('\n' + '\n'.join(f'{p.split("/")[-1]}: {e}' for p, e in ends.items()))
