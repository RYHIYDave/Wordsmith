#!/usr/bin/env python3
# What the runs from far say (tools/ranged_runs.sh): tools/ranged_table.py <dir> [hand: far] [--json out] ; a block a boss, its moves one by one.
import glob, json, sys, collections
D = sys.argv[1]; HAND = sys.argv[2] if len(sys.argv) > 2 else 'far'
ORDER = 'warden headsman stoker chained amalgam unfinished queen stag ratking princess gking moth'.split()
F = collections.defaultdict(list)
for f in sorted(glob.glob(f'{D}/{HAND}_*.log')):
    for l in open(f, errors='replace'):
        if l.startswith('RANGED {'):
            r = json.loads(l[7:]); r['file'] = f.split('/')[-1]; F[r['boss']].append(r)
def pc(a, b): return round(100 * a / b) if b else 0
for b in ORDER:
    R = F.get(b)
    if not R: continue
    W = [r for r in R if r['won']]
    T = sum(r['t'] for r in R)
    print(f"\n=== {b}: {len(R)} fights " + ', '.join(f"{c} {sum(1 for r in R if r['cls']==c)}" for c in dict.fromkeys(r['cls'] for r in R)))
    for c in dict.fromkeys(r['cls'] for r in R):
        w = [r['t'] for r in W if r['cls'] == c]
        print(f"  {c}: won {len(w)}, {min(w or [0]):.0f} to {max(w or [0]):.0f} s, mean {sum(w)/max(1,len(w)):.0f}" + ''.join(f"; NOT WON ({r['why']}, {r['left']:.0%} left, {r['t']:.0f} s)" for r in R if r['cls'] == c and not r['won']))
    fell = sum(1 for r in R if r['falls'] or r['why'] == 'fell')
    worst = max(R, key=lambda r: r['worst'])
    took = sum(x[5] for r in R for x in r['blows'])
    print(f"  fell in {fell} of {len(R)}; worst blow {100*worst['worst']:.0f}% ({worst['worst_by']}); took {100*took/T*60:.0f}% of a life a minute; {sum(len(r['blows']) for r in R)/T*60:.1f} blows a minute")
    n = sum(r['d']['n'] for r in R)
    print(f"  distance: mean {sum(r['d']['sum'] for r in R)/n:.1f}; 5.5 to 8.5 tiles {pc(sum(r['d']['band'] for r in R),n)}%, under 4.5 {pc(sum(r['d']['near'] for r in R),n)}%, over 8.5 {pc(sum(r['d']['far'] for r in R),n)}%; way clear {pc(sum(r['clear'] for r in R),T)}%, he out of reach {pc(sum(r['gone'] for r in R),T)}%")
    V = max(R, key=lambda r: r['vain']['longest'])
    Q = sorted((r['vain']['longest'] for r in R), reverse=True)
    print(f"  in vain: longest {V['vain']['longest']:.1f} s ({V['file']} at {V['vain']['at']:.0f}); each fight's longest {[round(q,1) for q in Q]}; between moves {pc(sum(r['vain']['all'] for r in R),T)}% of the time; stands still {max(r['vain']['stands'] for r in R):.1f} s at most")
    # (the longest stretch in which nothing of his reached the hero or made him move)
    quiet = []
    for r in R:
        last = 0.0; best = (0, 0)
        for m in sorted(r['moves'], key=lambda m: m['t']):
            if m['hit'] or m['moved']:
                if m['t'] - last > best[0]: best = (m['t'] - last, last)
                last = max(last, m['end'])
        if r['t'] - last > best[0]: best = (r['t'] - last, last)
        quiet.append(best + (r['file'],))
    q = max(quiet)
    print(f"  nothing asked of the hero: longest {q[0]:.1f} s (from {q[1]:.0f}, {q[2]}); each {[round(x[0],1) for x in sorted(quiet, reverse=True)]}")
    P = [r['pic'] for r in R]
    print(f"  out of the picture: boss {100*sum(p['boss_out'] for p in P)/T:.1f}% (longest {max(p['longest'] for p in P):.1f} s), cut by its edge {100*sum(p['boss_cut'] for p in P)/T:.1f}%, hero {100*sum(p['hero_out'] for p in P)/T:.1f}%")
    U = collections.Counter()
    for q in P: U.update(q.get('unseen_doing', {}))
    print(f"  not drawn though he is there: {100*sum(p.get('unseen',0) for p in P)/T:.1f}% (longest {max(p.get('unseen_longest',0) for p in P):.1f} s; at " + ', '.join(f'{k} {v:.0f} s' for k, v in U.most_common(5)) + ')')
    S = [r['shots'] for r in R]; ns = sum(s['n'] for s in S)
    at = collections.Counter((round(a[0]), round(a[1])) for s in S for a in s['at'])
    print(f"  shots {ns}: struck {pc(sum(s['hit'] for s in S),ns)}%, spent {pc(sum(s['spent'] for s in S),ns)}%, stopped {pc(sum(s['stopped'] for s in S),ns)}%, of them on the way to him in plain sight {sum(s['seen'] for s in S)}: {at.most_common(6)}")
    M = collections.OrderedDict()
    for r in R:
        for m in r['moves']: M.setdefault(m['id'], []).append(m)
    print(f"  {'move':<16}{'made':>5}{'/min':>6}{'reached':>9}{'moved him':>10}{'came nearer':>12}{'nothing':>9}{'from':>6}{'share':>7}")
    for k, L in sorted(M.items(), key=lambda x: -len(x[1])):
        hit = [m for m in L if m['hit']]; mov = [m for m in L if not m['hit'] and m['moved']]
        near = [m for m in L if not m['hit'] and not m['moved'] and m.get('near', 0) > 1.0]
        no = len(L) - len(hit) - len(mov) - len(near)
        print(f"  {k:<16}{len(L):>5}{len(L)/T*60:>6.1f}{len(hit):>9}{len(mov):>10}{len(near):>12}{no:>9}{sum(m['d'] for m in L)/len(L):>6.1f}{100*max([m['took'] for m in L]):>6.0f}%")
    H = collections.Counter(x[1] for r in R for x in r['blows'] if x[1] != b)
    if H: print('  blows of his helpers:', dict(H))
    U = collections.Counter((x[2], x[3], x[4]) for r in R for x in r['blows'] if x[1] == b)
    if '-v' in sys.argv: print('  blows by (move, said, mark):', U.most_common(14))
