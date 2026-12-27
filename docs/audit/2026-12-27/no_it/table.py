#!/usr/bin/env python3
"""BEFORE | AFTER, every changed line. python3 table.py <old root> <new root> > table.txt. Last lines: how many, and those longer than they were by more than a fifth."""
import subprocess, sys, os
H = os.path.dirname(os.path.abspath(__file__))
def rows(root):
    out, n = {}, {}
    for l in subprocess.run([sys.executable, H + '/no_it.py', root, '--all'], capture_output=True, text=True).stdout.split('\n'):
        if ' | ' in l:
            w, s = l.split(' | ', 1); n[w] = n.get(w, 0) + 1; out[(w, n[w])] = s
    return out
a, b = rows(sys.argv[1]), rows(sys.argv[2])
seen, long_ = {}, []
for k in a:
    if k in b and a[k] != b[k] and not k[0].startswith('main.gd') and (a[k], b[k]) not in seen:
        seen[(a[k], b[k])] = k[0]
for (x, y), w in seen.items():
    print(f'{w} | {x} | {y}')
    if len(y) > len(x) * 1.2 + 0.5: long_.append((w, x, y))
print(f'CHANGED {len(seen)} different lines; longer by more than a fifth: {len(long_)}')
for w, x, y in long_: print(f'LONGER {len(x)} > {len(y)} {w} | {y}')
