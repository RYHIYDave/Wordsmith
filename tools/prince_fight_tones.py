#!/usr/bin/env python3
"""HOW MUCH OF WHICH RED IS IN HIS CLOAK, beside his drawn page (HELPERS 38.1: the page is counted, not remembered).
   python3 tools/prince_fight_tones.py [<page 1> <page 2>]      his pictures as the game colours them (godot/scripts/prince_fight_show.gd OWN: `tone_of` here says the same sum), and the page's"""
import json, sys
import numpy as np
from PIL import Image
D = 'godot/assets/monsters/'
NAMES = 'wine-black wine deep-red scarlet orange gold'.split()
def tone_of(tone, far, heat, live, hem, cold=0.0):
    """the place in EMBER of a dot of his cloak: its baked tone 0 to 6, how far from his shoulders 0 to 1, how hot he burns, its ember's own noise, whether it is the hem"""
    hot = np.maximum(heat, 0.0)
    t = 0.62 + tone * 0.58 + far * 0.35 + hot * (0.10 + 0.34 * tone) + (live > 0.91 - 0.12 * hot) * 0.6 + hem * 1.5
    return np.clip(np.floor(np.minimum(t, np.where(hem, 6.4, 5.45)) + 0.5), 0, 9).astype(int)
def table(j, sheets, L, lists, heat, sides=range(8)):
    rng = np.random.default_rng(3); h = np.zeros(10)
    for k in range(0, len(j['at']), 4):
        s, l, i, f = j['at'][k:k + 4]
        if L[l] not in lists or s not in sides or i % 3: continue
        n, x, y, w, hh, p = j['frames'][f]; a = sheets[n][y:y + hh, x:x + w].astype(int); q = j['parts'][p]
        ys, xs = np.nonzero((a >= 158) & (a < 249)); kind = (a[ys, xs] - 158) // 7; m = kind == 0; ys, xs = ys[m], xs[m]; tone = (a[ys, xs] - 158) % 7
        far = np.clip((np.hypot(xs - q['ax'] * 2, (ys - q['ay'] * 2 + 86) * 1.06) - 10) / 96, 0, 1)
        below = np.array([ys + 4 >= hh, a[np.minimum(ys + 4, hh - 1), xs] == 0]).any(0) & (far > 0.55)
        h += np.bincount(tone_of(tone, far, heat, rng.random(len(xs)), below), minlength=10)
    h = h[:10] / h.sum() * 100; return [h[0] + h[1], h[2], h[3], h[4], h[5], h[6:].sum()]
def page(P, b):
    R = np.array([[int(h[i:i + 2], 16) for i in (0, 2, 4)] for h in ('420a20', '760f20', 'ac1a1e', 'd8321e', 'f45c26', 'ffa648')])
    a = np.asarray(P.crop(b)).reshape(-1, 3).astype(int); d = np.abs(a[:, None] - R[None]).max(2); k = d.argmin(1)[d.min(1) <= 14]; return np.bincount(k, minlength=6) / len(k) * 100
j = json.load(open(D + 'prince_fight.json')); sheets = [np.asarray(Image.open(D + s)) for s in j['sheets']]; L = [l['name'] for l in json.load(open(D + 'prince_fight_lists.json'))['prince_fight']['lists']]
print(f"{'':34s}" + ''.join(f'{n:>11s}' for n in NAMES))
row = lambda t, v: print(f'{t:34s}' + ''.join(f'{x:10.0f}%' for x in v))
PG = [Image.open(p).convert('RGB') for p in sys.argv[1:3]]
for t, lists, heat, pg in [('stands, walks', ['idle', 'walk'], 0.0, (0, (606, 126, 1196, 525))), ('one, two, three', ['three'], 0.12, (0, (8, 638, 1198, 1037))), ('the six', ['idle'], 0.0, (0, (606, 1661, 1196, 2060))), ('the bow, the hand, the mask', ['bow', 'offer', 'give'], 0.0, (0, (8, 1149, 598, 1549))),
                           ('THE DANCE', ['pair'], 1.0, (0, (606, 1149, 1196, 1549))), ('the whirl of the six', ['whirl'], 0.85, (0, (8, 1661, 598, 2060))), ('the turn, large', ['whirl'], 1.0, (0, (1204, 126, 1794, 525)))]:
    row(t + ', the game', table(j, sheets, L, lists, heat))
    if PG: row('   the page', page(PG[pg[0]], pg[1]))
