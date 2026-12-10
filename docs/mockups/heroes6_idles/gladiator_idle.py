"""THE GLADIATOR's idle: the Crestbearer (his pick, sketch 02), standing guard, alive. 60 frames at 30 fps, looping.

The figure is the sketch's own (heroes6_sketches/gladiator.py, crestbearer), painted part by part with sk.py; each part is
moved by whole pixels as the loop runs:
  - the breath: chest, shoulders and arms rise a pixel, the head a beat after;
  - the weight settling: the upper body eases a pixel forward onto the front foot and back, a little after the breath;
  - the shield arm: the tall shield follows the shoulder a beat late and shifts a pixel in and out;
  - the short sword: carried by the near hand, its point swaying a pixel;
  - the crest: its tail stirs, back and up, behind the helm's motion;
  - the loincloth: its hem answers last.
The feet, greaves and legs stay planted.

    python3 gladiator_idle.py [scratch outdir]      (frames, strip: here in gladiator/ and in the outdir; films: outdir)
    python3 gladiator_idle.py --rest <png>          (the figure with every motion at zero: must equal the sketch)
"""
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)

from sk import Fig, Mat  # noqa: E402
from idle_out import wave, rise, px, mv, write_all, ref_poly, ref_line, arm  # noqa: E402

BRONZE = Mat("#9a7038", shine=True)
STEEL = Mat("#a8b0c0", shine=True)
LEATHER = Mat("#5a3c28")
SKIN = Mat("#c08a68")
DARK = Mat("#141018")
CY = "#5ff0ff"
RED, PAD, CLOTH = Mat("#a82a2e"), Mat("#d8ccb0"), Mat("#e0dace")

ZERO = dict(bx=0, by=0, hx=0, hy=0, ex=0, ey=0, fx=0, fy=0, sx=0, sy=0, tip=0, cx=0, cy=0, mx=0, nx=0, ny=0,
            lx=0, ly=0, hem=0)


def motion(t):
    """Where each part is at time t (whole pixels; all zero = the sketch)."""
    bx, by = px(rise(t, 0.25)), -px(rise(t, 0.0))          # the upper body: breath up, weight forward after it
    hx, hy = px(rise(t, 0.31)), -px(rise(t, 0.06))          # the head, a beat behind
    return dict(
        bx=bx, by=by, hx=hx, hy=hy,
        ex=px(rise(t, 0.41)), ey=-px(rise(t, 0.11)),         # far elbow and hand (behind the shield)
        sx=px(rise(t, 0.46)),                                 # the shield: a beat late
        sy=-px(rise(t, 0.12)),
        nx=px(rise(t, 0.36)), ny=-px(rise(t, 0.09)),         # the near hand and the sword in it
        tip=px(0.95 * wave(t, 0.20)),                         # the sword's point sways
        cx=px(1.6 * wave(t, 0.24)), cy=px(1.0 * wave(t, 0.46)),  # the crest's tail stirs
        mx=px(0.6 * wave(t, 0.30)),                           # the crest's top, half as much
        lx=px(rise(t, 0.52)), ly=-px(rise(t, 0.17)),          # the belt and the loincloth's top
        hem=px(0.9 * wave(t, 0.62)),                          # the loincloth's hem, last
        fx=0, fy=0,
    )


def chest(f, cx, y, mat):
    d = mat.dark
    f.pxs([(cx - 6 + i, y + (1 if i > 2 else 0)) for i in range(6)], d)
    f.pxs([(cx + 1 + i, y + (1 if i < 3 else 0)) for i in range(6)], d)
    f.pxs([(cx + 1, y + 3 + i) for i in range(0, 10, 2)], d)


def crestbearer(f, o):
    bx, by, hx, hy = o["bx"], o["by"], o["hx"], o["hy"]
    # the far arm (behind the shield): shoulder with the body, elbow and hand a beat late
    ex, ey = o["ex"], o["ey"]
    arm(f, PAD, LEATHER, [(42, 33), (47, 44), (46, 52)], [(42 + bx, 33 + by), (47 + ex, 44 + ey), (46 + ex, 52 + ey)], 7, 3,
        ex, ey)
    f.legs(SKIN, BRONZE, cx=30, hip=62, sp=7, w=8, knee=75, toe=2)
    f.line([(22, 76), (22, 84)], 8, BRONZE)
    # the torso: its shoulders rise and ease forward, its waist stays on the hips
    cx, sh, waist, sw, ww = 30, 31, 62, 28, 22
    rest = [(cx - sw / 2, sh), (cx + sw / 2, sh), (cx + sw / 2 + 1, sh + 3), (cx + ww / 2, waist), (cx - ww / 2, waist),
            (cx - sw / 2 - 1, sh + 3)]
    f.poly([(x + bx, y + by) if y < waist else (x, y) for x, y in rest], SKIN, ref=ref_poly(f, rest))
    chest(f, 30 + bx, 39 + by, SKIN)
    lx, ly, hem = o["lx"], o["ly"], o["hem"]
    f.poly([(20 + lx, 60 + ly), (40 + lx, 60 + ly), (39 + hem, 71), (21 + hem, 71)], CLOTH,
           ref=ref_poly(f, [(20, 60), (40, 60), (39, 71), (21, 71)], lx, ly))
    f.line([(19 + lx, 61 + ly), (41 + lx, 61 + ly)], 4, BRONZE)
    # the helm and its grille, the head a beat behind the shoulders
    f.poly([(25 + hx, 25 + hy), (33 + hx, 25 + hy), (34 + bx, 32 + by), (24 + bx, 32 + by)], SKIN,
           ref=ref_poly(f, [(25, 25), (33, 25), (34, 32), (24, 32)], bx, by))
    f.poly(mv([(21, 14), (25, 8), (32, 7), (37, 11), (38, 18), (40, 22), (38, 27), (22, 27), (19, 23), (20, 18)], hx, hy),
           BRONZE)
    for x in (31, 33, 35):
        f.line([(x + hx, 17 + hy), (x + hx, 24 + hy)], 1, DARK)
    f.line([(30 + hx, 17 + hy), (37 + hx, 17 + hy)], 1, DARK)
    # the crest: its front rides the helm, its tail stirs behind (its top stays under the picture's edge, the crest
    # flattening a pixel as the head rises, so the cyan edge above it is never cut)
    tx, ty, mx = hx + o["cx"], hy + o["cy"], hx + o["mx"]
    f.poly([(19 + tx, 14 + ty), (21 + tx, 5 + ty), (28 + mx, max(1, 1 + hy)), (37 + hx, 3 + hy), (40 + hx, 9 + hy),
            (36 + hx, 10 + hy), (29 + mx, 6 + hy), (23 + tx, 12 + ty)], RED,
           ref=ref_poly(f, [(19, 14), (21, 5), (28, 1), (37, 3), (40, 9), (36, 10), (29, 6), (23, 12)], hx, hy))
    # the near arm and the short sword in its hand
    nx, ny = o["nx"], o["ny"]
    arm(f, PAD, LEATHER, [(17, 33), (13, 44), (16, 53)], [(17 + bx, 33 + by), (13 + nx, 44 + ny), (16 + nx, 53 + ny)], 7, 3,
        nx, ny)
    for y in (37, 41, 45):
        f.line([(13 + bx, y + by), (19 + bx, y + 1 + by)], 1, BRONZE)
    tip = o["tip"]
    f.poly([(15 + nx, 56 + ny), (18 + nx, 56 + ny), (22 + nx + tip, 70 + ny), (20 + nx + tip, 72 + ny),
            (17 + nx + tip, 70 + ny)], STEEL, ref=ref_poly(f, [(15, 56), (18, 56), (22, 70), (20, 72), (17, 70)], nx, ny))
    f.line([(12 + nx, 55 + ny), (20 + nx, 55 + ny)], 2, BRONZE)
    # the tall curved shield before the far half
    sx, sy = o["sx"], o["sy"]
    f.poly(mv([(31, 29), (45, 27), (50, 32), (50, 70), (47, 75), (32, 77), (30, 52)], sx, sy), BRONZE)
    f.poly(mv([(33, 31), (44, 29), (48, 33), (48, 69), (45, 73), (34, 75), (32, 52)], sx, sy), RED, seam=False)
    f.ell(40 + sx, 51 + sy, 3, 3, BRONZE)
    f.px(40 + sx, 51 + sy, CY)
    f.glow(40 + sx, 51 + sy, 4, 1)


def frame(t, o=None):
    f = Fig()
    crestbearer(f, motion(t) if o is None else o)
    # the cyan edge must go all the way round: nothing may touch the picture's own edge
    assert not (f.ids[0].any() or f.ids[-1].any() or f.ids[:, 0].any() or f.ids[:, -1].any()), t
    return f.render()


if __name__ == "__main__":
    if len(sys.argv) > 2 and sys.argv[1] == "--rest":
        frame(0, ZERO).save(sys.argv[2])
    else:
        out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "out", "gladiator")
        write_all("gladiator", frame, out, os.path.join(HERE, "gladiator"))
