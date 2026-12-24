#!/usr/bin/env python3
"""Floor 17: the shadows that waltz on the coloured walls though nobody dances there: three couples, each its own dance, 24 pictures each; packed as
every *.solid is ('SOLD', head, one sheet, a byte a dot): godot/assets/masque_anew/couples.solid.   masque_couples.py [look.png]"""
import gzip, io, json, math, struct, sys
import numpy as np
from PIL import Image
N, W, H, FOOT = 24, 92, 96, 94            # a picture; the row the feet stand on; 32 dots a tile across, 39.2 a unit up
X, Z = np.meshgrid((np.arange(W) + .5 - W / 2) / 32, (FOOT - np.arange(H) - .5) / 39.2)
def cap(a, b, ra, rb):
    ux, uz = b[0] - a[0], b[1] - a[1]; t = np.clip(((X - a[0]) * ux + (Z - a[1]) * uz) / (ux * ux + uz * uz + 1e-9), 0, 1)
    return np.hypot(X - a[0] - ux * t, Z - a[1] - uz * t) - (ra + (rb - ra) * t)
def arm(s, h, r=.05):                     # bent a little downward at the elbow
    m = ((s[0] + h[0]) / 2, (s[1] + h[1]) / 2 - .1); return np.minimum(cap(s, m, r + .012, r), cap(m, h, r, r * .7))
def man(x, turn, step=0., bow=0., hands=()):
    """turn: -1 to 1 how far he is seen from the side, and which"""
    hip = (x - bow * .12 * turn, .98); neck = (hip[0] + bow * .42 * turn, 1.62 - abs(bow) * .3); head = (neck[0] + .05 * turn + bow * .1 * turn, neck[1] + .2 - abs(bow) * .04)
    wide = .13 + .07 * (1 - abs(turn))
    d = np.minimum(cap((hip[0] - .05, .95), (x - .07 - step * .2, .05), .085, .05), cap((hip[0] + .05, .95), (x + .07 + step * .2, .05), .085, .05))
    d = np.minimum(d, cap(hip, (neck[0], neck[1] - .1), wide * .8, wide))
    d = np.minimum(d, cap((hip[0] - .03 * turn, 1.0), (hip[0] - (.2 + .12 * abs(step)) * turn, .5), wide * .85, .04))          # the coat's tails
    d = np.minimum(d, np.minimum(cap(neck, head, .055, .06), np.hypot((X - head[0]) / .095, (Z - head[1]) / .125) * .1 - .1))
    d = np.minimum(d, cap((head[0] + .06 * turn, head[1] - .01), (head[0] + .2 * turn, head[1] - .06), .035, .008))             # a mask's long nose
    d = np.minimum(d, cap((head[0] - .08 * turn, head[1] + .02), (head[0] - .16 * turn, head[1] - .14), .035, .015))            # his hair, tied
    for h in hands: d = np.minimum(d, arm((neck[0], neck[1] - .08), h))
    return d, neck
def lady(x, turn, sway=0., lean=0., dip=0., hands=()):
    waist = (x + lean * .1, 1.08 - dip); neck = (waist[0] + lean * .42, waist[1] + .47 - abs(lean) * .22); head = (neck[0] + lean * .16, neck[1] + .19 - abs(lean) * .08)
    t = np.clip((waist[1] - Z) / waist[1], 0, 1); half = .085 + .36 * np.sin(t * 1.5) ** .75; mid = waist[0] * (1 - t) + (x + sway * .16) * t
    hem = .04 + .02 * np.sin(X * 22 + sway * 4)
    d = np.maximum(np.abs(X - mid) - half, np.maximum(Z - waist[1], hem - Z)) * .8
    d = np.minimum(d, cap(waist, (neck[0], neck[1] - .12), .08, .115)); d = np.minimum(d, cap(neck, head, .035, .04))
    d = np.minimum(d, np.hypot((X - head[0]) / .085, (Z - head[1]) / .11) * .09 - .09)
    d = np.minimum(d, np.hypot((X - head[0] + .05 * turn) / .1, (Z - head[1] - .14) / .12) * .1 - .1)                           # hair piled up, a plume in it
    d = np.minimum(d, cap((head[0] - .04 * turn, head[1] + .22), (head[0] - .2 * turn, head[1] + .33), .03, .012))
    for h in hands: d = np.minimum(d, arm((neck[0], neck[1] - .07), h, .04))
    return d, neck
def waltz(i):                             # round and round, always turning
    a = 2 * math.pi * i / N; c, s = math.cos(a), math.sin(a); up = .035 * abs(math.sin(1.5 * a)); g = .25
    held = (.52 * -s * .9, 1.52); back = (-g * c * .3, 1.35)
    m, _ = man(g * c, -c, math.sin(3 * a) * .5, 0, (held, back)); l, _ = lady(-g * c, c, math.sin(a) * .9, .12 * -c, 0, (held, (g * c * .4, 1.52)))
    return np.minimum(m, l), up
def dip(i):                               # he lays her back over his arm, slowly, and lifts her again
    k = .5 - .5 * math.cos(2 * math.pi * i / N); k = k * k * (3 - 2 * k)
    m, _ = man(-.2, 1, .55 * k, .75 * k, ((.18 + .2 * k, 1.3 - .3 * k), (.16, 1.15 - .1 * k)))
    l, n = lady(.2, -1, -.5 * k, .1 + 1.15 * k, .12 * k, ((-.12, 1.5 - .15 * k), (.5 + .55 * k, 1.35 - .5 * k)))
    return np.minimum(m, l), 0
def part(i):                              # apart to arm's length, she turns under his hand, together again
    k = .5 - .5 * math.cos(2 * math.pi * i / N); g = .24 + .5 * k; hand = (.0, 1.42 + .55 * math.sin(math.pi * k) ** 2 + .1 * k); sp = math.sin(4 * math.pi * i / N) * k
    m, _ = man(-g, 1, -.4 * k, .28 * k, (hand, (-g + .28 - .5 * k, 1.12))); l, _ = lady(g, -1 if sp >= 0 else 1, 1.4 * sp, .1 * k, 0, (hand, (g - .25 + .62 * k, 1.05 + .1 * k)))
    return np.minimum(m, l), 0
S = np.zeros((H * 3, W * N), np.uint8)
for r, f in enumerate((waltz, dip, part)):
    for i in range(N):
        d, up = f(i); a = (d < .004).astype(np.uint8) * 255; u = round(up * 39.2)
        S[r * H:(r + 1) * H, i * W:(i + 1) * W] = np.roll(a, -u, 0) if u else a
pic = io.BytesIO(); Image.fromarray(S).convert('RGB').save(pic, 'WEBP', lossless=True, quality=100, method=6); pic = pic.getvalue()
raw = json.dumps({'sheet': [0, len(pic)], 'n': N, 'w': W, 'h': H, 'foot': FOOT}, separators=(',', ':')).encode(); head = gzip.compress(raw, 9)
if len(sys.argv) > 1: Image.fromarray(255 - S[:, :W * 12]).save(sys.argv[1])
import os; os.makedirs('godot/assets/masque_anew', exist_ok=True)
open('godot/assets/masque_anew/couples.solid', 'wb').write(b'SOLD' + struct.pack('<II', len(head), len(raw)) + head + pic); print('couples', S.shape[1], 'x', S.shape[0], len(pic), 'bytes')
