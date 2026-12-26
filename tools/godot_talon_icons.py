#!/usr/bin/env python3
"""THE DEMON'S TALONS, their six inventory pictures (godot/scripts/heroes/demon_talons.gd): an iron plate over the back of a claw, four long
hooked blades out of it. Plain, better, best, and his three uniques. In the game's own hand: 32 dots a side, five tones from one light at the
upper left, black ink where one thing passes before another, the rarity's colour round it all.
  python3 tools/godot_talon_icons.py   -> godot/assets/loot/talons.png (six in a row, 33 dots apart)"""
import math, os
from PIL import Image
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "godot", "assets", "loot", "talons.png")
INK = (10, 8, 20)
STEEL = ["#26244e", "#47488a", "#7478bc", "#a9b0e4", "#eef2ff"]
DARK = ["#14121f", "#28243a", "#443e5c", "#6c6486", "#a49cbc"]
GOLD = ["#5a3410", "#9a6018", "#d8962a", "#f4c84e", "#fff2b0"]
BLUE = ["#1c2a70", "#2c48b0", "#4a78e8", "#86b0ff", "#e0ecff"]
CYAN = ["#0c4a60", "#128a9c", "#22d0e0", "#7af8f0", "#ffffff"]
RUST = ["#32140e", "#5c2614", "#8c4420", "#bc6c34", "#e8a868"]
GREEN = ["#0e3420", "#17583a", "#2c8a58", "#64c088", "#c0f0cc"]
HIDE = ["#0d0b16", "#191528", "#2a2440", "#40385c", "#5c5480"]
RIM = {"plain": "#c8c8c8", "magic": "#6888f8", "rare": "#f8d858", "unique": "#ff8c3a"}
rgb = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))


def bez(a, b, c, t):
    return tuple((1 - t) ** 2 * a[i] + 2 * t * (1 - t) * b[i] + t * t * c[i] for i in (0, 1))


def draw(o):
    """Things laid one over another, each {dot: tone colour}; ink round each where it lies on another."""
    px = {}
    def lay(shape, ramp):
        for (x, y) in shape:
            for d in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                q = (x + d[0], y + d[1])
                if q not in shape and q in px:
                    px[q] = INK
        for q, tone in shape.items():
            px[q] = rgb(ramp[max(0, min(4, tone))]) if not isinstance(tone, tuple) else tone
    def rod(a, b, c, r0, r1, n=60, power=0.8):
        s = {}
        best = {}
        for k in range(n + 1):
            t = k / n
            x, y = bez(a, b, c, t)
            x2, y2 = bez(a, b, c, min(1, t + 0.02))
            L = math.hypot(x2 - x, y2 - y) or 1
            nx, ny = -(y2 - y) / L, (x2 - x) / L
            r = r1 + (r0 - r1) * (1 - t) ** power
            for i in range(int(x - r - 1), int(x + r + 2)):
                for j in range(int(y - r - 1), int(y + r + 2)):
                    d = math.hypot(i - x, j - y)
                    if d <= r + 0.15 and d < best.get((i, j), 99):
                        best[(i, j)] = d
                        side = ((i - x) * nx + (j - y) * ny) / max(r, 0.6)
                        lit = side * (nx * -0.6 + ny * -0.8)
                        s[(i, j)] = 4 if lit > 0.45 else 3 if lit > 0.05 else 2 if lit > -0.4 else 1
        return s
    def blob(cx, cy, rx, ry, turn=0.0):
        s = {}
        ca, sa = math.cos(turn), math.sin(turn)
        for i in range(32):
            for j in range(32):
                u = ((i - cx) * ca + (j - cy) * sa) / rx
                v = (-(i - cx) * sa + (j - cy) * ca) / ry
                if abs(u) ** 2.6 + abs(v) ** 2.6 <= 1:
                    lit = -(i - cx) * 0.6 / rx - (j - cy) * 0.8 / ry
                    s[(i, j)] = 4 if lit > 0.72 else 3 if lit > 0.25 else 2 if lit > -0.25 else 1 if lit > -0.7 else 0
        return s
    # the wrist (his own black hide), and the cuff over it
    lay(rod((5.5, 26.5), (7, 25), (9.5, 22), 3.2, 3.4), HIDE)
    lay(rod((4.6, 21.4), (7.5, 23.0), (10.6, 26.6), 1.7, 1.7), o["cuff"])
    # the far blades first, the near one last: each out of a socket at the plate's edge, hooked over
    blades = [((15, 11), (17, 3.2), (26.6, 3.4)), ((17.5, 13), (22, 5.4), (29.4, 9.4)), ((18.5, 15.6), (25, 10.2), (29.6, 16.8)), ((17.2, 18.6), (24, 16.6), (26.2, 24.4))]
    k = o.get("long", 1.0)
    for a, b, c in blades:
        tip = (a[0] + (c[0] - a[0]) * k, a[1] + (c[1] - a[1]) * k)
        s = rod(a, b, tip, 1.95, 0.2, power=1.15)
        if "edge" in o:
            for q in list(s):
                if s[q] == 4 and (q[0] + q[1]) % o.get("every", 1) == 0:
                    s[q] = rgb(o["edge"])
        lay(s, o["blade"])
    # the thumb's, short
    lay(rod((9.5, 14.5), (6.2, 9.6), (9.6, 4.8), 1.7, 0.35), o["blade"])
    # the plate over the back of the hand, its ridge, its rivets
    lay(blob(13, 17, 6.2, 4.7, -0.75), o["plate"])
    lay(rod((9.8, 20.4), (12.6, 17.0), (16.6, 13.8), 0.8, 0.7), o["ridge"])
    for q in ((11, 14), (15, 19), (12, 20)):
        px[q] = rgb(o["ridge"][4])
        px[(q[0] + 1, q[1] + 1)] = rgb(o["plate"][0])
    for q, c in o.get("more", {}).items():
        if c != "" and (q in px or o.get("free")):
            px[q] = rgb(c)
    # ink all round, and the rarity's colour round that
    img = Image.new("RGBA", (32, 32))
    ink = {(x + i, y + j) for (x, y) in px for i, j in ((1, 0), (-1, 0), (0, 1), (0, -1))} - set(px)
    rim = {(x + i, y + j) for (x, y) in ink for i, j in ((1, 0), (-1, 0), (0, 1), (0, -1))} - set(px) - ink
    for s, c in ((rim, rgb(RIM[o["rim"]])), (ink, INK)):
        for (x, y) in s:
            if 0 <= x < 32 and 0 <= y < 32:
                img.putpixel((x, y), c + (255,))
    for (x, y), c in px.items():
        if 0 <= x < 32 and 0 <= y < 32:
            img.putpixel((x, y), c + (255,))
    return img


SIX = [
    {"rim": "plain", "blade": STEEL, "plate": DARK, "ridge": STEEL, "cuff": DARK, "long": 0.9},
    {"rim": "magic", "blade": STEEL, "plate": BLUE, "ridge": STEEL, "cuff": BLUE},
    {"rim": "rare", "blade": STEEL, "plate": GOLD, "ridge": DARK, "cuff": GOLD, "edge": "#fff2b0"},
    # The Debt Collectors: green ledger cloth, brass, a red seal on the plate
    {"rim": "unique", "blade": GOLD, "plate": GREEN, "ridge": GOLD, "cuff": GREEN,
     "more": {(12, 16): "#8a1020", (13, 16): "#e04050", (12, 17): "#5c0a18", (13, 17): "#8a1020", (14, 16): "#8a1020", (13, 15): "#e04050"}},
    # The Long Burn: black iron still burning along every edge
    {"rim": "unique", "blade": HIDE, "plate": HIDE, "ridge": CYAN, "cuff": DARK, "edge": "#22d0e0",
     "more": {(24, 3): "#ffffff", (27, 9): "#ffffff", (28, 14): "#ffffff", (24, 21): "#ffffff", (8, 7): "#ffffff"}},
    # The Unsigned Pair: bone-pale paper wound round the plate, the line for a name left empty
    {"rim": "unique", "blade": DARK, "plate": ["#6a5a40", "#a08c64", "#d0bc90", "#ece0bc", "#fffbe8"], "ridge": RUST, "cuff": RUST, "edge": "#e8a868",
     "more": {(11, 17): "#3a2a1c", (12, 16): "#3a2a1c"}},
]
sheet = Image.new("RGBA", (6 * 33, 32))
for n, o in enumerate(SIX):
    sheet.paste(draw(o), (n * 33, 0))
sheet.save(OUT)
print("talons.png", sheet.size)
