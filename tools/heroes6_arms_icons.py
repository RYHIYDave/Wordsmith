#!/usr/bin/env python3
"""THE SIX NEW HEROES' WEAPONS, their inventory pictures till their painters bring their own (godot/scripts/heroes/six_arms.gd): ten kinds, three of
each (plain, better, best), 32 dots a side, flat pieces under one light from the upper left, five tones, the game's dark ink where one passes another.
  python3 tools/heroes6_arms_icons.py   -> godot/assets/loot/six_arms.png (30 in a row, 33 dots apart)"""
import math, os
from PIL import Image, ImageDraw
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "godot", "assets", "loot", "six_arms.png")
INK = "#0a0814"
STEEL = ["#26244e", "#47488a", "#7478bc", "#a9b0e4", "#eef2ff"]
IRON = ["#14121f", "#28243a", "#443e5c", "#6c6486", "#a49cbc"]
BRASS = ["#3c2420", "#7a4a28", "#b07a3a", "#dcae5c", "#fce8a8"]
BONE = ["#4a4250", "#8a7f7c", "#bcb09c", "#e4dabc", "#fffbe8"]
WOOD = ["#261a24", "#46303a", "#6a4a44", "#94705a", "#c09c78"]
RED = ["#3a1024", "#6c1c30", "#a0303c", "#d05048", "#f08c70"]
CYAN = ["#0c4a60", "#128a9c", "#22d0e0", "#7af8f0", "#ffffff"]
RIM = ["#c8c8c8", "#6888f8", "#f8d858"]


class Pic:
    def __init__(self):
        self.i = Image.new("RGBA", (32, 32))
        self.d = ImageDraw.Draw(self.i)

    def poly(self, pts, col):
        a = Image.new("RGBA", (32, 32))
        ImageDraw.Draw(a).polygon(pts, fill=col)
        m = a.getchannel("A")
        px, mx = self.i.load(), m.load()
        for y in range(32):
            for x in range(32):
                if not mx[x, y]:
                    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                        if 0 <= x + dx < 32 and 0 <= y + dy < 32 and mx[x + dx, y + dy]:
                            px[x, y] = tuple(int(INK[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
                            break
        self.i.alpha_composite(a)

    def bar(self, a, b, w0, w1, lit, dark):
        ux, uy = b[0] - a[0], b[1] - a[1]
        n = math.hypot(ux, uy)
        px, py = -uy / n, ux / n
        self.poly([(a[0] + px * w0, a[1] + py * w0), (b[0] + px * w1, b[1] + py * w1), (b[0] - px * w1, b[1] - py * w1), (a[0] - px * w0, a[1] - py * w0)], dark)
        s = 1 if px + py < 0 else -1
        ImageDraw.Draw(self.i).polygon([a, b, (b[0] + px * w1 * s, b[1] + py * w1 * s), (a[0] + px * w0 * s, a[1] + py * w0 * s)], fill=lit)

    def rim(self, col):
        src = self.i.copy().load()
        c = tuple(int(col[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
        px = self.i.load()
        for y in range(32):
            for x in range(32):
                if not src[x, y][3] and any(0 <= x + dx < 32 and 0 <= y + dy < 32 and src[x + dx, y + dy][3] for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                    px[x, y] = c
        return self.i


def sword(p, a, b, t, w=2.6):
    ux, uy = b[0] - a[0], b[1] - a[1]
    n = math.hypot(ux, uy)
    ux, uy = ux / n, uy / n
    g = (a[0] + ux * 6, a[1] + uy * 6)
    p.bar(a, g, 1.4, 1.4, WOOD[3], WOOD[1])
    p.bar(g, b, w, 0.7, STEEL[4 if t else 3], STEEL[2 if t else 1])
    M = [IRON, IRON, BRASS][t]
    p.bar((g[0] - uy * 4.4, g[1] + ux * 4.4), (g[0] + uy * 4.4, g[1] - ux * 4.4), 1.5, 1.5, M[4], M[2])


def draw(k, t):
    p = Pic()
    M = [IRON, STEEL, BRASS][t]
    if k == 0:
        p.bar((9, 29), (20, 5), 1.4, 1.4, WOOD[3], WOOD[1])
        p.poly([(21, 3), (12, 2), (5, 6), (2, 14), (8, 9), (14, 8), (20, 9)], [STEEL, BONE, STEEL][t][2])
        p.d.polygon([(20, 3), (12, 2), (5, 6), (2, 14), (7, 7), (13, 5)], fill=[STEEL, BONE, CYAN][t][4 if t < 2 else 3])
        if t:
            p.poly([(18, 9), (23, 9), (22, 13), (18, 12)], [IRON, IRON, CYAN][t][2])
    elif k == 1:
        sword(p, (6, 27), (27, 4), t, 2.2 if t != 1 else 3.0)
    elif k == 2:
        p.bar((5, 23), (25, 11), 5.4, 4.2, [IRON[3], IRON[4], IRON[3]][t], IRON[1])
        for q in (0.12, 0.5, 0.86):
            x, y = 5 + 20 * q, 23 - 12 * q
            p.bar((x - 0.8, y + 0.5), (x + 1.6, y - 1), 6.2 - q, 6 - q, BRASS[4 if t else 3], BRASS[2])
        p.poly([(24, 6), (29, 7), (30, 13), (27, 16)], IRON[0])
        if t == 2:
            p.poly([(9, 25), (14, 22), (15, 28), (10, 30)], BRASS[2])
    elif k == 3:
        # (the Gladiator's round shield)
        p.poly([(11, 3), (20, 3), (28, 10), (28, 20), (20, 28), (11, 28), (3, 20), (3, 10)], M[2])
        p.d.polygon([(12, 6), (19, 6), (25, 12), (25, 19), (19, 25), (12, 25), (6, 19), (6, 12)], fill=RED[2])
        p.d.polygon([(12, 6), (18, 6), (15, 15), (6, 18), (6, 12)], fill=RED[3])
        p.poly([(13, 13), (18, 13), (18, 18), (13, 18)], M[4])
    elif k in (4, 5):
        # (his sword in the main hand; the off hand's leans the other way)
        sword(p, *(((5, 28), (27, 4)) if k == 4 else ((26, 28), (4, 4))), t, 2.8)
    elif k == 9:
        sword(p, (25, 27), (4, 4), t, 2.2 if t != 1 else 3.0)
    elif k == 6:
        # (haft, chain, and the ball she swings: steel spikes, brass points, wedges of green copper)
        p.bar((5, 29), (10, 13), 1.6, 1.6, WOOD[4], WOOD[2])
        p.poly([(8, 14), (9, 10), (13, 11), (12, 15)], IRON[4])
        for n, (x, y) in enumerate(((12, 7), (16, 4), (20, 5), (22, 9))):
            p.poly([(x - 2, y - 1), (x - 1, y - 2), (x + 1, y - 2), (x + 2, y - 1), (x + 2, y + 1), (x + 1, y + 2), (x - 1, y + 2), (x - 2, y + 1)], IRON[4 if n % 2 else 3])
            p.d.point((x, y), fill=IRON[0])
        SP = [STEEL, BRASS, ["#14304a", "#1e5460", "#348078", "#5cac94", "#b8ecd0"]][t]
        for i in range(7):
            u = (math.cos(i * .898 + .3), math.sin(i * .898 + .3)); v = (-u[1], u[0]); c = (21, 19)
            p.poly([(c[0] + u[0] * 4 + v[0] * 3, c[1] + u[1] * 4 + v[1] * 3), (c[0] + u[0] * 11, c[1] + u[1] * 11), (c[0] + u[0] * 4 - v[0] * 3, c[1] + u[1] * 4 - v[1] * 3)], SP[4 if u[0] + u[1] < 0 else 3 if u[1] < .6 else 2])
        p.poly([(19, 14), (23, 14), (26, 17), (26, 21), (23, 24), (19, 24), (16, 21), (16, 17)], STEEL[1])
        p.d.polygon([(19, 15), (22, 15), (24, 17), (23, 21), (20, 22), (17, 20), (17, 17)], fill=STEEL[2])
        p.d.polygon([(19, 16), (21, 16), (21, 18), (19, 19), (18, 18)], fill=STEEL[4])
    else:
        # (7 the main hand's wand, 8 the off hand's)
        for a, b in ((((7, 26), (23, 8)) if k == 7 else ((24, 26), (8, 8))),):
            p.bar(a, b, 1.6, 2.2, BONE[4], BONE[1 if t else 2])
            p.poly([(a[0] - 3, a[1] - 1), (a[0], a[1] - 3), (a[0] + 3, a[1] - 1), (a[0], a[1] + 2)], BONE[3])
            p.poly([(b[0] - 3, b[1]), (b[0] + 1, b[1] - 5), (b[0] + 4, b[1]), (b[0], b[1] + 2)], CYAN[2])
            p.d.rectangle([b[0], b[1] - 2, b[0] + 1, b[1]], fill=CYAN[4])
            if t == 2:
                p.poly([(a[0], a[1] - 9), (a[0] + 4, a[1] - 9), (a[0] + 4, a[1] - 6), (a[0], a[1] - 6)], BRASS[3])
    return p.rim(RIM[t])


out = Image.new("RGBA", (30 * 33, 32))
for k in range(10):
    for t in range(3):
        out.paste(draw(k, t), ((k * 3 + t) * 33, 0))
out.save(OUT)
print("six_arms.png", out.size)
