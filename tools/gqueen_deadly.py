"""The table of tools/gqueen_deadly.sh: falls, blows and lengths of each hand, and each move: how often begun, how often it hit."""
import glob, json, sys
L = [l for f in glob.glob(sys.argv[1] + '/deadly_*.log') for l in open(f, errors='replace')]
for e in sorted({l.strip() for l in L if 'SCRIPT ERROR' in l})[:4]: print(e)
R = [json.loads(l[9:]) for l in L if l.startswith('RKDEADLY {')]
G = [json.loads(l[7:]) for l in L if l.startswith('GQHITS {')]
FROM = {'lash': 'lash', 'rake': 'rake', 'furrow': 'rake', 'fly': 'fly', 'wrong glass': 'into', 'pawn': 'point', 'second': 'point', 'beam': 'sail'}
for h, g in (('middling', 'good'), ('never', 'careless')):
    r = [x for x in R if x['hand'] == h]
    if not r: continue
    b = [y for x in r for y in x['blows']]
    print(f"{h}: fell in {sum(x['falls'] > 0 for x in r)} of {len(r)} fights, most in one {max(x['falls'] for x in r)}; not won {sum(not x['won'] for x in r)}; {min(x['t'] for x in r)} to {max(x['t'] for x in r)} s, "
          f"middle {sorted(x['t'] for x in r)[len(r) // 2]}; biggest blow {100 * max([y[1] for y in b] or [0]):.0f}% (at the top of its roll {100 * max([y[2] for y in b] or [0]):.0f}%)")
    print('   ' + '; '.join(f"{x['cls']} {x['t']} s falls {x['falls']} flasks {x['flasks']}{'' if x['won'] else ' NOT WON'}" for x in sorted(r, key=lambda x: (x['cls'], x['n']))))
    used, hits = {}, {}
    for x in (x for x in G if x['hand'] == g):
        for k, v in x['used'].items(): used[k] = used.get(k, 0) + v
        for k, v in x['hits'].items(): hits[k] = hits.get(k, 0) + v
    print('   begun: ' + ', '.join(f'{k} {v}' for k, v in sorted(used.items(), key=lambda q: -q[1])))
    for k, v in sorted(hits.items(), key=lambda q: -q[1]):
        n = sum(used.get(q, 0) for q in FROM.get(k, k).split('+'))
        s = [y for y in b if y[0] == k]
        print(f"   {k}: hit {v} in {n} times begun ({v / max(1, n):.2f}); average {100 * sum(y[1] for y in s) / max(1, len(s)):.0f}%, biggest {100 * max([y[1] for y in s] or [0]):.0f}%")
w = {}
for x in R:
    for a, v in x['warned'].items(): w[a] = min(v, w.get(a, 9))
print('least warning:', w)
s = {}
for x in R:
    for a, v in x['stood'].items(): s.setdefault(a, []).append(v)
print('least time from the end of it to her next move:', {a: min(v) for a, v in sorted(s.items())})
