"""NOTHING ELSE CHANGED: every picture of a figure before and after, dot for dot. python3 check_same.py <assets before> <assets after> <figure> ...
   Says: are the lists, sizes and anchors the same; is the flat outline the same in every picture; of the dots that changed, how many had been the ink or a seam's dark (under 60 of 255)."""
import json, multiprocessing as mp, os, sys
import numpy as np
sys.path[:0] = [os.path.dirname(os.path.abspath(__file__))]
import figures as G


def one(a):
    b0, b1, n = a
    def F(root): G.A = os.path.abspath(root); return G.F(n)
    A = F(b0); [A.sheet(i) for i in range(len(A.j['sheets']))]; B = F(b1); [B.sheet(i) for i in range(len(B.j['sheets']))]
    same = [A.j.get(k) == B.j.get(k) for k in ('lens',)] + [set(A.map) == set(B.map)]
    seen, shape, anchor, dots, ch, dark, light = {}, 0, 0, 0, 0, 0, []
    for key in A.map:
        if key not in B.map: continue
        p = (A.map[key], B.map[key])
        if p in seen: continue
        seen[p] = 1; x, y = A.pic(key), B.pic(key)
        fa, fb = A.j['frames'][p[0]], B.j['frames'][p[1]]
        if len(fa) > 5: anchor += {k: v for k, v in A.j['parts'][fa[5]].items() if k in ('ax', 'ay', 'w', 'h', 'density')} != {k: v for k, v in B.j['parts'][fb[5]].items() if k in ('ax', 'ay', 'w', 'h', 'density')}
        if x.shape != y.shape or ((x[..., 3] > 0) != (y[..., 3] > 0)).any(): shape += 1; continue
        d = (x != y).any(-1) & (x[..., 3] > 0); L = x[d].astype(float) @ [0.3, 0.59, 0.11, 0]
        dots += int((x[..., 3] > 0).sum()); ch += int(d.sum()); dark += int((L < 60).sum())
    kb = lambda r: sum(os.path.getsize(f'{r}/{os.path.dirname(n)}/{s}') for s in G.json.load(open(f'{r}/{n}.json'))['sheets']) / 1024
    return f"{n:34s} lists {'same' if all(same) else 'DIFFER'}; {len(seen)} pictures: outline differs in {shape}, anchor in {anchor}; {100 * ch / max(1, dots):.1f} of 100 dots changed, {100 * dark / max(1, ch):.1f} of 100 of them had been dark; sheets {len(A.j['sheets'])} -> {len(B.j['sheets'])}, {kb(b0):.0f} -> {kb(b1):.0f} KB"


if __name__ == '__main__':
    a, b, *N = sys.argv[1:]
    with mp.Pool(4) as p:
        for l in p.imap(one, [(a, b, n) for n in N]): print(l, flush=True)
