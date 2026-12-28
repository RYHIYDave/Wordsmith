"""THE BARREL'S EXPLOSION AT ITS TRUE SIZE: painted for 2.5, 3.5 and 5 metres round (his words, 27 Dec 2026: “I want the barrel for the cannoneer to have a larger radius to start with”),
in the powder's own dots (heroes6_cannoneer_fx.py), never one picture blown up: the great fire in the middle, the barrel's pieces flung out to the edge, and round it, out to the ring,
smaller fires that break out a moment after it. Laid beside his other things: assets/heroes/cannoneer_anew-burst_barrel_<1 to 3>.png, their places in cannoneer_anew-things.json.
    python3 tools/heroes6_cannoneer_barrel_blasts.py [--see=<out.png>]      (heroes6_cannoneer_bake.py lays his things anew without them: run this after it)"""
import json, math, os, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from heroes6_cannoneer_fx import PAL, burst
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'godot/assets/heroes'); J = f'{OUT}/cannoneer_anew-things.json'
AT = [0, 1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 18, 21, 24, 27]
# metres round -> its dots, how many fires round the middle, how large each, how far out they stand (of the whole)
SIZES = {1: (2.5, 9, 34, .74), 2: (3.5, 12, 44, .77), 3: (5.0, 16, 62, .79)}
# (a fire so wide has a second ring of them between: how many, how large, how far out)
BETWEEN = {3: (9, 52, .5)}
def lay(canvas, org, a, o, x, y):
    X, Y = int(round(org[0] + x - o[0])), int(round(org[1] + y - o[1])); h, w = a.shape; H, W = canvas.shape
    x0, y0, x1, y1 = max(0, X), max(0, Y), min(W, X + w), min(H, Y + h)
    p = a[y0 - Y:y1 - Y, x0 - X:x1 - X]; c = canvas[y0:y1, x0:x1]; c[p > 0] = p[p > 0]
def blast(m, many, small, out, between=None):
    R = m * 45.25; rnd = np.random.default_rng(int(m * 10)); mid, mo = burst(R, 8, 28, int(9 + m * 3), int(6 + m * 1.6), 1.25, 1.2, wreck=True)
    fires = []
    for many, small, out, late in [(many, small, out, 2)] + ([(*between, 1)] if between else []):
        for i in range(many):
            a = (i + rnd.uniform(-.25, .25)) / many * 2 * math.pi; d = R * out * rnd.uniform(.9, 1.06); p, o = burst(small * rnd.uniform(.85, 1.15), 20 + i + late * 40, 28, 0, 4, 1.5, .8)
            fires.append((math.sin(a) * d * .5, math.cos(a) * d, late + int(rnd.integers(0, 2)), p, o))
    H, W = mid[0][0].shape; mx, my = int(R * .4 + 60), 60; org = (mo[0] + mx, mo[1] + my); pics = []
    for f in AT:
        over, under = np.zeros((H + 2 * my, W + 2 * mx), np.uint8), np.zeros((H + 2 * my, W + 2 * mx), np.uint8)
        for y, x, late, p, o in sorted(fires, key=lambda q: q[0]):
            if y < 0 and 0 <= f - late < len(p): lay(over, org, p[f - late][0], o, x, y)
        for y, x, late, p, o in fires:
            if 0 <= f - late < len(p): lay(under, org, p[f - late][1], o, x, y)
        if f < len(mid): lay(over, org, mid[f][0], mo, 0, 0); lay(under, org, mid[f][1], mo, 0, 0)
        for y, x, late, p, o in sorted(fires, key=lambda q: q[0]):
            if y >= 0 and 0 <= f - late < len(p): lay(over, org, p[f - late][0], o, x, y)
        pics.append((over, under))
    return pics, org
D = json.load(open(J)); inks = {c.lower(): i for i, c in enumerate(D['inks'])}; to = np.zeros(256, np.uint8)
for i, c in enumerate(PAL):
    if i: to[i] = inks['#%02x%02x%02x%02x' % tuple(int(v) for v in c)]
D['packs'] = [p for p in D['packs'] if not p['name'].startswith('burst_barrel')]
base = min([D['names'][n] for n in D['names'] if n.startswith('burst_barrel')] or [len(D['names'])]); D['names'] = {n: i for n, i in D['names'].items() if i < base}; D['lists'] = {n: l for n, l in D['lists'].items() if n in D['names']}
L = D['keys'][0]['lens'][0]; del L[base:]
seen = {(p['w'], p['h'], p['ax'], p['ay']): i for i, p in enumerate(D['parts'])}; see = []
for k, (m, *how) in SIZES.items():
    pics, org = blast(m, *how, BETWEEN.get(k)); cuts = []
    for li in range(2):
        nm = f'burst_barrel_{k}' + ('_floor' if li else ''); D['names'][nm] = len(L); L.append(len(AT))
        D['lists'][nm] = {'at': D['names'][nm], 'n': len(AT), 'fps': 0, 'times': [round(i / 30, 3) for i in AT] + [round((AT[-1] + 3) / 30, 3)]}
        for fi, pic in enumerate(pics):
            a = pic[li]; ys, xs = np.where(a > 0)
            c, x, y = (np.zeros((1, 1), np.uint8), 0, 0) if not len(ys) else (a[ys.min():ys.max() + 1, xs.min():xs.max() + 1], int(xs.min() - org[0]), int(ys.min() - org[1])); cuts.append((D['names'][nm], fi, c, x, y))
    W = 2048; x = y = row = 0; place = {}
    for n in sorted(range(len(cuts)), key=lambda n: -cuts[n][2].shape[0]):
        h, w = cuts[n][2].shape
        if x + w > W: x = 0; y += row; row = 0
        place[n] = (x, y); x += w; row = max(row, h)
    H = y + row; assert H <= 4096, H; sheet = np.zeros((H, W), np.uint8); frames, at = [], []
    for n, (li, fi, c, ox, oy) in enumerate(cuts):
        h, w = c.shape; px, py = place[n]; sheet[py:py + h, px:px + w] = to[c]; q = (w / 2, h / 2, -ox / 2, -oy / 2)
        if q not in seen: seen[q] = len(D['parts']); D['parts'].append(dict(w=q[0], h=q[1], ax=q[2], ay=q[3], density=2))
        at += [0, 0, li, fi, len(frames)]; frames.append([px, py, w, h, seen[q]])
    f = f'cannoneer_anew-burst_barrel_{k}.png'; Image.fromarray(sheet, 'L').save(f'{OUT}/{f}', optimize=True); D['packs'].append(dict(name=f'burst_barrel_{k}', sheet=f, frames=frames, at=at))
    wide = [max(abs(ox), abs(ox + c.shape[1])) for li, fi, c, ox, oy in cuts[:15]]; fire = max(int(np.abs(np.where((p[0] > 0) & (p[0] < 7))[1] - org[0]).max(initial=0)) for p in pics)
    print(f'{m} m = {m * 45.25:.0f} dots: fire out to {fire}, pieces to {max(wide)}; sheet {W} x {H}, {os.path.getsize(f"{OUT}/{f}") // 1024} KB'); see.append((pics, org, m))
json.dump(D, open(J, 'w'), separators=(',', ':'))
for a in sys.argv[1:]:
    if a.startswith('--see='):
        o = Image.new('RGBA', (1900, 1500), (58, 60, 92, 255)); y = 0
        for pics, org, m in see:
            for n, i in enumerate((1, 3, 6, 9)):
                for li in (1, 0): im = Image.fromarray(PAL[pics[i][li]], 'RGBA'); cx = 240 + n * 470; im = im.crop((org[0] - 235, org[1] - 330, org[0] + 235, org[1] + 170)); o.alpha_composite(im, (cx - 235, y))
                from PIL import ImageDraw; r = m * 45.25; ImageDraw.Draw(o).ellipse([cx - r, y + 330 - r / 2, cx + r, y + 330 + r / 2], outline='#7af4ff')
            y += 500
        o.save(a[6:])
