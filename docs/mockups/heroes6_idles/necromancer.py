"""THE BONE-CROWN QUEEN (the Necromancer, his pick of the sketches: 03), standing, facing down and to the right: her idle.

A tall, cold queen in a black-teal gown with a corset of ribs, a crown of long bones fanned above her, its soul-glow cyan. In her
right hand (the screen's left) a tall scythe of bone and iron stands on the floor, as he asked, 10 Dec 2026: “Obv I want scythes,
daggers and cannons for the three new classes”. Its haft is a bone, its long pale blade sweeps out behind her, a cyan soul-glow
along its edge. In her other hand, held low and open, a small soul-flame burns.

THE IDLE (2.8 s, 84 frames at 30 a second, one breath): she breathes, chest and shoulders rising a pixel, her head following a
moment later; the scythe sways on its foot as she leans with the breath, her fist fixed on it (Movement 10); the gown's hem
ripples and its folds swing; her hair's ends trail; the crown's flames and the flame in her palm flicker; motes of soul-light rise
off the blade and fade.
"""
import math

from px import Mat, mix, ik, rot, wave, step, flicker

NAME = "necromancer"
TITLE = "The Bone-Crown Queen"
N = 84
W, H = 80, 112
GY = 104          # the floor under her feet
AX = 42           # her anchor (the ground point under her) across

GOWN = Mat(["#060c12", "#0c1c22", "#14303a", "#1f4a50", "#336e6c"])
GOWN_IN = Mat(["#071016", "#0e2428", "#173c40", "#245a5a", "#3a8078"])
SLEEVE = GOWN
BONE = Mat(["#4a4640", "#86806e", "#bdb6a0", "#ddd7c4", "#f4f0e2"])
SKIN = Mat(["#3c3a56", "#6e6c8c", "#a6a4bc", "#cfcddc", "#eceaf2"])
HAIR = Mat(["#1c1a26", "#3a3644", "#5c5864", "#827e88", "#a8a4ac"])
IRON = Mat(["#0c0c16", "#1e2230", "#363c4e", "#5a6276", "#8a94a6"])
SHOE = Mat(["#06080c", "#10161c", "#1c2830", "#2c3c44"])
EDGE_GLOW = ["#189cb8", "#5ff0ff", "#c8fffa"]
CY_DEEP, CY, CY_HOT = (0x18, 0x9C, 0xB8), (0x5F, 0xF0, 0xFF), (0xC8, 0xFF, 0xFA)


SKIN_PAL = {str(i): c for i, c in enumerate(SKIN.tones)}
SKIN_PAL["K"] = "#0e0c24"
HEAD_PAL = dict(SKIN_PAL)
HEAD_PAL.update({k: c for k, c in zip("qwert", HAIR.tones)})
HEAD_PAL.update({"m": "#4a2a46", "n": "#6c3e5e"})
HEAD = ["....errre...",
        "..ertttrrw..",
        ".ertttrrrrw.",
        "erttr3444rw.",
        "ertr3444443.",
        "ertr3ww43w3.",
        "ertw32d43c2.",
        "ertw3344332.",
        "ertw33334334",
        "erew2333342.",
        "erew23333mn.",
        ".rew1233332.",
        ".rew.12332..",
        "..ew..1221..",
        "..ew........"]
# her right fist round the haft: the thumb over the top, four fingers' knuckles down the side toward us, the creases between
FIST_R = [".344.",
          "34431",
          "13321",
          "3322K",
          "1221.",
          ".11.."]
# her left hand open, palm up: the heel at the wrist, the fingers curling up at its end
PALM_L = [".....3",
          "....24",
          "33332.",
          "12221.",
          ".11..."]


def flame(f, x, y, h, lean, hot=True):
    """A small soul-flame standing on (x, y): `h` pixels tall (0 to 4), its top leaning `lean` (-1, 0 or 1)."""
    pts = []
    if h <= 0:
        return
    for i in range(h):
        k = i / max(1, h - 1)
        c = CY_HOT if (i == 0 and hot) else (CY if k < 0.75 else CY_DEEP)
        dx = lean if (i >= h - 1 and h >= 3) else 0
        pts.append((x + dx, y - i, c))
    if h >= 3:
        pts.append((x - 1, y, CY_DEEP))
        pts.append((x + 1, y, CY_DEEP))
    f.dots(pts, None, glow=True)


def paint(f, t):
    import numpy as np
    lift = -step(0.5 + 0.5 * wave(t, 1, -0.02) - 0.1)   # shoulders and chest rise a whole pixel with the breath
    hlift = -step(0.5 + 0.5 * wave(t, 1, -0.09) - 0.1)  # the head and crown, a moment later
    hy = float(hlift)
    lean = -step(0.5 + 0.5 * wave(t, 1, 0.22) - 0.1)    # she leans a pixel toward her scythe, and back
    hlean = -step(0.5 + 0.5 * wave(t, 1, 0.16) - 0.1)   # her head follows

    # ---- the scythe: standing on its foot, swaying with her breath ----------------------------------------------------------
    base = (25.0, GY + 0.0)
    top0 = (24.2, 24.0)
    sway = math.atan2(-1.4 * wave(t, 1, 0.19), GY - top0[1])

    def hp(fr):
        p = (base[0] + (top0[0] - base[0]) * fr, base[1] + (top0[1] - base[1]) * fr)
        return rot(p, base, sway)
    top = hp(1.0)
    root = hp(0.965)
    spine = [(0, 0), (-4.5, -1.6), (-9.5, -2.0), (-14, -0.8), (-17.6, 1.8), (-20.0, 5.4), (-21.2, 8.8)]
    wid = [3.6, 3.4, 3.1, 2.7, 2.1, 1.3, 0.4]
    bl = [rot((root[0] + x, root[1] + y), root, sway) for x, y in spine]
    cs = 0.5 * wave(t, 1, -0.05)          # the cuffs' swing

    # ---- her hair at her back, behind all of her -------------------------------------------------------------------------
    tip = 0.7 * wave(t, 1, -0.25)
    f.ox = lean
    f.poly([(36.6, 40.0 + hy), (39.0, 36.2 + hy), (42.4, 35.0 + hy), (41.0, 40.0 + hy), (40.6, 46.0 + hy), (40.0, 52.0 + lift),
            (39.4, 58.0), (38.2 + tip, 63.6), (36.0 + tip * 1.3, 67.6), (35.0 + tip, 63.0), (34.8 + tip * 0.4, 57.0),
            (35.2, 51.0 + lift), (35.6, 45.0 + hy)], HAIR, round_=2.2, seam="all", bias=-0.1)
    f.dots([(37.4, 50 + lift, HAIR.tones[1]), (37.3, 54, HAIR.tones[1]), (37.0 + tip * 0.6, 58, HAIR.tones[1]),
            (36.8 + tip * 0.9, 61, HAIR.tones[1])], None)
    f.ox = 0

    # ---- the gown's skirt: a long bell, its hem rippling and its folds swinging --------------------------------------------
    xs = [57.4, 54.0, 50.4, 46.8, 43.2, 39.6, 36.0, 32.4, 28.8, 25.4, 22.4, 20.0]
    hem = []
    for i, x in enumerate(xs):
        rip = 0.75 * max(0.0, wave(t, 2, 0.11 * i)) + 0.35 * max(0.0, wave(t, 1, 0.2 + 0.07 * i))
        dx = 0.9 * wave(t, 1, 0.05) if i == 0 else (-1.0 * wave(t, 1, 0.28) - 0.4 if i >= len(xs) - 2 else 0.0)
        hem.append((x + dx, GY + 0.4 - rip))
    rs = 0.45 * wave(t, 1, 0.02)
    skirt = [(38.6, 65.5), (45.6, 65.5), (46.8, 70), (47.9, 78), (49.5 + rs * 0.4, 86), (52.2 + rs, 94),
             (55.4 + rs * 1.4, 100)] + hem + [(21.8, 102.4), (26.2, 99.6), (30.6, 94), (33.8, 86), (35.9, 78), (37.4, 70)]
    folds = []
    for i, (wx, hx0) in enumerate([(39.6, 27.0), (41.0, 33.0), (42.4, 39.0), (43.8, 45.4), (45.0, 51.4)]):
        folds.append((wx, hx0 + 0.8 * wave(t, 1, 0.1 + 0.13 * i) + 0.5 * wave(t, 2, 0.3 + 0.2 * i)))
    yy, xx = np.mgrid[0:H, 0:W]
    v = np.clip((yy - 66) / 38.0, 0, 1)
    fh = np.zeros((H, W))
    for wx, hxx in folds:
        fx = wx + (hxx - wx) * v ** 1.6
        w = 0.6 + 1.5 * v
        fh += 0.42 * np.exp(-((xx - fx) ** 2) / (2 * w * w)) * (0.25 + v)
    f.poly(skirt, GOWN, round_=9.0, height=fh, seam="all", vgrad=0.25)

    # the inner panel down the gown's front, a lighter teal, edged with small bones
    pl = 41.4 + (folds[2][1] - 39.0) * 0.5
    pr = 43.6 + (folds[3][1] - 45.4) * 0.5
    pan = [(41.4, 66.5), (43.6, 66.5), (pr + 3.0, GY - 0.4 - 0.5 * max(0, wave(t, 2, 0.4))),
           (pl - 3.4, GY - 0.4 - 0.5 * max(0, wave(t, 2, 0.5)))]
    f.poly(pan, GOWN_IN, round_=4.0, seam="all", vgrad=0.3)
    beads = []
    for k in range(5):
        u = (k + 0.7) / 5.4
        lx = pan[0][0] + (pan[3][0] - pan[0][0]) * u ** 1.6
        rx = pan[1][0] + (pan[2][0] - pan[1][0]) * u ** 1.6
        y = 66.5 + (GY - 66.5) * u
        beads += [(lx, y, BONE.tones[2]), (rx, y, BONE.tones[1])]
    f.dots(beads, None)
    # the toe of her shoe under the front of the hem
    f.poly([(47.0, GY - 1.0), (50.0, GY - 1.4), (52.6, GY - 0.4), (52.8, GY + 0.4), (46.8, GY + 0.4)], SHOE, round_=1.5,
           seam="cast")

    # ---- the scythe's haft and blade (in front of the gown, behind her arm) ------------------------------------------------
    f.tube([hp(0.0), hp(0.05)], [2.4, 1.8], IRON, shade="tube", round_=1.0, seam="cast")         # the iron foot
    f.tube([hp(0.04), hp(0.35), hp(0.7), hp(0.95)], [2.0, 1.8, 1.7, 1.9], BONE, shade="tube", round_=1.0, seam="cast",
           bias=-0.45)
    for a in (0.30, 0.80):                                                                     # iron bands
        f.tube([hp(a), hp(a + 0.018)], [2.8, 2.8], IRON, shade="tube", round_=1.0, seam="all")
    f.tube(bl, wid, BONE, shade="tube", round_=1.4, seam="all", bias=0.25)
    edge = []
    for i in range(len(bl) - 1):
        for s in (0.0, 0.25, 0.5, 0.75):
            x = bl[i][0] + (bl[i + 1][0] - bl[i][0]) * s
            y = bl[i][1] + (bl[i + 1][1] - bl[i][1]) * s
            w = wid[i] + (wid[i + 1] - wid[i]) * s
            dx, dy = bl[i + 1][0] - bl[i][0], bl[i + 1][1] - bl[i][1]
            L = math.hypot(dx, dy)
            nx, ny = dy / L, -dx / L        # the side below the spine: the cutting edge
            edge.append((x + nx * (w / 2 - 0.2), y + ny * (w / 2 - 0.2)))
    pulse = flicker(t, 2.0, (2, 4, 6))
    seen, ec = set(), []
    for j, (x, y) in enumerate(edge):
        key = (int(round(x)), int(round(y)))
        if key in seen:
            continue
        seen.add(key)
        hot = flicker(t, j * 0.7, (2, 3, 5)) > 0.64
        ec.append((x, y, CY_HOT if hot else (CY if (pulse > 0.3 or j % 3) else CY_DEEP)))
    f.dots(ec, None, glow=True)
    f.tube([hp(0.93), hp(0.99)], [3.2, 3.0], IRON, shade="tube", round_=1.0, seam="all")      # the collar
    f.ell(top[0] + 0.1, top[1] - 0.8, 1.6, 1.5, BONE, round_=1.2, seam="all")                 # the bone's knob

    # ---- the far arm: her left (the screen's right), the soul-flame in her open hand ----------------------------------------
    sh2 = (47.4 + lean, 53.6 + lift)
    hand2 = (51.6 + 0.35 * wave(t, 1, 0.3), 67.6 + 0.5 * wave(t, 1, 0.08))
    el2 = ik(sh2, hand2, 8.6, 8.4, bend=-1)
    wr2 = (hand2[0] - 0.8, hand2[1] - 0.2)
    f.tube([sh2, el2], [3.6, 3.0], SLEEVE, shade="tube", round_=1.6, seam="all")
    f.tube([el2, wr2], [3.0, 2.4], SLEEVE, shade="tube", round_=1.4, seam="all")
    f.poly([(el2[0] + 0.6, el2[1] + 1.2), (wr2[0] + 0.6, wr2[1] - 0.2), (wr2[0] + 0.8, wr2[1] + 2.6 + cs),
            (wr2[0] - 1.8 + cs, wr2[1] + 3.6), (wr2[0] - 1.8, wr2[1] + 1.0)], SLEEVE, round_=1.5, seam="all")
    hx2, hy2 = hand2
    # the open hand, palm up, the fingers curling up at its end
    f.sprite(hx2 - 1.6, hy2 - 2.4, PALM_L, SKIN_PAL, mat=SKIN)
    fl = flicker(t, 0.3)
    lw = wave(t, 3, 0.1)
    flame(f, int(round(hx2 + 0.9)), int(round(hy2 - 2.0)), 2 + int(fl * 2.99), 1 if lw > 0.5 else (-1 if lw < -0.5 else 0))
    f.glow(hx2 + 0.9, hy2 - 3.2, 2.4, 40)

    # ---- her body: the bodice and the corset of ribs ---------------------------------------------------------------------
    L = lean
    bod = [(36.6 + L, 52.4 + lift), (41.0 + L, 51.0 + lift), (46.0 + L, 51.4 + lift), (48.4 + L, 53.6 + lift),
           (47.6 + L * 0.5, 57.5 + lift * 0.5), (46.0, 62), (45.8, 66.4), (38.6, 66.4), (37.8, 61),
           (36.0 + L * 0.5, 56.5 + lift * 0.5), (35.6 + L, 53.8 + lift)]
    f.poly(bod, GOWN, round_=3.5, seam="all")
    stx = 42.9
    f.tube([(stx + L, 54.0 + lift), (stx + 0.1 + L * 0.5, 58.6 + lift * 0.5), (stx - 0.1, 63.6)], [1.5, 1.4, 1.2], BONE, shade="tube",
           round_=0.8, seam="all", bias=-0.1)
    for i in range(4):
        y = 55.2 + i * 2.5 + lift * (1 - i / 4.0)
        lx = 37.8 + i * 0.4 + L * (1 - i / 4.0)
        rx = 47.2 - i * 0.5 + L * (1 - i / 4.0)
        f.tube([(lx, y + 1.5), (lx + 1.8, y + 0.4), (stx - 0.6 + L * (1 - i / 4.0), y)], [1.1, 1.2, 1.1], BONE, shade="tube", round_=0.7,
               seam="all", bias=-0.05, caps=False)
        f.tube([(stx + 0.6 + L * (1 - i / 4.0), y), (rx - 1.6, y + 0.4), (rx, y + 1.6)], [1.1, 1.2, 1.1], BONE, shade="tube", round_=0.7,
               seam="all", bias=-0.55, caps=False)
    f.tube([(38.4, 66.2), (42.4, 67.0), (46.0, 66.0)], [1.6, 1.8, 1.6], BONE, shade="tube", round_=0.8, seam="all",
           bias=-0.2)

    # ---- her neck and head ------------------------------------------------------------------------------------------------
    f.poly([(41.6 + hlean, 46.5 + hy), (45.0 + hlean, 47.0 + hy), (44.6 + L, 51.6 + lift), (41.2 + L, 51.8 + lift)], SKIN, round_=1.5,
           seam="all", bias=-0.45)
    # her head, drawn by hand (it only ever moves by whole pixels): ash hair at the back of her head and over her brow, the
    # cold pale face turned down and to the right, the soul-lit eyes, the nose, the dark mouth, the chin
    eg = flicker(t, 5.0, (2, 3, 7))
    pal = dict(HEAD_PAL)
    pal["c"] = CY_HOT if eg > 0.72 else (CY if eg > 0.25 else CY_DEEP)
    pal["d"] = CY if eg > 0.3 else CY_DEEP
    f.sprite(37 + hlean, 35 + hlift, HEAD, pal, mat=SKIN)

    # ---- the crown of bones on her brow, and its soul-flames ---------------------------------------------------------------
    f.ox = hlean
    tips = []
    spec = [(38.6, -50, 8.0), (40.6, -25, 11.0), (42.8, 0, 13.5), (45.0, 25, 11.0), (47.0, 50, 8.0)]
    for k, (rx, ang, ln) in enumerate(spec):
        a = math.radians(ang)
        dx, dy = math.sin(a), -math.cos(a)
        ry = 38.0 + hy - 0.6 * (1 - abs(ang) / 52)
        st = (rx, ry)
        en = (rx + dx * ln, ry + dy * ln)
        md = ((st[0] + en[0]) / 2, (st[1] + en[1]) / 2)
        f.tube([st, md, en], [1.4, 1.0, 1.1], BONE, shade="tube", round_=0.7, seam="all", bias=0.1 - 0.25 * (ang > 0))
        f.ell(en[0], en[1] - 0.3, 0.95, 0.95, BONE, round_=0.8, seam="all", bias=0.3)
        tips.append(en)
    for k, (x, y) in enumerate(tips):
        fl = flicker(t, 1.3 + k * 0.91)
        h = 1 + int(fl * (3.2 if k in (1, 2, 3) else 2.4))
        lw = wave(t, 2 + (k % 3), 0.17 * k)
        flame(f, int(round(x)), int(round(y - 1.6)), h, 1 if lw > 0.55 else (-1 if lw < -0.55 else 0))
    f.tube([(38.0, 38.8 + hy), (42.6, 37.6 + hy), (47.4, 38.4 + hy)], [2.0, 2.2, 2.0], BONE, shade="tube", round_=1.0,
           seam=None)
    gm = flicker(t, 9.0, (2, 5))
    f.dots([(42.6, 37.6 + hy, CY_HOT if gm > 0.5 else CY)], None, glow=True)
    f.ox = 0

    # ---- the near arm: her right (the screen's left), the fist on the scythe ------------------------------------------------
    sh1 = (36.4 + lean, 53.6 + lift)
    grip = hp(0.64)
    gx, gy = grip[0] + 0.8, grip[1]
    wr1 = (gx + 2.0, gy + 1.6)
    el1 = ik(sh1, wr1, 8.0, 7.4, bend=-1)
    f.tube([sh1, el1], [3.8, 3.2], SLEEVE, shade="tube", round_=1.6, seam="all")
    f.tube([el1, wr1], [3.2, 2.6], SLEEVE, shade="tube", round_=1.4, seam="all")
    f.poly([(wr1[0] + 1.0, wr1[1] - 0.2), (wr1[0] + 1.8, wr1[1] + 2.8 + cs), (wr1[0] - 0.4 + cs, wr1[1] + 4.4),
            (wr1[0] - 2.0, wr1[1] + 2.2), (el1[0] - 0.4, el1[1] + 1.0)], SLEEVE, round_=1.4, seam="all")
    # the fist: the back of the hand toward us, four fingers wrapped round the haft, the thumb over them at the top
    f.sprite(gx - 2.6, gy - 3.0, FIST_R, SKIN_PAL, mat=SKIN)
    # ---- motes of soul-light rising off the blade and fading ---------------------------------------------------------------
    for k, (fr, period, ph) in enumerate([(0.35, 1, 0.0), (0.6, 1, 0.5), (0.85, 2, 0.2), (0.15, 2, 0.7)]):
        u = (t * period + ph) % 1.0
        i = int(fr * (len(bl) - 1))
        sx, sy = bl[i][0], bl[i][1] + wid[i] / 2 + 1
        x = sx + 1.2 * math.sin(2 * math.pi * (u + k * 0.3))
        y = sy - 3 - u * 14
        c = CY_HOT if u < 0.25 else (CY if u < 0.6 else (CY_DEEP if u < 0.85 else None))
        if c is not None:
            f.dots([(x, y, c)], None, glow=True, edge=False)


def lights():
    """The light it gives off, for the game (the part's `lights`, game pixels from the anchor): the crown, the palm, the blade."""
    return [{"x": 0.2, "y": -33.0, "r": 12.0, "color": "#b8fff8", "a": 0.34},
            {"x": 5.0, "y": -19.0, "r": 7.0, "color": "#b8fff8", "a": 0.28}]
