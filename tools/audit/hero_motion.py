#!/usr/bin/env python3
"""Audit (art-heroes): how much each hero move moves, side 'toward': each frame put on a canvas by its anchor (feet), and the
largest share of the figure's pixels changed from the first frame (0..1), and the figure's widest reach from its feet (game px).
python3 tools/audit/hero_motion.py group..."""
import sys, os, json
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__))
import hero_frames as HF
NAMES = {0: 'stand', 2: 'run', 14: 'attack', 19: 'attack 2', 20: 'heavy', 39: 'leap/dodge', 40: 'roll', 41: 'hold', 43: 'release', 44: 'whirl', 45: 'land', 46: 'reel', 47: 'lurch', 56: 'change', 57: 'fall'}
def lists_of(g, sidename='toward'):
    d = json.load(open(os.path.join(HF.D, g + '.json')))
    keys = d['keys']; key = None; ki = -1
    for n, k in enumerate(keys):
        if k['place'] == 'dungeon' and (key is None or (key['vet'] and not k['vet'])): key, ki = k, n
    side = HF.SIDES.index(sidename)
    L = [[None] * int(n) for n in key['lens'][side]]
    at = key['at']
    for i in range(0, len(at), 4):
        if at[i] == side: L[at[i + 1]][at[i + 2]] = ('f', at[i + 3])
    for pi, pk in enumerate(d.get('packs', [])):
        pat = pk['at']
        for n in range(0, len(pat), 5):
            if pat[n] == ki and pat[n + 1] == side: L[pat[n + 2]][pat[n + 3]] = ('p', pi, pat[n + 4])
    return d, L
def canvas(d, ref):
    if ref[0] == 'f':
        f = d['frames'][ref[1]]; p = d['parts'][f[5]]; im = HF.sheet(d['sheets'][f[0]]).crop((f[1], f[2], f[1] + f[3], f[2] + f[4]))
    else:
        pk = d['packs'][ref[1]]; f = pk['frames'][ref[2]]; p = d['parts'][f[4]]; im = HF.sheet(pk['sheet']).crop((f[0], f[1], f[0] + f[2], f[1] + f[3]))
    c = Image.new('RGBA', (400, 300)); c.alpha_composite(im, (200 - int(p['ax'] * 2), 250 - int(p['ay'] * 2)))
    return np.array(c)
for g in sys.argv[1:]:
    d, L = lists_of(g)
    for li, refs in enumerate(L):
        if not refs or li not in NAMES: continue
        A = [canvas(d, r) for r in refs if r]
        a0 = A[0]; m0 = a0[:, :, 3] > 0
        best = 0.0
        reach = 0
        for a in A:
            m = a[:, :, 3] > 0
            diff = (np.abs(a.astype(int) - a0.astype(int)).sum(axis=2) > 40) & (m | m0)
            best = max(best, diff.sum() / max(1, m0.sum()))
            ys, xs = np.nonzero(m)
            if len(xs): reach = max(reach, int(max(abs(xs - 200).max(), (250 - ys).max()) / 2))
        print(f'{g}\t{NAMES[li]}\t{len(refs)}\t{best:.2f}\t{reach}')
