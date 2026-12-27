# WHAT THE WORDS ARE MADE OF, PAINTED (attack_materials.gd; docs/audit/2026-12-23/attacks/MATERIALS.md): stone, wind, glass, steel, blood, shadow, smoke, light. One byte a dot, which tone of
# eight, as fire_paint.py; flat pieces with edges. The SHAPE says what it is:
#   stone   ONE BROAD BROKEN PLATE of the floor's own stone, its slabs tipped (its tones 5 to 7 are light and shade laid over the floor: so it is of whatever he stands on); dust; no legs
#   wind    a few long thin lines, parted, all bent one way, dust between them        glass   panes: one bright edge, hardly a face; they crack and fall
#   steel   one hard straight line and a hair beside it, and it is gone                blood   a flat spray, long thin dashes, a stain
#   shadow  ONE long torn rag, thin, holes in it, one cold edge                         smoke   flat torn banks, holes in them, one lit rim; with poison a fog that lies
#   light   short curved plates that stand round him, open strokes; chips of the blade's own light where a word has no material
#   python3 tools/words_paint.py [stone,...] [preview dir]
import sys
import numpy as np
from PIL import Image, ImageDraw
from paint_kit import HERE, noise, clean, lay, burn_map

class Can:
    """A small picture, its middle at (ax, ay), y up; flat pieces, no soft edge."""
    def __init__(s, w, h, ax, ay): s.im = Image.new('L', (w, h), 0); s.d = ImageDraw.Draw(s.im); s.ax, s.ay = ax, ay
    def q(s, pts): return [(round(x + s.ax), round(s.ay - y)) for x, y in pts]
    def poly(s, pts, tone): s.d.polygon(s.q(pts), fill=tone)
    def line(s, pts, tone, wide=1): s.d.line(s.q(pts), fill=tone, width=wide)
    def taper(s, pts, half, tone):
        """A line through `pts`, `half` (a list or one number) wide to either side at each."""
        pts = np.array(pts, float); n = len(pts); half = np.broadcast_to(np.array(half, float), (n,)); d = np.gradient(pts, axis=0); d /= np.maximum(np.hypot(d[:, 0], d[:, 1]), 1e-6)[:, None]; o = np.stack([-d[:, 1], d[:, 0]], 1) * half[:, None]
        for i in range(n - 1): s.poly([pts[i] + o[i], pts[i + 1] + o[i + 1], pts[i + 1] - o[i + 1], pts[i] - o[i]], tone)
        for i in range(n - 1): s.line([pts[i], pts[i + 1]], tone)
    def out(s, least=2): return clean(np.array(s.im, np.uint8), least)
def cut(poly, p, n):
    """The part of a polygon on the side of p that n points to."""
    out = []
    for i in range(len(poly)):
        a, b = poly[i], poly[(i + 1) % len(poly)]; da, db = np.dot(a - p, n), np.dot(b - p, n)
        if da >= 0: out.append(a)
        if da * db < 0: out.append(a + (b - a) * da / (da - db))
    return out
def cells(poly, seeds):
    """Broken into one piece to a seed."""
    P = []
    for i, a in enumerate(seeds):
        q = [np.array(v, float) for v in poly]
        for j, b in enumerate(seeds):
            if i != j and q: q = cut(q, (a + b) / 2, a - b)
        if len(q) > 2: P.append(np.array(q))
    return P

def stone():
    P = {}
    for k in range(3):
        r = np.random.default_rng(3 + k); R = 47; w, h, ax, ay = 112, 72, 56, 40
        rim = [np.array([np.cos(a) * R * m, np.sin(a) * R * m]) for a, m in ((2 * np.pi * i / 9 + r.uniform(-0.2, 0.2), r.uniform(0.78, 1.08)) for i in range(9))]
        # (few and broad: two in the middle, five round them, none like another)
        seeds = [np.array([r.uniform(-9, 9), r.uniform(-8, 8)])] + [np.array([np.cos(a), np.sin(a)]) * r.uniform(27, 34) for a in (2 * np.pi * i / 5 + r.uniform(-0.25, 0.25) + k for i in range(5))]
        C = sorted(cells(rim, seeds), key=lambda q: -q[:, 1].mean()); T = [r.uniform(5, 11) for _ in C]; D = [r.uniform(-0.5, 0.5) for _ in C]; out = []
        # (its joints: tone 8 for its first two pictures, what lights them for a moment; then 7)
        for nth, (lift, small) in enumerate(((1.9, 1), (1.45, 1), (1.0, 1), (1.0, 1), (1.0, 1), (1.0, 1), (1.0, 1), (1.0, 1), (0.7, 0.97), (0.4, 0.93), (0.2, 0.84))):
            c = Can(w, h, ax, ay)
            for q, tip, off in zip(C, T, D):
                m = q.mean(0); far = np.hypot(*m); a = np.arctan2(m[1], m[0]) + off; u = np.array([np.cos(a), np.sin(a)]); q = m + (q - m) * (1 - 2.6 / max(8, np.abs(q - m).max())) * small
                if far < 12: tip = 1.5; u = np.array([0.3, 1])
                elif m[1] < -6: u = -u; tip *= 0.6
                s = (q - m) @ u; up = np.clip((s - s.min()) / max(1e-6, s.max() - s.min()), 0, 1) * tip * lift
                low = [(x, y * 0.5) for x, y in q]; top = [(x, y * 0.5 + z) for (x, y), z in zip(q, up)]; n = len(q)
                # (the gap round it, its broken side, its face: lit where it leans to the light, which stands up and to the left)
                c.poly([(x, y - 1.5) for x, y in low], 8 if nth < 2 else 7)
                for i in range(n):
                    j = (i + 1) % n
                    if up[i] + up[j] > 1.5: c.poly([low[i], low[j], top[j], top[i]], 4 if (q[i] + q[j])[0] / 2 < m[0] else 3)
                c.poly(top, 5 if u[0] * 0.8 - u[1] * 0.6 > -0.1 else 6)
                for i in range(n):
                    j = (i + 1) % n
                    if up[i] + up[j] > tip * lift * 0.9: c.line([top[i], top[j]], 2)
            out.append(c.out(4))
        P[f'plate{k}'] = (out, ax, ay, 9)
    # dust: two or three flat lumps that roll out low, away from the middle
    for k in range(2):
        r = np.random.default_rng(20 + k); w, h, ax, ay = 128, 40, 64, 32; out = []; L = [(s * r.uniform(16, 30), s * r.uniform(24, 40), r.uniform(6, 10), r.uniform(0, 6)) for s in (-1, 1, -1, 1)]
        for i in range(9):
            t = i / 8; c = Can(w, h, ax, ay)
            for x0, v, R, ph in L: lump(c, x0 + v * t ** 0.6, 3 + R * 0.5 + 5 * t, R * (0.7 + 0.5 * t) * (1 - max(0, t - 0.55) * 1.5), 0.62, ph + t * 1.5, (1, 1, 2), max(0, t - 0.4))
            out.append(c.out(5))
        P[f'burst{k}'] = (out, ax, ay, 18)
    # and torn flat, not in lumps (Thunder's)
    for k in range(2):
        w, h, ax, ay = 128, 40, 64, 32; out = []
        for i in range(9): t = i / 8; c = Can(w, h, ax, ay); bank(c, 0, 5 + 5 * t, 38 * min(1, 0.5 + t) + 16 * t, 9, 1000 + 20 * k, 12 * t, max(0, t - 0.15) * 1.1, 3); q = c.out(5); out.append(np.array([0, 1, 1, 1, 3, 0, 0, 0, 0], np.uint8)[q])
        P[f'dust{k}'] = (out, ax, ay, 18)
    # what stands on the floor: one slab on its edge
    for k in range(4):
        r = np.random.default_rng(30 + k); w, h, ax, ay = 34, 26, 17, 20; out = []; W, H, b = r.uniform(8, 13), r.uniform(8, 14), r.uniform(-5, 5)
        for up in (0.5, 1.15, 1, 1, 1, 1, 0.9, 0.6, 0.3, 0.1):
            c = Can(w, h, ax, ay); z = H * up; c.poly([(-W, 0), (W * 0.9, -2), (W * 0.6, -4), (-W * 0.9, -3)], 7); f = [(-W, 0), (W * 0.9, -2), (W * 0.7 + b, z * 0.8), (b * 0.6, z), (-W * 0.8 + b, z * 0.6)]; c.poly([(x + 3, y + 1) for x, y in f], 4); c.poly(f, 3 if k % 2 else 2); c.line(f[2:], 1); out.append(c.out())
        P[f'slab{k}'] = (out, ax, ay, 0)
    # THE SHEET: a band of broken blocks, gaps between them
    w, h = 256, 26; r = np.random.default_rng(7); life = np.zeros((h, w)); on = np.zeros((h, w)); U, V = np.meshgrid(np.arange(w) + 0.5, np.arange(h) + 0.5); s = np.array([(x + r.uniform(-6, 6), r.uniform(2, 24)) for x in np.arange(6, 256, 9.5) for _ in range(2)])
    d = np.stack([np.hypot(((U - x + w / 2) % w - w / 2) * 0.8, V - y) for x, y in s]); near = np.argmin(d, 0); d.sort(0); gap = d[1] - d[0] < 1.9; k = r.uniform(0.15, 1, len(s))[near] * np.clip(0.35 + V / 22, 0, 1); on = r.choice([-0.3, -0.05, 0.15, 0.3], len(s))[near]
    life = np.where(gap | (k < 0.3), 0, k); burn_map(life, on, 'rubble'); return P

def lump(c, x, y, R, flat, ph, tones, torn=0.0):
    """A head of dust or smoke: four or five round ones grown together, in three flat tones; as it goes it falls apart in shreds from below (`torn`)."""
    if R < 1.5: return
    w, h = c.im.size; X, Y = np.meshgrid(np.arange(w) - c.ax + 0.5, c.ay - np.arange(h) - 0.5); p = np.zeros((h, w), np.uint8); N = noise(w, h, max(2, w // 11), max(2, h // 7), int(ph * 1000) % 9999, 1)
    B = [(np.cos(ph + 1.9 * i) * R * 0.62, np.sin(ph * 1.7 + 2.3 * i) * R * 0.34 * flat, R * (0.86, 0.6, 0.72, 0.5, 0.62)[i]) for i in range(5)]
    for tone, dx, dy, k in ((tones[2], 0, 0, 1), (tones[1], -0.16, 0.2, 0.8), (tones[0], -0.3, 0.42, 0.46)):
        for bx, by, br in B: q = np.hypot(X - x - bx - dx * br, (Y - y - by - dy * br) / flat) < br * k; p[q] = np.maximum(p[q] * 0, tone)
    if torn > 0: p[N + (Y - y) / R * 0.16 < torn * 1.15] = 0
    q = np.array(c.im, np.uint8); q[p > 0] = p[p > 0]; c.im = Image.fromarray(q); c.d = ImageDraw.Draw(c.im)

def stroke(life, on, x0, long, y0, y1, thick, last, n):
    """One open stroke in a burn map: thin at both ends, torn along itself, its dull side inward."""
    h, w = life.shape
    for i in range(long):
        v = i / (long - 1); y = y0 + (y1 - y0) * v ** 0.75; t = thick * np.sin(np.pi * min(1, 0.06 + 0.94 * v)) ** 0.6; x = (x0 + i) % w
        for q in range(int(np.floor(y - t)) - 1, int(np.ceil(y + t)) + 1):
            if 0 <= q < h and abs(q - y) <= t and n[q, x] < 0.72: life[q, x] = last * (0.55 + 0.45 * v); on[q, x] = -0.4 if q - y > -t * 0.35 else 0.35

def wind():
    P = {}
    for k in range(2):
        r = np.random.default_rng(40 + k); w, h, ax, ay = 156, 84, 52, 62; out = []; L = [(r.uniform(4, 40), r.uniform(-0.14, 0.2), r.uniform(0.0, 0.25), r.uniform(58, 92), r.uniform(0.9, 1.7)) for _ in range(5)]; G = [(r.uniform(-10, 40), r.uniform(0, 44), r.uniform(60, 120)) for _ in range(9)]
        for i in range(8):
            c = Can(w, h, ax, ay); t = i / 7
            for y0, b, at, long, wide in L:
                u = (t - at) / 0.75
                if not 0 <= u <= 1: continue
                a, e = -36 + long * max(0, u * 1.5 - 0.5), -36 + long * min(1, 0.35 + u * 1.2) + 20 * u; xs = np.linspace(a, e, 9); pts = [(x, y0 + b * x + 0.0016 * (x + 20) ** 2 * (1 if b > 0 else -1)) for x in xs]; half = np.sin(np.linspace(0.12, 3.0, 9)) * wide * (1.1 - 0.6 * u)
                c.taper([(x, y - 1.6) for x, y in pts], half, 5); c.taper(pts, half, 1 if wide > 1.2 else 2)
            for x, y, v in G[: 9 - i]: c.poly([(x + v * t * 0.7, y), (x + v * t * 0.7 + 2, y), (x + v * t * 0.7 + 2, y - 1), (x + v * t * 0.7, y - 1)], 3)
            out.append(c.out(2))
        P[f'burst{k}'] = (out, ax, ay, 26)
    # it goes round a place for a breath: two parted arcs, dust in them
    for k in range(4):
        r = np.random.default_rng(50 + k); w, h, ax, ay = 40, 34, 20, 26; out = []; a0 = r.uniform(0, 6); R = r.uniform(10, 15)
        for i in range(9):
            c = Can(w, h, ax, ay); t = i / 8
            for j in range(2):
                a = a0 + j * 2.9 + t * 4.2; n = np.linspace(0, 1.7 * (1 - 0.55 * t), 8); pts = [(np.cos(a - s) * R * (0.7 + 0.5 * t), np.sin(a - s) * R * 0.42 * (0.7 + 0.5 * t) + 5 + 11 * t * (j + 0.4)) for s in n]; half = np.linspace(1.3, 0.3, 8) * (1.1 - t)
                c.taper([(x, y - 1.4) for x, y in pts], half, 5); c.taper(pts, half, 2 - j)
            out.append(c.out(2))
        P[f'eddy{k}'] = (out, ax, ay, 0)
    # THE SHEET: a few torn strokes, each drawn from inside outward across the band and none like another, bare air between them: whole turns of it never close to a ring
    w, h = 256, 30; life = np.zeros((h, w)); on = np.zeros((h, w)); n = noise(w, h, 40, 6, 61, 1)
    for x0, long, y0, y1, thick, last in ((4, 78, 13, 28, 2.2, 1.0), (20, 50, 5, 16, 1.2, 0.7), (96, 34, 20, 27, 1.1, 0.6), (112, 66, 8, 25, 2.0, 0.95), (134, 30, 3, 11, 1.0, 0.6), (196, 40, 15, 27, 1.7, 0.85), (206, 22, 9, 15, 1.0, 0.55)): stroke(life, on, x0, long, y0, y1, thick, last, n)
    burn_map(life, on, 'gust'); return P

def pane(c, pts, tone=6, lit=1, dull=4):
    c.poly(pts, tone); n = len(pts)
    for i in range(n): c.line([pts[i], pts[(i + 1) % n]], lit if i in (0, n - 1) else dull)
def glass():
    P = {}; B = lambda t: 58 * t * t
    def life(c, Q, i, r):
        """Panes that stand five pictures, are crossed by a crack, and fall in pieces."""
        for x0, pts, cx in Q:
            p = [np.array(v, float) + [x0, 0] for v in pts]
            if i < 6:
                k = (0.55, 1.05, 1, 1, 1, 1)[i]; q = [(x, y * k) for x, y in p]; pane(c, q, 6, 1)
                if i == 0: c.poly(q, 2)
                if i >= 4: m = np.mean(p, 0); c.line([p[1], m + [2, -2], p[-1]], 1); c.line([m, p[2]], 1)
            else:
                t = (i - 5) / 5; m = np.mean(p, 0)
                for a, b, s in ((0, 1, -1), (1, 2, -0.3), (2, 3, 1), (3, 0, 0.5)):
                    q = [p[a % len(p)], p[b % len(p)], m]; g = np.mean(q, 0); th = s * t * 2.4; R = np.array([[np.cos(th), -np.sin(th)], [np.sin(th), np.cos(th)]]); d = np.array([s * 20 * t + cx * 10 * t, -min(B(t) * 1.5, max(0, g[1] - 2))]); pane(c, [tuple(R @ ((v - g) * (1 - 0.4 * t)) + g + d) for v in q], 6, 1, 3)
    for k in range(2):
        r = np.random.default_rng(80 + k); w, h, ax, ay = 96, 56, 48, 46; Q = [(x + r.uniform(-3, 3), [(-7 * s, 0), (6 * s, 1), (9 * s + b, 26 * s), (-4 * s + b, 34 * s)], np.sign(x)) for x, s, b in ((-24, 0.8, -5), (2, 0.62, 3), (24, 1.0, 5))]; out = []
        for i in range(10): c = Can(w, h, ax, ay); life(c, Q, i, r); out.append(c.out(3))
        P[f'burst{k}'] = (out, ax, ay, 22)
    for k in range(4):
        r = np.random.default_rng(90 + k); w, h, ax, ay = 34, 36, 17, 30; b = r.uniform(-6, 6); s = r.uniform(0.6, 0.85); out = []
        for i in range(10): c = Can(w, h, ax, ay); life(c, [(0, [(-6 * s, 0), (6 * s, 1), (8 * s + b, 24 * s), (-4 * s + b, 31 * s)], 0)], i, r); out.append(c.out(3))
        P[f'pane{k}'] = (out, ax, ay, 0)
    # THE SHEET: long panes end to end, their outer edge bright
    w, h = 256, 26; life_ = np.zeros((h, w)); on = np.zeros((h, w)); r = np.random.default_rng(11); x = 0
    while x < w - 8:
        l = int(min(w - x, r.integers(20, 46))); deep = r.integers(9, 21); last = r.uniform(0.55, 1); sl = r.uniform(-0.35, 0.35)
        for i in range(l - 3):
            e = min(i, l - 4 - i); y0 = int(24 - deep * min(1, 0.35 + e / (l * 0.4)) + sl * i * 0.3); y0 = max(1, min(y0, 21)); life_[y0:24, x + i] = last * 0.86; on[y0:24, x + i] = 0.3; life_[y0, x + i] = last; on[y0, x + i] = 0.02; life_[22:24, x + i] = last; on[22:24, x + i] = -0.43
        for yy in range(6, 24):
            for xx in (x, x + l - 4):
                if life_[yy, xx] > 0: on[yy, xx] = -0.3
        x += l
    burn_map(life_, on, 'panes'); return P

def steel():
    P = {}
    for k in range(2):
        r = np.random.default_rng(100 + k); w, h, ax, ay = 132, 84, 66, 56; out = []; a = 0.42 if k == 0 else 0.2; u = np.array([np.cos(a), np.sin(a)]); o = np.array([-u[1], u[0]]); m = np.array([0, 24])
        for i, (f, e, wide) in enumerate(((-0.5, 0.4, 1.2), (-1, 1, 2.2), (-1, 1, 1.5), (-0.6, 1, 1.0), (0.1, 1, 0.7), (0.6, 1, 0.5), (0.85, 1, 0.4))):
            c = Can(w, h, ax, ay); s = np.linspace(f, e, 9) * 60; half = np.maximum(np.sin(np.linspace(0.05, 3.09, 9)), 0) * wide; c.taper([m + u * v - o * 1.6 for v in s], half + 0.5, 6); c.taper([m + u * v for v in s], half, 1)
            if 1 <= i <= 4: c.taper([m + u * (v * 0.7 + 8) + o * 5 for v in s], half * 0.25, 3)
            for j in range(5):
                if i >= 1: g = r.uniform(-1, 1); q = m + u * (46 + i * 7 + j * 3) * (1 if j % 2 else 0.6) + o * g * (5 + 3 * i) - [0, i * i * 0.6]; c.line([q, q - u * 4 - o * g], 2 if i < 4 else 4)
            out.append(c.out(2))
        P[f'burst{k}'] = (out, ax, ay, 26)
    for k in range(3):
        w, h, ax, ay = 26, 34, 13, 28; out = []; b = (-3, 4, 1)[k]
        for i in range(8): c = Can(w, h, ax, ay); z = 24 * (0.5, 1, 1, 1, 1, 0.75, 0.45, 0.2)[i]; c.poly([(-1.6, 0), (1.6, 0), (b * z / 24 + 0.4, z)], 5); c.line([(-0.6, 0), (b * z / 24, z)], 1); out.append(c.out())
        P[f'pin{k}'] = (out, ax, ay, 0)
    # THE SHEET: one line, hard, and a hair beside it
    w, h = 256, 14; life = np.zeros((h, w)); on = np.zeros((h, w)); n = noise(w, 1, 4, 1, 111, 1)[0]
    life[9:12] = 0.75 + 0.25 * n; on[9:12] = -0.45; life[12] = 0.7; on[12] = 0.4; life[8] = 0.5; on[8] = 0.1; life[4] = np.where(n > 0.4, 0.55, 0); on[4] = -0.05;
    # (drawn in strokes, each to a point, never one closed line)
    for x0 in (34, 96, 171, 226):
        for x in range(w): d = abs(x - x0); life[8:13, x] *= 0 if d < 7 else 1; life[8:10, x] *= 0 if d < 13 else 1; life[12, x] *= 0 if d < 20 else 1
    burn_map(life, on, 'keen'); return P

def blood():
    P = {}
    for k in range(3):
        c = Can(9, 9, 4, 4); R = (1.4, 2.0, 2.6)[k]; c.poly([(-R, 0), (0, R), (R, 0), (0, -R)], 4); c.line([(-R * 0.4, R * 0.4), (0, R * 0.4)], 2); P[f'drop{k}'] = ([c.out(1)], 4, 4, 0)
    for k in range(4):
        r = np.random.default_rng(120 + k); w, h, ax, ay = 40, 20, 20, 10; out = []; pts = [(np.cos(a) * m, np.sin(a) * m * 0.42) for a, m in ((6.283 * i / 11, r.uniform(4.5, 10)) for i in range(11))]; sat = [(r.uniform(8, 17) * s, r.uniform(-5, 5), r.uniform(0.8, 1.9)) for s in (-1, 1, 1)]
        for i in range(10):
            s = (0.5, 0.9, 1, 1, 1, 1, 0.95, 0.85, 0.7, 0.45)[i]; c = Can(w, h, ax, ay); c.poly([(x * s, y * s) for x, y in pts], 5); c.poly([(x * s * 0.6, y * s * 0.5 - 0.6) for x, y in pts], 6)
            for x, y, q in sat: c.poly([(x - q * 1.6 * s, y), (x, y + q * 0.7), (x + q * 1.6 * s, y), (x, y - q * 0.7)], 5)
            out.append(c.out(1))
        P[f'spot{k}'] = (out, ax, ay, 0)
    # a flat fan of it, long thin dashes, each a little behind the other
    for k in range(2):
        r = np.random.default_rng(130 + k); w, h, ax, ay = 136, 76, 40, 60; out = []; D = [(r.uniform(90, 300) * (1 if j % 6 else -0.3), r.uniform(10, 170), r.uniform(12, 34), r.uniform(0.7, 2.2), r.uniform(0, 0.05)) for j in range(15)]
        for i in range(9):
            c = Can(w, h, ax, ay)
            for vx, vy, y0, wide, late in D:
                t = i / 27 + 0.02 - late
                if t < 0: continue
                f = lambda q: (vx * q * (1 - 0.9 * q), y0 + vy * q - 620 * q * q); pts = [f(max(0, t - b)) for b in (0.055, 0.035, 0.018, 0)]
                if pts[-1][1] < -1: continue
                c.taper(pts, np.array([0.2, 0.6, 1, 0.7]) * wide * (1 - t), 4); c.line(pts[1:3], 3 if wide < 1.5 else 2)
            out.append(c.out(2))
        P[f'burst{k}'] = (out, ax, ay, 27)
    # THE SHEET: thin and wet, runs hanging off its inner side
    w, h = 256, 22; life = np.zeros((h, w)); on = np.zeros((h, w)); r = np.random.default_rng(140); n = noise(w, 1, 9, 1, 141, 2)[0]
    for x in range(w):
        t = int(round(1 + 4 * n[x])); 
        if n[x] > 0.22: life[19 - t:19, x] = 0.5 + 0.5 * n[x]; on[19 - t:19, x] = 0.12; life[18, x] = 0.5 + 0.5 * n[x]; on[18, x] = 0.34; life[19 - t, x] = 0.5 + 0.4 * n[x]; on[19 - t, x] = -0.2
    for x in range(4, w, 13):
        x2 = x + int(r.integers(-4, 5)); l = int(r.integers(5, 14))
        for j in range(l): xx = (x2 + j // 2) % w; life[16 - j, xx] = 0.7 - 0.4 * j / l; on[16 - j, xx] = 0.15
    burn_map(life, on, 'gore'); return P

def rag(c, pts, wide, seed, thin=0.0, tail=0.35):
    """ONE LONG TORN RAG along `pts` (its head first): whole along its upper side, where a cold edge catches the light; frayed along the lower one, in threads that run the way it runs, never in teeth;
    long holes in it. `thin` 0 to 1: how far it has worn away; `tail` how much of its length runs out thin."""
    pts = np.array(pts, float); d = np.hypot(*np.diff(pts, axis=0).T); S = np.concatenate([[0], np.cumsum(d)]); L = S[-1]
    if L < 6 or wide < 0.8: return
    n = int(L * 2); s = np.linspace(0, L, n); x, y = np.interp(s, S, pts[:, 0]), np.interp(s, S, pts[:, 1]); gx, gy = np.gradient(x), np.gradient(y); g = np.maximum(np.hypot(gx, gy), 1e-6); ox, oy = -gy / g, gx / g; up = oy < 0; ox[up] *= -1; oy[up] *= -1
    v = s / L; env = np.minimum(1, 0.35 + v * 6) * np.clip((1 - v) / tail, 0, 1) ** 0.7; m = max(64, n)
    slow, quick = noise(m, 1, max(2, int(L / 15)), 1, seed, 1)[0][:n], noise(m, 1, max(3, int(L / 4)), 1, seed + 1, 1)[0][:n]; holes = noise(m, 24, max(2, int(L / 11)), 9, seed + 2, 1)[:, :n]; edge = noise(m, 1, max(2, int(L / 12)), 1, seed + 3, 1)[0][:n]
    a = np.array(c.im, np.uint8); h, w = a.shape
    for i in range(n):
        out = wide * env[i] * (0.45 + 0.6 * slow[i]) * (1 - 0.5 * thin) + (quick[i] - 0.5) * 1.4
        for q in np.arange(0, wide * 1.35, 0.5):
            on = q < out or (0.8 < q - out < 1.7 and slow[i] > 0.42 and quick[i] > 0.3)
            if q >= 1 and holes[min(23, int(q * 1.6)), i] > 0.74 - 0.4 * thin: on = False
            if not on: continue
            X, Y = int(round(x[i] - ox[i] * (q - wide * 0.4) + c.ax)), int(round(c.ay - (y[i] - oy[i] * (q - wide * 0.4))))
            if 0 <= X < w and 0 <= Y < h: a[Y, X] = (2 if edge[i] > 0.42 else 3) if q < 0.9 else (4 if q < 1.9 and edge[i] > 0.42 else (5 if holes[(int(q * 1.6) + 12) % 24, i] > 0.6 else 6))
    c.im = Image.fromarray(a); c.d = ImageDraw.Draw(c.im)
def shadow():
    P = {}
    for k in range(2):
        r = np.random.default_rng(150 + k); w, h, ax, ay = 124, 72, 56, 58; out = []; s = 1 if k else -1; ph = r.uniform(0, 6)
        # (one rag, that whips past him who is struck and is gone; he is seen all the while)
        way = [(-46 + 100 * v, 26 + s * 13 * np.sin(v * 4.4 + 0.5) + 9 * (v - 0.5)) for v in np.linspace(0, 1, 26)][::-1]
        for i in range(8):
            c = Can(w, h, ax, ay); u = i / 7; lo, hi = int(25 * max(0, u * 1.25 - 0.45)), int(25 * min(1, 0.4 + u * 1.5)); rag(c, [(x, y + np.sin(x * 0.09 + ph + u * 3) * 2) for x, y in way[lo:hi + 1][::-1]], 8.0 * (1 - 0.45 * u), 700 + 9 * k, max(0, u * 1.2 - 0.3)); out.append(c.out(4))
        P[f'burst{k}'] = (out, ax, ay, 30)
    # what stands on the floor: a strip of it, low, blown one way
    for k in range(4):
        r = np.random.default_rng(160 + k); w, h, ax, ay = 46, 32, 20, 25; out = []; ph, s = r.uniform(0, 6), 1 if k % 2 else -1
        for i in range(10): u = i / 9; g = (0.4, 0.8, 1, 1, 1, 0.95, 0.85, 0.7, 0.5, 0.3)[i]; c = Can(w, h, ax, ay); rag(c, [(s * (-11 + 32 * v * g), 2 + 9 * v ** 0.8 * g + np.sin(v * 5 + ph + u * 5) * 2.2 * v) for v in np.linspace(0, 1, 12)], 5.0 * g, 740 + k * 7, u * 0.7); out.append(c.out(3))
        P[f'rag{k}'] = (out, ax, ay, 0)
    # what trails behind a thing that flies: from its head (the anchor) upward, blowing
    for k in range(2):
        w, h, ax, ay = 24, 66, 12, 62; out = []
        for i in range(6): c = Can(w, h, ax, ay); rag(c, [(np.sin(v * 6 + i * 1.047 + k * 2) * 4 * v, 58 * v) for v in np.linspace(0, 1, 20)], 7.0, 780 + k * 7, 0.15, 0.6); out.append(c.out(3))
        P[f'tail{k}'] = (out, ax, ay, 0)
    # THE SHEET: that one rag along the blade's way (its whole edge inward, toward the light; frayed outward), and once in its length it runs out thin and begins again
    w, h = 256, 30; life = np.zeros((h, w)); on = np.zeros((h, w)); slow, quick, last, lit = (noise(w, 1, n, 1, 171 + n, 1)[0] for n in (9, 60, 14, 17)); hole = noise(w, h, 17, 9, 175, 1); thr = noise(w, 1, 23, 1, 176, 1)[0]
    for x in range(w):
        v = ((x + 40) % w) / w; env = min(1, v / 0.12) ** 0.7 * min(1, max(0, (0.84 - v) / 0.3)) ** 0.7
        if env <= 0.03: continue
        y0 = 11 + 6 * np.sin(v * 9.4) + 3 * (slow[x] - 0.5); wide = env * (5 + 6.5 * slow[x]) + (quick[x] - 0.5) * 1.6
        for y in range(h):
            q = y - y0
            if not (0 <= q < wide or (0.9 < q - wide < 2.1 and thr[x] > 0.5)): continue
            if q >= 1.2 and hole[y, x] > 0.76: continue
            life[y, x] = min(1, 0.5 + 0.5 * last[x] - 0.02 * q); on[y, x] = (-0.3 if lit[x] > 0.4 else -0.16) if q < 1.1 else (0.02 if q < 2.2 and lit[x] > 0.4 else (0.12 if hole[(y + 11) % h, x] > 0.6 else 0.26))
    burn_map(life, on, 'rags'); return P

def veils(w, h, X, Y, L, seed, wrap=0):
    """FLAT TORN BANKS OF SMOKE: long low veils one over the other (`L`: middle x, y, half its length, its thickness), each flat below, uneven above and torn at its ends; where two do not quite close
    there is a gap. Out: the tones: 2 a lit rim along the upper side, 3 and 4 the greys, 8 a gap with smoke over and under it (nothing in smoke by itself; what glows where something burns in it)."""
    a = np.zeros((h, w), np.uint8)
    for j, (x, y, R, T) in enumerate(L):
        if R < 3 or T < 0.7: continue
        k = X[0] - x; k = (k + wrap / 2) % wrap - wrap / 2 if wrap else k; v = k / R; r = noise(w, 1, max(3, w // 9), 1, seed + 3 * j, 1)[0]; q = noise(w, 1, max(5, w // 3), 1, seed + 3 * j + 1, 1)[0]; r, q = (np.roll(z, int(x)) for z in (r, q)); prof = np.clip(1 - np.abs(v) ** 1.7, 0, 1) ** 0.75
        top = y + T * prof * (0.35 + 0.95 * r) + (q - 0.5) * 1.3; low = y - T * 0.32 * prof - (q > 0.7) * 1.0; on = (np.abs(v) < 1) & (Y <= top) & (Y >= low); a[on] = 4 if j % 2 else 3; a[on & (Y < low + T * 0.3)] = 4; a[on & (Y > top - 1) & (r > 0.25)] = 2
    p = a > 0; over = np.zeros_like(p); under = np.zeros_like(p)
    for d in range(1, 4): over[d:] |= p[:-d]; under[:-d] |= p[d:]
    # (its ends run out in a point, not in a wall)
    g = ~p & over & under & (noise(w, h, max(4, w // 7), max(3, h // 3), seed + 50, 1) > 0.36); a[g & (np.roll(g, 1, 1) | np.roll(g, -1, 1))] = 8; return a
def bank(c, x, y, W, H, seed, go=0.0, thin=0.0, many=4):
    """One bank of them, W to either side of (x, y) and about H high: it drifts (`go`) and is drawn out thin (`thin` 0 to 1)."""
    h, w = np.array(c.im).shape; X, Y = np.meshgrid(np.arange(w) - c.ax + 0.5, c.ay - np.arange(h) - 0.5); r = np.random.default_rng(seed); L = []
    for j in range(many):
        z = j / max(1, many - 1); q = (0.12, -0.42, 0.4, -0.12, 0.3)[(j + seed // 20) % 5] + r.uniform(-0.1, 0.1), r.uniform(0.42, 0.74), r.uniform(0.6, 1.25), r.uniform(0.6, 1.5)
        L.append((x + W * q[0] + go * (0.4 + z) * q[3], y + H * (z * 1.35 - 0.5), W * (1 - 0.2 * z) * q[1] * (1 - 0.35 * thin), H * 0.5 * q[2] * (1 - 0.8 * thin) - 0.6 * thin))
    a = veils(w, h, X, Y, L, seed, 0); a[(a == 8) & (thin > 0.4)] = 0; b = np.array(c.im, np.uint8); b[a > 0] = a[a > 0]; c.im = Image.fromarray(b); c.d = ImageDraw.Draw(c.im)
def smoke():
    P = {}
    for k in range(2):
        w, h, ax, ay = 120, 76, 60, 64; out = []
        for i in range(14):
            t = i / 13; c = Can(w, h, ax, ay); g = min(1, 0.5 + t * 3); bank(c, (-6, 6)[k], 14 + 14 * t, 40 * g + 9 * t, 13 * g + 3 * t, 800 + 20 * k, 9 * t * (1, -1)[k], 0.12 + max(0, t - 0.2) * 1.2, 4); out.append(c.out(7))
        P[f'burst{k}'] = (out, ax, ay, 18)
    for k in range(4):
        w, h, ax, ay = 56, 50, 28, 42; out = []; s = 1 if k % 2 else -1
        for i in range(13): t = i / 12; c = Can(w, h, ax, ay); g = min(1, 0.45 + 3 * t); bank(c, 5 * t * s, 7 + 19 * t, 20 * g + 5 * t, 9 * g + 2 * t, 850 + 6 * k, 7 * t * s, max(0, t - 0.3) * 1.3, 3); out.append(c.out(5))
        P[f'puff{k}'] = (out, ax, ay, 0)
    # A FOG THAT LIES (what smoke is with poison in it): the same, thin, along the floor
    for k in range(2):
        w, h, ax, ay = 148, 40, 74, 26; out = []
        for i in range(14): t = i / 13; c = Can(w, h, ax, ay); g = min(1, 0.4 + t * 2.2); bank(c, (-9, 7)[k], 3, 66 * g + 8 * t, 7, 880 + 20 * k, 12 * t, max(0, t - 0.4) * 1.3, 4); out.append(c.out(6))
        P[f'fog{k}'] = (out, ax, ay, 15)
    for k in range(4):
        w, h, ax, ay = 64, 26, 32, 17; out = []; s = 1 if k % 2 else -1
        for i in range(13): t = i / 12; c = Can(w, h, ax, ay); bank(c, 5 * t * s, 3, 26 * min(1, 0.45 + 2 * t) + 5 * t, 5, 920 + 6 * k, 8 * t * s, max(0, t - 0.4) * 1.3, 3); out.append(c.out(5))
        P[f'mist{k}'] = (out, ax, ay, 0)
    # THE SHEET: long torn veils of it one over the other along the blade's end, and bare air once in its length; and the fog's: thin, few
    for name, seed, L in (('reek', 940, ((40, 21, 40, 6), (28, 14, 34, 7), (70, 8, 38, 5), (96, 16, 26, 6), (150, 20, 34, 6), (140, 12, 30, 6), (172, 7, 26, 4), (214, 17, 24, 5), (222, 10, 18, 4))), ('fog', 960, ((36, 19, 44, 4), (60, 13, 34, 4), (128, 17, 36, 4), (150, 11, 28, 3), (206, 18, 30, 3.5)))):
        w, h = 256, 28; X, Y = np.meshgrid(np.arange(w) + 0.5, np.arange(h) + 0.5); a = veils(w, h, X, Y, L, seed, w); last = noise(w, h, 11, 3, seed + 2, 1); life = np.where(a > 0, 0.4 + 0.6 * last, 0); on = np.select([a == 2, a == 3, a == 8], [-0.27, -0.1, 0.5], 0.05); burn_map(life, on, name)
    return P

def light():
    P = {}
    for name, w, h, ax, ay, X, slant in (('chips0', 92, 60, 46, 46, (-26, -14, 2, 15, 28), 0.9), ('chips1', 92, 60, 46, 46, (-30, -10, 7, 18, 25), 0.9)):
        r = np.random.default_rng(len(P) + 210); out = []; Q = [(x, r.uniform(15, 25), r.uniform(1.3, 2.1), abs(x) / 34 * 6) for x in X]
        for i in range(9):
            c = Can(w, h, ax, ay); a, b = ((0, 0.6), (0, 1.05), (0, 1), (0, 1), (0.15, 1), (0.35, 1), (0.55, 1), (0.72, 1), (0.86, 1))[i]
            for x, tall, wide, y0 in Q:
                s = slant * x / 26; go = i * 2.2 * (slant > 0.5); f = lambda v: (x + s * (tall * v + go), y0 * (slant < 0.5) + 6 * (slant > 0.5) + tall * v + go * 0.7); hw = wide * (1 - 0.06 * i); m = [f(v) for v in np.linspace(a, b, 4)]; c.taper(m, np.array([0.7, 1, 0.8, 0.3]) * hw + 0.6, 4); c.taper(m, np.array([0.5, 1, 0.7, 0.2]) * hw * 0.6, 1)
            out.append(c.out(2))
        P[name] = (out, ax, ay, 22)
    # HIS SHIELD: one short curved plate of his light, standing where it stands round him (his feet are the picture's anchor), sixteen ways; whole, and struck. Its face is see-through, its edges are not
    for k in range(16):
        w, h, ax, ay = 76, 66, 38, 44; a = 2 * np.pi * k / 16; n = np.linspace(a - 0.3, a + 0.3, 7); foot = [(np.cos(v) * 31, -np.sin(v) * 15.5) for v in n]; top = [(x * 1.05, y + 21 - 2.5 * (abs(j - 3) / 3) ** 3) for j, (x, y) in enumerate(foot)]; out = []
        for lit in (0, 1):
            c = Can(w, h, ax, ay); f = [(x, y + 3) for x, y in foot]; c.poly(f + top[::-1], 8 if not lit else 3); c.line(f, 5); c.line([f[0], top[0]], 4 if not lit else 2); c.line([f[-1], top[-1]], 4 if not lit else 2); c.line(top, 1); c.line([(x, y - 1) for x, y in top], 2)
            out.append(c.out(1))
        P[f'shield{k:02d}'] = (out, ax, ay, 0)
    # (and what stands where such a blow lands: one small plate, curved, that goes from its foot)
    for k in range(3):
        w, h, ax, ay = 30, 28, 15, 22; a = np.pi * (1.5, 1.24, 1.76)[k]; n = np.linspace(a - 0.5, a + 0.5, 6); out = []; foot = [(np.cos(v) * 16 - np.cos(a) * 16, (np.sin(v) - np.sin(a)) * 8) for v in n]
        for i in range(10):
            up, lo = ((9, 0), (17, 0), (16, 0), (16, 0), (16, 0), (16, 0), (16, 4), (16, 8), (16, 12), (16, 14))[i]; c = Can(w, h, ax, ay); f = [(x, y + lo) for x, y in foot]; t = [(x, y + up) for x, y in foot]; c.poly(f + t[::-1], 2 if i == 0 else 8); c.line(f, 5); c.line([f[0], t[0]], 4); c.line([f[-1], t[-1]], 4); c.line(t, 1); out.append(c.out(1))
        P[f'ward{k}'] = (out, ax, ay, 0)
    # (his own light: a nick cut into the floor, that closes from its ends)
    for k in range(3):
        w, h, ax, ay = 44, 26, 22, 13; out = []; b = (0.5, -0.5, 0.12)[k]
        for i in range(8): c = Can(w, h, ax, ay); z = 19 * (0.6, 1, 1, 0.9, 0.75, 0.55, 0.35, 0.18)[i]; m = [(z * v, z * v * b) for v in np.linspace(-1, 1, 6)]; c.taper([(x, y - 1) for x, y in m], [0, 0.9, 1.4, 1.4, 0.9, 0], 6); c.taper(m, [0, 0.5, 1, 1, 0.5, 0], 1 if i < 3 else 3); out.append(c.out(1))
        P[f'nick{k}'] = (out, ax, ay, 0)
    # THE SHEET: short strokes of it, each across the band, in twos and threes, and bare air between: open, never a ring
    w, h = 256, 18; life = np.zeros((h, w)); on = np.zeros((h, w)); n = noise(w, h, 50, 5, 221, 1)
    for x0, long, y0, y1, thick, last in ((2, 40, 7, 15, 1.8, 1.0), (14, 24, 3, 8, 1.1, 0.7), (72, 30, 9, 15, 1.5, 0.85), (112, 44, 5, 14, 1.9, 0.95), (128, 20, 2, 6, 1.0, 0.6), (184, 34, 8, 15, 1.6, 0.9), (194, 18, 4, 8, 1.0, 0.6)): stroke(life, on, x0, long, y0, y1, thick, last, n)
    burn_map(life, on, 'dashes'); return P

def ground(kind, R=88):
    """WHAT A WORD LEAVES STANDING ON THE FLOOR (attack_pile.gd ground), R dots to its rim, seen flat, whole and three pictures more as it goes: many small marks of the stuff, each lying the way round,
    closer at the rim, bare floor between. No ring, no disc, no island, nothing that runs out from the middle."""
    w, h, ax, ay = 2 * R + 8, R + 16, R + 4, R // 2 + 10; r = np.random.default_rng({'wind': 1, 'glass': 2, 'steel': 3, 'blood': 4, 'shadow': 5, 'light': 6}[kind] + 600); out = []; M = []
    for i in range(30):
        a = i * 2.39996 + r.uniform(-0.25, 0.25); far = ((i + 0.7) / 30) ** 0.42 * 0.93; M.append((a, far, r.uniform(0.75, 1.25), r.uniform(-0.3, 0.3), r.uniform(0, 1)))
    for gone in (0, 0.25, 0.5, 0.75):
        c = Can(w, h, ax, ay)
        for a, far, s, off, last in sorted(M, key=lambda q: -np.sin(q[0]) * q[1]):
            if last < gone: continue
            s *= 1 - 0.5 * gone; x, y = np.cos(a) * far * R, np.sin(a) * far * R * 0.5; b = a + np.pi / 2 + off; long = lambda n: [(np.cos(a + q / (far * R + 6)) * far * R * (1 - 0.1 * off * q / n), np.sin(a + q / (far * R + 6)) * far * R * 0.5 * (1 - 0.1 * off * q / n)) for q in np.linspace(-n, n, 7)]
            if kind == 'wind': m = long(17 * s); c.taper([(u, v - 1.3) for u, v in m], np.sin(np.linspace(0, 3.14, 7)) * 0.9, 5); c.taper(m, np.sin(np.linspace(0, 3.14, 7)) * 0.9, 2)
            elif kind == 'light': m = long(8 * s); c.taper([(u, v - 1.2) for u, v in m], [0.3, 0.9, 1.2, 1.2, 1.2, 0.9, 0.3], 5); c.taper(m, [0, 0.6, 1, 1, 1, 0.6, 0], 3 if off > 0 else 2)
            elif kind == 'steel':
                m = long(20 * s); c.taper([(u, v - 1) for u, v in m], 0.6, 7); c.taper(m, 0.4, 5)
                for u, v in m[1::4]: c.poly([(u - 1, v), (u + 1, v), (u + 1, v + 2), (u - 1, v + 2)], 3)
            elif kind == 'shadow': rag(c, long(17 * s), 5 * s, 640 + int(a * 10))
            elif kind == 'blood': n = 9; c.poly([(x + np.cos(6.283 * j / n) * 7 * s * (1 + 0.45 * np.sin(j * (2.2 + off * 3) + a * 3)), y + np.sin(6.283 * j / n) * 3 * s * (1 + 0.45 * np.sin(j * (2.2 + off * 3) + a * 3))) for j in range(n)], 6 if off > 0 else 5); g = a * 5.3; c.poly([(x + np.cos(g) * 12 * s + d, y + np.sin(g) * 6 * s + e) for d, e in ((-1.5, 0), (0, 1), (1.5, 0), (0, -1))], 5)
            else: q = [(x - 7 * s, y - 1), (x + 4 * s, y - 3 * s), (x + 8 * s, y + 2), (x - 3 * s, y + 4 * s)]; pane(c, q, 7, 1 if off > 0 else 2, 4)
        out.append(c.out(2))
    return out, ax, ay, 0

ALL = {'stone': stone, 'wind': wind, 'glass': glass, 'steel': steel, 'blood': blood, 'shadow': shadow, 'smoke': smoke, 'light': light}
PAL = {'stone': ('#e8e0d2', '#c2b8aa', '#7a7078', '#4a424e', '#ddd6cc', '#8c8490', '#161020', '#000000'), 'wind': ('#f2f4ea', '#d2d8cc', '#a2aa9e', '#7e867e', '#5a625e', '#444a4a', '#2c3234', '#ffffff'),
       'glass': ('#f0fafa', '#c4dcdc', '#92b4b8', '#64888e', '#44646c', '#8fb0b4', '#1c2c34', '#ffffff'), 'steel': ('#ffffff', '#dfe5ec', '#a9b4c2', '#77839a', '#4b5670', '#262c40', '#141826', '#ffffff'),
       'blood': ('#f0b0a4', '#d2564e', '#a82e34', '#7e1c2a', '#581422', '#380e1a', '#20080f', '#ffffff'), 'shadow': ('#c6bcd0', '#8e82a0', '#5e5472', '#3e364e', '#282236', '#16121f', '#0c0a14', '#ffffff'),
       'smoke': ('#a8a4a8', '#837e86', '#5f5a66', '#444050', '#322e3e', '#221e2c', '#16121e', '#ffffff'), 'light': ('#ffffff', '#c8fbf6', '#74e6ea', '#2aa9c4', '#1a6f92', '#124a6c', '#0e2c48', '#ffffff')}
if __name__ == '__main__':
    for name in (sys.argv[1].split(',') if len(sys.argv) > 1 else list(ALL)):
        P = ALL[name]()
        if name not in ('stone', 'smoke'): P['ground'] = ground(name)
        sheet = lay(P, name, 1024)
        if len(sys.argv) > 2:
            C = np.array([[150, 142, 144]] + [[int(c[i:i + 2], 16) for i in (1, 3, 5)] for c in PAL[name]], np.uint8); Image.fromarray(C[sheet // 25]).save(f'{sys.argv[2]}/p_{name}.png')
