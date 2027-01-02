#!/usr/bin/env python3
"""THE SIX'S BUTTONS: pictures, a move each, painted as flat pieces with one light (from up and left) and a dark rim, 32 by 32 dots
as the bar's own (hud.png). Writes godot/assets/hud/six.png: a row a hero, tap, hold, big move. `python3 tools/heroes6_buttons.py`"""
import math, os
from PIL import Image, ImageDraw
Z = 8
N = 32
RIM = (16, 14, 30)
W, C1, C2, C3, C4 = '#f2ffff', '#a5f6ff', '#3cd6ee', '#168fb2', '#0c4a6c'
B1, B2, B3, B4 = '#f6f1e2', '#d6ccb8', '#9a8e80', '#5d5358'
S1, S2, S3, S4 = '#eef2fb', '#b3bbd4', '#737b9e', '#41446a'
F1, F2, F3, F4 = '#fff6be', '#ffcb3f', '#ff8a1f', '#cf3f1c'
J1, J2, J3, J4 = '#dcffec', '#6ee7b4', '#23a47c', '#0e5a4d'
O1, O2, O3 = '#c98a55', '#935a3a', '#5b3630'
G1, G2, G3 = '#ffe08a', '#d69a3c', '#8c5a2a'
R1, R2, R3 = '#f0745a', '#c63f3a', '#7d2536'
K1, K2, K3 = '#6d6886', '#464160', '#2b2743'


class P:
    """One picture: pieces laid one over another, then taken down to dots, each the colour most of it is."""
    def __init__(s):
        s.im = Image.new('RGBA', (N * Z, N * Z), (0, 0, 0, 0)); s.d = ImageDraw.Draw(s.im); s.t = (0, 0, 0, 1)
        s.bare = []

    def at(s, x=0, y=0, a=0, k=1):
        s.t = (x, y, math.radians(a), k); return s

    def m(s, p):
        x, y, a, k = s.t; u, v = p[0] * k, p[1] * k
        return (x + u * math.cos(a) - v * math.sin(a), y + u * math.sin(a) + v * math.cos(a))

    def poly(s, pts, c):
        s.d.polygon([(q[0] * Z, q[1] * Z) for q in map(s.m, pts)], fill=c); return s

    def oval(s, x, y, rx, ry, c, a=0):
        a = math.radians(a)
        return s.poly([(x + rx * math.cos(i / 8) * math.cos(a) - ry * math.sin(i / 8) * math.sin(a), y + rx * math.cos(i / 8) * math.sin(a) + ry * math.sin(i / 8) * math.cos(a)) for i in range(51)], c)

    def sweep(s, x, y, r, a0, a1, w, c, fat=.6, sq=1.0):
        """A blade of a sweep: thin at both ends, `w` wide at `fat` of its way, its outer edge the circle's."""
        o, n = [], []
        for i in range(41):
            u = i / 40; a = math.radians(a0 + (a1 - a0) * u)
            k = math.sin(math.pi * (u ** (math.log(.5) / math.log(fat))))
            o.append((x + r * math.cos(a), y + r * math.sin(a) * sq)); n.append((x + (r - w * k) * math.cos(a), y + (r - w * k) * math.sin(a) * sq))
        return s.poly(o + n[::-1], c)

    def streak(s, a, b, w, c, fat=.6):
        dx, dy = b[0] - a[0], b[1] - a[1]; l = math.hypot(dx, dy); nx, ny = -dy / l * w / 2, dx / l * w / 2
        m = (a[0] + dx * fat, a[1] + dy * fat)
        return s.poly([a, (m[0] + nx, m[1] + ny), b, (m[0] - nx, m[1] - ny)], c)

    def slash(s, a, b, w, dark, mid, lit):
        return s.streak(a, b, w, dark).streak(a, b, w * .68, mid).streak(a, b, w * .32, lit)

    def spark(s, x, y, r, c):
        return s.poly([(x, y - r), (x + r * .28, y - r * .28), (x + r, y), (x + r * .28, y + r * .28), (x, y + r), (x - r * .28, y + r * .28), (x - r, y), (x - r * .28, y - r * .28)], c)

    def burst(s, x, y, rs, c, a=0):
        n = len(rs) * 2
        return s.poly([(x + (rs[i // 2] if i % 2 == 0 else rs[i // 2] * .45) * math.cos(math.radians(a + 360 * i / n)), y + (rs[i // 2] if i % 2 == 0 else rs[i // 2] * .45) * math.sin(math.radians(a + 360 * i / n))) for i in range(n)], c)

    def done(s):
        out = Image.new('RGBA', (N, N), (0, 0, 0, 0)); src = s.im.load(); o = out.load()
        for y in range(N):
            for x in range(N):
                n = {}
                for j in range(Z):
                    for i in range(Z):
                        c = src[x * Z + i, y * Z + j]; n[c] = n.get(c, 0) + 1
                clear = sum(v for c, v in n.items() if c[3] == 0)
                if clear <= Z * Z * .55:
                    o[x, y] = max((v, c) for c, v in n.items() if c[3])[1]
        rim = out.copy(); r = rim.load()
        for y in range(N):
            for x in range(N):
                if o[x, y][3] == 0 and any(0 <= x + i < N and 0 <= y + j < N and o[x + i, y + j][3] for i, j in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                    r[x, y] = RIM + (255,)
        return rim


# ---- things more than one picture has
def knife(p, x, y, a, k=1.0, c=(W, C1, C3)):
    p.at(x, y, a, k)
    p.poly([(-8.5, -1.3), (-3, -1.3), (-3, 1.3), (-8.5, 1.3)], K2).poly([(-8.5, -1.3), (-3, -1.3), (-3, 0), (-8.5, 0)], K1)
    p.poly([(-3.6, -2.6), (-2, -2.6), (-2, 2.6), (-3.6, 2.6)], S3)
    p.poly([(-2, -2), (4, -2.6), (9.5, 0), (4, 2.6), (-2, 2)], c[2]).poly([(-2, -2), (4, -2.6), (9.5, 0), (-2, .4)], c[0])
    return p.at()

def wand(p, x, y, a, k=1.0):
    p.at(x, y, a, k)
    p.poly([(-11, -1.9), (4, -2.2), (4, 2.2), (-11, 1.9)], B3).poly([(-11, -1.9), (4, -2.2), (4, .5), (-11, .4)], B1)
    p.poly([(-12.5, -2.8), (-9.6, -2.8), (-9.6, 2.8), (-12.5, 2.8)], B2).poly([(-5, -2.3), (-3.2, -2.3), (-3.2, 2.3), (-5, 2.3)], G2)
    p.poly([(4, -2.9), (5.8, -2.9), (5.8, 2.9), (4, 2.9)], K2)
    p.poly([(5.8, -2.4), (8, -3.2), (12, 0), (8, 3.2), (5.8, 2.4)], C3).poly([(5.8, -2.4), (8, -3.2), (12, 0), (5.8, .3)], C1)
    return p.at()

def gladius(p, x, y, a, k=1.0):
    p.at(x, y, a, k)
    p.oval(-11.5, 0, 1.9, 1.9, G2).poly([(-10, -1.3), (-5.5, -1.3), (-5.5, 1.3), (-10, 1.3)], O2)
    p.poly([(-6, -4), (-3.8, -4), (-3.8, 4), (-6, 4)], G2).poly([(-6, -4), (-3.8, -4), (-3.8, -.5), (-6, -.5)], G1)
    p.poly([(-3.8, -2.6), (8, -2.6), (13, 0), (8, 2.6), (-3.8, 2.6)], S3).poly([(-3.8, -2.6), (8, -2.6), (13, 0), (-3.8, 0)], S1)
    return p.at()

def head(p, x, y, r, spikes=8, a=12):
    # (the ball of her flail: round steel and stout spikes, nothing in it)
    for i in range(spikes):
        t = math.radians(a + 360 / spikes * i); u = (math.cos(t), math.sin(t)); v = (-u[1], u[0])
        p.poly([(x + v[0] * r * .42 + u[0] * r * .7, y + v[1] * r * .42 + u[1] * r * .7), (x + u[0] * r * 1.7, y + u[1] * r * 1.7), (x - v[0] * r * .42 + u[0] * r * .7, y - v[1] * r * .42 + u[1] * r * .7)], S1 if u[0] + u[1] < -.2 else S2 if u[1] < .5 else S3)
    return p.oval(x, y, r, r, S4).oval(x - r * .12, y - r * .14, r * .84, r * .82, S3).oval(x - r * .24, y - r * .28, r * .58, r * .54, S2).oval(x - r * .36, y - r * .4, r * .28, r * .26, S1)

def flames(p, x, y, w, h, cs, tongues=5):
    for k, c in zip((1, .72, .42), cs):
        pts = [(x - w * k, y)]
        for i in range(tongues):
            u = (i + .5) / tongues * 2 - 1; t = h * k * (1 - .45 * abs(u)) * (1 if i % 2 == 0 else .72)
            pts += [(x + w * k * (u - .02), y - t), (x + w * k * (u + 1 / tongues), y - t * .45)]
        p.poly(pts + [(x + w * k, y)], c)
    return p

def bone(p, a, b, w=1.7):
    dx, dy = b[0] - a[0], b[1] - a[1]; l = math.hypot(dx, dy); nx, ny = -dy / l * w / 2, dx / l * w / 2
    p.poly([(a[0] + nx, a[1] + ny), (b[0] + nx, b[1] + ny), (b[0] - nx, b[1] - ny), (a[0] - nx, a[1] - ny)], B1)
    return p.oval(b[0], b[1], w * .68, w * .68, B2)


# ---- the necromancer
def reap(p):
    p.sweep(13, 17, 15.5, 20, -78, 3.2, C3).sweep(13, 17, 15.5, 12, -70, 1.7, C1)
    p.poly([(8.2, 30.5), (18.2, 5.5), (20.6, 6.5), (10.8, 31)], B3).poly([(8.2, 30.5), (18.2, 5.5), (19.4, 6), (9.4, 30.8)], B1)
    for i in range(4):
        x, y = 10.4 + i * 1.9, 24.8 - i * 4.7; p.poly([(x + 1.6, y + .6), (x + 5, y + .2), (x + 2.6, y - 1.6)], B2)
    p.poly([(21, 3.6), (14, 1.6), (7, 4), (1.6, 13), (7.8, 8.4), (13, 7.6), (19.6, 9)], S4).poly([(21, 3.6), (14, 1.6), (7, 4), (1.6, 13), (7.4, 6.8), (13, 5), (20.2, 6)], B1)
    return p.poly([(1.6, 13), (7.8, 8.4), (13, 7.6), (13, 6.5), (7.6, 7.5)], C2)

def boneburst(p):
    p.burst(16, 27, [12, 9, 14, 10, 13, 15, 9], C4, 180).burst(16, 27.5, [9, 7, 11, 8, 10, 11, 7], C2, 180)
    for b, t in (((11.5, 14.5), (8, 9.5)), ((14, 13), (12.6, 6.4)), ((17, 13), (18.2, 5.4)), ((19.8, 14.4), (23.6, 8.4))):
        bone(p, (16, 19), b, 2.1); bone(p, b, t, 1.9)
    e = {0: (7.6, 5.2), 1: (12.6, 2), 2: (19.4, 1.4), 3: (26.4, 4.6)}
    for i, t in enumerate(((8, 9.5), (12.6, 6.4), (18.2, 5.4), (23.6, 8.4))): p.streak(t, e[i], 2.2, B1, .2)
    bone(p, (18, 20), (24, 16.5), 2.1); p.streak((24, 16.5), (28.5, 15.6), 2.2, B1, .2)
    p.poly([(12, 16.5), (20.5, 16.5), (19, 22), (18.4, 29), (13.6, 29), (13.4, 22)], B3).poly([(12, 16.5), (18, 16.5), (16, 22), (15.6, 29), (13.6, 29), (13.4, 22)], B1)
    p.poly([(3, 31), (7, 27.4), (12, 29), (16, 27.2), (21, 29), (26, 27), (29.5, 31)], K2)
    return p.poly([(3, 31), (7, 27.4), (12, 29), (9, 31)], K1)

def harvest(p):
    for i in range(15):
        a = math.radians(150 + i * 19); r = 14.8 if i % 2 else 13.4
        p.poly([(16 + 10.4 * math.cos(a - .15), 16 + 10.4 * math.sin(a - .15)), (16 + r * math.cos(a + .2), 16 + r * math.sin(a + .2)), (16 + 10.4 * math.cos(a + .13), 16 + 10.4 * math.sin(a + .13))], B2 if i < 8 else B3)
    p.sweep(16, 16, 12, 128, 424, 6.6, B3, .45).sweep(16, 16, 11.6, 134, 418, 5.2, B1, .45)
    p.sweep(16, 16, 8, 140, 412, 2.8, C2, .45).sweep(16, 16, 7.4, 160, 380, 1.4, W, .45)
    p.poly([(14.4, 7), (17.6, 7), (17.8, 31), (14.2, 31)], B4).poly([(14.4, 7), (16.2, 7), (16.2, 31), (14.2, 31)], B2)
    return p.poly([(13, 14.6), (19, 14.6), (19, 17), (13, 17)], G2)


# ---- the assassin
def stab(p):
    p.slash((3, 6), (29, 15), 4.6, J4, J3, J1).slash((17, 2), (28, 29), 4, J4, J3, J2)
    knife(p, 12.6, 19.4, -45, 1.5, (W, C1, J3))
    return p.spark(24.4, 7.6, 4.6, W)

def lastone(p):
    for a, b, w in (((3, 27), (29, 20), 5), ((1, 8), (31, 13), 5.4), ((6, 31), (25, 1), 6), ((8, 1), (26, 31), 6)):
        p.slash(a, b, w, J4, J3, J1)
    return p.spark(16, 15.6, 6.4, W)

def juggle(p):
    p.streak((3, 31), (8, 18), 3, C3).streak((29, 31), (24, 18), 3, C3).streak((16, 32), (16, 20), 3, C2)
    knife(p, 6.4, 17.4, -108, 1.1); knife(p, 25.6, 17.4, -72, 1.1)
    return knife(p, 16, 12.4, -90, 1.24)


# ---- the cannoneer
def gun(p, x, y, a, k=1.0):
    p.at(x, y, a, k)
    p.poly([(-11, -5), (6, -5.4), (6, 5.4), (-11, 5)], K3).poly([(-11, -5), (6, -5.4), (6, -1), (-11, -1)], K1)
    for u in (-9.5, -3, 3): p.poly([(u, -6), (u + 3, -6), (u + 3, 6), (u, 6)], G3).poly([(u, -6), (u + 3, -6), (u + 3, 0), (u, 0)], G1)
    p.oval(7, 0, 2.6, 6.6, G2).oval(7.6, 0, 1.9, 4.9, '#100c1c')
    return p.at()

def cshot(p):
    p.burst(22, 11, [11, 8, 12, 9, 11, 8, 10], F4, 20).burst(22, 11, [8, 6, 9, 7, 8, 6, 7.5], F2, 20)
    gun(p, 10.6, 21.4, -42, .95)
    return p.oval(24, 8, 5, 5, K3).oval(23.4, 7.4, 3.9, 3.9, K2).oval(22.4, 6.2, 1.7, 1.5, S2)

def keg(p):
    # (a whole barrel, as high as the button: staves that swell, three iron hoops, the fuse in its lid burning in his own light)
    B = [(5.4, 9), (3.6, 14), (3, 19), (3.6, 25), (5.4, 31), (21.6, 31), (23.4, 25), (24, 19), (23.4, 14), (21.6, 9)]
    p.poly(B, O2).poly([(5.4, 9), (3.6, 14), (3, 19), (3.6, 25), (5.4, 31), (9.4, 31), (8.4, 25), (8, 19), (8.4, 14), (9.4, 9)], O1).poly([(18, 9), (19, 14), (19.4, 19), (19, 25), (18, 31), (21.6, 31), (23.4, 25), (24, 19), (23.4, 14), (21.6, 9)], O3)
    for x in (13.2,): p.poly([(x, 9), (x + .9, 9), (x + 1.1, 31), (x + .2, 31)], O3)
    for y, w in ((10.6, 9.4), (18, 11), (26, 10)): p.poly([(13.5 - w, y), (13.5 + w, y), (13.5 + w, y + 2.6), (13.5 - w, y + 2.6)], S4).poly([(13.5 - w, y), (11, y), (11, y + 2.6), (13.5 - w, y + 2.6)], S2)
    p.oval(13.5, 9, 8.2, 2.7, O3).oval(13.5, 8.8, 6.5, 1.8, O1)
    p.sweep(20.6, 8.4, 7, 188, 280, 1.9, B2, .5)
    return p.burst(23.6, 3.8, [5.6, 4, 5, 4.4, 5.4, 4], C3, 10).spark(23.6, 3.8, 5, C1)

def cbig(p):
    flames(p, 16, 31, 15.5, 21, (F4, F3, F2), 7)
    for x, y, r in ((4, 11, 1.8), (28, 12, 2), (25, 5, 1.3)): p.poly([(x - r, y), (x, y - r), (x + r, y - .3), (x + r * .4, y + r)], K2)
    p.oval(16, 15, 9.4, 9.4, K3).oval(15, 14, 7.6, 7.4, K2).oval(12.6, 11.2, 3.6, 3, K1).oval(11.8, 10.2, 1.7, 1.3, S1)
    p.poly([(14, 6.6), (18, 6.6), (18, 3.6), (14, 3.6)], G2).sweep(21, 5, 4.5, 170, 280, 1.6, B2, .5)
    flames(p, 16, 31.5, 12.5, 9.5, (F3, F2, F1), 5)
    return p.spark(22.6, 2.8, 3.4, F1)


# ---- the gladiator
def thrust(p):
    p.streak((2, 17), (22, 1.5), 3, C3).streak((14, 30), (31, 15), 3, C3).streak((3, 16.4), (20, 3), 1.2, C1).streak((16, 28.6), (30, 16), 1.2, C1)
    gladius(p, 14.6, 17.4, -45, 1.18)
    return p.spark(26, 6, 5.2, W).spark(26, 6, 3, C1)

def finish(p):
    p.burst(16, 24, [15, 9, 13, 15, 13, 9, 15, 6, 6], C4, 180).burst(16, 24.4, [11, 7, 10, 12, 10, 7, 11, 5, 5], C2, 180)
    gladius(p, 16, 13.4, 90, 1.12)
    p.poly([(2, 31), (6, 27.4), (12, 28.8), (15.4, 25), (18, 28.6), (25, 27), (30, 31)], K2).poly([(2, 31), (6, 27.4), (12, 28.8), (10, 31)], K1)
    return p.streak((16, 25), (10, 31), 1.6, W).streak((16, 25), (21, 31), 1.6, W)

def discus(p):
    p.streak((0.5, 29), (17, 14), 3.4, C3).streak((0.5, 21), (15, 9), 2.4, C2).streak((9, 31), (23, 21), 2.6, C2)
    p.oval(18.6, 13.6, 13, 9.2, G3, -32).oval(18.2, 13, 12.2, 8.4, G1, -32).oval(18.4, 13.4, 9.9, 6.6, R3, -32).oval(17.8, 12.7, 9, 5.6, R2, -32)
    p.streak((10, 13), (25.4, 7.8), 2.6, R1, .4)
    return p.oval(18.8, 13.6, 4.1, 3.1, G3, -32).oval(18.4, 13, 3.3, 2.4, G1, -32).oval(17.6, 12.4, 1.3, .9, W)


# (with two swords)
def twincut(p):
    p.sweep(16, 17, 15, 200, 300, 3.4, C3).sweep(16, 17, 14.6, 212, 292, 1.4, C1)
    gladius(p, 14.4, 17.6, -45, 1.05); gladius(p, 17.6, 17.6, -135, 1.05)
    return p.spark(16, 14.6, 4.6, W)

def twinfinish(p):
    p.sweep(16, 23, 14.6, -20, 200, 3.8, C3).sweep(16, 23, 14.4, 0, 180, 1.7, C1)
    p.streak((13, 27), (15, 14), 2.6, C2).streak((19.6, 26), (17.6, 13), 1.8, C3)
    gladius(p, 16.4, 9.6, -58, 1.0)
    return p.spark(24.4, 4.4, 4.4, W)

def heads(p):
    # (two hoods, and the leap over them, sword first)
    for x in (8.5, 23.5):
        p.poly([(x - 6.4, 31), (x - 5.6, 24.4), (x, 18.6), (x + 5.6, 24.4), (x + 6.4, 31)], K2).poly([(x - 5, 31), (x - 4.4, 25), (x - .4, 20.6), (x - 1, 31)], K1)
        p.poly([(x - 2.8, 27.4), (x, 24.6), (x + 2.8, 27.4), (x + 2, 31), (x - 2, 31)], RIM)
    p.sweep(15, 19, 13.4, 180, 318, 4.2, C3).sweep(15, 19, 13, 192, 314, 2, C1)
    gladius(p, 22.6, 12.4, 50, 1.0)
    return p.spark(5, 14.6, 3.6, W)


def encore(p):
    # (the blur from one to the next, a spark at each, and the blade at the head of it)
    for a, b in (((1.6, 27.6), (13, 20.4)), ((12.2, 21), (9.6, 9.4))):
        p.streak(a, b, 4.6, C4, .7).streak(a, b, 3.2, C3, .7).streak(a, b, 1.5, C1, .7)
    p.streak((8.6, 10), (30, 17), 5.4, C4, .7).streak((8.6, 10), (29, 16.6), 3.8, C3, .7).streak((9, 10), (27, 16), 1.8, C1, .7)
    gladius(p, 20.4, 23.4, -38, 1.05)
    return p.spark(13, 21, 4.2, W).spark(9.2, 9.2, 4.8, W)


H1, H2, H3, H4 = '#f6c08e', '#dc9061', '#a85a44', '#6a3138'
def caught(p):
    # (the crowd arms him: a trident out of the stands, its stroke behind it, and his bracered hand shut round its shaft)
    p.streak((0, 23), (17, 6), 3.2, C3, .5).streak((1.4, 21.4), (14.6, 8.2), 1.2, C1, .5).streak((6, 32), (20, 20), 3, C3, .4)
    # (the arm, up from below on the right: gold to the wrist)
    p.at(13.4, 18.6, 45, 1.0)
    p.poly([(5, -3.6), (24, -6), (24, 6), (5, 3.6)], G3).poly([(5, -3.6), (24, -6), (24, 1.6), (5, 1)], G2).poly([(5, -3.6), (24, -6), (24, -2.6), (5, -1.5)], G1)
    p.poly([(4.4, -4.6), (7.4, -4.9), (7.4, 4.9), (4.4, 4.6)], G3).poly([(4.4, -4.6), (7.4, -4.9), (7.4, .6), (4.4, .6)], F1)
    # (the trident, up and to the right: the shaft, the bar, two bent tines and a long one)
    p.at(13.4, 18.6, -45, 1.0)
    p.poly([(-17, -1.6), (9, -1.6), (9, 1.6), (-17, 1.6)], R3).poly([(-17, -1.6), (9, -1.6), (9, 0), (-17, 0)], R1)
    for v, c in ((-1, S1), (1, S2)):
        p.poly([(8, 0), (8, v * 2), (9.6, v * 6.9), (17, v * 7.3), (21.6, v * 5), (17, v * 3.7), (11.6, v * 3.9), (11, 0)], c)
    p.poly([(8, -1.3), (17, -1.2), (16.6, -2.9), (24.4, 0), (16.6, 2.9), (17, 1.2), (8, 1.3)], S2).poly([(8, -1.3), (17, -1.2), (16.6, -2.9), (24.4, 0), (8, 0)], W)
    p.poly([(6.4, -2.4), (9.4, -2.4), (9.4, 2.4), (6.4, 2.4)], G2).poly([(6.4, -2.4), (9.4, -2.4), (9.4, 0), (6.4, 0)], G1)
    # (the fist over it: three fingers and the fourth half hidden, side by side along the shaft, the thumb across them)
    p.poly([(-6, -4), (-5, -5), (4.6, -5), (5.6, -4), (5.6, 4.6), (-6, 4.6)], H3)
    for u, w in ((-5.8, 2.5), (-2.3, 2.5), (1.2, 2.5), (4.5, 1.1)):
        p.poly([(u, -4.2), (u + w * .3, -5), (u + w * .7, -5), (u + w, -4.2), (u + w, 2.4), (u, 2.4)], H2).poly([(u, -4.2), (u + w * .3, -5), (u + w * .7, -5), (u + w, -4.2), (u + w, -1.6), (u, -1.6)], H1)
    for u in (-2.8, .7, 4.2): p.poly([(u - .55, -4.6), (u + .55, -4.6), (u + .55, 2.6), (u - .55, 2.6)], H4)
    p.poly([(-5.4, 2.6), (3.4, 2.4), (4.6, 3.6), (3.4, 5), (-5.4, 5)], H2).poly([(-5.4, 2.2), (3.4, 2), (3.4, 2.7), (-5.4, 2.9)], H4)
    return p.at()


# ---- the cleric
def flail(p):
    p.sweep(15, 17, 15.6, 118, -30, 5, C3, .7).sweep(15, 17, 15.6, 100, -20, 2.6, C1, .7)
    p.poly([(1.4, 27.4), (5, 29.6), (12, 13.4), (8.6, 11.6)], O3).poly([(1.4, 27.4), (3, 28.4), (10, 12.4), (8.6, 11.6)], O1)
    p.poly([(7.6, 13), (9.2, 9.6), (13.4, 11.6), (11.8, 15)], S2)
    for i, (x, y) in enumerate(((12.4, 7.2), (16, 4.4), (20, 4.6), (23, 7.6))):
        p.oval(x, y, 2.5, 2.5, RIM).oval(x, y, 1.9, 1.9, S1 if i % 2 else S2).oval(x, y, .8, .8, RIM)
    return head(p, 23.6, 16, 5.2, 7, 14)

def ward(p):
    # (the shield she carries: broad above, four facets, a blunt point below)
    o = [(16, 1.4), (26.6, 3), (28.4, 9.6), (25.4, 19.4), (18, 30.6), (14, 30.6), (6.6, 19.4), (3.6, 9.6), (5.4, 3)]
    p.poly(o, W); q = lambda x, y: (16 + (x - 16) * .86, 15 + (y - 15) * .88); i = [q(*v) for v in o]; m = (16, 12.4)
    p.poly([m, i[0], i[8], i[7]], C1).poly([m, i[2], i[1], i[0]], C3).poly([m, i[7], i[6], i[5], q(16, 30.6)], C2).poly([m, q(16, 30.6), i[4], i[3], i[2]], C4)
    p.streak(m, i[0], 1.2, W, .5).streak(m, q(16, 30.6), 1.2, C1, .3)
    return p.spark(27, 5.4, 4.4, W)

def judge(p):
    p.streak((31, 9), (15, 25), 6, C3, .7).streak((21, 0), (7, 15), 6, C3, .7).streak((30.4, 9.4), (17, 23), 3, C1, .7).streak((20.4, .6), (9, 13), 3, C1, .7)
    for i in range(5): p.oval(20.4 + i * 2.5, 10.8 - i * 2.5, 1.9, 1.9, S2 if i % 2 else S3)
    flames(p, 16, 31, 15.5, 13, (C4, C3, C2), 7)
    head(p, 14.4, 17, 7.2, 9, 5)
    return flames(p, 16, 31.5, 14, 7, (C2, C1, W), 6)


# ---- the gunslinger
def shot(p):
    p.burst(24.4, 7.6, [8, 6, 7.6, 6, 8, 6], C3, 15).burst(24.4, 7.6, [5.6, 4.4, 5.4, 4.4, 5.6, 4.4], C1, 15)
    wand(p, 12, 20, -45, 1.14)
    return p.streak((21, 11), (31, 1), 3, W)

def fan(p):
    for i, a in enumerate((-86, -66, -46, -26, -6)):
        t = math.radians(a); u = (math.cos(t), math.sin(t)); r = 27 if i != 2 else 29
        a0, b0 = (7 + u[0] * 10, 25 + u[1] * 10), (6 + u[0] * r, 26 + u[1] * r)
        p.streak(a0, b0, 4, C3, .82).streak(a0, b0, 2, W if i == 2 else C1, .82)
    wand(p, 9.4, 22.6, -46, .86)
    return p

def dance(p):
    p.sweep(16, 16, 15, 190, 330, 3.8, C3).sweep(16, 16, 15, 10, 150, 3.8, C3).sweep(16, 16, 14.6, 200, 322, 1.8, C1).sweep(16, 16, 14.6, 20, 142, 1.8, C1)
    wand(p, 15.4, 16.6, -45, .88); wand(p, 16.6, 16.6, -135, .88)
    return p.spark(26, 5.6, 3.6, W).spark(6, 5.6, 3.6, W)


V1, V2, V3, V4 = '#e4d6ff', '#a37bff', '#7440e0', '#43229a'
def nova(p):
    # (the Mage's: one ring going out from where she stands, in the violet of her other buttons)
    # (a flash where she stands, streaks away from it, and the ring they drive outward, torn in four)
    for a0 in (12, 102, 192, 282):
        p.sweep(16, 16, 15, a0, a0 + 78, 5.0, V4, .5).sweep(16, 16, 14.7, a0 + 2, a0 + 76, 4.0, V3, .5).sweep(16, 16, 14.3, a0 + 9, a0 + 69, 2.5, V2, .5).sweep(16, 16, 14, a0 + 20, a0 + 58, 1.4, W, .5)
    for i in range(8):
        t = math.radians(45 * i + 22.5); u = (math.cos(t), math.sin(t))
        p.streak((16 + u[0] * 4.6, 16 + u[1] * 4.6), (16 + u[0] * 9.4, 16 + u[1] * 9.4), 1.9, V2, .7)
    return p.spark(16, 16, 6.4, V2).spark(16, 16, 4.6, W)


ALL = [["reap", reap], ["boneburst", boneburst], ["harvest", harvest], ["stab", stab], ["lastone", lastone], ["juggle", juggle], ["cshot", cshot], ["keg", keg], ["cbig", cbig],
       ["thrust", thrust], ["finish", finish], ["discus", discus], ["flail", flail], ["ward", ward], ["judge", judge], ["wandshot", shot], ["wandfan", fan], ["dance", dance], ["twincut", twincut], ["twinfinish", twinfinish], ["heads", heads], ["nova", nova], ["encore", encore], ["caught", caught]]

if __name__ == '__main__':
    here = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    sheet = Image.new('RGBA', (3 * (N + 1), -(-len(ALL) // 3) * (N + 1)), (0, 0, 0, 0))
    for i, (n, f) in enumerate(ALL):
        sheet.paste(f(P()).done(), ((i % 3) * (N + 1), (i // 3) * (N + 1)))
    sheet.save(os.path.join(here, 'godot/assets/hud/six.png'))
    print('six.png', sheet.size, len(ALL), 'pictures')
