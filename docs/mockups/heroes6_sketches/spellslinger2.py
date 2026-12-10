"""THE SPELLSLINGER, round 2 (Dexterity + Intelligence): ten more rough looks, numbered 11 to 20.

His word on round 1, 10 Dec 2026: "I want more cowboy/mage hybrids.  Better quality, 10 more". So every one of these is a
gunslinger of the Old West crossed with a mage: the hat, the coat, the gun belt, the holsters, the boots and spurs first,
and the magic worked into them (wands built like six-shooters with a crystal at the muzzle, rune stitching, spellbook and
scroll holsters, charm bottles on the belt, a rune on the bandana). Build, age, colours and how the wands are carried
change from one to the next.

Painted with the shared toolkit sk.py (unchanged); this file adds finer helpers of its own (a gripping hand, a wand with a
pistol's grip and cylinder, a cowboy hat with its brim and crease, a face under the brim, holsters, gun belts, spurs).

    python3 spellslinger2.py [outdir]     (default: spellslinger2/ beside this file; the sheet goes beside that folder)
"""
import math
import os
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import sk  # noqa: E402
from sk import Mat, rgb, mix  # noqa: E402

TITLE = "SPELLSLINGER II"
FIRST = 11

CY = "#5ff0ff"
CY_HOT = "#c8fffa"
CY_DEEP = "#189cb8"
CY_THREAD = "#7fd8e0"   # cyan stitching: a friend's colour, flat, not a glow

BRASS = Mat("#8a7448", shine=True)
IRON = Mat("#4e5260", shine=True)
SILVER = Mat("#9aa0ac", shine=True)
WOOD = Mat("#6e4526")
WOOD_D = Mat("#3e2a1e")
WOOD_L = Mat("#a07448")
BONE = Mat("#e4dcc4")
LEATHER = Mat("#4a3428")
LEATHER_R = Mat("#7a4a2a")
LEATHER_D = Mat("#2e2018")
DARK = Mat("#1c1820")
SKIN = Mat("#c08a68")
SKIN_PALE = Mat("#dab89c")
SKIN_TAN = Mat("#a8704c")
SKIN_DARK = Mat("#6e4632")
CRYSTAL = Mat("#5ff0ff", flat=True)
CRYSTAL_D = Mat("#189cb8", flat=True)


# ---- small tools ------------------------------------------------------------------------------------------------------------
def _unit(dx, dy):
    n = math.hypot(dx, dy)
    return dx / n, dy / n


def last(f):
    """The mask of the part just painted."""
    return f.ids == len(f.parts) - 1


def paint(f, mask, c):
    c = rgb(c) if isinstance(c, str) else c
    f.col[mask] = c


def rows(mask, y0, y1):
    m = mask.copy()
    m[:max(0, y0)] = False
    m[y1 + 1:] = False
    return m


def cols(mask, x0, x1):
    m = mask.copy()
    m[:, :max(0, x0)] = False
    m[:, x1 + 1:] = False
    return m


def fold(f, pts, c):
    """A crease in cloth: a thin line of a darker tone, painted over what is there (it keeps the part's seams)."""
    c = rgb(c) if isinstance(c, str) else c
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        n = max(abs(x1 - x0), abs(y1 - y0), 1)
        for i in range(n + 1):
            x, y = int(round(x0 + (x1 - x0) * i / n)), int(round(y0 + (y1 - y0) * i / n))
            if 0 <= x < sk.W and 0 <= y < sk.H and f.ids[y, x]:
                f.col[y, x] = c


def stitch(f, pts, c, every=2):
    """Stitching: every other pixel along a line, over what is there."""
    c = rgb(c) if isinstance(c, str) else c
    k = 0
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        n = max(abs(x1 - x0), abs(y1 - y0), 1)
        for i in range(n):
            x, y = int(round(x0 + (x1 - x0) * i / n)), int(round(y0 + (y1 - y0) * i / n))
            if k % every == 0 and 0 <= x < sk.W and 0 <= y < sk.H and f.ids[y, x]:
                f.col[y, x] = c
            k += 1


def rune(f, x, y, c=CY_THREAD, kind=0):
    """A tiny rune of three to five pixels."""
    shapes = [
        [(0, 0), (0, 1), (0, 2), (1, 1)],            # a branch
        [(0, 0), (1, 1), (0, 2), (2, 1)],            # a zigzag
        [(1, 0), (0, 1), (2, 1), (1, 2)],            # a diamond
        [(0, 0), (2, 0), (1, 1), (1, 2)],            # a fork
        [(0, 0), (1, 0), (1, 1), (1, 2), (2, 2)],    # a step
    ]
    for dx, dy in shapes[kind % len(shapes)]:
        f.px(x + dx, y + dy, c)


def star(f, x, y, c):
    f.pxs([(x, y), (x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)], c)


# ---- the body ---------------------------------------------------------------------------------------------------------------
def face(f, cx, top, w, h, skin, shadow=0, eye="#1a1020", brow=None, mouth=True, nose=True, jaw=1, eyes=True):
    """A head turned down and to the right, with a face that reads under a brim: the brim's shadow over the brow, two eyes,
    the nose's shadow, a mouth, an ear on the far left."""
    f.head(cx, top, w, h, skin, eyes=False, jaw=jaw)
    m = last(f)
    ey = int(top + h * 0.48)
    if shadow:
        paint(f, rows(m, top, top + shadow - 1), skin.dark)
        paint(f, rows(m, top + shadow, top + shadow) & cols(m, int(cx + 1), 63), mix(skin.dark, skin.mid, 0.5))
    # the far cheek and the jaw's right side in the dark tone, the near cheek lit
    paint(f, rows(m, ey + 1, top + h) & cols(m, int(cx + w / 2 - 1), 63), skin.dark)
    f.px(cx - 2, ey + 2, skin.light)
    f.px(cx - 3, ey + 1, skin.light)
    # the ear
    f.px(cx - w / 2 + 1, ey, skin.dark)
    f.px(cx - w / 2 + 1, ey + 1, skin.dark)
    if eyes:
        f.px(cx, ey, eye)
        f.px(cx + 3, ey, eye)
    if brow is not None:
        f.pxs([(cx - 1, ey - 1), (cx, ey - 1), (cx + 3, ey - 1), (cx + 4, ey - 1)], brow)
    if nose:
        f.px(cx + 2, ey + 1, skin.mid)
        f.px(cx + 2, ey + 2, skin.dark)
        f.px(cx + 1, ey + 2, mix(skin.dark, skin.mid, 0.5))
    if mouth:
        f.pxs([(cx + 1, ey + 4), (cx + 2, ey + 4)], skin.seam)
    return ey


def fist(f, x, y, skin, d=(1, 0), size=2):
    """A hand closed round a grip, the knuckles toward the shot: a block with the fingers' lines and a thumb on top."""
    dx, dy = _unit(*d)
    s = size
    f.poly([(x - s, y - s), (x + s, y - s), (x + s + 1, y - s + 1), (x + s + 1, y + s - 1), (x + s, y + s), (x - s, y + s),
            (x - s - 1, y + s - 1), (x - s - 1, y - s + 1)], skin, seam=True)
    m = last(f)
    # the fingers wrapped round the grip: darker lines across the far side from the shot
    if abs(dx) >= abs(dy):
        k = 1 if dx > 0 else -1
        for yy in range(y - s + 1, y + s + 1, 2):
            f.px(x - k * 1, yy, skin.dark)
        f.px(x + k * s, y - s, skin.light)       # the thumb's knuckle on top, toward the shot
        f.px(x + k * (s + 1), y + s - 1, skin.dark)
    else:
        k = 1 if dy > 0 else -1
        for xx in range(x - s + 1, x + s + 1, 2):
            f.px(xx, y - k * 1, skin.dark)
        f.px(x - s, y + k * s, skin.light)
    return m


def open_hand(f, x, y, skin, up=True):
    """A flat hand (fanning a hammer, or held out): four fingers' worth of block, a thumb aside."""
    f.poly([(x - 2, y - 1), (x + 3, y - 1), (x + 4, y), (x + 3, y + 1), (x - 2, y + 1)], skin, seam=True)
    f.px(x - 1, y - 2 if up else y + 2, skin.mid)
    f.px(x + 1, y + 1, skin.dark)
    f.px(x + 3, y + 1, skin.dark)


def boot(f, ax, ankle, foot, w, mat, toe=3, shaft=None, spur=IRON, spark=False, heel=True, stitchc=None):
    """A cowboy boot: a tall shaft, a pointed toe turned down and to the right, an undershot heel, a spur at the heel."""
    top = ankle - 8 if shaft is None else shaft
    f.poly([(ax - w / 2 - 1, top), (ax + w / 2 + 1, top), (ax + w / 2, foot - 4), (ax + w / 2 + 1, foot - 3),
            (ax + w / 2 + toe, foot - 2), (ax + w / 2 + toe + 1, foot - 1), (ax + w / 2 + toe, foot), (ax - w / 2 + 1, foot),
            (ax - w / 2, foot - 2), (ax - w / 2 - 1, foot - 3)], mat, seam=True)
    m = last(f)
    # the scalloped top of the shaft, the pull strap, the sole
    f.px(ax - 1, top, mat.dark)
    f.px(ax + 1, top, mat.light)
    paint(f, rows(m, foot, foot), LEATHER_D.mid)
    if heel:
        f.pxs([(ax - w / 2, foot), (ax - w / 2 + 1, foot)], LEATHER_D.dark)
    if stitchc is not None:
        stitch(f, [(ax - w / 2 + 1, top + 3), (ax, top + 5), (ax + w / 2 - 1, top + 3)], stitchc)
    if spur is not None:
        sx, sy = int(ax - w / 2 - 2), int(foot - 2)
        f.px(sx + 1, sy, spur.dark)                       # the shank
        f.pxs([(sx - 1, sy - 1), (sx - 1, sy + 1), (sx - 2, sy)], spur.mid)
        f.pxs([(sx, sy - 1), (sx, sy + 1), (sx - 1, sy)], spur.light if not spark else CY)
        f.px(sx, sy, spur.dark if not spark else CY_HOT)
        if spark:
            f.glow(sx - 1, sy, 3, 0)


def gunbelt(f, x0, x1, y, mat=LEATHER, sag=2, side=-1, loops=None, buckle=BRASS, w=3):
    """A gun belt slung low, sagging on the holster side, loops round it of cartridges (or of crystals)."""
    mid = (x0 + x1) / 2
    if side < 0:
        pts = [(x0, y + sag), (mid, y + 1), (x1, y)]
    else:
        pts = [(x0, y), (mid, y + 1), (x1, y + sag)]
    f.line(pts, w, mat, seam=True)
    if loops is not None:
        for i, x in enumerate(range(int(x0) + 1, int(x1), 2)):
            t = (x - x0) / float(x1 - x0)
            yy = (y + sag * (1 - 2 * t) if t < 0.5 else y + 1 - (1) * (t - 0.5) * 2) if side < 0 else \
                (y + 1 * t * 2 if t < 0.5 else y + 1 + (sag - 1) * (t - 0.5) * 2)
            f.px(x, round(yy) - 1, loops)
    if buckle is not None:
        bx = int(mid)
        f.pxs([(bx - 1, y), (bx + 1, y), (bx - 1, y + 2), (bx + 1, y + 2), (bx, y), (bx, y + 2), (bx - 1, y + 1),
               (bx + 1, y + 1)], buckle.light)
        f.px(bx, y + 1, buckle.dark)


def holster(f, x, y, mat=LEATHER_R, n=10, lean=-1, grip=WOOD_D, cap=BRASS, tie=True, rune_c=None, empty=False):
    """A holster hung from the belt at (x, y): a pouch narrowing down the thigh, a tie-down, and, unless empty, a wand's
    grip standing out of its mouth with a brass cap."""
    if not empty:
        f.line([(x + 1, y + 1), (x - 1 + lean, y - 3)], 2, grip, seam=True)
        f.px(x - 1 + lean, y - 4, cap.light)
        f.px(x + lean, y - 4, cap.mid)
    f.poly([(x - 2, y), (x + 3, y), (x + 2 + lean * 0.5, y + n), (x + lean * 0.5, y + n + 1), (x - 1 + lean * 0.5, y + n)],
           mat, seam=True)
    m = last(f)
    paint(f, rows(m, y, y), mat.light)
    stitch(f, [(x + 2, y + 2), (x + 1 + lean * 0.5, y + n - 1)], mat.dark)
    if tie:
        f.pxs([(x - 2 + lean, y + n - 3), (x - 3 + lean, y + n - 3)], LEATHER_D.mid)
    if rune_c is not None:
        rune(f, x - 1, y + 3, rune_c, kind=2)


def slinger(f, x, y, d, n, barrel=WOOD_D, grip=WOOD, ring=BRASS, skin=SKIN, gdown=1, crystal=True, size=2,
            cyl=True, tip_len=2, spark=True, finger=True):
    """A wand built as a six-shooter: a curved grip in the fist, a brass cylinder ahead of the hand, a barrel of wood, and a
    crystal at the muzzle with the friend's cyan glow. (x, y) is the fist; d the way it points; n the barrel's length."""
    dx, dy = _unit(*d)
    # the grip runs back and down from the fist (the way of the perpendicular that points down, or as gdown says)
    px_, py_ = -dy, dx
    if (py_ < 0 and gdown > 0) or (py_ > 0 and gdown < 0) or (abs(py_) < 0.2 and px_ * gdown > 0 and False):
        px_, py_ = -px_, -py_
    gx, gy = px_ * 0.85 - dx * 0.5, py_ * 0.85 - dy * 0.5
    gl = size + 4
    f.line([(x, y), (x + gx * gl, y + gy * gl)], 2, grip, seam=True)
    f.px(round(x + gx * (gl + 1)), round(y + gy * (gl + 1)), ring.mid)
    # the hammer standing up behind the knuckles
    f.line([(x - dx * size - px_ * (size + 0.5), y - dy * size - py_ * (size + 0.5)),
            (x - dx * (size + 1) - px_ * (size + 1.5), y - dy * (size + 1) - py_ * (size + 1.5))], 1, IRON)
    # the barrel and its crystal
    bx0, by0 = x + dx * (size + 1), y + dy * (size + 1)
    ex, ey = x + dx * n, y + dy * n
    f.line([(bx0, by0), (ex, ey)], 2, barrel, seam=True)
    # a ridge of light along the barrel's upper side
    if crystal:
        for i in range(tip_len):
            cx_, cy_ = ex + dx * (i + 1), ey + dy * (i + 1)
            f.px(round(cx_), round(cy_), CY if i < tip_len - 1 else CY_HOT)
        tx, ty = round(ex + dx * (tip_len + 0)), round(ey + dy * (tip_len + 0))
        if spark:
            f.glow(tx, ty, 3, 1)
    # the cylinder ahead of the fist
    if cyl:
        cx_, cy_ = x + dx * (size + 2), y + dy * (size + 2)
        f.ell(cx_, cy_, 1.6, 1.6, ring, seam=True)
        f.px(round(cx_), round(cy_), ring.dark)
    # a ring at the muzzle
    f.line([(ex - dx * 1, ey - dy * 1), (ex, ey)], 2, ring, seam=True)
    fist(f, x, y, skin, d, size)
    if finger:
        # the trigger finger along the barrel's underside
        tx, ty = x + dx * (size + 1) + px_ * 1.2, y + dy * (size + 1) + py_ * 1.2
        f.px(round(tx), round(ty), skin.mid)


def vshade(f, mask, top=None, bottom=None):
    """Light the top pixel of each column of a part and darken its bottom one (a brim seen from above: its upper face lit,
    its underside in shadow)."""
    for x in range(sk.W):
        ys = np.nonzero(mask[:, x])[0]
        if len(ys) == 0:
            continue
        if top is not None:
            f.col[ys[0], x] = top
        if bottom is not None and len(ys) > 1:
            f.col[ys[-1], x] = bottom


def under_brim(f, hat, n=2):
    """The brim's shadow: the first n pixels of the figure under the hat, column by column, darkened."""
    for x in range(sk.W):
        ys = np.nonzero(hat[:, x])[0]
        if len(ys) == 0:
            continue
        for k in range(1, n + 1):
            y = ys[-1] + k
            if y < sk.H and f.ids[y, x] and not hat[y, x]:
                f.col[y, x] = mix(tuple(int(v) for v in f.col[y, x]), sk.SHADE, 0.42 if k == 1 else 0.22)


def cowhat(f, cx, by, cw, chh, bw, mat, band=None, crease=True, curl=2, peak=0, brimc=None, stars=None, flat=False,
           lean=0, droop=0, depth=3, shadow=2):
    """A cowboy hat seen a little from above: the brim an ellipse (its upper face lit, its front lip dark underneath, the
    tips curled up), the crown standing on it with its crease and pinch, the band. (cx, by) is the brim's middle; cw, chh
    the crown's width and height; bw the brim's width. peak > 0 draws the crown up into a bent point (the mage's crown);
    flat gives a flat top (a gambler's or a preacher's crown); droop > 0 lets the brim's ends hang (an old slouch hat)."""
    brim = brimc or mat
    hb = bw / 2.0
    hw = cw / 2.0
    tip = -curl if droop == 0 else droop
    f.poly([(cx - hb, by + tip - 1), (cx - hb + 2, by - depth + 1), (cx - hw, by - depth), (cx + hw, by - depth),
            (cx + hb - 2, by - depth + 1), (cx + hb, by + tip - 2), (cx + hb + 1, by + tip - 1), (cx + hb, by + tip + 1),
            (cx + hb - 3, by + 1), (cx + hw, by + 2), (cx, by + 3), (cx - hw, by + 2), (cx - hb + 3, by + 1),
            (cx - hb, by + tip + 1), (cx - hb - 1, by + tip)], brim, seam=True, shade="lr")
    bm = last(f)
    vshade(f, bm, top=brim.light, bottom=brim.seam)
    # the underside of the front lip, a row of shadow above the bottom edge
    for x in range(sk.W):
        ys = np.nonzero(bm[:, x])[0]
        if len(ys) > 3:
            f.col[ys[-2], x] = brim.dark
    t = by - chh
    L = lean
    if peak > 0:
        f.poly([(cx - hw, by), (cx - hw + 1, t + 3), (cx - 2 + L, t - 1), (cx + L, t - peak + 2), (cx + 3 + L, t - peak),
                (cx + 4 + L, t - peak + 1), (cx + 2 + L, t), (cx + hw - 1, t + 3), (cx + hw, by)], mat, seam=True)
    elif flat:
        f.poly([(cx - hw, by), (cx - hw + L, t + 1), (cx - hw + 1 + L, t), (cx + hw - 1 + L, t), (cx + hw + L, t + 1),
                (cx + hw, by)], mat, seam=True, shade="lr")
    else:
        f.poly([(cx - hw, by), (cx - hw + 0.5, t + 3), (cx - hw + 2, t + 1), (cx - 2 + L, t), (cx + L, t + 1),
                (cx + 2 + L, t), (cx + hw - 2 + L, t + 1), (cx + hw - 0.5, t + 3), (cx + hw, by)], mat, seam=True, shade="lr")
    cm = last(f)
    if peak == 0 and not flat and crease:
        fold(f, [(cx + L, t + 2), (cx + L, t + 4)], mat.dark)
        f.px(cx - 3, t + 3, mat.dark)
        f.px(cx + 3, t + 3, mat.dark)
    if band is not None:
        f.poly([(cx - hw, by - 3), (cx + hw, by - 3), (cx + hw, by - 1), (cx - hw, by - 1)], band, seam=False, shade="lr")
    if shadow:
        under_brim(f, bm | cm, shadow)
    if stars:
        for sx in stars:
            ys = np.nonzero(bm[:, sx] & ~cm[:, sx])[0]
            if len(ys) > 2:
                y = ys[len(ys) // 2]
                for ddx, ddy in ((0, 0), (-1, 0), (1, 0), (0, -1), (0, 1)):
                    if bm[y + ddy, sx + ddx] and not cm[y + ddy, sx + ddx]:
                        f.px(sx + ddx, y + ddy, CY if (ddx, ddy) == (0, 0) else CY_THREAD)
    return cm, bm


def bandana(f, cx, y, w, mat, over_face=False, rune_kind=None):
    """A bandana knotted at the neck (a point hanging on the chest), or pulled up over the nose."""
    if over_face:
        f.poly([(cx - w / 2, y), (cx + w / 2 + 1, y), (cx + w / 2 + 1, y + 3), (cx + 2, y + 8), (cx - w / 2, y + 4)], mat,
               seam=True)
    else:
        f.poly([(cx - w / 2, y), (cx + w / 2, y), (cx + w / 2 - 1, y + 2), (cx + 2, y + 6), (cx + 1, y + 7), (cx - w / 2 + 1,
               y + 2)], mat, seam=True)
    m = last(f)
    fold(f, [(cx - 1, y + 1), (cx + 1, y + 4)], mat.dark)
    if rune_kind is not None:
        rune(f, cx - 1, y + (2 if over_face else 1), CY, rune_kind)
    return m


# ---- 11 ---------------------------------------------------------------------------------------------------------------------
def drifter(f):
    """Starbrim Drifter: the plain gunslinger, a lean man in a rust duster, both wands drawn."""
    duster, shirt, vest = Mat("#8c4a2c"), Mat("#d8ccb0"), Mat("#3e3430")
    jeans, boots, hat, band = Mat("#3c4a66"), Mat("#5a3422"), Mat("#5a3e2c"), Mat("#a8743c")
    skin = SKIN_TAN
    # the duster's back hem, seen between the legs and behind them
    f.poly([(19, 50), (43, 50), (47, 80), (41, 82), (31, 78), (21, 82), (15, 80)], Mat(duster.dark))
    # the legs in denim, boots with spurs
    for ax, hx, kx in ((36, 34, 36), (26, 28, 26)):
        f.limb([(hx, 54), (kx, 68), (ax, 79)], 6, jeans)
    boot(f, 36, 82, 90, 5, boots, toe=3, spur=IRON, stitchc=Mat("#8a5a3a").mid)
    boot(f, 26, 82, 90, 5, boots, toe=3, spur=IRON, stitchc=Mat("#8a5a3a").mid)
    # the shirt and a dark vest
    f.torso(shirt, cx=31, sh=26, waist=52, sw=16, ww=13)
    f.poly([(24, 29), (29, 29), (31, 40), (31, 52), (25, 52)], vest)
    f.poly([(33, 29), (38, 29), (38, 52), (32, 52), (32, 40)], vest)
    f.pxs([(30, 44), (30, 48)], BRASS.light)
    # the gun belt slung low, twin holsters (empty: both wands are out), crystal rounds in its loops
    gunbelt(f, 21, 41, 52, LEATHER, sag=2, side=-1, loops=CY_THREAD)
    holster(f, 20, 55, LEATHER_R, n=9, lean=-1, empty=True)
    holster(f, 41, 54, LEATHER_R, n=9, lean=1, empty=True)
    # the duster, open, falling to the calf, a cyan star stitched at each hem corner
    f.poly([(21, 25), (26, 25), (27, 36), (25, 52), (23, 66), (21, 79), (15, 81), (9, 79), (14, 60), (18, 40)], duster)
    m1 = last(f)
    f.poly([(36, 25), (41, 25), (44, 40), (46, 60), (49, 80), (40, 79), (38, 66), (37, 52), (35, 36)], duster)
    m2 = last(f)
    for m in (m1, m2):
        pass
    fold(f, [(18, 56), (13, 74)], duster.dark)
    fold(f, [(22, 58), (20, 76)], duster.dark)
    fold(f, [(41, 56), (44, 74)], duster.dark)
    fold(f, [(45, 54), (47, 70)], duster.light)
    stitch(f, [(10, 78), (21, 78)], CY_THREAD)
    stitch(f, [(40, 77), (48, 78)], CY_THREAD)
    star(f, 14, 75, CY_THREAD)
    star(f, 44, 75, CY_THREAD)
    # the lapels
    f.poly([(25, 25), (28, 26), (28, 34), (26, 31)], Mat(duster.light))
    f.poly([(34, 26), (37, 25), (36, 31), (34, 34)], Mat(duster.mid))
    # the far arm: the first wand drawn and levelled ahead
    f.limb([(40, 28), (44, 36), (47, 40)], 5, duster)
    f.limb([(45, 39), (48, 41)], 4, Mat(duster.dark))
    slinger(f, 49, 41, (1, -0.08), 10, barrel=WOOD_D, grip=WOOD_L, skin=skin)
    # the head: stubble, a red bandana at the throat, the hat with stars stitched round its brim
    face(f, 31, 12, 11, 13, skin, brow="#3a2418")
    f.pxs([(30, 22), (32, 23), (34, 22)], skin.dark)
    bandana(f, 31, 23, 10, Mat("#a8302c"))
    cowhat(f, 31, 12, 13, 9, 29, hat, band=band, curl=3, stars=[19, 22, 40, 43])
    # the near arm: the second wand drawn low from the hip, aimed down and ahead
    f.limb([(23, 28), (21, 38), (28, 45), (37, 47)], 5, duster)
    f.limb([(34, 46), (38, 47)], 4, Mat(duster.dark))
    slinger(f, 40, 48, (1, 0.12), 10, barrel=WOOD_D, grip=WOOD_L, skin=skin)


# ---- 12 ---------------------------------------------------------------------------------------------------------------------
def bottle(f, x, y, glass="#a8c8c8", liquid=CY, cork="#8a6a48"):
    """A charm bottle hung from the belt: a cork, a neck, a round belly with the friend's cyan in it."""
    f.px(x, y, cork)
    f.px(x, y + 1, glass)
    f.pxs([(x - 1, y + 2), (x + 1, y + 2), (x - 1, y + 3), (x + 1, y + 3), (x, y + 4)], glass)
    f.pxs([(x, y + 2), (x, y + 3)], liquid)


def moon_witch(f):
    """Moon-Crown Witch: a young woman whose wide hat rises to a bent point, fanning her wand from the hip."""
    hat, band, suede, suede_d = Mat("#7a2232"), Mat("#1e1418"), Mat("#b8946a"), Mat("#8a6a48")
    blouse, skirt, boots, hair = Mat("#e8e0cc"), Mat("#5a3a2c"), Mat("#2e2226"), Mat("#221c26")
    skin = SKIN_PALE
    # the braid's end swings behind her near shoulder
    # the boots (the riding skirt hides the legs), spurs at the heels
    boot(f, 35, 82, 90, 4, boots, toe=3, shaft=73, spur=IRON)
    boot(f, 27, 82, 90, 4, boots, toe=3, shaft=73, spur=IRON)
    # the divided riding skirt, split up the middle, falling in folds
    f.poly([(24, 49), (38, 49), (42, 62), (44, 76), (34, 77), (31, 64), (28, 77), (18, 76), (20, 62)], skirt)
    fold(f, [(24, 56), (21, 74)], skirt.dark)
    fold(f, [(37, 56), (40, 74)], skirt.dark)
    fold(f, [(27, 60), (25, 75)], skirt.light)
    fold(f, [(31, 64), (31, 76)], skirt.seam)
    # the far arm, its wand drawn at the hip
    f.limb([(37, 28), (41, 37), (42, 45)], 4, suede)
    # the blouse and a short suede jacket, fringed under the yoke
    f.torso(blouse, cx=31, sh=27, waist=50, sw=14, ww=11)
    f.poly([(23, 27), (29, 27), (28, 36), (27, 46), (24, 47), (23, 38)], suede)
    f.poly([(33, 27), (39, 27), (39, 38), (38, 47), (35, 46), (34, 36)], suede)
    f.pxs([(x, 37 + (x % 2)) for x in range(23, 28)] + [(x, 37 + (x % 2)) for x in range(35, 40)], suede_d.mid)
    f.pxs([(x, 38 + ((x + 1) % 2)) for x in range(23, 28, 2)] + [(x, 38 + ((x + 1) % 2)) for x in range(35, 40, 2)],
          suede_d.dark)
    f.pxs([(30, 29), (31, 29), (32, 29)], "#3a2e30")
    f.px(31, 30, CY)
    # the belt, the charm bottles hung from it, the second wand in its holster on the near hip
    gunbelt(f, 22, 40, 49, LEATHER_D, sag=2, side=-1)
    holster(f, 21, 52, LEATHER_R, n=9, lean=-1, grip=BONE, rune_c=CY_THREAD)
    bottle(f, 30, 52)
    bottle(f, 33, 52, liquid="#7a2232")
    bottle(f, 36, 52)
    # the wand at the hip, aimed ahead
    slinger(f, 43, 47, (1, -0.05), 11, barrel=DARK, grip=BONE, ring=SILVER, skin=skin)
    # the head: a long black braid over the near shoulder
    face(f, 31, 13, 10, 12, skin, brow=hair.dark, eye="#2a1830")
    f.pxs([(32, 22), (33, 22)], "#b0505a")
    f.poly([(25, 13), (29, 13), (28, 17), (27, 22), (25, 22)], hair)
    f.line([(26, 19), (24, 26), (24, 34), (25, 40)], 3, hair, seam=True)
    for y in range(22, 40, 3):
        f.px(23, y, hair.light)
        f.px(25, y + 1, hair.dark)
    f.pxs([(24, 41), (25, 41), (26, 41)], CY)
    # the hat: a wine-red brim, the crown bent to a point, a crescent moon stitched on it
    cowhat(f, 31, 12, 11, 6, 27, hat, band=band, peak=5, curl=2)
    f.pxs([(30, 7), (29, 8), (29, 9), (30, 10)], CY_THREAD)
    # the near arm swept across, the flat hand fanning over the wand's hammer
    f.limb([(24, 28), (23, 38), (31, 43), (38, 43)], 4, suede)
    f.pxs([(x, 40 + (x % 2)) for x in range(24, 29)], suede_d.dark)
    open_hand(f, 40, 43, skin)


# ---- 13 ---------------------------------------------------------------------------------------------------------------------
def prospector(f):
    """Hex Prospector: an old, bent miner with a white beard, a long staff-wand slung across his back, a spellbook on his hip."""
    hat, band, flannel = Mat("#6e6a52"), Mat("#3a3028"), Mat("#a83a30")
    canvas, patch, beard, boots = Mat("#a89870"), Mat("#6e7a5a"), Mat("#e8e4dc"), Mat("#4a3426")
    skin = Mat("#d09a80")
    # the staff-wand slung across his back, a crystal at its crown standing over his shoulder
    f.line([(15, 62), (45, 12)], 3, WOOD, seam=True)
    for t in (0.2, 0.55, 0.85):
        f.line([(15 + 30 * t, 62 - 50 * t), (15 + 30 * t + 1, 62 - 50 * t - 1)], 3, BRASS, seam=True)
    f.poly([(44, 12), (46, 9), (47, 5), (49, 8), (48, 12), (46, 13)], CRYSTAL, seam=True)
    f.pxs([(47, 6), (47, 7), (46, 9)], CY_HOT)
    f.glow(47, 8, 5, 1)
    f.line([(17, 33), (40, 56)], 1, LEATHER)
    # short bowed legs, patched trousers, heavy boots
    f.limb([(35, 58), (37, 70), (36, 81)], 6, canvas)
    f.limb([(27, 58), (25, 70), (26, 81)], 6, canvas)
    f.poly([(23, 66), (27, 66), (27, 70), (23, 70)], patch)
    f.pxs([(23, 66), (25, 66), (27, 66), (27, 68), (27, 70), (23, 68)], patch.light)
    boot(f, 36, 82, 90, 6, boots, toe=3, shaft=78, spur=IRON)
    boot(f, 26, 82, 90, 6, boots, toe=3, shaft=78, spur=IRON)
    # the far arm, his one short wand pointed ahead
    f.limb([(39, 31), (45, 38), (47, 44)], 5, flannel)
    # a bent back: the flannel shirt, the suspenders, the belt
    f.poly([(22, 31), (38, 29), (42, 34), (41, 46), (38, 58), (24, 58), (21, 46), (20, 36)], flannel)
    for y in (36, 42, 48, 54):
        fold(f, [(22, y), (40, y - 1)], flannel.dark)
    for x in (26, 32, 38):
        fold(f, [(x, 31), (x - 1, 57)], flannel.light)
    f.line([(25, 31), (26, 56)], 2, LEATHER)
    f.line([(36, 30), (36, 56)], 2, LEATHER)
    f.line([(22, 56), (40, 56)], 3, LEATHER_D, seam=True)
    f.px(31, 56, BRASS.light)
    # the spellbook in its holster on the near hip, a cyan rune on the cover
    f.poly([(14, 52), (23, 51), (23, 62), (14, 63)], Mat("#5a2a2a"))
    f.line([(15, 52), (15, 62)], 1, Mat("#e0d6b8"))
    f.line([(13, 56), (24, 55)], 2, LEATHER_R, seam=True)
    f.px(23, 55, BRASS.light)
    rune(f, 18, 58, CY, kind=3)
    f.glow(19, 59, 3, 0)
    slinger(f, 48, 44, (1, -0.35), 8, barrel=WOOD_D, grip=WOOD_L, skin=skin)
    # the head pushed forward, the long white beard
    face(f, 33, 17, 11, 12, skin, brow=beard.dark, mouth=False)
    f.pxs([(34, 26), (35, 26)], skin.seam)
    f.poly([(28, 24), (39, 23), (40, 28), (37, 36), (34, 42), (31, 38), (28, 30)], beard)
    fold(f, [(32, 27), (33, 38)], beard.dark)
    fold(f, [(36, 26), (36, 33)], beard.dark)
    f.pxs([(31, 24), (32, 25), (35, 25), (36, 24)], beard.mid)
    # a battered slouch hat, its brim hanging, a hole in the crown
    cowhat(f, 33, 16, 12, 7, 26, hat, band=band, droop=2, crease=True, lean=1)
    f.px(29, 11, "#1a1418")
    f.px(36, 14, CY_THREAD)
    # the near arm, the hand on the book's strap
    f.limb([(22, 33), (18, 42), (19, 50)], 5, flannel)
    f.line([(18, 46), (21, 46)], 1, Mat(flannel.seam))
    fist(f, 19, 52, skin, (0, 1))


# ---- 14 ---------------------------------------------------------------------------------------------------------------------
def rune_kid(f):
    """Rune-Mask Kid: a young outlaw in a hat too big, a bandana over the nose with a cyan rune, a cross draw."""
    hat, band, shirt, vest = Mat("#7a7268"), Mat("#2a2228"), Mat("#9a4a36"), Mat("#4a6e44")
    fleece, jeans, chaps, boots = Mat("#e4dcc4"), Mat("#4a4a5a"), Mat("#7a4a2c"), Mat("#4a2e1e")
    skin = Mat("#a87250")
    # thin legs in leather chaps, conchos down the side, boots
    for ax, hx in ((35, 34), (27, 28)):
        f.limb([(hx, 58), (ax, 70), (ax, 81)], 5, jeans)
    f.poly([(23, 58), (30, 58), (29, 79), (23, 79)], chaps)
    f.poly([(33, 58), (39, 58), (40, 79), (34, 79)], chaps)
    for y in (63, 69, 75):
        f.px(23, y, SILVER.light)
        f.px(39, y, SILVER.light)
    boot(f, 35, 82, 90, 5, boots, toe=3, shaft=79, spur=IRON)
    boot(f, 27, 82, 90, 5, boots, toe=3, shaft=79, spur=IRON)
    # the ochre shirt, a green vest with a fleece collar
    f.torso(shirt, cx=31, sh=34, waist=56, sw=13, ww=11)
    f.poly([(24, 35), (30, 36), (30, 55), (25, 56)], vest)
    f.poly([(33, 36), (38, 35), (38, 55), (33, 55)], vest)
    f.poly([(23, 33), (39, 33), (37, 37), (33, 39), (31, 37), (29, 39), (25, 37)], fleece)
    # the gun belt, the holsters turned butt forward for the cross draw, both empty
    gunbelt(f, 22, 40, 55, LEATHER, sag=1, side=-1, loops=CY_THREAD)
    holster(f, 22, 58, LEATHER_R, n=8, lean=-1, empty=True)
    holster(f, 39, 58, LEATHER_R, n=8, lean=1, empty=True)
    # the far arm crosses to the near hip and draws: its wand out to the left
    f.limb([(38, 37), (36, 46), (27, 52)], 4, shirt)
    slinger(f, 25, 52, (-1, 0.35), 10, barrel=WOOD_D, grip=WOOD_L, skin=skin)
    # the head, the mask over the nose with its rune
    face(f, 31, 22, 11, 12, skin, brow="#2a1a14", mouth=False, nose=False)
    f.poly([(26, 22), (36, 22), (36, 24), (27, 25)], Mat("#2a1a14"))
    bandana(f, 31, 29, 11, Mat("#2a5a8a"), over_face=True, rune_kind=2)
    f.glow(31, 31, 3, 0)
    # the big hat
    cowhat(f, 31, 22, 13, 9, 30, hat, band=band, curl=2)
    f.line([(25, 25), (27, 32), (31, 36)], 1, LEATHER_D)
    # the near arm crosses over to the far hip: its wand out to the right
    f.limb([(24, 37), (27, 46), (37, 51)], 4, shirt)
    slinger(f, 39, 51, (1, 0.3), 10, barrel=WOOD_D, grip=WOOD_L, skin=skin)


# ---- 15 ---------------------------------------------------------------------------------------------------------------------
def sheriff(f):
    """Star-Badge Sheriff: a big, stout lawman in a tall cream hat, a star with a crystal at its heart, one wand raised."""
    hat, band, vest, shirt = Mat("#e0d4b4"), Mat("#5a3a2a"), Mat("#2c3a5e"), Mat("#e8e2d4")
    trousers, boots, tash = Mat("#5e5044"), Mat("#3e2a20"), Mat("#9a9490")
    skin = Mat("#c8866a")
    # wide-set legs
    f.limb([(37, 58), (39, 70), (39, 81)], 7, trousers)
    f.limb([(25, 58), (23, 70), (23, 81)], 7, trousers)
    boot(f, 39, 82, 90, 6, boots, toe=3, shaft=76, spur=IRON)
    boot(f, 23, 82, 90, 6, boots, toe=3, shaft=76, spur=IRON)
    # the far arm hanging, its hand on the holstered wand
    f.limb([(43, 30), (47, 40), (47, 50)], 6, shirt)
    f.line([(45, 42), (49, 42)], 2, Mat("#c8c0b0"))
    # a barrel of a body: the shirt, the vest, the belly over the belt
    f.torso(shirt, cx=31, sh=27, waist=58, sw=26, ww=24)
    f.ell(31, 49, 12, 9, shirt)
    f.poly([(18, 28), (28, 29), (30, 44), (30, 57), (19, 57), (17, 46)], vest)
    f.poly([(34, 29), (44, 28), (46, 46), (44, 57), (32, 57), (32, 44)], vest)
    fold(f, [(26, 50), (29, 56)], vest.dark)
    fold(f, [(35, 50), (33, 56)], vest.dark)
    f.pxs([(31, 34), (31, 40), (31, 46), (31, 52)], "#a8a090")
    # the star on his breast, a crystal at its heart
    sx, sy = 23, 37
    f.pxs([(sx, sy - 3), (sx, sy - 2), (sx - 3, sy - 1), (sx - 2, sy - 1), (sx - 1, sy - 1), (sx + 1, sy - 1), (sx + 2, sy - 1),
           (sx + 3, sy - 1), (sx - 1, sy), (sx + 1, sy), (sx - 1, sy + 1), (sx + 1, sy + 1), (sx - 2, sy + 2),
           (sx + 2, sy + 2)], BRASS.light)
    f.pxs([(sx - 1, sy + 1), (sx + 2, sy - 1), (sx + 2, sy + 2)], BRASS.dark)
    f.px(sx, sy, CY)
    f.glow(sx, sy, 3, 0)
    # the belt under the belly, the holster on the far hip with its wand
    gunbelt(f, 18, 45, 57, LEATHER, sag=2, side=1, loops=BRASS.light)
    holster(f, 45, 60, LEATHER_R, n=10, lean=1, grip=WOOD_L)
    fist(f, 46, 55, skin, (0, 1))
    # a broad head, a grey handlebar moustache
    f.poly([(26, 26), (36, 26), (35, 29), (27, 29)], skin)
    face(f, 31, 13, 13, 14, skin, brow=tash.dark, mouth=False)
    f.poly([(27, 21), (31, 20), (36, 20), (39, 21), (40, 19), (41, 21), (39, 23), (35, 22), (31, 23), (27, 23), (25, 21)], tash)
    # the tall hat
    cowhat(f, 31, 12, 14, 11, 31, hat, band=band, curl=3)
    # the near arm raised high, a wand to the sky
    f.limb([(19, 29), (13, 24), (14, 15)], 6, shirt)
    f.line([(12, 23), (16, 24)], 2, Mat("#c8c0b0"))
    slinger(f, 14, 13, (0.12, -1), 8, barrel=WOOD_D, grip=WOOD_L, skin=skin, gdown=-1)


# ---- 16 ---------------------------------------------------------------------------------------------------------------------
def rune_duster(f):
    """Rune-Duster Sorceress: tall, silver-haired, a long green duster stitched with cyan runes over a mage's ivory robe."""
    duster, robe, hat, band = Mat("#2c5a48"), Mat("#e4dcc8"), Mat("#4a5464"), Mat("#22262e")
    hair, boots, waist = Mat("#b4b6c4"), Mat("#2a2228"), Mat("#5a4632")
    skin = SKIN_PALE
    # silver hair hanging behind her shoulders
    f.poly([(24, 14), (29, 13), (28, 20), (26, 27), (24, 36), (22, 36), (22, 26)], hair)
    # the duster's back, swept out behind her
    f.poly([(22, 28), (40, 28), (45, 60), (48, 86), (36, 86), (26, 86), (10, 84), (4, 80), (14, 60)], Mat(duster.dark))
    # the ivory robe down to the boots, the boots
    boot(f, 35, 84, 90, 4, boots, toe=3, shaft=80, spur=IRON)
    boot(f, 28, 84, 90, 4, boots, toe=3, shaft=80, spur=IRON)
    f.poly([(25, 30), (37, 30), (39, 60), (40, 82), (24, 82), (25, 60)], robe)
    fold(f, [(29, 52), (28, 81)], robe.dark)
    fold(f, [(34, 52), (35, 81)], robe.dark)
    fold(f, [(31, 56), (31, 80)], robe.light)
    stitch(f, [(25, 80), (39, 80)], "#b0a888")
    # a sash, a slim belt with one holster on the near hip, empty
    f.line([(24, 48), (38, 48)], 3, waist, seam=True)
    holster(f, 23, 51, LEATHER_R, n=8, lean=-1, empty=True)
    # the duster's front panels, open, their edges stitched with runes
    f.poly([(22, 27), (27, 27), (28, 40), (26, 62), (24, 86), (12, 85), (5, 80), (14, 60), (18, 40)], duster)
    f.poly([(36, 27), (41, 27), (44, 44), (46, 62), (48, 86), (40, 86), (37, 62), (35, 40)], duster)
    fold(f, [(17, 50), (9, 79)], duster.dark)
    fold(f, [(21, 54), (17, 82)], duster.dark)
    fold(f, [(42, 50), (45, 82)], duster.dark)
    for i, y in enumerate(range(44, 82, 6)):
        rune(f, 24 - (y - 44) // 13, y, CY_THREAD, i)
        rune(f, 37 + (y - 44) // 13, y, CY_THREAD, i + 2)
    stitch(f, [(6, 81), (23, 85)], CY_THREAD)
    stitch(f, [(41, 85), (47, 85)], CY_THREAD)
    # a tall collar standing up behind the jaw
    f.poly([(23, 23), (27, 25), (27, 30), (23, 29)], duster)
    f.poly([(36, 25), (40, 23), (40, 29), (36, 30)], Mat(duster.dark))
    # the head, a lined, calm face
    face(f, 31, 13, 10, 12, skin, brow=hair.mid)
    f.px(29, 22, skin.dark)
    # the black hat, flat-crowned, a rune band
    cowhat(f, 31, 12, 11, 6, 25, hat, band=band, flat=True, curl=1)
    for x in range(27, 36, 3):
        f.px(x, 10, CY_THREAD)
    # the arms crossed at the wrist before her, a wand pointed out to each side
    f.limb([(40, 30), (42, 37), (35, 38)], 4, duster)
    slinger(f, 33, 37, (-1, -0.3), 17, barrel=Mat("#d8d0bc"), grip=WOOD_D, ring=SILVER, skin=skin)
    f.limb([(22, 30), (21, 37), (28, 39)], 4, duster)
    slinger(f, 30, 38, (1, -0.3), 17, barrel=Mat("#d8d0bc"), grip=WOOD_D, ring=SILVER, skin=skin)


# ---- 17 ---------------------------------------------------------------------------------------------------------------------
def card(f, x, y, ang, k):
    """A spell card, white with a cyan rune, tipped by ang (radians)."""
    ca, sa = math.cos(ang), math.sin(ang)
    pts = [(-2, -3), (2, -3), (2, 3), (-2, 3)]
    f.poly([(x + px * ca - py * sa, y + px * sa + py * ca) for px, py in pts], Mat("#f0ece0"), seam=True)
    f.px(x, y, CY)
    f.px(round(x - sa), round(y + ca), CY_DEEP)


def card_sharp(f):
    """Card-Sharp Conjurer: a river gambler in an ivory coat and a burgundy vest, a fan of spell cards, a wand held low."""
    coat, vest, shirt, hat = Mat("#ddd2b8"), Mat("#7a2030"), Mat("#f0ece4"), Mat("#1e1a20")
    band, trousers, boots, tie = Mat("#8a2030"), Mat("#4a4652"), Mat("#1e1a20"), Mat("#141018")
    skin = Mat("#b88a62")
    # thin legs in striped trousers, polished boots
    f.limb([(35, 56), (36, 70), (36, 81)], 5, trousers)
    f.limb([(27, 56), (26, 70), (26, 81)], 5, trousers)
    for x in (25, 27, 35, 37):
        fold(f, [(x, 58), (x, 80)], trousers.dark)
    boot(f, 36, 82, 90, 5, boots, toe=3, shaft=80, spur=SILVER)
    boot(f, 26, 82, 90, 5, boots, toe=3, shaft=80, spur=SILVER)
    # the far arm, a wand hanging easy at his side, pointed at the floor ahead
    f.limb([(39, 28), (42, 39), (43, 48)], 4, coat)
    f.line([(41, 41), (44, 41)], 1, Mat("#8a2030"))
    slinger(f, 44, 50, (0.45, 1), 9, barrel=DARK, grip=BONE, ring=SILVER, skin=skin)
    # the shirt, the burgundy vest with its brass pattern, a watch chain, a string tie
    f.torso(shirt, cx=31, sh=26, waist=54, sw=15, ww=11)
    f.poly([(25, 30), (37, 30), (37, 54), (31, 57), (25, 54)], vest)
    for y in range(33, 54, 3):
        for x in range(26, 37, 3):
            f.px(x + (y // 3) % 2, y, Mat("#7a2030").light)
    f.pxs([(31, 36), (31, 41), (31, 46), (31, 51)], BRASS.light)
    f.pxs([(32, 47), (33, 48), (34, 48), (35, 47)], BRASS.mid)
    f.line([(31, 27), (30, 36)], 1, tie)
    f.line([(32, 27), (33, 35)], 1, tie)
    # a shoulder holster under the coat: a second wand's grip by his ribs
    f.line([(35, 38), (37, 33)], 2, BONE, seam=True)
    f.px(37, 32, SILVER.light)
    # the ivory frock coat to mid-thigh
    f.poly([(22, 25), (27, 25), (28, 34), (25, 50), (25, 68), (16, 67), (18, 48), (19, 34)], coat)
    f.poly([(35, 25), (40, 25), (43, 34), (44, 50), (46, 67), (38, 68), (37, 50), (38, 38)], coat)
    fold(f, [(20, 52), (18, 66)], coat.dark)
    fold(f, [(41, 52), (43, 66)], coat.dark)
    fold(f, [(39, 56), (40, 67)], coat.light)
    f.poly([(25, 25), (28, 26), (28, 33), (26, 30)], Mat(coat.light))
    f.poly([(34, 26), (37, 25), (37, 31), (35, 34)], Mat(coat.dark))
    # a lean face, a thin moustache, black hair slicked
    face(f, 31, 13, 10, 12, skin, brow="#1a1418", mouth=False)
    f.pxs([(31, 21), (32, 21), (33, 21), (34, 21)], "#1a1418")
    f.poly([(25, 14), (29, 14), (28, 17), (26, 21), (25, 21)], Mat("#1a1418"))
    # the black flat-crowned hat with a red band
    cowhat(f, 31, 12, 11, 6, 23, hat, band=band, flat=True, curl=1, lean=0)
    # the near hand at his chest, three spell cards fanned
    f.limb([(23, 28), (17, 35), (15, 29)], 4, coat)
    card(f, 12, 23, -0.5, 0)
    card(f, 16, 21, 0.0, 1)
    card(f, 20, 23, 0.5, 2)
    fist(f, 16, 27, skin, (0, -1), size=2)


# ---- 18 ---------------------------------------------------------------------------------------------------------------------
def carbine(f):
    """Crystal Carbine Ranger: a ranger with a rifle-length staff-wand at her hip and a bandolier of crystal rounds."""
    hat, band, shirt, bandana_ = Mat("#2a2628"), Mat("#9a8a6a"), Mat("#3e4e62"), Mat("#d8a838")
    buck, trousers, boots = Mat("#b89060"), Mat("#3a3238"), Mat("#5a3a26")
    skin = SKIN_DARK
    # legs, buckskin chaps fringed down the outer seam
    f.limb([(35, 56), (37, 70), (37, 81)], 6, trousers)
    f.limb([(27, 56), (25, 70), (25, 81)], 6, trousers)
    f.poly([(21, 56), (29, 56), (28, 80), (21, 80)], buck)
    f.poly([(33, 56), (41, 56), (42, 80), (35, 80)], buck)
    for y in range(58, 80, 2):
        f.px(20, y, buck.light)
        f.px(43, y, buck.dark)
    fold(f, [(25, 66), (24, 79)], buck.dark)
    fold(f, [(38, 66), (39, 79)], buck.dark)
    boot(f, 37, 82, 90, 6, boots, toe=3, shaft=80, spur=IRON)
    boot(f, 25, 82, 90, 6, boots, toe=3, shaft=80, spur=IRON)
    # the far arm, reaching to the fore-grip
    f.limb([(39, 28), (43, 37), (41, 45)], 5, shirt)
    # the shirt, the bandolier of crystal rounds from shoulder to hip
    f.torso(shirt, cx=31, sh=26, waist=55, sw=17, ww=14)
    fold(f, [(31, 29), (31, 52)], shirt.dark)
    f.line([(23, 28), (39, 54)], 4, LEATHER, seam=True)
    for t in np.linspace(0.1, 0.92, 7):
        x, y = 23 + 16 * t, 28 + 26 * t
        f.px(round(x), round(y), CY)
        f.px(round(x) + 1, round(y), CY_DEEP)
    gunbelt(f, 21, 41, 54, LEATHER_D, sag=2, side=-1, loops=CY_THREAD)
    holster(f, 20, 57, LEATHER_R, n=9, lean=-1, grip=WOOD_L)
    holster(f, 42, 56, LEATHER_R, n=9, lean=1, grip=WOOD_L)
    # the head, close-cut hair, a yellow bandana
    face(f, 31, 13, 11, 12, skin, brow="#140c10", eye="#0e0a10")
    f.px(32, 22, skin.seam)
    bandana(f, 31, 24, 11, bandana_)
    cowhat(f, 31, 12, 12, 7, 27, hat, band=band, curl=1, crease=True)
    f.line([(25, 15), (27, 24)], 1, band)
    # the carbine: a wooden stock under her near arm, a brass action, a long barrel ending in a crystal
    f.poly([(15, 46), (24, 43), (26, 46), (17, 50), (14, 49)], WOOD)
    f.line([(24, 45), (57, 37)], 3, WOOD_D, seam=True)
    f.line([(25, 44), (30, 43)], 3, BRASS, seam=True)
    f.line([(36, 42), (37, 42)], 3, BRASS, seam=True)
    f.line([(52, 38), (53, 38)], 3, BRASS, seam=True)
    f.poly([(56, 35), (59, 34), (61, 35), (60, 37), (57, 38)], CRYSTAL, seam=True)
    f.px(59, 35, CY_HOT)
    f.glow(59, 36, 4, 1)
    fist(f, 40, 43, skin, (1, -0.2))
    # the near arm, the hand at the grip, the elbow clamping the stock
    f.limb([(23, 28), (20, 37), (25, 45)], 5, shirt)
    fist(f, 27, 46, skin, (1, -0.2))


# ---- 19 ---------------------------------------------------------------------------------------------------------------------
def trickshot(f):
    """Spur-Spark Trickshot: a young showman in a short blue bolero, one wand spun on his finger, spurs throwing sparks."""
    hat, band, jacket, shirt = Mat("#d4c09a"), Mat("#2a2028"), Mat("#24346a"), Mat("#a8c8e0")
    sash, trousers, boots = Mat("#b02a2a"), Mat("#1e1a22"), Mat("#3a2620")
    skin = Mat("#b07a58")
    # flared trousers with silver conchos down the seam, boots, spurs that throw cyan sparks
    f.limb([(35, 55), (37, 69), (39, 80)], 5, trousers)
    f.limb([(27, 55), (25, 69), (24, 80)], 5, trousers)
    f.poly([(35, 74), (41, 74), (43, 82), (36, 82)], trousers)
    f.poly([(22, 74), (27, 74), (27, 82), (20, 82)], trousers)
    for y in range(60, 82, 4):
        f.px(39 + (y - 60) // 8, y, SILVER.light)
        f.px(22 - (y - 60) // 12, y, SILVER.light)
    boot(f, 39, 83, 90, 5, boots, toe=3, shaft=82, spur=SILVER, spark=True)
    boot(f, 24, 83, 90, 5, boots, toe=3, shaft=82, spur=SILVER, spark=True)
    # the light blue shirt, a red sash, its tails hanging
    f.torso(shirt, cx=31, sh=26, waist=54, sw=15, ww=11)
    f.line([(24, 52), (38, 52)], 4, sash, seam=True)
    f.poly([(22, 52), (25, 52), (23, 63), (20, 62)], sash)
    fold(f, [(23, 54), (22, 61)], sash.dark)
    # the short bolero, white stitching along its edges
    f.poly([(22, 26), (29, 27), (28, 40), (22, 42), (21, 34)], jacket)
    f.poly([(34, 27), (41, 26), (42, 34), (41, 42), (35, 40)], jacket)
    stitch(f, [(28, 28), (27, 39), (22, 41)], "#e8e8f0")
    stitch(f, [(35, 28), (36, 39), (41, 41)], "#e8e8f0")
    f.pxs([(24, 31), (25, 32), (24, 33), (38, 31), (39, 32), (38, 33)], "#e8e8f0")
    f.pxs([(30, 27), (31, 28), (32, 27)], band.mid)
    # the far arm up by his head, a wand spinning round his finger: its path a ring of cyan
    f.limb([(40, 28), (46, 25), (48, 18)], 4, jacket)
    for a in range(0, 360, 30):
        if 200 < a < 280:
            continue
        r = 7
        x, y = 48 + r * math.cos(math.radians(a)), 16 + r * 0.8 * math.sin(math.radians(a))
        f.px(round(x), round(y), CY if a % 60 else CY_DEEP)
    slinger(f, 48, 16, (0.75, -0.65), 7, barrel=DARK, grip=BONE, ring=SILVER, skin=skin, gdown=1)
    # the face, a grin, a wide flat hat with a chin cord
    face(f, 31, 13, 10, 12, skin, brow="#1a1418", mouth=False)
    f.pxs([(31, 23), (32, 23), (33, 23), (34, 22)], "#f0e8e0")
    f.poly([(25, 14), (29, 14), (28, 17), (26, 20), (25, 20)], Mat("#1a1418"))
    cowhat(f, 31, 12, 11, 5, 29, hat, band=band, flat=True, curl=1)
    f.line([(26, 14), (29, 24), (33, 25)], 1, band)
    # the near arm across, the second wand aimed ahead and low
    f.limb([(23, 28), (22, 38), (30, 44), (36, 45)], 4, jacket)
    stitch(f, [(23, 37), (29, 43)], "#e8e8f0")
    slinger(f, 39, 46, (1, 0.2), 11, barrel=DARK, grip=BONE, ring=SILVER, skin=skin)


# ---- 20 ---------------------------------------------------------------------------------------------------------------------
def widow(f):
    """Veiled Widow: a tall woman in black mourning, a bustled skirt, a gun belt over it, both wands drawn and lowered."""
    dress, dress_d, lace, hat = Mat("#26222c"), Mat("#1a1620"), Mat("#e8e4dc"), Mat("#1e1a22")
    trim, hair = Mat("#6a2a30"), Mat("#a8a4a8")
    skin = SKIN_TAN
    # boot toes and spurs under the hem
    boot(f, 36, 85, 90, 4, DARK, toe=3, shaft=85, spur=IRON)
    boot(f, 27, 85, 90, 4, DARK, toe=3, shaft=85, spur=IRON)
    # the far arm down at her side, its wand lowered
    f.limb([(37, 28), (40, 38), (42, 48)], 4, dress)
    # the skirt: a bustle swelling behind, falling to the floor, a red-black trim at the hem
    f.poly([(23, 46), (38, 46), (42, 60), (46, 86), (14, 86), (16, 70), (12, 60), (14, 50), (20, 46)], dress)
    fold(f, [(26, 56), (22, 85)], dress_d.mid)
    fold(f, [(32, 58), (31, 85)], dress_d.mid)
    fold(f, [(38, 58), (41, 85)], dress_d.mid)
    fold(f, [(29, 58), (27, 84)], dress.light)
    fold(f, [(15, 55), (13, 62)], dress.light)
    f.line([(15, 85), (45, 85)], 2, trim)
    stitch(f, [(16, 83), (44, 83)], CY_THREAD, every=3)
    # the bodice, the lace collar, a cameo with a crystal at the throat
    f.torso(dress, cx=31, sh=26, waist=47, sw=14, ww=10)
    fold(f, [(28, 32), (29, 46)], dress.light)
    f.pxs([(31, y) for y in range(32, 46, 3)], trim.light)
    f.poly([(26, 23), (36, 23), (37, 27), (34, 29), (31, 28), (28, 29), (25, 27)], lace)
    f.pxs([(26, 27), (28, 28), (34, 28), (36, 27)], lace.dark)
    f.ell(31, 30, 1.6, 1.6, SILVER)
    f.px(31, 30, CY)
    f.glow(31, 30, 3, 0)
    # the gun belt slung over the skirt, two holsters, both empty
    gunbelt(f, 20, 41, 48, LEATHER_D, sag=3, side=1, loops=SILVER.light, buckle=SILVER)
    holster(f, 21, 50, LEATHER_D, n=9, lean=-1, empty=True)
    holster(f, 41, 52, LEATHER_D, n=9, lean=1, empty=True)
    slinger(f, 43, 50, (0.55, 1), 11, barrel=BONE, grip=DARK, ring=SILVER, skin=skin)
    # the head, grey hair in a bun, a veil over the eyes
    f.ell(24, 20, 2.5, 2.5, hair)
    face(f, 31, 13, 10, 12, skin, brow="#1a1418", eye="#0e0a10")
    f.pxs([(32, 22), (33, 22)], "#6a2a30")
    f.poly([(25, 14), (28, 14), (27, 19), (25, 20)], hair)
    cowhat(f, 31, 12, 10, 7, 25, hat, band=trim, flat=True, curl=1, shadow=0)
    # the veil: a black net from the brim to the nose, stars of cyan thread in it
    for y in range(16, 21):
        for x in range(24, 39):
            if f.ids[y, x]:
                c = tuple(int(v) for v in f.col[y, x])
                f.col[y, x] = mix(c, (20, 16, 24), 0.7 if (x % 2 == 0 and y % 2 == 0) else 0.32)
    for x in range(24, 39):
        if f.ids[21, x] and x % 2 == 0:
            f.px(x, 21, "#141018")
    f.px(27, 18, CY_THREAD)
    f.px(36, 17, CY_THREAD)
    # the near arm down, the second wand lowered ahead
    f.limb([(24, 28), (21, 38), (21, 48)], 4, dress)
    f.pxs([(20, 46), (21, 46), (22, 46), (23, 46)], lace.mid)
    slinger(f, 21, 50, (0.3, 1), 11, barrel=BONE, grip=DARK, ring=SILVER, skin=skin, gdown=-1)


DESIGNS = [
    ("Starbrim Drifter", "A lean drifter in a rust duster and a brown hat with cyan stars stitched round the brim, both "
     "six-gun wands drawn at once, one levelled, one low across his body.", drifter),
    ("Moon-Crown Witch", "A young rider whose wine-red hat rises to a bent point with a moon stitched on it, a long black "
     "braid, charm bottles on her belt, fanning the wand at her hip.", moon_witch),
    ("Hex Prospector", "An old, bent miner with a white beard and a battered slouch hat, a rifle-long staff-wand slung "
     "across his back, a spellbook holstered on his hip.", prospector),
    ("Rune-Mask Kid", "A young outlaw in a hat too big for him, a bandana over his nose with a glowing rune, both wands "
     "pulled in a cross draw from holsters turned butt forward.", rune_kid),
    ("Star-Badge Sheriff", "A big, stout lawman in a tall cream hat and a navy vest, a star on his breast with a crystal at "
     "its heart, one wand raised to the sky, the other still holstered.", sheriff),
    ("Rune-Duster Sorceress", "A tall, silver-haired sorceress in a long green duster stitched with cyan runes over an "
     "ivory robe, wrists crossed, a pale wand pointed out to each side.", rune_duster),
    ("Card-Sharp Conjurer", "A river gambler in an ivory frock coat and a burgundy vest, a fan of spell cards in one hand, "
     "a wand held low in the other, a second under his coat.", card_sharp),
    ("Crystal Carbine Ranger", "A ranger in a black hat and buckskin chaps, a rifle-long staff-wand tipped with crystal "
     "held at her hip, crystal rounds in her bandolier, two wands holstered.", carbine),
    ("Spur-Spark Trickshot", "A young showman in a short blue bolero and a red sash, one wand spun round his finger, "
     "the other aimed low, his spurs throwing cyan sparks.", trickshot),
    ("Veiled Widow", "A tall woman in black mourning with a bustled skirt and a gun belt over it, a veil starred with cyan "
     "thread, both wands drawn and lowered.", widow),
]


def build(out):
    from PIL import Image, ImageDraw, ImageFont
    os.makedirs(out, exist_ok=True)
    tiles = sk.floor_tiles()
    cells = []
    for i, (name, line, fn) in enumerate(DESIGNS):
        n = FIRST + i
        f = sk.Fig()
        fn(f)
        fig = f.render()
        fig.save(os.path.join(out, "%02d_figure.png" % n))
        c = sk.cell(n, name, line, fig, tiles)
        c.convert("RGB").save(os.path.join(out, "%02d.png" % n))
        cells.append(c)
    cols_, rows_ = 5, 2
    cw, ch = cells[0].size
    head = 70
    sheet = Image.new("RGB", (cols_ * cw + (cols_ + 1) * 10, head + rows_ * ch + (rows_ + 1) * 10), (16, 14, 22))
    d = ImageDraw.Draw(sheet)
    tf = ImageFont.truetype(sk.FONT_B, 30)
    d.text((14, 14), TITLE, font=tf, fill=(240, 236, 226))
    d.text((14 + d.textlength(TITLE, font=tf) + 20, 24),
           "Ten more rough sketches, cowboy and mage in one. Art comes later: these show shape, weapon and colours only.",
           font=ImageFont.truetype(sk.FONT, 18), fill=(170, 166, 184))
    for i, c in enumerate(cells):
        sheet.paste(c.convert("RGB"), (10 + (i % cols_) * (cw + 10), head + 10 + (i // cols_) * (ch + 10)))
    sheet.save(os.path.join(out, "..", "spellslinger2_sheet.png"))


if __name__ == "__main__":
    build(sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "spellslinger2"))
