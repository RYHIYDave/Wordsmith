# THE TINKERER'S MACHINES AT WORK, laid on a real floor by a script (no build in the game): one picture of a fight at a time, in the game's own dots.
#   the raw pictures: tools/tinkerer_machines_frames.ts; the hand of fire, soot, dust and slabs: tools/tinkerer_moves_fx.py; lightning: the attack kit's own (godot/assets/attacks/lightning)
import functools, json, math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from tinkerer_moves_fx import *
W, H = 633, 292
DUSTH = ['#d8d0d0', '#c0b6bc', '#a89ea8', '#8e8494', '#746a80', '#5c546c', '#463e58', '#8e8494'] + HEX[8:]
PAL_DUST = np.array([[0, 0, 0, 0]] + [[int(h[i:i + 2], 16) for i in (1, 3, 5)] + [ALPHA.get(n + 1, 255)] for n, h in enumerate(DUSTH)], np.uint8)
VOLT = ['#ffffff', '#fffcd0', '#fff060', '#c8b8ff', '#8a78f0', '#4c44b0', '#2a2468', '#ffffff']
PAL_VOLT = np.array([[0, 0, 0, 0]] + [[int(h[i:i + 2], 16) for i in (1, 3, 5)] + [255] for h in VOLT], np.uint8)
BOMB_FLIES = 12
FLOORS = os.path.join(ROOT, 'docs/audit/2026-12-24/tinkerer-machines/floors')  # (the phone's whole picture of three floors painted anew, nobody on them: --only=allplaces --part=still --placesanew=all)
ON = {'roller': ('floor11', (316, 140)), 'boxer': ('floor18', (332, 176)), 'hound': ('floor1', (316, 165))}
def ground(n): return Image.open(f'{FLOORS}/{n}.png').convert('RGB')
HERS = (-252, -13)  # (where she stands, in dots from the room's middle)
hexc = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
@functools.lru_cache(None)
def img(p): return Image.open(p).convert('RGBA')
@functools.lru_cache(None)
def sheet(n):
    if n == 'boom': return burst(46, 11, 22, 9, 5)
    if n == 'flash': return burst(22, 3, 22, 3, 3)
    if n == 'hit': return vialburst(11, 5)
    if n == 'great': return vialburst(16, 9)
    if n in ('hit*', 'great*'):  # (a blow in the air has no floor under it: what bursts up bursts down too, turned about)
        P, o = sheet(n[:-1]); r = []
        for q, u in P:
            up = q[:o[1]]; a = np.vstack([up, np.roll(up[::-1, ::-1], 2 * o[0] - q.shape[1], 1)]); r.append((a, u))
        return r, o
    if n == 'dust': return burst(26, 21, 22, 6, 4)
@functools.lru_cache(None)
def jet(dx, dy, k, seed): return muzzle(dx, dy, k, seed)
@functools.lru_cache(None)
def kit(pic):
    d = json.load(open(f'{A}/attacks/lightning.json'))['pics'][pic]; im = Image.open(f'{A}/attacks/lightning.png'); q = d['at']
    return [Image.fromarray(PAL_VOLT[np.minimum(8, np.asarray(im.crop((q[i], q[i + 1], q[i] + d['w'], q[i + 1] + d['h']))) // 25)], 'RGBA') for i in range(0, len(q), 2)], (d['ax'], d['ay'])
@functools.lru_cache(None)
def stream(dx, dy, i, n):
    """What the flat mouth breathes out, low over the floor: long torn tongues side by side, wide as the mouth at its root, soot where they end. (`i` of `n` pictures; it reaches out, licks, is cut off at its root)"""
    a0 = math.atan2(-dy, dx); L = 104 * math.hypot(dx, dy); w0 = 15 * (.45 + .55 * abs(dx) / (math.hypot(dx, dy) + 1e-6)); R = int(L * 1.35 + 24); X, Yd = np.meshgrid(np.arange(2 * R) - R + .5, np.arange(2 * R) - R + .5); Y = -Yd
    al, ac = X * math.cos(a0) + Y * math.sin(a0), -X * math.sin(a0) + Y * math.cos(a0); go = i * 15.0; a, b = two((al - go) / 17 + 90, ac / 7 + 60, 3), two((al - go * 1.3) / 8 + 90, ac / 4 + 60, 8); f = np.full(X.shape, -1.0); kk = np.zeros(X.shape)
    out = min(1, (i + 1) / 3); off = max(0, i - n) / 6.0
    for j, (side, q, long, wide) in enumerate(((0, .02, 1.0, .5), (-.62, -.07, .8, .36), (.62, .08, .86, .36), (-.3, -.03, .92, .34), (.35, .05, .7, .34))):
        l = L * long * out * (.9 + .16 * math.sin(i * 1.9 + j * 2.1)); s0 = (-math.sin(a0) * side * w0, math.cos(a0) * side * w0); g, k = tongue(X, Y, s0[0], s0[1], a0 + q, l, w0 * wide * 1.55, math.sin(i * 1.3 + j) * 5, (a - .5) * 13 + (b - .5) * 5); m = g > f; f[m] = g[m]; kk[m] = k[m]
    f = f - np.clip((b - .35) * kk * 1.5, 0, 1); 
    if off: f = np.where(al < off * L * (.8 + a * .5), -1, f - off * b)
    p = crumbs(toned(f, np.clip(f, 0, 1) * .75 + (1 - kk) * .5 - .04, (.9, .66, .46, .28, .12)), 9)
    p[(p > 0) & (kk > .72) & (b > .56)] = 7; return p, (R, R)
def cool(img, at, r, k=1.0, c=(40, 190, 215)):
    n = near(img, at, r * 1.15, r * .6)
    if n is None: return
    a, Y, X, back = n; d = np.hypot((X - at[0]) / r, (Y - at[1]) / (r * .52)) + (noise(X / 13, Y / 7, 5) - .5) * .24
    for lim, f in ((1.0, .14), (.7, .16), (.4, .18)): a = np.where((d < lim)[..., None], a + (np.array(c) * (.25 + a / 255 * .9) - a * .3) * f * k, a)
    back(a)
def jag(d, a, b, seed, wide, cols):
    """One stroke of lightning from a to b, broken where it turns, a fork or two off it."""
    r = np.random.default_rng(seed); n = max(3, int(math.dist(a, b) / 15)); u = ((b[0] - a[0]), (b[1] - a[1])); L = math.hypot(*u) + 1e-6; q = (-u[1] / L, u[0] / L)
    P = [a] + [(a[0] + u[0] * (i + r.uniform(-.3, .3)) / n + q[0] * (o := r.uniform(-7, 7)), a[1] + u[1] * i / n + q[1] * o) for i in range(1, n)] + [b]; forks = []
    for i in range(1, len(P) - 1):
        if r.random() < .4: w = math.atan2(u[1], u[0]) + r.choice((-1, 1)) * r.uniform(.5, 1.0); l = r.uniform(9, 20); m = (P[i][0] + math.cos(w) * l * .5 + r.uniform(-3, 3), P[i][1] + math.sin(w) * l * .5); forks.append([P[i], m, (P[i][0] + math.cos(w) * l, P[i][1] + math.sin(w) * l)])
    for j, (c, w) in enumerate(zip(cols, (wide, wide - 2, max(1, wide - 4)))):
        for k in forks:
            if j < 2: d.line(k, fill=c, width=max(1, w - 2))
        d.line(P, fill=c, width=max(1, w))
def torn(im, pts, wide, seed):
    """The sheet a fist sweeps: `pts` its places, the oldest first; broad and bright at the fist, in rags behind."""
    if len(pts) < 3: return
    P = np.array(pts, float); L = np.hypot(*np.diff(P, axis=0).T); c = np.concatenate([[0], np.cumsum(L)])
    if c[-1] < 14: return
    n = max(8, int(c[-1] / 1.5)); q = np.linspace(0, c[-1], n); X, Y = np.interp(q, c, P[:, 0]), np.interp(q, c, P[:, 1]); x0, x1, y0, y1 = [int(v) for v in (max(0, X.min() - wide - 3), min(im.width, X.max() + wide + 3), max(0, Y.min() - wide - 3), min(im.height, Y.max() + wide + 3))]
    if x1 <= x0 or y1 <= y0: return
    GX, GY = np.meshgrid(np.arange(x0, x1) + .5, np.arange(y0, y1) + .5); best = np.full(GX.shape, 1e9); at = np.zeros(GX.shape); side = np.zeros(GX.shape)
    for i in range(n):
        d = np.hypot(GX - X[i], GY - Y[i]); m = d < best; best[m] = d[m]; at[m] = i / (n - 1); j = min(n - 1, i + 1); k = max(0, j - 1); tx, ty = X[j] - X[k], Y[j] - Y[k]; side[m] = ((GX - X[i]) * -ty + (GY - Y[i]) * tx)[m] / (math.hypot(tx, ty) + 1e-6)
    s = at * c[-1]; a, b = two(s / 16 + 30, side / 3.4 + 30, seed), two(s / 7 + 30, side / 2 + 30, seed + 5); f = 1 - np.abs(side + (a - .5) * 4) / np.maximum(wide * (.35 + .65 * at), .5); f[best > wide * 1.3] = -1
    on = crumbs(((f - (1 - at) * (.15 + b * .95)) > 0).astype(np.uint8), 9) > 0; o = np.zeros(GX.shape + (4,), np.uint8); t = at * .8 + f * .35 + (b - .5) * .3
    for lim, h in ((-9, '#0f5e80'), (.42, '#1c9cb8'), (.68, '#5fe4ea'), (.95, '#dcfffa')): o[on & (t > lim)] = hexc(h) + (255,)
    im.paste(Image.fromarray(o, 'RGBA'), (x0, y0), Image.fromarray(o, 'RGBA'))
def closer(s, dx, dy=0):
    """(for a still: her turrets set down so much nearer)"""
    for q in s.t['all']:
        for t in q['turrets']: t['at'] = [t['at'][0] + dx, t['at'][1] + dy]
    return s
class Show:
    """A fight on a floor. `raw`: where its pictures lie; `mid`: where the room's middle is on that floor's picture."""
    def __init__(s, raw, name, floor, mid, her=True, bare=False):
        s.raw, s.name, s.floor, s.mid, s.her = raw, name, floor.convert('RGB'), mid, her; s.bare = bare; s.only = None; s.t = json.load(open(f'{raw}/{name}.json')); s.all = {q['f']: q for q in s.t['all']}; s.n = s.t['n']; s.she = json.load(open(f'{raw}/she.json'))['foot'] if os.path.exists(f'{raw}/she.json') else (90, 130)
        s.warmed = [q for q in s.t['shots'] if q['by'] == 'bombs']
    def film(s):
        """Its pictures in order, the great blows held."""
        o = []
        for f in range(s.n + 1): o += [f] * (1 + s.t['hold'].count(f))
        return o
    def at(s, p, dy=0): return (s.mid[0] + p[0], s.mid[1] + p[1] - dy)
    def kick(s, f):
        x = y = 0
        for t, k in [(q['f'], 3.2) for q in s.t['blows'] if q.get('great')] + [(q['f'] + BOMB_FLIES, 2.6) for q in s.warmed]:
            d = f - t
            if 0 <= d < 6: e = k * (1 - d / 6); x += e * (1 if d % 2 else -1); y += e * .6 * (-1 if d % 2 else 1)
        return round(x), round(y)
    def frame(s, f):
        q = s.all[f]; im = s.floor.copy(); up = []
        # ---- light and marks on the floor
        for b in s.warmed:
            d = f - b['f'] - BOMB_FLIES
            if d >= 0:
                scorch(im, s.at(b['at']), 44, min(.8, .8 * (d + 1) / 3)); 
                if d < 12: warm(im, s.at(b['at']), 110 - d * 3, 1.25 * (1 - d / 12))
        for b in s.t['shots']:
            d = f - b['f']
            if b['by'] == 'bolts' and 0 <= d < 7 and b['at'][1] > -40: cool(im, s.at(b['at']), 62, 1.5 - d * .2, (170, 150, 255))
            if b['by'] == 'flames' and 0 <= d < b.get('n', 6) + 4 and s.only in (None, 'flames'):
                T = next(t for t in q['turrets'] if t['kind'] == 'flames'); m, w = T['mouth'], T['way']; p = (T['at'][0] + m[0] + w[0] * 55, T['at'][1] + w[1] * 55); warm(im, s.at(p), 88 + 6 * (d % 3), min(1.2, (b.get('n', 6) + 4 - d) * .3))
        for b in ([] if s.bare else s.t['blows']):
            d = f - b['f']
            if 0 <= d < 5: cool(im, s.at(b['floor']), 52 if b.get('great') else 30, (1.5 if b.get('great') else .9) * (1 - d / 5))
        # ---- shadows
        if s.only: q = {**q, 'turrets': [t for t in q['turrets'] if t['kind'] == s.only]}
        if s.bare: q = {**q, 'foes': [], 'golem': [9999, 9999]}
        g = q['golem']; low = min([(z['z'] if z else 0) for z in q['feet']] or [0]); wide = {'roller': 27, 'boxer': 17, 'hound': 36}[q['look']]
        shade(im, s.at((g[0], g[1])), wide - min(8, low * .3), (wide - min(8, low * .3)) * (.4 if q['look'] != 'hound' else .34), .5)
        for t in q['turrets']: shade(im, s.at(t['at']), 17, 7, .45)
        for e in q['foes']:
            if e['gone'] < .5: hi = e['floor'][1] - e['at'][1]; shade(im, s.at(e['floor']), max(6, 14 - hi * .06), max(3, 5.5 - hi * .03), .42)
        # ---- under what stands: the blasts' own ground
        for b in s.warmed:
            d = f - b['f'] - BOMB_FLIES
            if 0 <= d < 26: P, o = sheet('boom'); put(im, rgba2(P[min(21, int(d * .85) + 1)][1], PAL), o, s.at(b['at']))
        # ---- what stands, the furthest first
        L = [(g[1], 'g', None)] + [(t['at'][1], 't', t) for t in q['turrets']] + [(e['floor'][1] + (30 if e['foot'] and e['at'][1] > g[1] - 30 else 0), 'e', e) for e in q['foes']]
        if s.her: L.append((HERS[1], 's', None)); shade(im, s.at(HERS), 17, 7, .45)
        if s.bare: L = [v for v in L if v[1] == 't']
        else: L += [(g[1] - .05, 'w', w) for w in s.t['swings'] if w[0] <= f <= w[1] + 3]
        if not s.bare: L += [(g[1] - .1, 'b', b) for b in s.t['blows'] if 0 <= f - b['f'] < 5]
        for _, k, o in sorted(L, key=lambda v: v[0]):
            if k == 'g': put(im, img(f'{s.raw}/{s.name}/g{f}.png'), s.t['foot'], s.at(g))
            elif k == 't': put(im, img(f"{s.raw}/t_{o['id']}.png"), s.t['foot'], s.at(o['at'])); s.arc(im, o, f)
            elif k == 'w': s.sweep(im, o, f)
            elif k == 'b': d = f - o['f']; P, c = sheet('great*' if o.get('great') else 'hit*'); put(im, rgba2(P[d + 1][0], PAL_VIAL), (c[0], c[1] - (8 if o.get('great') else 4)), s.at(o['p']))
            elif k == 's': i = f if f < 26 else 26 + ((f - 26) // 2) % 60; put(im, img(f'{s.raw}/she_{i}.png'), s.she, s.at(HERS))
            else: s.foe(im, o, g)
        # ---- shots
        for b in s.t['shots']:
            d = f - b['f']; T = next((t for t in q['turrets'] if t['kind'] == b['by']), None)
            if T is None: continue
            D = ImageDraw.Draw(im); m = s.at((T['at'][0] + T['mouth'][0], T['at'][1] + T['mouth'][1])); w = T['way']
            if b['by'] == 'bombs':
                if 0 <= d < 9: P, o = jet(round(w[0], 1), round(w[1], 1), .5, 5); put(im, rgba2(P[min(10, d + 1)], PAL), o, m)
                if 0 <= d < BOMB_FLIES: k = d / BOMB_FLIES; e = s.at(b['at'], 6); put(im, img(f'{s.raw}/bomb_{d % 8}.png'), s.t['foot'], (m[0] + (e[0] - m[0]) * k, m[1] + (e[1] - m[1]) * k - 4 * 46 * k * (1 - k)))
                d -= BOMB_FLIES
                if 0 <= d < 26: P, o = sheet('boom'); put(im, rgba2(P[min(21, int(d * .85) + 1)][0], PAL), o, s.at(b['at']))
            elif b['by'] == 'bolts' and 0 <= d < 10:
                e = s.at(b['at'], 24 if b['at'][1] > -40 else 0)
                if d in (0, 1, 2, 4, 5): jag(D, m, e, b['f'] * 7 + d // 2, 6 if d < 3 else 4, [hexc('#8a78f0'), hexc('#fff060'), (255, 255, 255)])
                P, o = kit('burst0' if b['at'][1] > -40 else 'arc0'); i = d if d < len(P) else None
                if i is not None: put(im, P[i], o, s.at(b['at'], 6 if b['at'][1] > -40 else -16))
            elif b['by'] == 'flames':
                n = b.get('n', 6)
                if 0 <= d < n + 6: P, o = stream(round(w[0] / 1.155, 1), round(w[1] / 1.155, 1), d, n); put(im, rgba2(P, PAL), o, m)
        k = (0, 0) if s.bare else s.kick(f)
        if k != (0, 0): j = im.copy(); im.paste(j, k)
        return im
    def sweep(s, im, w, f):
        a, b, h = w; P = [s.all[k]['fists'][h] for k in range(max(0, math.ceil(a)), min(f, int(b)) + 1) if k in s.all][-7:]
        if len(P) < 3: return
        from scipy.interpolate import CubicSpline
        p = np.array(P); c = CubicSpline(np.arange(len(p)), p)(np.linspace(0, len(p) - 1, len(p) * 6)); c = c[int(len(c) * max(0, f - int(b)) / 4):]; torn(im, [s.at(v) for v in c], 8, 7)
    def arc(s, im, t, f):
        if t['kind'] == 'bolts' and t.get('horns') and f % 3: a, b = [s.at((t['at'][0] + h[0], t['at'][1] + h[1] + 2)) for h in t['horns']]; m = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + (-3, 3, 1)[f % 3]); D = ImageDraw.Draw(im); D.line([a, m, b], fill=hexc('#8a78f0'), width=3); D.line([a, m, b], fill=hexc('#fffcd0'), width=1)
    def foe(s, im, e, g):
        p, ft = foe(e['kind'], e['face'], e['list'], e['pic']); a = np.asarray(p).astype(float).copy()
        if e['lit']: m = np.arange(p.width) > p.width * .5; a[:, m, :3] += (np.array((150, 250, 250)) - a[:, m, :3]) * .5
        if e['gone']: k = e['gone']; a[..., :3] += (np.array((58, 54, 78)) - a[..., :3]) * (.35 + .3 * k); y, x = np.mgrid[0:p.height, 0:p.width]; a[..., 3] *= noise(x / 2.2, y / 1.6, e['id']) > k * 1.1 - .1
        p = Image.fromarray(a.astype('uint8'), 'RGBA')
        if e['turn'] or e['foot']:
            w = max(p.size) * 2 + 8; c = (ft[0], ft[1] - (4 if e['foot'] else 24)); o = Image.new('RGBA', (w, w)); o.paste(p, (w // 2 - c[0], w // 2 - c[1])); p = o.rotate(round(e['turn'] / 7.5) * 7.5, Image.NEAREST); ft = (w // 2, w // 2 + (0 if e['foot'] else 24))
        put(im, p, ft, s.at(e['at']))
