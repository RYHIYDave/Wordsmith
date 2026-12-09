# THE UNFINISHED MADE AGAIN, WHAT FLIES OFF HIM (art/unfinished2_moves.ts): dust bursting off the rock he breaks, rings of it round
# where he comes down, sparks of the cult's fire off his mark as he roars, painted into his own pictures (tools/unfinished2_film.ts)
# as pixel art at the game's grain (two picture pixels to a game pixel), lit from the upper left. His rulebook: Animations 1, “as big
# and wild and kinetic and weighty as possible”; Animations 8, effects are pixel art too; Colour 3, what glows on him is pink burning
# to gold. Each list's moments are its own (MOMENTS below), on its beats.
#   python3 tools/unfinished2_fx.py <frames dir> [front|rear]
import json, math, os, sys
from PIL import Image

GRID = math.sqrt(2 / 3)
TILE = 39.191835884530846
S = 1.5 * TILE
WALL_DUST = [(0x4a, 0x43, 0x56), (0x6e, 0x66, 0x7c), (0x93, 0x8b, 0xa0), (0xbc, 0xb4, 0xc4)]
FLOOR_DUST = [(0x7a, 0x72, 0x6c), (0x9e, 0x95, 0x8c), (0xc2, 0xb9, 0xac), (0xdc, 0xd4, 0xc8)]
FIRE = [(0x4e, 0x0c, 0x26), (0xc0, 0x20, 0x6a), (0xff, 0x4f, 0x8a), (0xff, 0xb0, 0x70), (0xff, 0xf0, 0xa0)]


BAYER = [[0 / 16, 8 / 16, 2 / 16, 10 / 16], [12 / 16, 4 / 16, 14 / 16, 6 / 16], [3 / 16, 11 / 16, 1 / 16, 9 / 16], [15 / 16, 7 / 16, 13 / 16, 5 / 16]]


def h(*a):
    v = math.sin(a[0] * 127.1 + (a[1] if len(a) > 1 else 0) * 311.7 + (a[2] if len(a) > 2 else 0) * 74.7) * 43758.5453
    return v - math.floor(v)


# HIS MOMENTS, list by list: (time, what, where in his own lengths, how big, how many)
MOMENTS = {
    'tearFree': [
        (0.5, 'sparks', [36, 0, 134], 1.0, 26),
        (0.85, 'dust', [-12, -30, 170], 18, 5, 'wall'),
        (1.15, 'dust', [-16, 50, 172], 18, 5, 'wall'),
        (1.45, 'dust', [-10, 10, 176], 22, 6, 'wall'),
        (1.85, 'sparks', [34, 0, 142], 1.4, 44),
        (1.85, 'dust', [-24, 0, 180], 40, 9, 'wall'),
        (2.42, 'dust', [-4, 98, 112], 62, 13, 'wall'),
        (2.42, 'sparks', [0, 92, 122], 1.1, 22),
        (3.0, 'dust', [12, -42, 40], 52, 11, 'wall'),
        (3.22, 'ring', [62, -40, 0], 74, 14, 'floor'),
        (3.62, 'dust', [10, 46, 40], 52, 11, 'wall'),
        (3.66, 'dust', [-30, 0, 86], 72, 12, 'wall'),
        (3.86, 'ring', [S + 22, 0, 0], 126, 22, 'floor'),
        (3.86, 'dust', [S + 52, -58, 22], 58, 10, 'floor'),
        (3.86, 'sparks', [S + 58, -62, 20], 1.0, 24),
        (4.85, 'sparks', [S + 34, 0, 146], 1.9, 72),
        (4.85, 'ring', [S, 0, 0], 112, 18, 'floor'),
    ],
    # THE FIST SLAM: the fire flaring as it is wound up; where the fist comes down (1.5), the terrace bursting: a wide ring, a second
    # rolling out after it, chips flung high, a cloud of dust (his word, 8 Dec 2026: “Give him so fucking oomph.”)
    'attack': [
        (1.257, 'sparks', [30, 0, 140], 1.0, 24),
        (1.5, 'ring', [82, -50, 0], 124, 24, 'floor'),
        (1.5, 'dust', [84, -50, 16], 86, 14, 'floor'),
        (1.5, 'chips', [82, -50, 10], 1.8, 44),
        (1.5, 'sparks', [82, -50, 20], 1.3, 30),
        (1.6, 'ring', [82, -50, 0], 160, 12, 'floor'),
    ],
    # THE STOMP: the knee up, the fire flaring; the foot through the terrace (1.30): a wide ring, chips flung high
    'stomp': [
        (1.257, 'sparks', [30, 0, 140], 1.0, 24),
        (1.5, 'ring', [46, -40, 0], 150, 28, 'floor'),
        (1.5, 'chips', [46, -40, 6], 2.0, 48),
        (1.5, 'dust', [48, -40, 12], 96, 16, 'floor'),
        (1.6, 'ring', [46, -40, 0], 190, 14, 'floor'),
    ],
    # THE THROW: ripped up out of the terrace (0.85): chips and dust where it came from; cocked, the fire flaring; his left foot stamped
    # down a stride ahead (1.92), dust off it; let go (2.0), the fire flaring
    'hurl': [
        (0.85, 'chips', [64, 0, 8], 0.9, 22),
        (0.85, 'dust', [64, 0, 10], 54, 10, 'floor'),
        (1.5, 'sparks', [24, 0, 150], 0.7, 16),
        (1.92, 'ring', [62, 46, 0], 46, 9, 'floor'),
        (1.92, 'dust', [64, 46, 10], 34, 7, 'floor'),
        (2.0, 'sparks', [30, 0, 150], 1.0, 22),
    ],
    # THE ROCKSLIDE: his roar, the fire flaring off his mark; both fists down twice (1.60, 2.16): rings, chips, dust
    'rockslide': [
        (1.031, 'ring', [4, 0, 0], 70, 12, 'floor'),
        (1.288, 'sparks', [20, 0, 160], 1.4, 44),
        (1.72, 'arc', [5, 165, 105, 110], 152, -28),
        (1.85, 'ring', [92, 0, 0], 170, 30, 'floor'),
        (1.85, 'chips', [92, 0, 8], 2.2, 56),
        (1.85, 'dust', [94, 0, 14], 110, 18, 'floor'),
        (1.95, 'ring', [92, 0, 0], 205, 14, 'floor'),
        (1.873, 'sparks', [92, 0, 20], 1.2, 30),
        (2.5, 'ring', [92, 0, 0], 110, 18, 'floor'),
        (2.5, 'chips', [92, 0, 8], 1.0, 18),
    ],
    # HIS WALK: grit off his feet where each comes down
    'walk': [
        (0.0, 'ring', [44, -36, 0], 34, 7, 'floor'),
        (1.0, 'ring', [34, 40, 0], 34, 7, 'floor'),
    ],
    # FALLEN: the fire bursting out of him as he is struck through; going over; shattering along the floor (3.05)
    'die': [
        (0.25, 'sparks', [30, 0, 140], 1.8, 60),
        (0.9, 'sparks', [30, 0, 150], 1.2, 30),
        (3.05, 'ring', [90, 0, 0], 170, 26, 'floor'),
        (3.05, 'dust', [130, 0, 16], 110, 18, 'floor'),
        (3.05, 'chips', [120, 0, 14], 1.6, 44),
    ],
}


# (the eight sides, as tools/unfinished2_film.ts turns him for each: degrees to his left from facing down and to the right)
TURN = {'front': 0, 'toward': -45, 'frontL': -90, 'sideL': -135, 'backL': 180, 'away': 135, 'back': 90, 'side': 45}


def turned(view, f, l):
    t = math.radians(TURN.get(view, 0))
    return f * math.cos(t) - l * math.sin(t), f * math.sin(t) + l * math.cos(t)


def proj(view, ax, ay, f, l, u):
    if view == 'rear':
        return ax + GRID * (f - l), ay + GRID * 0.5 * (-f - l) - u
    f, l = turned(view, f, l)
    return ax + GRID * (f + l), ay + GRID * 0.5 * (f - l) - u


class Paint:
    def __init__(self, im):
        self.im = im
        self.px = im.load()
        self.w, self.h = im.size

    def cell(self, x, y, c, under=False, k=2):
        # a pixel of the game's grain (k by k), on the grain's grid
        x0 = int(x // k) * k
        y0 = int(y // k) * k
        for yy in range(y0, y0 + k):
            for xx in range(x0, x0 + k):
                if 0 <= xx < self.w and 0 <= yy < self.h:
                    if under and self.px[xx, yy][3] > 0:
                        continue
                    self.px[xx, yy] = c + (255,)

    def blob(self, cx, cy, r, ramp, seed, fade, under=False):
        # a puff: round but ragged at its edge, lit from the upper left, thinning (every other grain) as it goes
        if r < 1.5:
            return
        k = 2
        for gy in range(int((cy - r - 2) // k), int((cy + r + 2) // k) + 1):
            for gx in range(int((cx - r - 2) // k), int((cx + r + 2) // k) + 1):
                x = gx * k + 1
                y = gy * k + 1
                dx, dy = x - cx, y - cy
                a = math.atan2(dy, dx)
                rr = r * (0.82 + 0.18 * math.sin(a * 3 + seed) + 0.1 * math.sin(a * 7 + seed * 2))
                d = math.hypot(dx, dy)
                if d > rr:
                    continue
                if fade > 0:
                    # (thinning: a pattern of the grain, more of it gone as it fades)
                    m = BAYER[gy % 4][gx % 4]
                    if m < fade:
                        continue
                lit = (-dx * 0.6 - dy * 0.8) / max(1, rr)
                t = 2 if lit > 0.25 else 1 if lit > -0.35 else 0
                if d > rr - 2.5 and t > 0:
                    t -= 1
                self.cell(x - 1, y - 1, ramp[t + 1 if t < 2 else 3] if lit > 0.6 else ramp[t], under)


def dust(P, view, ax, ay, at, r, n, ramp, k, seed):
    # a burst of dust off broken rock: puffs flung out and up, growing, slowing, thinning away (0.9 s)
    for i in range(n):
        a = h(seed, i, 1) * math.tau
        up = 0.2 + h(seed, i, 2) * 0.8
        go = r * (0.35 + 0.65 * h(seed, i, 3)) * (1 - (1 - k) ** 2.2)
        f = at[0] + math.cos(a) * go * 0.8
        l = at[1] + math.sin(a) * go
        u = at[2] + up * go * 0.7 + 10 * k
        x, y = proj(view, ax, ay, f, l, u)
        pr = (r * 0.22 + r * 0.28 * h(seed, i, 4)) * (0.45 + 0.75 * k)
        P.blob(x, y, pr, ramp, seed + i, max(0.0, (k - 0.45) / 0.55))


def ring(P, view, ax, ay, at, r, n, ramp, k, seed):
    # a ring of dust round where he comes down: puffs racing out along the floor, low, the far ones behind him
    for i in range(n):
        a = (i + h(seed, i, 1) * 0.6) / n * math.tau
        go = r * (0.25 + 0.75 * (1 - (1 - k) ** 2.6)) * (0.85 + 0.3 * h(seed, i, 2))
        f = at[0] + math.cos(a) * go
        l = at[1] + math.sin(a) * go
        x, y = proj(view, ax, ay, f, l, 6 + 10 * k * h(seed, i, 3))
        pr = (7 + 9 * h(seed, i, 4)) * (0.6 + 0.9 * k) * (r / 100)
        ca, sa = turned(view, math.cos(a), math.sin(a))
        behind = (ca - sa) < 0 if view != 'rear' else (math.cos(a) + math.sin(a)) > 0
        P.blob(x, y, pr, ramp, seed + i, max(0.0, (k - 0.4) / 0.6), under=behind)


def sparks(P, view, ax, ay, at, power, n, k, seed, dur):
    # sparks of the cult's fire off him: flung out fast, falling, gold cooling to pink to dark, a short streak behind each
    t = k * dur
    for i in range(n):
        a = h(seed, i, 1) * math.tau
        el = 0.1 + h(seed, i, 2) * 0.9
        sp = (150 + 230 * h(seed, i, 3)) * power
        life = dur * (0.45 + 0.55 * h(seed, i, 4))
        if t > life:
            continue
        def at_t(tt):
            return (at[0] + math.cos(a) * sp * math.cos(el) * tt * 0.7,
                    at[1] + math.sin(a) * sp * math.cos(el) * tt,
                    at[2] + sp * math.sin(el) * tt - 0.5 * 700 * tt * tt)
        q = at_t(t)
        q0 = at_t(max(0.0, t - 0.035))
        x, y = proj(view, ax, ay, *q)
        x0, y0 = proj(view, ax, ay, *q0)
        heat = 1 - t / life
        c = FIRE[4] if heat > 0.7 else FIRE[3] if heat > 0.45 else FIRE[2] if heat > 0.2 else FIRE[1]
        steps = max(1, int(math.hypot(x - x0, y - y0) / 2))
        for s in range(steps + 1):
            u = s / steps
            P.cell(x0 + (x - x0) * u, y0 + (y - y0) * u, FIRE[2] if s < steps else c, k=2 if s == steps else 1)


def chips(P, view, ax, ay, at, power, n, k, seed, dur):
    # chips of stone flung off where a blow lands: dark, heavy, tumbling, falling back to the floor
    t = k * dur
    cols = [(0x2e, 0x29, 0x26), (0x56, 0x4b, 0x42), (0x8a, 0x7e, 0x70), (0xb4, 0xa8, 0x98)]
    for i in range(n):
        a = h(seed, i, 1) * math.tau
        el = 0.35 + h(seed, i, 2) * 0.6
        sp = (120 + 220 * h(seed, i, 3)) * power
        q = (at[0] + math.cos(a) * sp * math.cos(el) * t * 0.8, at[1] + math.sin(a) * sp * math.cos(el) * t, at[2] + sp * math.sin(el) * t - 0.5 * 1150 * t * t)
        if q[2] < 0:
            continue
        x, y = proj(view, ax, ay, *q)
        big = 2 if h(seed, i, 4) < 0.6 else 4
        c = cols[int(h(seed, i, 5) * 3) + (1 if (i + int(t * 20)) % 3 == 0 else 0)]
        P.cell(x, y, c, k=big)
        if big == 4:
            P.cell(x - 2, y - 2, cols[3], k=2)


def arc(P, view, ax, ay, spec, a0, a1, k, seed):
    # THE SMEAR OF A BLOW SWUNG ROUND AN ARC (his rulebook's Movement 9: the strike a flash, smeared): a solid crescent of the air the
    # fists went through, trailing them: broad where they are, thinning to a point a third of a turn behind them; then thinning away
    f0, u0, rf, ru = spec
    T = 0.13
    t = k * 0.45
    at = a0 + (a1 - a0) * min(1.0, t / T)
    fade = max(0.0, (t - T) / (0.45 - T))
    tail = max(a0, at + 110) if a1 < a0 else min(a0, at - 110)
    steps = 90
    for i in range(steps + 1):
        u01 = i / steps
        a = tail + (at - tail) * u01
        r = math.radians(a)
        half = 1 + 7 * u01
        for w in range(-int(half), int(half) + 1):
            rr = 1 + w / max(rf, ru)
            f = f0 + rf * rr * math.cos(r)
            u = u0 + ru * rr * math.sin(r)
            x, y = proj(view, ax, ay, f, 0, u)
            if fade > 0 and BAYER[int(y // 2) % 4][int(x // 2) % 4] < fade:
                continue
            c = (0xf4, 0xf0, 0xf8) if abs(w) < half * 0.55 else (0xc4, 0xbc, 0xd0)
            P.cell(x, y, c, under=False)


def main():
    d = sys.argv[1]
    view = sys.argv[2] if len(sys.argv) > 2 else 'front'
    info = json.load(open(os.path.join(d, 'info.json')))
    name, fps, ax, ay = info['name'], info['fps'], info['ax'], info['ay']
    moments = MOMENTS.get(name, [])
    done = 0
    for i in range(info['n']):
        path = os.path.join(d, '%03d.png' % i)
        if not os.path.exists(path):
            continue
        t = i / fps
        im = Image.open(path).convert('RGBA')
        P = Paint(im)
        touched = False
        for j, m in enumerate(moments):
            t0, what, at = m[0], m[1], m[2]
            dur = 1.0 if what == 'sparks' else 0.9 if what == 'dust' else 0.7 if what == 'chips' else 0.45 if what == 'arc' else 0.8
            if not (t0 <= t < t0 + dur):
                continue
            k = (t - t0) / dur
            ramp = WALL_DUST if (len(m) > 5 and m[5] == 'wall') else FLOOR_DUST
            if what == 'dust':
                dust(P, view, ax, ay, at, m[3], m[4], ramp, k, 31 + j * 13)
            elif what == 'ring':
                ring(P, view, ax, ay, at, m[3], m[4], ramp, k, 57 + j * 13)
            elif what == 'arc':
                arc(P, view, ax, ay, at, m[3], m[4], k, 0)
            elif what == 'chips':
                chips(P, view, ax, ay, at, m[3], m[4], k, 91 + j * 13, dur)
            else:
                sparks(P, view, ax, ay, at, m[3], m[4], k, 71 + j * 13, dur)
            touched = True
        if touched:
            im.save(path)
            done += 1
    print(name, view, done, 'pictures given what flies off him')


main()
