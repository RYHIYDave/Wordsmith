# WHERE TWO OF THE FOUR MEET, PAINTED (attack_materials.gd MEET; MATERIALS.md 2): each a third thing, never one laid over the other. One byte a dot, which tone of eight, as fire_paint.py.
#   emberfork  fire and lightning: the fork burns on: its line stays as a thread of flame, small tongues stand along it, and it goes out from its ends
#   greenfire  fire and venom: a flame that creeps low along the floor, bubbles in it; no pillar
#   ringice    ice and lightning: splinters with the spark inside them; it jumps from point to point
#   sickice    ice and venom: splinters sick in their hearts; they weep from their points and what drips stands in spots
#   spitfork   lightning and venom: drops hanging in an arc, the fork goes from one to the next, and each it touches spits
#   python3 tools/meets_paint.py [names] [preview dir]
import sys
import numpy as np
from PIL import Image
from paint_kit import HERE, noise, clean, lay, burn_map
from materials_paint import room, over, splinters, bolt, struck, rope, lies
from words_paint import Can

LIFE = [('grow', 0.55), ('grow', 1.1), ('stand',), ('stand',), ('stand',), ('stand',), ('crack', 0), ('crack', 1), ('break', 0.35), ('break', 0.8)]
SPIKES = [[(0, 0, 1.45, 24, 3.4)], [(-3, 0, 1.8, 20, 3), (4, -1, 1.1, 13, 2.6)], [(1, 0, 1.6, 17, 3.6), (-5, -1, 2.3, 11, 2.4)], [(0, 0, 1.2, 27, 3)]]
BURSTS = [[(-19, 1, 1.86, 23, 3.8), (4, -3, 1.42, 15, 3.4), (20, 0, 1.2, 27, 3.8)], [(-22, 0, 1.75, 18, 3.4), (-5, -4, 1.95, 13, 3), (17, 1, 1.12, 25, 4)]]
def tongue(c, x, y, tall, wide, lean, ph, tones):
    """A small flame: a hooked taper, its heart brighter."""
    for k, t in enumerate(tones):
        n = np.linspace(0, 1, 6); q = 1 - 0.32 * k; c.taper([(x + lean * tall * v ** 1.5 * q + np.sin(v * 4 + ph) * wide * 0.5 * v, y + tall * v * q) for v in n], np.sin(np.pi * np.minimum(1, 0.32 + n * 0.68)) * wide * q, t)
def thread(q, forks, w, h, ax, ay, i, n, tall, seed):
    """One picture of a fork that burns on: i of n."""
    X, Y = room(w, h, ax, ay); t = i / (n - 1); N = noise(w, h, 9, 8, seed, 1)
    if i < 2: return clean(struck(X, Y, forks, (1.15, 1.1)[i], ((1, 1, 2, 3), (1, 2, 3, 4))[i]), 3)
    # (gone from its ends and here and there; what is left glows and small tongues stand on it)
    p = struck(X, Y, forks, 1.15 - 0.35 * t, (2, 3, 4, 5) if t < 0.45 else (4, 5, 6, 7), 0.12 + 0.75 * max(0, t - 0.2), N); c = Can(w, h, ax, ay); c.im = Image.fromarray(p.astype(np.uint8)); from PIL import ImageDraw; c.d = ImageDraw.Draw(c.im); r = np.random.default_rng(seed)
    for pts, k in forks:
        if k < 0.5: continue
        for j in range(2, len(pts) - 1, 4 if k == 1 else 6):
            x, y = pts[j]; g = r.uniform(0.6, 1.1) * k * np.clip((t - 0.05) * 5, 0, 1) * np.clip((1.02 - t) * 2.2, 0, 1)
            if g > 0.15 and N[int(np.clip(ay - y, 0, h - 1)), int(np.clip(x + ax, 0, w - 1))] > 0.55 * t: tongue(c, x, y - 1, tall * g, 2.6 * g + 0.6, r.uniform(-0.3, 0.3), r.uniform(0, 6) + i * 0.9, (5, 4, 3) if t < 0.6 else (6, 5))
    return c.out(3)
def emberfork():
    P = {}
    for k in range(4):
        w, h, ax, ay = 56, 46, 28, 38; q = np.random.default_rng(300 + k); f = bolt(q, (-17, 2), (17, 5), 0.24, 1); P[f'arc{k}'] = ([thread(q, f, w, h, ax, ay, i, 13, 15, 310 + k) for i in range(13)], ax, ay, 0)
    for k in range(2):
        w, h, ax, ay = 132, 84, 66, 60; q = np.random.default_rng(320 + k); f = []
        # (one line along the blow, bent, with two or three short arms: no star, no legs)
        f += bolt(q, (-52, 4 + 5 * k), (54, 13 - 6 * k), 0.13, 2); f += bolt(q, (-8, 8), (22, 30), 0.18, 0)
        P[f'burst{k}'] = ([thread(q, f, w, h, ax, ay, i, 15, 17, 330 + k) for i in range(15)], ax, ay, 26)
    P['ground'] = lies('lightning'); return P
def greenfire():
    """The approved fire's own tongues, pressed low and leaning outward, one lit off the next as it creeps on; nothing of a leaf."""
    import json
    P = {}; J = json.load(open(f'{HERE}/fire.json'))['pics']; A = np.array(Image.open(f'{HERE}/fire.png').convert('L')) // 25; F = [[A[y:y + J[f'flame{k}']['h'], x:x + J[f'flame{k}']['w']] for x, y in zip(J[f'flame{k}']['at'][::2], J[f'flame{k}']['at'][1::2])] for k in range(5)]
    def low(k, f, tall, lean, flip):
        """One flame's picture, so many dots tall, its top blown over."""
        p = F[k][f % 12]; p = p[4:64]; ys = np.linspace(0, p.shape[0] - 1, tall).round().astype(int); q = p[ys]; q = q[:, ::-1] if flip else q; out = np.zeros((tall, 140), np.uint8); xs = np.linspace(0, 47, 34).round().astype(int); q = q[:, xs]
        for y in range(tall): s = int(round(53 + lean * (tall - y) * (1 + (tall - y) / tall))); out[y, s:s + 34] = q[y]
        return out
    def creep(w, h, ax, ay, T, i, n):
        p = np.zeros((h, w), np.uint8); t = i / (n - 1)
        for j, (x, tall, k, late) in enumerate(T):
            u = (t - late) / 0.72
            if not 0 <= u <= 1: continue
            g = int(tall * min(1, 0.4 + u * 4) * min(1, (1.03 - u) * 2.2)); 
            if g < 4: continue
            q = low(k, i + j * 5, g, 0.5 * np.sign(x + 0.1), x < 0); x0 = int(ax + x * (0.7 + 0.45 * u) - 70); y0 = ay - g + 1
            for yy in range(g):
                for xx in range(140):
                    if q[yy, xx] and 0 <= x0 + xx < w and 0 <= y0 + yy < h: p[y0 + yy, x0 + xx] = q[yy, xx]
        # (it bubbles: a round one rises, and is a ring before it is gone)
        c = Can(w, h, ax, ay); c.im = Image.fromarray(p); from PIL import ImageDraw; c.d = ImageDraw.Draw(c.im)
        for j in range(2):
            u = (t * 1.5 + j * 0.5) % 1; x, y = T[(j * 2) % len(T)][0] * 0.8, 8 + 12 * u; r = 2 + u
            if 0.12 < t < 0.8: c.d.ellipse([ax + x - r, ay - y - r, ax + x + r, ay - y + r], fill=5 if u < 0.7 else 0, outline=3)
        return c.out(3)
    for k in range(4): T = [((-9, 9, 0)[j], (15, 19, 23)[(j + k) % 3], (j + k) % 5, 0) for j in range(3)]; P[f'flame{k}'] = ([creep(60, 34, 30, 28, T, i, 13) for i in range(13)], 30, 28, 0)
    for k in range(2): T = [(x, 27 - abs(x) * 0.28, (j + k) % 5, abs(x) / 150) for j, x in enumerate((-38, -14, 34, 16, 2) if k else (36, -36, 15, -17, -2))]; P[f'burst{k}'] = ([creep(140, 44, 70, 38, T, i, 14) for i in range(14)], 70, 38, 24)
    P['ground'] = lies('venom'); return P
def within(frames, S, w, h, ax, ay, seed, between):
    """The spark inside the splinters, and between their points, in some of their pictures."""
    X, Y = room(w, h, ax, ay); out = []; q = np.random.default_rng(seed)
    for i, p in enumerate(frames):
        p = p.copy()
        if 1 <= i <= 7 and i % 3 != 0:
            f = []; tips = [(x + np.cos(a) * l, y + np.sin(a) * l) for x, y, a, l, b in S]
            for (x, y, a, l, b), tip in zip(S, tips): f += [(g, 0.8) for g, _ in bolt(q, (x, y + 1), tip, 0.12, 0)]
            inside = struck(X, Y, f, 0.8, (8, 8, 8, 0)) > 0; p[inside & (p > 0)] = 8
            if between and i % 3 == 1:
                f = []
                for a, b in zip(tips, tips[1:]): f += bolt(q, a, b, 0.22, 0)
                g = struck(X, Y, f, 1.0, (8, 8, 7, 0)); over(p, g)
        out.append(p)
    return out
def ringice():
    P = {}
    for k in range(4): P[f'spike{k}'] = (within(splinters(34, 36, 17, 31, SPIKES[k], LIFE, 360 + k), SPIKES[k], 34, 36, 17, 31, 370 + k, False), 17, 31, 0)
    for k in range(2): P[f'burst{k}'] = (within(splinters(76, 48, 38, 40, BURSTS[k], LIFE[:1] + LIFE[1:2] + LIFE, 380 + k), BURSTS[k], 76, 48, 38, 40, 390 + k, True), 38, 40, 28)
    P['ground'] = lies('ice'); return P
def weeps(frames, S, w, h, ax, ay, seed):
    """Green in their hearts; from each point a thread hangs, necks and lets go."""
    X, Y = room(w, h, ax, ay); out = []; r = np.random.default_rng(seed); at = [r.uniform(0, 1) for _ in S]
    for i, p in enumerate(frames):
        p = p.copy(); p[(p == 5) | (p == 6)] = 8; n = noise(w, h, 7, 6, seed, 1); p[(p == 8) & (n > 0.6)] = 6
        if i >= 2:
            for (x, y, a, l, b), u0 in zip(S, at):
                tx, ty = x + np.cos(a) * l * 0.86, y + np.sin(a) * l * 0.86; u = (i / 9 + u0) % 1; long = min(ty - 1, 13 * min(1, u * 1.7)); side = 2.2 * np.sign(np.cos(a) + 0.01)
                if u < 0.7 and long > 2: over(p, rope(X, Y, [(tx + side, ty, 1.1), (tx + side, ty - long * 0.6, 0.6), (tx + side, ty - long, 1.5)], (1, 8, 6)))
                elif long > 2: y2 = max(1, ty - long - 60 * (u - 0.7) ** 2 * 5); over(p, rope(X, Y, [(tx + side, y2 + 2, 0.6), (tx + side, y2, 1.6)], (1, 8, 6)))
        out.append(p)
    return out
def sickice():
    P = {}
    for k in range(4): P[f'spike{k}'] = (weeps(splinters(34, 36, 17, 31, SPIKES[k], LIFE, 400 + k), SPIKES[k], 34, 36, 17, 31, 410 + k), 17, 31, 0)
    for k in range(2): P[f'burst{k}'] = (weeps(splinters(76, 42, 38, 34, BURSTS[k], LIFE[:1] + LIFE[1:2] + LIFE + LIFE[-1:], 420 + k), BURSTS[k], 76, 42, 38, 34, 430 + k), 38, 34, 26)
    P['ground'] = lies('ice'); return P
def spitfork():
    P = {}
    def hang(w, h, ax, ay, D, i, n, seed):
        X, Y = room(w, h, ax, ay); p = np.zeros(X.shape, np.uint8); t = i / (n - 1); q = np.random.default_rng(seed + i); at = [(x + 5 * vx * t, y + 16 * t - 46 * t * t, s) for x, y, s, vx in D]; on = i % len(D)
        for j, (x, y, s) in enumerate(at):
            if y < 0: continue
            k = s * (1.35 if j == on else 1) * (1 - 0.45 * max(0, t - 0.6)); q2 = np.hypot(X - x, Y - y); p[q2 < k + 0.8] = 6; p[q2 < k] = 4; p[np.hypot(X - x + k * 0.35, Y - y - k * 0.35) < k * 0.42] = 2
            if j == on and t < 0.8:
                for a in q.uniform(0, 6.28, 4): over(p, rope(X, Y, [(x + np.cos(a) * k * 1.6, y + np.sin(a) * k * 1.6, 0.8), (x + np.cos(a) * k * 2.9, y + np.sin(a) * k * 2.9, 0.4)], (4, 4, 4)))
        if t < 0.8 and i % 3 != 2:
            a, b = at[on], at[(on + 1) % len(D)]; f = bolt(q, a[:2], b[:2], 0.2, 1)
            if len(D) > 3: c = at[(on + 2) % len(D)]; f += bolt(q, b[:2], c[:2], 0.2, 0)
            over(p, struck(X, Y, f, 1.15 if i < 6 else 0.8, (1, 7, 7, 8)))
        return clean(p, 2)
    for k in range(4):
        r = np.random.default_rng(440 + k); D = [(x + r.uniform(-2, 2), r.uniform(8, 20), r.uniform(2, 3.1), r.uniform(-1, 1)) for x in (-12, 0, 12)]; P[f'bead{k}'] = ([hang(52, 42, 26, 34, D, i, 12, 450 + 20 * k) for i in range(12)], 26, 34, 0)
    for k in range(2):
        r = np.random.default_rng(460 + k); D = [(x + r.uniform(-4, 4), 14 + 24 * (1 - (x / 42) ** 2) + r.uniform(-5, 5), r.uniform(2.4, 3.8), x / 14) for x in (-38, -20, -3, 15, 34)]; P[f'burst{k}'] = ([hang(120, 66, 60, 52, D, i, 13, 470 + 20 * k) for i in range(13)], 60, 52, 26)
    for k, r0 in enumerate((1.7, 2.4, 3.2)):
        X, Y = room(9, 9, 4.5, 4.5); p = rope(X, Y, [(0, 0, r0), (0.1, 0, r0)], (1, 5, 6)); P[f'drop{k}'] = ([p], 4, 4, 0)
    P['ground'] = lies('venom'); return P
def sheets():
    """Their sheets, out of the four's: what is added is the other's."""
    g = lambda n: [np.array(Image.open(f'{HERE}/{n}.png').convert('RGBA')).astype(float)[..., c] / 255 for c in (0, 1)]
    def line(life, on, y0, amp, seed, tone, last):
        h, w = life.shape; r = np.random.default_rng(seed); ys = y0 + r.uniform(-amp, amp, w // 7 + 1); ys[-1] = ys[0]; y = np.interp(np.arange(w), np.linspace(0, w - 1, len(ys)), ys); gap = noise(w, 1, 5, 1, seed, 1)[0]
        for x in range(w):
            if gap[x] > 0.36: a = int(np.clip(round(y[x]), 0, h - 2)); b = int(np.clip(round(y[(x + 1) % w]), 0, h - 2)); lo, hi = min(a, b), max(a, b) + 1; life[lo:hi + 1, x] = last; on[lo:hi + 1, x] = tone
    l, o = g('hoar'); o -= 0.5; line(l, o, 15, 5, 501, 0.47, 0.85); line(l, o, 8, 4, 502, 0.47, 0.5); burn_map(l, o, 'ringing')
    l, o = g('hoar'); o -= 0.5; n = noise(256, 24, 14, 4, 503, 1); o[(l > 0) & (n > 0.5) & (np.arange(24)[:, None] < 19)] = 0.47
    for x in range(6, 256, 17): q = 4 + x * 7 % 9; l[22:24, x:x + 2] = 0.9; o[22:24, x:x + 2] = 0.47; l[max(0, 20 - q):20, x] = 0.7; o[max(0, 20 - q):20, x] = 0.47
    burn_map(l, o, 'sick')
    # (green fire's: the rope in short lengths, each to a point: it never closes to a ring; small tongues on its inner side)
    l, o = g('whip'); o -= 0.5; L = np.zeros((26, 256)); O = np.zeros((26, 256)); L[10:26] = l; O[10:26] = np.where(l > 0, np.clip(o, -0.3, 0.2), 0); r = np.random.default_rng(507); X = np.arange(256)
    for x0, half in ((14, 13), (62, 9), (104, 15), (150, 10), (197, 14), (236, 8)):
        for x in X: d = min(abs(x - x0), 256 - abs(x - x0)); L[:, x] = 0 if d < half else L[:, x]; L[(slice(0, 16)), x] = 0 if d < half + 7 else L[:16, x]; L[20:, x] = 0 if d < half + 7 else L[20:, x]
    for x in range(3, 256, 11):
        if L[17:20, x].max() > 0:
            tall = int(r.integers(5, 13))
            for j in range(tall): w = max(1, int(round(3 * (1 - j / tall)))); xx = (np.arange(w) + x + j // 2) % 256; L[17 - j, xx] = 0.8 - 0.5 * j / tall; O[17 - j, xx] = -0.3 + 0.4 * j / tall
    burn_map(L, O, 'creeping')
    l, o = g('whip'); o -= 0.5; L = np.zeros((26, 256)); O = np.zeros((26, 256)); L[10:26] = l; O[10:26] = np.where(l > 0, np.clip(o, -0.2, 0.3), 0); line(L, O, 15, 7, 504, -0.45, 0.7); line(L, O, 8, 5, 505, -0.45, 0.42); burn_map(L, O, 'spits')

PAL = {'emberfork': ('#ffffff', '#fff6b8', '#ffd84a', '#ff9a28', '#d8501c', '#7e2018', '#2c1820', '#c8b8ff'), 'greenfire': ('#fbf6cc', '#eee28a', '#c8c04a', '#93982a', '#5c6a1c', '#333e16', '#1c1c14', '#5c6a1c'),
       'ringice': ('#ffffff', '#dff6ff', '#a6dcf8', '#64b0ea', '#3a78cc', '#264c9c', '#fff060', '#fffcd0'), 'sickice': ('#ffffff', '#e4f2ee', '#b8d8d4', '#7cb0b4', '#4a7c80', '#2c4c4a', '#1a2c28', '#7c9a2c'),
       'spitfork': ('#ffffff', '#e4f08a', '#b2ce3a', '#82a41e', '#4e7016', '#28420f', '#fff27a', '#a898f0')}
if __name__ == '__main__':
    for name in (sys.argv[1].split(',') if len(sys.argv) > 1 else list(PAL)):
        sheet = lay(globals()[name](), name, 1024)
        if len(sys.argv) > 2:
            C = np.array([[150, 142, 144]] + [[int(c[i:i + 2], 16) for i in (1, 3, 5)] for c in PAL[name]], np.uint8); Image.fromarray(C[sheet // 25]).save(f'{sys.argv[2]}/p_{name}.png')
    sheets()
