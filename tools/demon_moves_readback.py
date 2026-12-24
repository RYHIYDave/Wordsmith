# What the game handed out (tools/demon_moves_readback.gd) against what was painted: every dot's colour, how solid it is, and where the foot is.   python3 tools/demon_moves_readback.py <scratch> <the gd's out dir>
import sys, os, json, gzip, base64
import numpy as np
from concurrent.futures import ProcessPoolExecutor
S, O = sys.argv[1:3]; T = json.load(open(f'{S}/lists.json')); INKS = json.load(open('godot/assets/heroes/demon-anew.json'))['inks']['low']; LIST = np.array([[int(c[i:i + 2], 16) for i in (0, 2, 4, 6)] for c in INKS], np.uint8)
def one(g):
    war = 'warlock' in g; d_ = 'w' + g[19:] if war else 'd'; raw = [{(p['list'], p['i']): p for m in ('', '-more') if os.path.exists(f'{S}/{d_}/{s}{m}.json.gz') for p in json.loads(gzip.open(f'{S}/{d_}/{s}{m}.json.gz').read())} for s in range(8)]
    said = json.load(open(f'{O}/{g}.json')); B = np.memmap(f'{O}/{g}.bin', np.uint8, 'r'); bad = 0
    for pl, s, n, i, w, h, ax, ay, sc, fm, at in said:
        s, i, w, h, at = int(s), int(i), int(w), int(h), int(at); p = raw[s][(n, i if war else T[n]['shown'][i])]; a = np.frombuffer(base64.b64decode(p['d']), np.uint8).reshape(p['h'], p['w'], 4)
        ch = 4 if war else 2; d = np.asarray(B[at:at + w * h * ch]).reshape(h, w, ch)
        if not war: c = LIST[d[..., 0]].copy(); c[..., 3] = d[..., 1]; d = c
        dx, dy = int(ax) - p['ax'], int(ay) - p['ay']; want = np.zeros((h, w, 4), np.uint8); want[dy:dy + p['h'], dx:dx + p['w']] = a
        on = want[..., 3] > 0; ok = sc == 1 and (d[..., 3] == want[..., 3]).all() and (d[on] == want[on]).all(); bad += not ok
    return g, len(said), bad
with ProcessPoolExecutor(4) as X: R = list(X.map(one, ['demon_moves', 'demon_moves_big', 'demon_moves_walk', 'demon_moves_warlock'] + ['demon_moves_warlock-' + b for b in ['ledgerofdebts', 'restlesstome', 'burningverse', 'hornbook', 'pennydreadful', 'bloodstainedprimer']]))
for g, n, b in R: print(g, n, 'pictures,', b, 'wrong')
print(f'READ BACK {sum(r[1] for r in R)} pictures, {sum(r[2] for r in R)} wrong')
