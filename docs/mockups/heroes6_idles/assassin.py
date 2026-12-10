"""THE PORCELAIN MASK (the Assassin, his pick of the sketches: 01), crouched, facing down and to the right: his idle.

A lean killer bent low, in plum and night blue: a peaked hood, a white porcelain mask with one cyan slit, a cape cut into long
strips, and two daggers held point down (as he asked, 10 Dec 2026: “Obv I want scythes, daggers and cannons for the three new
classes”: true daggers, a guard, a double-edged blade, a pommel).

THE IDLE (2.4 s, 72 frames at 30 a second): he shifts his weight from foot to foot, his hips sinking a pixel as they pass over the
middle, his chest and head following a beat behind, his feet fixed on the floor (Movement 8: the knees take it); he breathes;
the cape's strips stir and trail, each a beat behind the one before; his wrists turn the daggers a little, the light running
along their flats as they turn; the slit in his mask pulses.
"""
import math

from px import Mat, ik, rot, wave, step, flicker

NAME = "assassin"
TITLE = "The Porcelain Mask"
N = 72
W, H = 72, 100
GY = 92
AX = 36

HOOD = Mat(["#140a1c", "#26122e", "#3e2048", "#5c3264", "#7e4a82"])
SUIT = Mat(["#07091a", "#10142c", "#1c2242", "#2c365e", "#42507e"])
CAPE = Mat(["#0c0c22", "#1a1c3c", "#2a2e58", "#3e4476", "#565e96"])
LINING = Mat(["#1a0c20", "#30163a", "#4a2454", "#683670", "#8a4c8c"])
WRAP = Mat(["#2a2436", "#4a4258", "#6e667e", "#9a92a8", "#c4bcd0"])
BOOT = Mat(["#06060c", "#0e0e18", "#1a1a28", "#2a2a3c"])
STEEL = ["#2e3448", "#5a6278", "#8e98ae", "#c4ccdc", "#eef2f8"]
IRON = Mat(["#0c0c14", "#1c1e2a", "#30344a", "#4a5068", "#6e7690"])
CY_DEEP, CY, CY_HOT = (0x18, 0x9C, 0xB8), (0x5F, 0xF0, 0xFF), (0xC8, 0xFF, 0xFA)
INK = "#0e0c24"

HEAD_PAL = {k: c for k, c in zip("qwert", HOOD.tones)}
HEAD_PAL.update({"1": "#5e5a6c", "2": "#a29ca6", "3": "#d4cec6", "4": "#f4f0e6", "K": "#0a0614"})
# the hood, peaked at the back, and the porcelain mask in its opening, the one cyan slit across the eyes
HEAD = ["....rt......",
        "...rtte.....",
        "..rtttree...",
        ".erttttrrew.",
        ".errtttKKKKw",
        "eerrrK34443w",
        "errrrK44443w",
        "errreKcCccKw",
        "erreeK34432w",
        "ereewK3332Kw",
        ".eewwK1221ww",
        ".eewwwK11Kww",
        "..ewwwwKKwww"]
WRAP_PAL = {str(i): c for i, c in enumerate(WRAP.tones)}
WRAP_PAL["K"] = INK
# a wrapped fist round a dagger's grip, its back toward us: the knuckles' row, the creases, the heel of the hand
FIST = [".43.",
        "3442",
        "1332",
        ".21."]


def dagger(f, fist, ang, turn, length=9.0):
    """A dagger in a fist held point down: the pommel showing above the fist, the cross-guard just below it, a double-edged
    blade tapering to its point. `ang` the blade's lean from straight down (radians, + toward the screen's right), `turn` how
    far the wrist has turned it (-1 .. 1: which flat of the blade catches the light)."""
    fx, fy = fist
    d = (math.sin(ang), math.cos(ang))           # down the blade
    n = (d[1], -d[0])                            # across it
    gx, gy = fx + d[0] * 2.2, fy + d[1] * 2.2    # the guard
    tip = (gx + d[0] * length, gy + d[1] * length)
    hw = 1.05
    mid = (gx + d[0] * length * 0.6, gy + d[1] * length * 0.6)
    a, b = (gx + n[0] * hw, gy + n[1] * hw), (gx - n[0] * hw, gy - n[1] * hw)
    a2 = (mid[0] + n[0] * hw * 0.8, mid[1] + n[1] * hw * 0.8)
    b2 = (mid[0] - n[0] * hw * 0.8, mid[1] - n[1] * hw * 0.8)
    lit, dim = (STEEL[4], STEEL[1]) if turn > 0.3 else ((STEEL[1], STEEL[3]) if turn < -0.3 else (STEEL[3], STEEL[2]))
    f.poly([a, a2, tip, mid, (gx, gy)], None, flat_color=lit, seam=None, thr=0.4)
    f.poly([b, b2, tip, mid, (gx, gy)], None, flat_color=dim, seam=None, thr=0.4)
    f.dots([(tip[0] - d[0] * 0.5, tip[1] - d[1] * 0.5, STEEL[3])], None)
    # the cross-guard, iron, wider than the blade; the grip's pommel above the fist
    f.tube([(gx + n[0] * 2.3, gy + n[1] * 2.3), (gx - n[0] * 2.3, gy - n[1] * 2.3)], [1.2, 1.2], IRON, shade="tube",
           round_=0.8, seam="all", bias=0.5)
    f.dots([(gx - n[0] * 2.0, gy - n[1] * 2.0, IRON.tones[4])], None)
    f.tube([(fx - d[0] * 1.4, fy - d[1] * 1.4), (fx - d[0] * 2.6, fy - d[1] * 2.6)], [1.2, 1.9], IRON, shade="tube",
           round_=0.8, seam="all", bias=0.3)
    return tip


def strip(f, root, ln, ang, w0, mat, t, ph, amp, ln_s=0.0):
    """One strip of the cape, hanging from its root: each part of it a beat behind the part above, its end cut to a point."""
    pts, wid = [root], [w0]
    x, y = root
    n = 6
    seg = ln / n
    a = ang
    for k in range(1, n + 1):
        u = k / n
        a = ang + amp * (u ** 1.3) * wave(t, 1, ph - 0.07 * k) + 0.06 * (u ** 2) * wave(t, 2, ph * 1.7 - 0.05 * k)
        x += seg * math.cos(a)
        y += seg * math.sin(a) + ln_s / n
        pts.append((x, y))
        wid.append(w0 * (1 - 0.55 * u) if k < n else 0.4)
    f.tube(pts, wid, mat, shade="tube", round_=1.0, seam="cast", caps=False)
    return pts


def paint(f, t):
    s = wave(t, 1)                                         # the weight: over the near foot (-1) .. the far foot (+1)
    hx = step(2.0 * s)                                    # the hips, by whole pixels
    hy = step(0.5 + 0.5 * wave(t, 2, 0.25) - 0.15)         # they sink as they pass over the middle
    sx = step(1.8 * wave(t, 1, -0.05))                    # the chest, a beat behind
    sy = step(0.5 + 0.5 * wave(t, 2, 0.17) - 0.15)
    ex = step(1.6 * wave(t, 1, -0.1))                     # the head, another beat behind, and a glance
    ey = step(0.5 + 0.5 * wave(t, 2, 0.11) - 0.2)

    # ---- the cape's strips, behind all of him ------------------------------------------------------------------------------
    shx, shy = 37.0 + sx, 49.6 + sy
    lag = -0.4 * wave(t, 1, -0.12)                         # they trail the weight's shift
    for k, (dx, dy, ln, ang, w0, mat, ph, amp) in enumerate([
            (0.0, 0.0, 31.0, 1.80, 3.0, CAPE, 0.00, 0.07),
            (-1.8, 0.4, 30.0, 1.90, 3.0, LINING, 0.12, 0.08),
            (-3.2, 1.0, 33.0, 1.98, 3.4, CAPE, 0.22, 0.08),
            (-4.4, 1.8, 28.0, 2.08, 3.0, CAPE, 0.33, 0.10),
            (-5.2, 2.8, 23.0, 2.20, 2.8, LINING, 0.45, 0.12)]):
        strip(f, (shx + dx, shy + dy), ln, ang + 0.06 * lag, w0, mat, t, ph, amp)

    # ---- the legs: the feet fixed, the knees taking the shift --------------------------------------------------------------
    hipc = (35.5 + hx, 68.0 + hy)
    far_hip = (hipc[0] + 2.6, hipc[1] + 0.4)
    near_hip = (hipc[0] - 2.4, hipc[1] + 0.8)
    far_ank = (46.0, GY - 3.0)
    near_ank = (27.0, GY - 3.0)
    fk = ik(far_hip, far_ank, 12.2, 12.0, bend=-1)
    nk = ik(near_hip, near_ank, 12.2, 12.0, bend=1)
    # the far boot, the far leg
    f.poly([(far_ank[0] - 1.8, far_ank[1] - 1.0), (far_ank[0] + 1.6, far_ank[1] - 1.2), (far_ank[0] + 2.4, GY - 1.6),
            (far_ank[0] + 5.2, GY - 0.6), (far_ank[0] + 5.0, GY + 0.4), (far_ank[0] - 2.0, GY + 0.4)], BOOT, round_=1.4,
           seam="all")
    f.tube([far_hip, fk], [4.6, 3.8], SUIT, shade="tube", round_=1.6, seam="all", bias=-0.25)
    f.tube([fk, far_ank], [3.6, 2.8], SUIT, shade="tube", round_=1.4, seam="all", bias=-0.25)
    wr = []
    for u in (0.45, 0.62, 0.79):
        p = (fk[0] + (far_ank[0] - fk[0]) * u, fk[1] + (far_ank[1] - fk[1]) * u)
        wr += [(p[0] - 1, p[1], WRAP.tones[1]), (p[0], p[1] - 0.3, WRAP.tones[2]), (p[0] + 1, p[1] - 0.6, WRAP.tones[1])]
    f.dots(wr, None)
    # the near boot, the near leg
    f.poly([(near_ank[0] - 2.0, near_ank[1] - 1.0), (near_ank[0] + 1.6, near_ank[1] - 1.2), (near_ank[0] + 2.6, GY - 1.6),
            (near_ank[0] + 5.4, GY - 0.6), (near_ank[0] + 5.2, GY + 0.4), (near_ank[0] - 2.2, GY + 0.4)], BOOT, round_=1.4,
           seam="all")
    f.tube([near_hip, nk], [4.8, 4.0], SUIT, shade="tube", round_=1.6, seam="all")
    f.tube([nk, near_ank], [3.8, 2.9], SUIT, shade="tube", round_=1.4, seam="all")
    wr = []
    for u in (0.45, 0.62, 0.79):
        p = (nk[0] + (near_ank[0] - nk[0]) * u, nk[1] + (near_ank[1] - nk[1]) * u)
        wr += [(p[0] - 1, p[1] - 0.4, WRAP.tones[3]), (p[0], p[1], WRAP.tones[2]), (p[0] + 1, p[1] + 0.3, WRAP.tones[1])]
    f.dots(wr, None)

    # ---- the far arm (his left, the screen's right) and its dagger, behind his body ---------------------------------------
    sh_far = (44.4 + sx, 52.8 + sy)
    hf = (49.0 + 0.6 * wave(t, 1, -0.14) + 0.35 * hx, 65.8 + 0.5 * wave(t, 2, 0.0))
    ef = ik(sh_far, hf, 8.2, 7.8, bend=-1)
    f.tube([sh_far, ef], [3.0, 2.8], SUIT, shade="tube", round_=1.4, seam="all", bias=-0.3)
    f.tube([ef, hf], [3.0, 2.6], SUIT, shade="tube", round_=1.2, seam="all", bias=-0.3)
    f.tube([(ef[0] + (hf[0] - ef[0]) * 0.6, ef[1] + (hf[1] - ef[1]) * 0.6), hf], [2.8, 2.6], WRAP, shade="tube", round_=1.0,
           seam="all", bias=-0.5)
    dagger(f, (round(hf[0]) + 0.5, round(hf[1]) + 0.5), math.radians(12 + 7 * wave(t, 1, 0.3)), wave(t, 1, 0.05))
    f.sprite(round(hf[0]) - 1.5, round(hf[1]) - 1.5, FIST, WRAP_PAL, mat=WRAP)

    # ---- his body bent forward: the jerkin, the strap, the belt, the hood's mantle over his shoulders ----------------------
    mx, my = (sx + hx) / 2.0, (sy + hy) / 2.0
    f.poly([(34.0 + sx, 51.6 + sy), (45.4 + sx, 51.0 + sy), (46.4 + sx, 54.6 + sy), (43.6 + mx, 61.0 + my),
            (41.0 + hx, 68.6 + hy), (30.6 + hx, 69.0 + hy), (31.4 + mx, 62.0 + my), (32.6 + sx, 55.4 + sy)],
           SUIT, round_=3.2, seam="all", bias=0.1)
    f.tube([(34.8 + sx, 54.0 + sy), (38.0 + mx, 60.6 + my), (41.4 + hx, 65.6 + hy)], [1.4, 1.4, 1.4], LINING,
           shade="tube", round_=0.8, seam="all", bias=0.1)
    f.tube([(30.8 + hx, 65.8 + hy), (36.0 + hx, 66.8 + hy), (41.6 + hx, 65.8 + hy)], [2.2, 2.4, 2.2], HOOD, shade="tube",
           round_=1.0, seam="all", bias=0.0)
    f.dots([(37.0 + hx, 66.7 + hy, IRON.tones[4]), (38.0 + hx, 66.6 + hy, IRON.tones[2])], None)
    # a flap of the jerkin below the belt, stirring with the hips
    fl = 0.4 * wave(t, 1, -0.2)
    f.poly([(31.0 + hx, 67.0 + hy), (41.0 + hx, 67.0 + hy), (41.6 + hx + fl, 71.6 + hy), (37.0 + hx + fl, 70.4 + hy),
            (33.0 + hx + fl, 72.0 + hy), (30.6 + hx, 70.6 + hy)], SUIT, round_=2.0, seam="all", bias=-0.1)
    f.poly([(32.2 + sx, 53.0 + sy), (35.6 + ex, 46.6 + ey), (43.0 + ex, 45.8 + ey), (46.8 + sx, 51.4 + sy),
            (46.0 + sx, 54.0 + sy), (43.6 + sx, 53.4 + sy), (41.4 + sx, 56.6 + sy), (38.6 + sx, 54.2 + sy),
            (35.8 + sx, 57.2 + sy), (33.8 + sx, 55.0 + sy)],
           HOOD, round_=2.6, seam="all")

    # ---- his head: the hood and the mask (drawn by hand, moved only by whole pixels) -------------------------------------
    pl = flicker(t, 4.0, (2, 3, 5))
    pal = dict(HEAD_PAL)
    pal["c"] = CY if pl > 0.25 else CY_DEEP
    pal["C"] = CY_HOT if pl > 0.45 else CY
    f.sprite(35 + ex, 35 + ey, HEAD, pal, mat=HOOD)

    # ---- the near arm (his right, the screen's left) and its dagger, in front ----------------------------------------------
    sh_near = (34.4 + sx, 53.4 + sy)
    hn = (29.0 + 0.6 * wave(t, 1, -0.2) + 0.35 * hx, 66.0 + 0.5 * wave(t, 2, 0.1))
    en = ik(sh_near, hn, 8.2, 7.8, bend=1)
    f.tube([sh_near, en], [3.2, 3.0], SUIT, shade="tube", round_=1.4, seam="all", bias=0.1)
    f.tube([en, hn], [3.2, 2.8], SUIT, shade="tube", round_=1.2, seam="all", bias=0.1)
    f.tube([(en[0] + (hn[0] - en[0]) * 0.6, en[1] + (hn[1] - en[1]) * 0.6), hn], [3.0, 2.8], WRAP, shade="tube", round_=1.0,
           seam="all")
    dagger(f, (round(hn[0]) + 0.5, round(hn[1]) + 0.5), math.radians(-14 + 7 * wave(t, 1, 0.55)), wave(t, 1, 0.3))
    f.sprite(round(hn[0]) - 1.5, round(hn[1]) - 1.5, FIST, WRAP_PAL, mat=WRAP)


def lights():
    """The light his mask's slit gives off, for the game (game pixels from the anchor)."""
    return [{"x": 3.0, "y": -23.0, "r": 6.0, "color": "#b8fff8", "a": 0.3}]
