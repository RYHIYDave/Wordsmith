#!/usr/bin/env python3
"""THE WOOD OF BLIGHT, painted (the Warped Wordsmith's meld of Power and Poison; godot/scripts/act3/ws_anew_paint.gd):  python3 tools/ws_dead_wood.py [look.png]
Eight dead trees as tall as November's (src/art/endless_boss.ts BLIGHT_TREES: 2.8 to 4.5 of the hero's 58 dots), each whole and then withered: a trunk on flared roots, twisted, its bark in ridges with deep
cracks between, limbs that fork into claws, some snapped off with the pale wood showing, his pink burning in a split at the foot. Light from the upper left. Writes godot/assets/act3/ws_wood.png (a byte a dot:
which colour of ws_wood_ink.png) and ws_wood.json ({"tree": [[x, y, w, h, foot x, foot y] ...], "gone": ...})."""
import json, sys, math
import numpy as np
from PIL import Image
BARK = ['#0b0918', '#171426', '#262233', '#3a3440', '#54504a', '#787460', '#a5a284', '#d2cfae']
GREY = ['#16151f', '#25242f', '#383742', '#504f58', '#6b6a70', '#88878a', '#a8a7a6', '#c8c7c2']
OTHER = ['#b8386a', '#e8c79a', '#b98a62', '#7a0f3e', '#ff4f8a', '#ffb070', '#fff0a0', '#3f5a1c', '#7fa02c', '#c6dc5a']
INK = BARK + GREY + OTHER
RIM, PALE, PALE2, H0, H1, H2, H3, M0, M1, M2 = range(16, 26)
W, H, FX, FY = 300, 350, 150, 328


def noise(seed):
    g = np.random.default_rng(seed).random((64, 64))
    def f(x, y):
        x0, y0 = np.floor(x).astype(int), np.floor(y).astype(int); fx, fy = x - x0, y - y0
        fx, fy = fx * fx * (3 - 2 * fx), fy * fy * (3 - 2 * fy); a, b = x0 % 64, y0 % 64; a1, b1 = (a + 1) % 64, (b + 1) % 64
        return (g[b, a] * (1 - fx) + g[b, a1] * fx) * (1 - fy) + (g[b1, a] * (1 - fx) + g[b1, a1] * fx) * fy
    return f


class Tree:
    def __init__(s, seed, high, gone):
        s.r = np.random.default_rng(seed); s.n = noise(seed + 50); s.n2 = noise(seed + 90); s.gone = gone; s.seed = seed
        s.ink = np.zeros((H, W), np.int32) - 1; s.yy, s.xx = np.mgrid[0:H, 0:W].astype(float)
        s.high = high; s.k = high / 220.0; s.limbs = []; s.grow()
        # (what goes away from the eye first, the trunk, then what comes toward it)
        for L in sorted([l for l in s.limbs if l['z'] < 0], key=lambda l: l['z']): s.paint(L)
        for L in [l for l in s.limbs if l['z'] == 0]: s.paint(L)
        for L in sorted([l for l in s.limbs if l['z'] > 0], key=lambda l: l['z']): s.paint(L)
        if not gone: s.split()
        s.rot(); s.edge()

    def path(s, p, ang, long, r0, r1, bends, wild, up):
        """A crooked way from `p`: `bends` pieces, each turned from the last."""
        P, R = [np.array(p, float)], [r0]
        for i in range(bends):
            ang += (s.r.random() - 0.5) * wild; ang += (-math.pi / 2 - ang) * up
            step = long / bends * (0.75 + 0.5 * s.r.random())
            P.append(P[-1] + np.array([math.cos(ang), math.sin(ang)]) * step); u = (i + 1) / bends
            R.append((r0 + (r1 - r0) * u ** 0.8) * (0.9 + 0.22 * s.r.random()))
        return P, R, ang

    def limb(s, P, R, z, deep, snap=False): s.limbs.append(dict(P=P, R=R, z=z, deep=deep, snap=snap))

    def grow(s):
        k = s.k; lean = (s.r.random() - 0.5) * 0.36
        P, R, ang = s.path((FX, FY - 6), -math.pi / 2 + lean, s.high * (0.40 + 0.08 * s.r.random()), 13.5 * k + 2.5, 7.4 * k + 1, 5, 0.52, 0.12)
        s.trunk = (P, R); s.limb(P, R, 0, 0)
        many = 2 + (s.r.random() < 0.6)
        for i in range(many):
            side = -1 if (i % 2 == 0) == (s.seed % 2 == 0) else 1
            s.arm(P[-1], ang + side * (0.32 + 0.36 * s.r.random()) * (0.4 if i == 2 else 1), s.high * (0.40 - 0.05 * i) * (0.85 + 0.25 * s.r.random()), R[-1] * (0.84 - 0.12 * i), 1, (i - 0.5) * (1 if s.r.random() < 0.5 else -1) + 0.01)
        # (a limb out of the trunk itself)
        side = 1 if s.r.random() < 0.5 else -1
        if not s.gone: s.arm(P[4], -math.pi / 2 + side * 0.95, s.high * 0.26, R[4] * 0.5, 1.4, 0.8 * side)
        # (roots: flared out of its foot, over the stones, each its own way)
        for i in range(7):
            a = math.pi * (i + 0.35 + 0.5 * s.r.random()) / 7.0; d = np.array([math.cos(a) * 1.0, math.sin(a) * 0.42 + 0.03]); L = (22 + 20 * s.r.random()) * (0.6 + 0.5 * k)
            q = np.array([FX + d[0] * 7 * k, FY - 13 * k], float); Q, S_ = [q.copy()], [7.0 * k + 1.2]
            for j in range(4):
                u = (j + 1) / 4; q = np.array([FX + d[0] * (8 + L * u) + 4 * (s.r.random() - 0.5), FY - 13 * k * (1 - u) ** 2 + d[1] * L * u * 0.75 + 2 * (s.r.random() - 0.5)]); Q.append(q); S_.append((7.0 * k + 1.2) * (1 - u) ** 0.9 * 0.8 + 0.7)
            s.limb(Q, S_, 2 + d[1], 3)

    def arm(s, p, ang, long, r, deep, z):
        if s.gone and deep >= 2 and s.r.random() < 0.8: return
        snap = (s.gone and deep >= 1 and s.r.random() < 0.7) or (deep >= 2 and s.r.random() < 0.10)
        if snap: long *= 0.45
        P, R, a = s.path(p, ang, long, r, max(0.9, r * (0.7 if snap else 0.46)), 4 if deep < 2 else 3, 0.85, 0.16)
        s.limb(P, R, z, deep, snap)
        if snap: return
        if deep >= 3:
            # (its end: two crooked claws)
            for c in (-0.55, 0.5):
                Q, S_, _ = s.path(P[-1], a + c, long * 0.42, max(0.9, r * 0.42), 0.5, 2, 0.6, 0.05); s.limb(Q, S_, z + 0.01, 4)
            return
        for i in range(2):
            j = -1 if i == 0 else -2
            s.arm(P[j], a + (0.42 + 0.4 * s.r.random()) * (1 if (i + s.seed + int(deep)) % 2 else -1), long * (0.58 + 0.16 * s.r.random()), max(1.0, R[j] * (0.86 - 0.16 * i)), int(deep) + 1, z + 0.02 * (i + 1))

    def paint(s, L):
        P, R = L['P'], L['R']; best = np.full((H, W), 9.0); V = np.zeros((H, W)); A = np.zeros((H, W)); NX = np.zeros((H, W)); NY = np.zeros((H, W)); RR = np.ones((H, W)); far = 0.0; U = np.zeros((H, W))
        n = len(P) - 1
        # (rounded at its bends: each piece in three)
        Q, S_ = [], []
        for i in range(n):
            a, b, c, d = P[max(0, i - 1)], P[i], P[i + 1], P[min(n, i + 2)]
            for j in range(4):
                t = j / 4; Q.append(0.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)); S_.append(R[i] + (R[i + 1] - R[i]) * t)
        Q.append(P[-1]); S_.append(R[-1]); total = sum(np.hypot(*(Q[i + 1] - Q[i])) for i in range(len(Q) - 1))
        for i in range(len(Q) - 1):
            e = Q[i + 1] - Q[i]; l = max(0.01, math.hypot(*e)); e = e / l
            dx, dy = s.xx + 0.5 - Q[i][0], s.yy + 0.5 - Q[i][1]; al = np.clip(dx * e[0] + dy * e[1], 0, l); r = S_[i] + (S_[i + 1] - S_[i]) * al / l
            # (its girth swells and shrinks: never a pipe)
            r = r * (0.88 + 0.30 * s.n((far + al) / 11.0 + L['z'] * 7, np.full_like(al, 3.0 + L['deep'])))
            cx, cy = dx - al * e[0], dy - al * e[1]; d = np.hypot(cx, cy) / np.maximum(r, 0.55); on = d < best
            best[on] = d[on]; V[on] = ((-dx * e[1] + dy * e[0]) / np.maximum(r, 0.55))[on]; A[on] = (far + al)[on]; NX[on] = (cx / np.maximum(r, 0.55))[on]; NY[on] = (cy / np.maximum(r, 0.55))[on]; RR[on] = r[on]; far += l
        U = A / max(1.0, total); m = best < 1.0
        # (torn off: long splinters of unequal length, not a clean cut)
        if L['snap']: m &= U < 0.62 + 0.42 * s.n2(V * 2.6 + 7 + L['z'] * 3, np.full_like(V, 2.0))
        m[FY + 16:, :] = False
        v = np.clip(V, -1, 1); nz = np.sqrt(np.maximum(0, 1 - np.clip(best, 0, 1) ** 2)); light = -0.62 * NX - 0.60 * NY + 0.42 * nz
        th = np.arcsin(v); twist = A / (26.0 * s.k + 9) * (0.8 if s.seed % 3 else -0.7)
        thick = RR > 3.4
        rid = s.n((th + twist) * np.maximum(1.4, RR / 3.0) + 9, A / 13.0 + L['deep'] * 5); rid2 = s.n((th + twist) * np.maximum(1.4, RR / 3.0) + 9 + 0.22, A / 13.0 + L['deep'] * 5)
        fine = s.n2((th + twist) * RR * 0.9, A / 6.0)
        tone = 2.3 + 3.3 * light + np.where(thick, 1.7 * (fine - 0.5), 0.8 * (fine - 0.5))
        crack = thick & (rid < 0.34); lip = thick & ~crack & (rid2 < 0.34)
        tone = np.where(crack, tone * 0.3 - 0.6, np.where(lip, tone + 1.3, tone))
        # (knots: a dark eye, its bark turned round it)
        if L['deep'] == 0:
            for q in range(3):
                i = 2 + int(s.r.random() * (len(Q) - 5)); c = Q[i] + np.array([(s.r.random() - 0.6) * S_[i], 0]); a = 2.4 * s.k + 1.4; d = np.hypot((s.xx - c[0]) / a, (s.yy - c[1]) / (a * 1.5))
                tone = np.where(d < 0.62, -0.2, np.where(d < 1.0, tone + 1.2 * (1 if q else 0.7), np.where(d < 1.35, tone - 1.4, tone)))
        # (darker toward its foot and in under a limb that lies over it; pale at the tips)
        tone += 0.5 * (FY - s.yy) / s.high - (0.5 if L['z'] < 0 else 0.0) - 0.25
        t = np.clip(np.floor(tone), 0, 7).astype(int) + (8 if s.gone else 0)
        if L['snap']:
            end = m & (U > 0.50 + 0.3 * s.n2(V * 2.6 + 3, np.full_like(V, 5.0))); t = np.where(end, np.where(s.n2(s.xx / 1.7, s.yy / 6.0) > 0.45, PALE, PALE2), t)
        # (a seam of shade on what lies under its edge)
        grown = np.zeros_like(m)
        for ox, oy in ((1, 0), (1, 1), (0, 1), (-1, 0)): grown |= np.roll(np.roll(m, ox, 1), oy, 0)
        s.ink[(grown & ~m) & (s.ink >= 0)] = 8 if s.gone else 0
        s.ink[m] = t[m]

    def split(s):
        """His power in it: a crooked crack up the trunk, forked, dark at its lips, pink in its depth, gold only where it is widest."""
        P, R = s.trunk; side = -0.35 if s.seed % 2 else 0.2; r = np.random.default_rng(s.seed + 5)
        def crack(x, y, long, wide, lean):
            top = y - long; k = 0
            while y > top:
                step = r.integers(3, 9); go = lean + (r.random() - 0.5) * 2.2; k += 1
                for q in range(step):
                    u = 1 - (y - top) / long; w = max(0.5, wide * (1 - u) ** 0.7); X = int(round(x)); Y = int(y)
                    for e in range(-int(w) - 1, int(w) + 2):
                        if 0 <= X + e < W and 0 <= Y < H and s.ink[Y, X + e] >= 0: s.ink[Y, X + e] = 0 if abs(e) > w else (H0 if abs(e) > w - 1 and w > 1 else H1 if w < 1.7 or abs(e) > 0 else H2)
                    y -= 1; x += go * 0.45
                    if y <= top: break
                if k == 2 + s.seed % 3 and wide > 1.2: crack(x, y, long * 0.30, 0.9, 1.7 if s.seed % 2 else -1.7)
        crack(P[0][0] + side * R[0], FY - 12, 78 * s.k, 2.3, (P[1][0] - P[0][0]) / max(1, abs(P[1][1] - P[0][1])) * 1.6)

    def rot(s):
        """The rot it came up in, climbing its foot: a few patches, moss green in the shade, sour in the light."""
        m = (s.ink >= 1) & (s.ink < 8) & (s.yy > FY - 46 * s.k); q = s.n(s.xx / 6.0, s.yy / 4.5) + 0.35 * (s.yy - FY + 24) / 40.0
        s.ink = np.where(m & (q > 0.84), np.where(s.ink > 4, M2, np.where(s.ink > 2, M1, M0)), s.ink)

    def edge(s):
        # (nothing hangs in the air beside it)
        on = s.ink >= 0; seen = np.zeros_like(on); seen[FY - 20:FY - 10, FX - 3:FX + 4] = on[FY - 20:FY - 10, FX - 3:FX + 4]
        for _ in range(900):
            m = seen.copy()
            for ox in (-1, 0, 1):
                for oy in (-1, 0, 1): m |= np.roll(np.roll(seen, ox, 1), oy, 0)
            m &= on
            if (m == seen).all(): break
            seen = m
        s.ink[on & ~seen] = -1; on = seen
        # (his pink edge round what is thick of it; the twigs are bare)
        core = on.copy()
        for ox, oy in ((1, 0), (-1, 0), (0, 1), (0, -1)): core &= np.roll(np.roll(on, ox, 1), oy, 0)
        fat = core.copy()
        for _ in range(2):
            m = fat.copy()
            for ox, oy in ((1, 0), (-1, 0), (0, 1), (0, -1)): m |= np.roll(np.roll(fat, ox, 1), oy, 0)
            fat = m
        g = np.zeros_like(on)
        for ox, oy in ((1, 0), (-1, 0), (0, 1), (0, -1)): g |= np.roll(np.roll(on, ox, 1), oy, 0)
        s.ink[g & ~on & fat] = 8 if s.gone else RIM


HIGH = [4.0, 3.2, 3.7, 2.9, 4.2, 3.4, 2.7, 3.6]
def main():
    pics = {'tree': [], 'gone': []}; got = []
    for name in pics:
        for i, h in enumerate(HIGH):
            t = Tree(11 + i * 7, h * 58 * (1.0 if name == 'tree' else 0.93), name == 'gone'); y, x = np.where(t.ink >= 0)
            c = t.ink[y.min():y.max() + 1, x.min():x.max() + 1]; got.append((name, i, c, FX - x.min(), FY - y.min()))
            if name == 'tree': print(i, 'high %.2f of the hero, asked %.1f; wide %.2f' % ((FY - y.min()) / 58, h, c.shape[1] / 58))
    SW = 1024; x = y = row = 0; at = {}; order = sorted(range(len(got)), key=lambda q: -got[q][2].shape[0]); place = []
    for q in order:
        hh, ww = got[q][2].shape
        if x + ww + 1 > SW: x = 0; y += row + 1; row = 0
        place.append((q, x, y)); x += ww + 1; row = max(row, hh)
    sheet = np.zeros((y + row, SW), np.uint8)
    for q, x, y in place:
        name, i, c, ax, ay = got[q]; sheet[y:y + c.shape[0], x:x + c.shape[1]] = np.where(c >= 0, c + 1, 0); at[(name, i)] = [int(v) for v in (x, y, c.shape[1], c.shape[0], ax, ay)]
    for n in pics: pics[n] = [at[(n, i)] for i in range(len(HIGH))]
    Image.fromarray(sheet, 'L').save('godot/assets/act3/ws_wood.png', optimize=True)
    ink = np.zeros((1, 256, 4), np.uint8)
    for i, c in enumerate(INK): ink[0, i + 1] = [int(c[1:3], 16), int(c[3:5], 16), int(c[5:7], 16), 255]
    Image.fromarray(ink, 'RGBA').save('godot/assets/act3/ws_wood_ink.png'); json.dump(pics, open('godot/assets/act3/ws_wood.json', 'w'))
    print('ws_wood.png', sheet.shape, '%.2f MB held' % (sheet.size / 1e6))
    if len(sys.argv) > 1:
        a = ink[0][sheet]; bg = np.full(sheet.shape + (3,), (112, 116, 120), np.uint8); o = np.where(a[..., 3:] > 0, a[..., :3], bg); Image.fromarray(o.astype(np.uint8)).resize((SW * 2, sheet.shape[0] * 2), Image.NEAREST).save(sys.argv[1])
main()
