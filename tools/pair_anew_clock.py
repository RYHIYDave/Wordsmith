#!/usr/bin/env python3
# The table of a filmed fight (check_pair_anew.gd, --what=fight): python3 tools/pair_anew_clock.py <log>: a move a line: how often, seconds from
# its start to its blow, seconds from its start to its end, seconds until the same one's next move begins; and the order they came in.
import re, sys
R = [(m[1], m[2], float(m[3]), float(m[4]), float(m[5])) for m in (re.match(r'PAIRACT (\S+) (\S+) (\S+) (\S+) (\S+)', l) for l in open(sys.argv[1], errors='replace')) if m]
mid = lambda a: sorted(a)[len(a) // 2] if a else float('nan')
for who in ('scraper', 'quill'):
    r = sorted((x for x in R if x[0] == who), key=lambda x: x[2])
    seen = {}
    for a, b in zip(r, r[1:] + [None]):
        d = seen.setdefault(a[1], {'n': 0, 'blow': [], 'long': [], 'gap': []})
        d['n'] += 1; d['long'].append(a[4] - a[2])
        if a[3] >= 0: d['blow'].append(a[3] - a[2])
        if b: d['gap'].append(b[2] - a[4])
    for k, d in seen.items():
        print(f"{who} {k}: {d['n']} times; to the blow {mid(d['blow']):.2f}; its length {mid(d['long']):.2f}; till its next begins {mid(d['gap']):.2f} (most {max(d['gap'] or [0]):.2f})")
    print(who, 'in order:', ' '.join(f"{x[1]}@{x[2]:.0f}" for x in r))
    t, best = 0, 1
    for a, b in zip(r, r[1:]):
        t = t + 1 if a[1] == b[1] else 0; best = max(best, t + 1)
    print(who, 'the same one running, at most:', best)
