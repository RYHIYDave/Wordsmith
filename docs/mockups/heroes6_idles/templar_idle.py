"""THE TEMPLAR's idle: the Censer Abbess (his pick, sketch 10), standing in prayerful guard, alive. 60 frames at 30 fps,
looping.

The figure is the sketch's own (heroes6_sketches/templar.py, censer_abbess), painted part by part with sk.py; each part is
moved by whole pixels as the loop runs:
  - the breath: the breastplate and shoulders rise a pixel, the head in its wimple a beat after;
  - the weight settling: the upper body eases a pixel forward and back, a little after the breath;
  - the censer: it swings on its chain from the top of the haft, out from where the sketch shows it and back, the chain
    turning about the haft's top; the drops of light under it follow, each a beat later than the one above;
  - faint cyan smoke: small wisps rise from the censer, drift and fade, one after another;
  - the veil of light on the far hand: it rides the hand, its outer edge rippling down from top to bottom;
  - the black veil behind and the hem of the habit answer last.
The habit stands on the floor and does not move.

    python3 templar_idle.py [scratch outdir]      (frames, strip: here in templar/ and in the outdir; films: outdir)
    python3 templar_idle.py --rest <png>          (the figure with every motion at zero: must equal the sketch)
"""
import math
import os
import sys

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)

from sk import Fig, Mat, GLOW, CYAN, CYAN_DEEP  # noqa: E402
from idle_out import wave, rise, px, mv, write_all, ref_poly, arm  # noqa: E402

STEEL = Mat("#a8b0c0", shine=True)
WOOD = Mat("#6e4526")
SKIN_PALE = Mat("#d8b8a0")
BLACK, WHITE = Mat("#2a2834"), Mat("#e2e2ea")
CHAIN = "#9a9cae"

PIVOT = (12, 39)                     # the top of the haft, where the chain hangs from
CENSER = (8, 57)                     # the top of the censer at rest (the sketch)
LINKS = [(11, 41), (10, 44), (9, 47), (9, 50), (8, 53), (8, 56)]
DROPS = [(6, 70, 2), (3, 75, 2), (6, 80, 1)]
SWING = 3.0                          # how far (picture pixels) the censer swings out to the right of the sketch and back

ZERO = dict(bx=0, by=0, hx=0, hy=0, ex=0, ey=0, nx=0, ny=0, sw=0.0, d0=0.0, d1=0.0, d2=0.0, r0=0, r1=0, r2=0,
            vx=0, vy=0, hem=0, hem2=0)


def motion(t):
    """Where each part is at time t (whole pixels, the swing in picture pixels; all zero = the sketch)."""
    return dict(
        bx=px(rise(t, 0.27)), by=-px(rise(t, 0.0)),          # the upper body: breath, then weight
        hx=px(rise(t, 0.33)), hy=-px(rise(t, 0.07)),         # the head, a beat behind
        ex=px(rise(t, 0.38)), ey=-px(rise(t, 0.12)),         # the far hand and the veil of light on it
        nx=0, ny=-px(rise(t, 0.10)),                         # the near hand and the haft
        sw=SWING * rise(t, 0.05),                            # the censer's swing (out at the half-loop, back at the end)
        d0=SWING * rise(t, 0.11), d1=SWING * rise(t, 0.17), d2=SWING * rise(t, 0.23),  # the drops of light trail it
        r0=px(0.9 * wave(t, 0.30)), r1=px(0.9 * wave(t, 0.37)), r2=px(0.9 * wave(t, 0.44)),  # the light veil's edge
        vx=px(0.9 * wave(t, 0.48)), vy=0,                    # the black veil behind
        hem=px(0.9 * wave(t, 0.58)), hem2=px(0.9 * wave(t, 0.66)),  # the habit's hem
    )


def light(f, pts, a=0.5):
    """A shield of light (templar.py): a see-through pane of the friend's cyan over what is behind it, a bright rim round it."""
    m = f._mask(lambda d: d.polygon([tuple(p) for p in pts], fill=255))
    if not m.any():
        return
    inner = m.copy()
    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        inner &= np.roll(np.roll(m, dy, axis=0), dx, axis=1)
    pid = len(f.parts)
    f.parts.append({"mat": GLOW, "seam": False})
    deep = np.array(CYAN_DEEP, float)
    for y, x in zip(*np.nonzero(m)):
        if not inner[y, x]:
            f.col[y, x] = CYAN
        elif f.ids[y, x] > 0:
            f.col[y, x] = (f.col[y, x] * (1 - a) + deep * a).astype(np.uint8)
        else:
            f.col[y, x] = (20, 92, 112)
        f.ids[y, x] = pid


def swung(p, sw, pivot):
    """Point p (at rest) on the chain when the censer has swung `sw` pixels out: turned about the haft's top, by the angle
    that carries the censer that far."""
    ax, ay = CENSER[0] - PIVOT[0], CENSER[1] - PIVOT[1]
    a = math.atan2(ax + sw, ay) - math.atan2(ax, ay)       # the turn (towards the right) for a swing of sw
    c, s = math.cos(a), math.sin(a)
    x, y = p[0] - PIVOT[0], p[1] - PIVOT[1]
    return (px(pivot[0] + x * c + y * s), px(pivot[1] - x * s + y * c))


def censer_abbess(f, o):
    bx, by, hx, hy, ex, ey, nx, ny = (o[k] for k in ("bx", "by", "hx", "hy", "ex", "ey", "nx", "ny"))
    # a black veil hanging behind: its crown rides the head, its tail answers last
    rest = [(22, 14), (32, 9), (40, 14), (42, 32), (18, 36)]
    f.poly([(22 + hx, 14 + hy), (32 + hx, 9 + hy), (40 + hx, 14 + hy), (42 + bx, 32 + by), (18 + o["vx"], 36 + by)], BLACK,
           ref=ref_poly(f, rest, hx, hy))
    arm(f, BLACK, STEEL, [(42, 33), (47, 40), (49, 42)], [(42 + bx, 33 + by), (47 + ex, 40 + ey), (49 + ex, 42 + ey)], 5, 2,
        ex, ey)
    # the habit to the floor: its shoulders rise, its hem sways, its middle stays
    rest = [(18, 31), (43, 30), (45, 44), (47, 88), (30, 90), (14, 88), (17, 44)]
    f.poly([(18 + bx, 31 + by), (43 + bx, 30 + by), (45, 44), (47 + o["hem2"], 88), (30, 90), (14 + o["hem"], 88), (17, 44)],
           BLACK, ref=ref_poly(f, rest))
    f.poly([(26, 56), (35, 56), (37, 88), (25, 88)], WHITE, seam=False)
    # the steel breastplate marked with light, carried by the breath
    f.poly(mv([(21, 32), (40, 31), (39, 56), (22, 57)], bx, by), STEEL)
    f.line([(30 + bx, 35 + by), (30 + bx, 52 + by)], 1, GLOW)
    f.line([(26 + bx, 41 + by), (34 + bx, 41 + by)], 1, GLOW)
    # the face in a white wimple, the black hood over the crown
    f.ell(31 + hx, 21 + hy, 8, 9, WHITE)
    f.head(32 + hx, 15 + hy, 11, 12, SKIN_PALE)
    f.poly(mv([(22, 22), (23, 13), (28, 8), (36, 9), (41, 14), (41, 18), (34, 15), (28, 16), (25, 24)], hx, hy), BLACK)
    # her hammer: a haft in the near hand, a censer swinging on a chain from its top, smoking with light
    f.line([(17 + nx, 56 + ny), (12 + nx, 39 + ny)], 2, WOOD)
    pivot = (PIVOT[0] + nx, PIVOT[1] + ny)
    for p in LINKS:
        f.px(*swung(p, o["sw"], pivot), CHAIN)
    cx, cy = swung(CENSER, o["sw"], pivot)
    dx, dy = cx - CENSER[0], cy - CENSER[1]
    f.poly(mv([(4, 57), (12, 57), (13, 61), (8, 66), (3, 61)], dx, dy), STEEL)
    f.line([(5 + dx, 60 + dy), (11 + dx, 60 + dy)], 1, GLOW)
    f.glow(8 + dx, 60 + dy, 5, 1)
    for (x, y, r), d in zip(DROPS, ("d0", "d1", "d2")):
        x, y = x + px(o[d]), y + dy
        light(f, [(x - r, y), (x, y - r), (x + r, y), (x, y + r)], 0.4)
    arm(f, BLACK, STEEL, [(19, 33), (15, 43), (17, 54)], [(19 + bx, 33 + by), (15 + nx, 43 + ny), (17 + nx, 54 + ny)], 5, 2,
        nx, ny)
    # the curved veil of light from the far hand, its outer edge rippling down
    r0, r1, r2 = o["r0"], o["r1"], o["r2"]
    light(f, [(49 + ex, 30 + ey), (54 + ex + r0, 34 + ey), (57 + ex + r1, 44 + ey), (55 + ex + r2, 54 + ey), (49 + ex, 58 + ey),
              (52 + ex, 46 + ey), (52 + ex, 38 + ey)], 0.6)
    return dx, dy


# ---- the smoke: wisps over the picture, not part of the figure (no cyan edge round them) ------------------------------------
WISPS = 3          # wisps alive at once, born one after another
LIFE = 0.75        # how long one lives (a part of the loop)
RISE = 11          # how far it rises in its life (picture pixels)
FADE = [(CYAN, 210), (CYAN, 150), (CYAN, 100), (CYAN_DEEP, 90)]


def smoke(img, t):
    """Small wisps of the friend's cyan rising from the censer's left shoulder, drifting and fading. Each is a whole pixel (two
    while young), moving a pixel at a time; its colour steps down as it rises. Born from where the censer is at its birth, so
    the trail leans as the censer swings."""
    a = np.array(img)
    for k in range(WISPS):
        age = (t - k / WISPS) % 1.0
        if age >= LIFE:
            continue
        u = age / LIFE
        born = (t - age) % 1.0
        bdx = px(SWING * rise(born, 0.05))
        x0, y0 = 4 + bdx, 55
        x = x0 + px(-2.0 * u + 0.7 * math.sin(math.pi * 2 * u))
        y = y0 - px(RISE * u)
        col, al = FADE[min(len(FADE) - 1, int(u * len(FADE)))]
        pts = [(x, y)] + ([(x + 1, y)] if u < 0.3 else [])
        for qx, qy in pts:
            if 0 <= qx < a.shape[1] and 0 <= qy < a.shape[0] and a[qy, qx, 3] < 128:
                a[qy, qx, :3] = col
                a[qy, qx, 3] = al
    return Image.fromarray(a, "RGBA")


def frame(t, o=None, wisps=True):
    f = Fig()
    censer_abbess(f, motion(t) if o is None else o)
    # the cyan edge must go all the way round: nothing may touch the picture's own edge
    assert not (f.ids[0].any() or f.ids[-1].any() or f.ids[:, 0].any() or f.ids[:, -1].any()), t
    img = f.render()
    return smoke(img, t) if wisps else img


if __name__ == "__main__":
    if len(sys.argv) > 2 and sys.argv[1] == "--rest":
        frame(0, ZERO, wisps=False).save(sys.argv[2])
    else:
        out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "out", "templar")
        write_all("templar", frame, out, os.path.join(HERE, "templar"))
