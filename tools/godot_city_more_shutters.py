#!/usr/bin/env python3
# THE GODOT PORT: THE SHUTTERS THROWN OPEN (the city town's moments, the page City Town Moments: "Some house fronts round the yard
# have stood shuttered and dark since the Hush. As he comes in, the shutters are thrown open one after another and lamplight comes
# on behind them."), for godot/scripts/city_more.gd (main.gd CITY_MOMENTS_MORE, off).
#
# The windows are the camp's own (its recorded look, assets/looks/campclear: the two far fronts round the yard's corner, the back
# row along y = 14 and the left-hand front along x = 16, are painted into its ground): each cut from the look's own pixels, laid out
# flat (each column of a front a column of the picture, `u` along it, `v` up it) and told again:
#   0          shut: two leaves across it, planks of the colour its own shutters are (or, where it has none, one of the fronts'
#              own: art/gateward.ts GW_SHUTTER), the wall made good where its open leaves hang (stone from beside it);
#   1 .. 5     thrown open: each leaf swung out on its hinge, a sixth of a half turn a picture, seen as it stands out of the wall;
#   6          open, its glass dark: the look's own window (its own open leaves, or new ones where it had none);
#   7          lit: lamplight behind the glass, the look's own lit window's (its warm glass and the flame in it).
# Out: godot/assets/city_more/shutters.png + shutters.json, each window's eight pictures of one size, the place of their top left
# corner in Godot units (a picture pixel a Godot unit), and the middle of its glass (for its glow).
#   python3 tools/godot_city_more_shutters.py [folder]   ([folder]: also the windows enlarged, to look at)
import json
import math
import os
import sys

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LOOKS = os.path.join(ROOT, 'godot', 'assets', 'looks')
OUT = os.path.join(ROOT, 'godot', 'assets', 'city_more')
BLOCK = 512

# THE WINDOWS, in the order they are thrown open (from the oven's end of the back row round the corner and down the left-hand front):
# the front, the glass's first and last column (u) and lowest and highest row (v), whether it has its own shutters already open.
WINDOWS = [
    ('back', 130, 139, 19, 35, True),
    ('back', 77, 86, 73, 99, False),
    ('back', 68, 77, 19, 35, True),
    ('back', 51, 60, 73, 99, False),
    ('left', 44, 53, 71, 89, True),
    ('left', 65, 74, 20, 36, True),
    ('left', 101, 110, 74, 100, False),
    ('left', 128, 137, 20, 36, True),
    ('left', 127, 136, 74, 100, False),
]
# (a lit window of the look's own, its glass: the flame painted in it is taken from here)
LIT = ('back', 493, 502, 70, 88)
DARK_GLASS = {(0x19, 0x15, 0x20), (0x2a, 0x24, 0x30)}
LAMP_GLASS = (0x7a, 0x4a, 0x32)
# (art/gateward.ts GW_SHUTTER: the fronts' own shutter colours; the left-hand front is in the shade, its colours this much darker)
GW_SHUTTER = [(0x5e, 0x36, 0x34), (0x3e, 0x4e, 0x44), (0x46, 0x50, 0x6a), (0x6a, 0x5a, 0x38)]
SHADE = {'back': 1.0, 'left': 0.5}
FRAMES = 8
OPEN_W = 4

_blocks = {}


def ground(x, y):
    """The look's ground at a Godot point (its blocks, 512 units square)."""
    bx, by = x // BLOCK, y // BLOCK
    if (bx, by) not in _blocks:
        f = os.path.join(LOOKS, 'campclear_g_%d_%d.png' % (bx, by))
        _blocks[(bx, by)] = Image.open(f).convert('RGBA') if os.path.exists(f) else None
    b = _blocks[(bx, by)]
    if b is None:
        return (0, 0, 0, 0)
    return b.getpixel((x - bx * BLOCK, y - by * BLOCK))


# THE FRONTS: where a column `u` of each stands on the screen (its x, and the y of its foot); along it and out of it, per unit.
def col(front, u):
    if front == 'back':
        sx = 64 + u
        return sx, 448 + sx // 2
    sx = 64 - u
    return sx, 512 - sx // 2


ALONG = {'back': (1.0, 0.5), 'left': (-1.0, 0.5)}
OUTW = {'back': (-1.0, 0.5), 'left': (1.0, 0.5)}


def flat(front, u, v):
    """The Godot point of the front's (u, v)."""
    sx, foot = col(front, u)
    return sx, foot - v


def rgb(c, k=1.0):
    return tuple(max(0, min(255, int(round(a * k)))) for a in c[:3])


def leaf_colours(front, u0, u1, v0, v1, own):
    """The two tones of a window's leaves (its own where it has them; else one of the fronts' own, by where it is)."""
    if own:
        seen = {}
        vm = (v0 + v1) // 2
        for u in list(range(u0 - 5, u0 - 1)) + list(range(u1 + 2, u1 + 6)):
            for v in (vm - 2, vm, vm + 2):
                c = rgb(ground(*flat(front, u, v)))
                seen[c] = seen.get(c, 0) + 1
        # (the leaves' two tones: the two commonest that are not the wall's: the wall is what is beside them further out)
        wall = {rgb(ground(*flat(front, u, (v0 + v1) // 2))) for u in (u0 - 9, u0 - 8, u1 + 8, u1 + 9)}
        tones = [c for c, _ in sorted(seen.items(), key=lambda kv: -kv[1]) if c not in wall]
        if len(tones) >= 2:
            return tones[0], tones[1]
        if tones:
            return tones[0], rgb(tones[0], 0.86)
    base = GW_SHUTTER[(u0 // 7 + (1 if front == 'left' else 0)) % len(GW_SHUTTER)]
    k = SHADE[front]
    return rgb(base, k), rgb(base, k * 0.86)


def lit_flame():
    """The flame in the look's own lit window: its warm pixels, from the middle of its glass."""
    front, u0, u1, v0, v1 = LIT
    cu, cv = (u0 + u1) / 2.0, (v0 + v1) / 2.0
    out = []
    for u in range(u0, u1 + 1):
        for v in range(v0, v1 + 1):
            c = rgb(ground(*flat(front, u, v)))
            if c != LAMP_GLASS and c not in DARK_GLASS and c[0] > 0x90:
                out.append((u - cu, v - cv, c))
    return out


FLAME = lit_flame()


def window(front, u0, u1, v0, v1, own):
    """A window's eight pictures, each a dict of Godot point -> colour (what is painted over the look)."""
    c1, c2 = leaf_colours(front, u0, u1, v0, v1, own)
    seam = rgb(c2, 0.62)
    cap = rgb(c1, 1.18)
    batten = rgb(c2, 0.8)
    lo, hi = v0 - 1, v1 + 1
    H = hi - lo + 1
    battens = {lo + round(H * 0.22), lo + round(H * 0.76)}
    uL, uR = u0 - 1, u1 + 2  # (the hinges: the opening's edges)
    half = (uR - uL) / 2.0
    # THE WALL MADE GOOD where its own open leaves hang (stone from beside it, the same row), for every picture but the last two
    mend = {}
    if own:
        for v in range(lo - 1, hi + 2):
            for u in range(u0 - 6, u0 - 1):
                mend[flat(front, u, v)] = rgb(ground(*flat(front, u - 6, v)))
            for u in range(u1 + 2, u1 + 7):
                mend[flat(front, u, v)] = rgb(ground(*flat(front, u + 6, v)))

    def plank(i, v, w, inner, k=1.0):
        """A leaf's colour at its i-th column from the hinge (of w), at row v; `inner` its edge where the two meet."""
        if v == hi:
            c = cap
        elif v in battens:
            c = batten
        elif inner and i == w - 1:
            c = seam
        else:
            c = c1 if i % 2 == 0 else c2
        return rgb(c, k)

    pics = []
    for f in range(FRAMES):
        p = dict(mend) if f < FRAMES - 2 else {}
        if f == 0:
            # SHUT: two leaves across the opening, meeting in its middle
            for v in range(lo, hi + 1):
                wl = int(math.ceil(half))
                for i in range(wl):
                    p[flat(front, uL + i, v)] = plank(i, v, wl, True)
                for i in range(int(uR - uL) - wl):
                    p[flat(front, uR - 1 - i, v)] = plank(i, v, int(uR - uL) - wl, True)
        elif f < FRAMES - 2:
            # THROWN OPEN: each leaf swung out on its hinge (a sixth of a half turn more each picture), as it stands out of the wall,
            # the nearer of the two over the farther, turned from the light as it swings
            th = math.pi * f / (FRAMES - 2)
            w = half + (OPEN_W - half) * f / (FRAMES - 2)
            depth = {}
            for side, hinge, sgn, dim in (('l', uL, 1.0, 0.28), ('r', uR, -1.0, 0.14)):
                n = max(1, int(round(w)))
                s = 0.0
                while s < w:
                    a = hinge + sgn * s * math.cos(th)
                    o = s * math.sin(th)
                    sx, foot = col(front, int(math.floor(a)))
                    ax, ay = ALONG[front]
                    ox, oy = OUTW[front]
                    # (along the wall from the hinge's own column, so that the leaf stays on it)
                    fa = a - math.floor(a)
                    x0 = sx + ax * fa + ox * o
                    y0 = foot + ay * fa + oy * o
                    i = min(n - 1, int(s))
                    for v in range(lo, hi + 1):
                        X, Y = int(math.floor(x0)), int(math.floor(y0 - v))
                        d = o  # (the leaf further out of the wall is the nearer to the eye: both stand out the same way)
                        key = (X, Y)
                        if key not in depth or d >= depth[key]:
                            depth[key] = d
                            p[key] = plank(i, v, n, False, 1.0 - dim * math.sin(th))
                    s += 0.25
        else:
            # OPEN (and LIT): the leaves flat on the wall either side, its own where it has them
            if not own:
                for v in range(lo, hi + 1):
                    for i in range(OPEN_W):
                        p[flat(front, uL - 1 - i, v)] = plank(i, v, OPEN_W, False, 0.92)
                        p[flat(front, uR + i, v)] = plank(i, v, OPEN_W, False, 0.92)
            if f == FRAMES - 1:
                # LIT: the dark glass warm, the flame in its middle
                cu, cv = (u0 + u1) / 2.0, (v0 + v1) / 2.0
                for u in range(u0, u1 + 1):
                    for v in range(v0, v1 + 1):
                        c = rgb(ground(*flat(front, u, v)))
                        if c in DARK_GLASS:
                            p[flat(front, u, v)] = LAMP_GLASS
                for du, dv, c in FLAME:
                    u = int(round(cu + du))
                    v = int(round(cv + dv))
                    if u0 <= u <= u1 and v0 <= v <= v1 and rgb(ground(*flat(front, u, v))) in DARK_GLASS:
                        p[flat(front, u, v)] = c
        pics.append(p)
    return pics


def main():
    os.makedirs(OUT, exist_ok=True)
    wins = []
    for (front, u0, u1, v0, v1, own) in WINDOWS:
        pics = window(front, u0, u1, v0, v1, own)
        xs = [k[0] for p in pics for k in p]
        ys = [k[1] for p in pics for k in p]
        x0, y0, x1, y1 = min(xs), min(ys), max(xs), max(ys)
        uc = (u0 + u1 + 1) / 2.0
        sx = (64 + uc) if front == 'back' else (64 - uc + 1)
        gy = (448 + sx / 2.0 if front == 'back' else 512 - sx / 2.0) - (v0 + v1 + 1) / 2.0
        wins.append({'front': front, 'u': [u0, u1], 'v': [v0, v1], 'own': own, 'pics': pics, 'box': (x0, y0, x1 - x0 + 1, y1 - y0 + 1), 'glass': [sx, gy]})
    # THE SHEET: each window a row of its eight pictures
    W = max(w['box'][2] * FRAMES + FRAMES for w in wins)
    Hs = sum(w['box'][3] + 1 for w in wins)
    sheet = Image.new('RGBA', (W, Hs), (0, 0, 0, 0))
    out = []
    y = 0
    for n, w in enumerate(wins):
        x0, y0, bw, bh = w['box']
        frames = []
        for f, p in enumerate(w['pics']):
            fx = f * (bw + 1)
            for (X, Y), c in p.items():
                sheet.putpixel((fx + X - x0, y + Y - y0), c + (255,))
            frames.append([fx, y, bw, bh])
        out.append({'name': 'window %d' % n, 'front': w['front'], 'u': w['u'], 'v': w['v'], 'own': w['own'], 'at': [x0, y0], 'frames': frames, 'glass': w['glass']})
        y += bh + 1
    sheet.save(os.path.join(OUT, 'shutters.png'))
    with open(os.path.join(OUT, 'shutters.json'), 'w') as fh:
        json.dump({'windows': out, 'shut': 0, 'swing': list(range(1, FRAMES - 2)), 'open': FRAMES - 2, 'lit': FRAMES - 1}, fh)
        fh.write('\n')
    print('shutters: %d windows, %d pictures each, a %dx%d sheet' % (len(out), FRAMES, W, Hs))
    look = sys.argv[1] if len(sys.argv) > 1 else ''
    if look:
        # (to look at: each window's pictures over the look's own ground, enlarged four times)
        os.makedirs(look, exist_ok=True)
        rows = []
        for w in wins:
            x0, y0, bw, bh = w['box']
            pad = 6
            row = Image.new('RGBA', ((bw + 2 * pad) * FRAMES, bh + 2 * pad))
            for f, p in enumerate(w['pics']):
                for yy in range(bh + 2 * pad):
                    for xx in range(bw + 2 * pad):
                        X, Y = x0 - pad + xx, y0 - pad + yy
                        c = p.get((X, Y))
                        row.putpixel((f * (bw + 2 * pad) + xx, yy), (c + (255,)) if c else ground(X, Y))
            rows.append(row)
        big = Image.new('RGBA', (max(r.width for r in rows), sum(r.height + 2 for r in rows)), (0, 0, 0, 255))
        yy = 0
        for r in rows:
            big.paste(r, (0, yy))
            yy += r.height + 2
        big = big.resize((big.width * 4, big.height * 4), Image.NEAREST)
        big.save(os.path.join(look, 'shutters_look.png'))


if __name__ == '__main__':
    main()
