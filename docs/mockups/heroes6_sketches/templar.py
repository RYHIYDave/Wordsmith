"""THE TEMPLAR (Strength + Intelligence): ten rough looks. sk.py paints them.
A holy warrior with a great hammer and a shield of light; the hammer and the light are varied from look to look."""
import math

import numpy as np

from sk import Mat, GLOW, CYAN, CYAN_HOT, CYAN_DEEP

TITLE = "TEMPLAR"

BRONZE = Mat("#9a7038", shine=True)
IRON = Mat("#3e424e", shine=True)
STEEL = Mat("#a8b0c0", shine=True)
WOOD = Mat("#6e4526")
LEATHER = Mat("#5a3c28")
SKIN = Mat("#c08a68")
SKIN_PALE = Mat("#d8b8a0")
SKIN_DARK = Mat("#7a5038")
DARK = Mat("#141018")
INKY = Mat("#221a24")
CY = "#5ff0ff"
HOT = "#c8ffff"


def light(f, pts, a=0.5):
    """A shield of light: a see-through pane of the friend's cyan laid over what is behind it, a bright rim round it."""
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


def hair(f, cx, top, w, h, mat):
    hw = w / 2.0
    f.poly([(cx - hw - 1, top + h * 0.6), (cx - hw - 1, top + 1), (cx - hw + 2, top - 2), (cx + hw - 1, top - 2),
            (cx + hw + 1, top + 2), (cx + 1, top + 3), (cx - 2, top + 5), (cx - 3, top + h * 0.62)], mat, seam=False)


def neck(f, cx, y0, y1, w, mat):
    f.poly([(cx - w / 2, y0), (cx + w / 2, y0), (cx + w / 2 + 1, y1), (cx - w / 2 - 1, y1)], mat)


def dawnhammer(f):
    white, blue = Mat("#e2e0e8"), Mat("#2c46a0")
    f.arm(STEEL, STEEL, [(42, 33), (47, 42), (49, 46)], 6, 2)
    f.legs(STEEL, STEEL, cx=30, hip=60, sp=6, w=7, knee=75, toe=3)
    f.torso(STEEL, cx=30, sh=31, waist=60, sw=26, ww=18)
    # a white tabard with a blue stripe
    f.poly([(23, 32), (38, 31), (38, 70), (31, 74), (23, 70)], white)
    f.poly([(29, 32), (32, 32), (32, 72), (29, 72)], blue, seam=False)
    f.line([(21, 58), (40, 58)], 3, LEATHER)
    f.ell(42, 32, 5, 4, STEEL)
    neck(f, 31, 26, 32, 6, SKIN_PALE)
    f.head(31, 13, 12, 13, SKIN_PALE)
    # an open-faced helm, a blue tail
    f.poly([(24, 22), (24, 14), (28, 10), (35, 10), (38, 13), (38, 16), (31, 16), (29, 20), (28, 26), (24, 26)], STEEL)
    f.poly([(25, 14), (18, 20), (17, 30), (21, 26), (25, 19)], blue)
    # the great hammer standing head-down at his side, his hand on the haft
    f.line([(13, 50), (10, 77)], 2, WOOD)
    f.poly([(2, 76), (18, 76), (19, 78), (19, 87), (18, 89), (2, 89), (1, 87), (1, 78)], STEEL)
    f.poly([(8, 76), (12, 76), (12, 89), (8, 89)], blue, seam=False)
    f.pxs([(1, 80), (1, 83), (1, 86), (19, 80), (19, 83), (19, 86)], CY)
    f.arm(STEEL, STEEL, [(19, 33), (14, 42), (13, 49)], 6, 2)
    f.ell(19, 32, 5, 4, STEEL)
    # a kite of light on the far arm
    light(f, [(45, 37), (52, 34), (59, 37), (59, 47), (52, 59), (45, 47)])
    f.line([(52, 37), (52, 55)], 1, Mat(CYAN_HOT, flat=True))
    f.line([(47, 43), (57, 43)], 1, Mat(CYAN_HOT, flat=True))


def lantern_friar(f):
    robe, rope = Mat("#6e4e36"), Mat("#c8b482")
    f.arm(robe, SKIN_DARK, [(42, 34), (47, 42), (50, 46)], 6, 2)
    # heavy robes to the floor, a little hunched
    f.poly([(17, 32), (43, 31), (45, 44), (48, 88), (30, 90), (13, 88), (16, 44)], robe)
    for a, b in (((25, 60), (23, 88)), ((36, 60), (38, 88))):
        f.line([a, b], 1, Mat(robe.dark, flat=True))
    f.line([(17, 56), (44, 56)], 2, rope)
    f.line([(21, 57), (20, 70)], 1, rope)
    # the hood up, the face in shadow, two cyan points for eyes, a white beard
    f.head(32, 17, 12, 13, SKIN_DARK, eyes=False)
    f.poly([(21, 32), (20, 19), (24, 11), (32, 9), (39, 12), (42, 18), (40, 21), (32, 19), (29, 23), (28, 32)], robe)
    f.pxs([(32, 23), (35, 23)], CY)
    f.poly([(30, 26), (38, 25), (36, 33), (31, 33)], Mat("#d0ccc4"), seam=False)
    # the hammer over his shoulder: its head a caged lantern of light
    f.line([(23, 44), (10, 15)], 2, WOOD)
    f.poly([(4, 4), (14, 3), (15, 15), (5, 16)], GLOW)
    for x in (7, 10, 13):
        f.line([(x - 1, 3), (x, 15)], 1, Mat("#3a3644", flat=True))
    f.line([(3, 3), (15, 2)], 1, Mat("#3a3644", flat=True))
    f.line([(4, 16), (16, 15)], 1, Mat("#3a3644", flat=True))
    f.glow(9, 9, 8, 2)
    f.arm(robe, SKIN_DARK, [(19, 34), (15, 43), (21, 41)], 7, 2)
    # a small dome of light from the far hand
    light(f, [(50, 36), (55, 37), (58, 46), (55, 55), (50, 57), (53, 46)], 0.6)


def bellstrike(f):
    mail, green = Mat("#7a8094"), Mat("#2a5c46")
    f.arm(mail, LEATHER, [(42, 33), (47, 40), (49, 42)], 6, 2)
    f.legs(mail, LEATHER, cx=30, hip=60, sp=6, w=7, knee=75, toe=3)
    f.torso(mail, cx=30, sh=31, waist=60, sw=26, ww=20)
    # a green robe over mail, split in front
    f.poly([(22, 32), (38, 31), (44, 80), (31, 77), (17, 80)], green)
    f.line([(31, 60), (31, 77)], 1, DARK)
    f.line([(19, 58), (42, 58)], 3, BRONZE)
    neck(f, 31, 26, 32, 6, SKIN)
    f.ell(31, 31, 8, 3, BRONZE)
    f.head(31, 13, 12, 13, SKIN)
    f.poly([(29, 22), (38, 21), (36, 30), (31, 31)], Mat("#2a2228"), seam=False)
    # the maul: a bronze bell for its head, its mouth full of light, held down at his side
    f.line([(16, 52), (10, 71)], 2, WOOD)
    f.poly([(6, 70), (13, 70), (14, 75), (17, 82), (2, 82), (5, 75)], BRONZE)
    f.line([(3, 83), (16, 83)], 1, GLOW)
    f.glow(9, 83, 6, 0)
    f.arm(mail, LEATHER, [(19, 33), (15, 43), (16, 51)], 6, 2)
    f.ell(19, 32, 5, 4, green)
    # a tall pane of light, written over with marks
    light(f, [(50, 27), (59, 26), (59, 57), (50, 58)])
    for y in range(31, 55, 4):
        f.line([(52, y), (56, y)], 1, Mat(CYAN_HOT, flat=True))
        f.px(53, y + 1, HOT)


def anvilheart(f):
    rust, beard = Mat("#963626"), Mat("#c8682e")
    # an iron shield on the far arm, light in its runes
    f.poly([(43, 40), (50, 38), (57, 40), (57, 52), (50, 64), (43, 52)], IRON)
    f.line([(50, 42), (50, 59)], 1, GLOW)
    f.line([(45, 47), (55, 47)], 1, GLOW)
    f.glow(50, 47, 5, 1)
    # short and broad
    f.legs(Mat("#463832"), IRON, cx=31, hip=66, sp=8, w=9, knee=77, toe=2)
    f.torso(rust, cx=31, sh=40, waist=66, sw=32, ww=28)
    f.line([(16, 63), (46, 63)], 4, LEATHER)
    f.ell(31, 63, 2, 2, BRONZE)
    f.arm(rust, SKIN, [(46, 43), (50, 50), (48, 54)], 8, 3)
    # a big head, an iron cap, a great red beard
    f.head(32, 24, 14, 14, SKIN)
    f.poly([(28, 33), (40, 31), (39, 42), (34, 52), (28, 44)], beard)
    f.poly([(25, 29), (25, 23), (29, 19), (37, 19), (40, 23), (40, 26), (25, 28)], IRON)
    f.line([(35, 26), (35, 31)], 2, IRON)
    # the anvil-headed hammer upright in his near hand, the anvil high over his shoulder
    f.line([(13, 72), (12, 22)], 2, WOOD)
    f.poly([(5, 13), (17, 13), (22, 15), (16, 16), (15, 19), (17, 22), (7, 22), (9, 19), (8, 16), (3, 15)], IRON)
    f.line([(5, 13), (17, 13)], 1, GLOW)
    f.arm(rust, SKIN, [(17, 43), (12, 50), (13, 55)], 8, 3)


def halo_keeper(f):
    sand, turq = Mat("#cdb88e"), Mat("#24908e")
    # the rayed disc of light behind his head: it comes round to block
    cx, cy = 30, 17
    pts = []
    for k in range(24):
        a = k * math.pi / 12
        r = 14 if k % 2 == 0 else 10
        pts.append((cx + math.cos(a) * r, cy + math.sin(a) * r))
    light(f, pts)
    f.arm(SKIN_DARK, turq, [(42, 33), (46, 45), (45, 54)], 5, 2)
    f.legs(SKIN_DARK, LEATHER, cx=30, hip=60, sp=6, w=6, knee=76, toe=3)
    f.torso(sand, cx=30, sh=31, waist=60, sw=24, ww=17)
    # a long kilt with a turquoise panel, a broad collar
    f.poly([(21, 58), (40, 57), (42, 76), (19, 77)], sand)
    f.poly([(28, 58), (33, 58), (33, 76), (28, 76)], turq, seam=False)
    f.line([(20, 58), (41, 58)], 3, turq)
    f.poly([(19, 31), (42, 30), (39, 36), (31, 39), (22, 36)], turq)
    f.pxs([(x, 34) for x in range(22, 40, 2)], "#e6d296")
    neck(f, 31, 26, 32, 6, SKIN_DARK)
    f.head(31, 13, 12, 13, SKIN_DARK)
    f.poly([(24, 24), (24, 13), (28, 10), (35, 10), (38, 13), (37, 15), (30, 15), (29, 32), (22, 34)], Mat("#1a1622"),
           seam=False)
    f.line([(24, 15), (38, 14)], 2, turq)
    # the stone hammer upright in his near hand
    f.line([(13, 70), (13, 9)], 2, WOOD)
    f.poly([(6, 3), (19, 2), (20, 11), (6, 12)], Mat("#8a8680"))
    f.px(13, 7, HOT)
    f.glow(13, 7, 3, 1)
    f.arm(SKIN_DARK, turq, [(19, 33), (14, 42), (13, 48)], 5, 2)


def wingward(f):
    violet, silver, wing = Mat("#64409a"), Mat("#b4bace", shine=True), Mat("#eceef6")
    f.line([(26, 16), (22, 32)], 4, Mat("#e6dcc8"))
    f.arm(silver, silver, [(41, 33), (46, 42), (48, 46)], 5, 2)
    f.legs(violet, silver, cx=30, hip=58, sp=5, w=6, knee=74, toe=3)
    f.line([(24, 76), (24, 84)], 7, silver)
    f.line([(36, 76), (36, 84)], 7, silver)
    # lean and tall: a silver cuirass, a violet skirt
    f.torso(silver, cx=30, sh=31, waist=57, sw=20, ww=13)
    f.poly([(22, 55), (38, 55), (41, 72), (19, 72)], violet)
    neck(f, 31, 26, 32, 5, SKIN_PALE)
    f.head(31, 14, 12, 13, SKIN_PALE)
    hair(f, 31, 14, 12, 13, Mat("#e6dcc8"))
    # a winged helm
    f.poly([(24, 17), (25, 12), (29, 9), (35, 9), (38, 12), (38, 16)], silver)
    f.poly([(25, 13), (18, 6), (19, 11), (16, 10), (23, 17)], wing)
    f.poly([(36, 11), (42, 3), (42, 8), (45, 7), (39, 14)], wing)
    # the slender hammer upright in the near hand
    f.line([(13, 88), (13, 8)], 2, Mat("#46385a"))
    f.poly([(8, 5), (18, 5), (17, 11), (9, 11)], silver)
    f.line([(13, 5), (13, 1)], 2, silver)
    f.pxs([(18, 7), (18, 9)], CY)
    f.arm(silver, silver, [(19, 33), (14, 43), (13, 50)], 5, 2)
    # a tower shield of three stacked panes of light
    for k in range(3):
        y0 = 30 + k * 10
        light(f, [(49, y0), (58, y0 - 1), (58, y0 + 8), (49, y0 + 9)])


def pilgrim(f):
    cloak, teal, hat = Mat("#605a52"), Mat("#2a6a70"), Mat("#463c34")
    f.poly([(17, 30), (44, 29), (49, 80), (31, 84), (12, 80)], cloak)
    f.arm(teal, SKIN, [(42, 33), (47, 44), (48, 52)], 5, 2)
    f.legs(Mat("#4e463e"), LEATHER, cx=30, hip=59, sp=6, w=6, knee=74, toe=3)
    f.line([(23, 77), (23, 84)], 7, LEATHER)
    f.line([(37, 77), (37, 84)], 7, LEATHER)
    f.torso(teal, cx=30, sh=31, waist=59, sw=22, ww=16)
    f.line([(39, 32), (24, 56)], 2, LEATHER)
    f.poly([(21, 56), (39, 56), (39, 66), (21, 66)], Mat("#4e463e"))
    f.ell(41, 60, 3, 4, LEATHER)
    neck(f, 31, 26, 32, 6, SKIN)
    f.head(31, 15, 12, 13, SKIN)
    f.poly([(29, 23), (38, 22), (36, 31), (31, 31)], Mat("#9a948a"), seam=False)
    # the wide hat
    f.poly([(16, 17), (46, 14), (42, 18), (20, 20)], hat)
    f.poly([(24, 16), (25, 10), (30, 7), (36, 8), (38, 15)], hat)
    f.line([(25, 14), (38, 13)], 1, teal)
    # the long pick-hammer as his walking staff, planted at his side
    f.line([(11, 89), (11, 9)], 2, WOOD)
    f.poly([(5, 7), (14, 7), (14, 12), (5, 12)], STEEL)
    f.poly([(14, 8), (22, 12), (14, 11)], STEEL)
    f.arm(teal, SKIN, [(19, 33), (14, 40), (12, 46)], 5, 2)
    # a buckler of light on the far wrist, six-sided
    light(f, [(50, 46), (55, 45), (59, 50), (57, 56), (52, 58), (48, 53)], 0.55)
    f.px(53, 51, HOT)


def graven_saint(f):
    stone, stone_d = Mat("#80808a"), Mat("#62626e")
    cr = Mat(CYAN, flat=True)
    f.arm(stone, stone, [(47, 36), (51, 48), (50, 56)], 9, 4)
    f.legs(stone, stone, cx=30, hip=62, sp=9, w=10, knee=76, toe=2)
    # huge, armoured in carved stone like a statue
    f.torso(stone, cx=30, sh=32, waist=62, sw=34, ww=28)
    f.poly([(15, 60), (45, 60), (47, 74), (13, 74)], stone_d)
    f.ell(15, 35, 7, 6, stone)
    f.ell(45, 34, 6, 5, stone)
    neck(f, 31, 25, 33, 9, stone)
    f.poly([(24, 14), (28, 9), (35, 9), (39, 13), (40, 22), (38, 28), (24, 28), (23, 20)], stone)
    f.line([(31, 18), (38, 17)], 1, cr)
    f.glow(35, 18, 4, 0)
    # light breaking through the cracks
    for pts in (((28, 36), (31, 44), (29, 54)), ((14, 34), (16, 40)), ((40, 64), (42, 70)), ((22, 74), (23, 80)),
                ((44, 40), (46, 45))):
        f.line(list(pts), 1, cr)
    # the monolith hammer, its head on the floor at his side, his near hand on the haft
    f.line([(11, 56), (9, 73)], 3, Mat("#5a504c"))
    f.poly([(1, 73), (17, 72), (18, 89), (1, 89)], Mat("#6e707c"))
    f.line([(6, 75), (8, 82), (12, 84)], 1, cr)
    f.arm(stone, stone, [(15, 36), (9, 47), (11, 55)], 9, 4)
    # the shield: a slab of light springing from the far fist
    light(f, [(52, 44), (61, 46), (61, 66), (52, 68)], 0.45)


def prism_knight(f):
    lilac, deep, pale = Mat("#ac9cd2", shine=True), Mat("#54447e"), Mat("#ece6fa", flat=True)
    f.arm(lilac, lilac, [(42, 33), (47, 41), (49, 44)], 6, 2)
    f.legs(deep, lilac, cx=30, hip=60, sp=6, w=7, knee=75, toe=3)
    f.line([(23, 76), (23, 84)], 8, lilac)
    f.line([(37, 76), (37, 84)], 8, lilac)
    # crystal armour, faceted
    f.torso(lilac, cx=30, sh=31, waist=60, sw=26, ww=18)
    f.line([(25, 33), (30, 44), (36, 33)], 1, pale)
    f.poly([(21, 58), (39, 58), (37, 72), (30, 66), (23, 72)], deep)
    f.poly([(14, 35), (19, 24), (24, 34)], lilac)
    f.poly([(38, 33), (44, 23), (47, 34)], lilac)
    # a faceted helm, the visor a slit of light
    neck(f, 31, 26, 32, 6, deep)
    f.poly([(24, 28), (23, 16), (28, 6), (33, 3), (38, 14), (38, 28), (31, 30)], lilac)
    f.line([(28, 7), (30, 17)], 1, pale)
    f.line([(31, 19), (37, 18)], 1, GLOW)
    f.glow(34, 18, 3, 0)
    # the crystal hammer, held low and back, light inside
    f.line([(16, 54), (9, 63)], 2, deep)
    f.poly([(4, 60), (9, 58), (13, 63), (12, 71), (7, 74), (2, 69)], lilac)
    f.poly([(6, 63), (10, 62), (10, 69), (7, 70)], GLOW)
    f.glow(8, 66, 5, 1)
    f.arm(lilac, lilac, [(19, 33), (15, 43), (16, 53)], 6, 2)
    # a faceted pane of light on the far arm
    light(f, [(49, 33), (54, 30), (59, 36), (59, 50), (54, 56), (49, 51)])
    f.line([(54, 31), (54, 55)], 1, Mat(CYAN_HOT, flat=True))
    f.line([(50, 42), (58, 42)], 1, Mat(CYAN_HOT, flat=True))


def censer_abbess(f):
    black, white = Mat("#2a2834"), Mat("#e2e2ea")
    # a black veil hanging behind
    f.poly([(22, 14), (32, 9), (40, 14), (42, 32), (18, 36)], black)
    f.arm(black, STEEL, [(42, 33), (47, 40), (49, 42)], 5, 2)
    # a habit to the floor, a white front, a steel breastplate marked with light
    f.poly([(18, 31), (43, 30), (45, 44), (47, 88), (30, 90), (14, 88), (17, 44)], black)
    f.poly([(26, 56), (35, 56), (37, 88), (25, 88)], white, seam=False)
    f.poly([(21, 32), (40, 31), (39, 56), (22, 57)], STEEL)
    f.line([(30, 35), (30, 52)], 1, GLOW)
    f.line([(26, 41), (34, 41)], 1, GLOW)
    # the face in a white wimple, the black hood over the crown
    f.ell(31, 21, 8, 9, white)
    f.head(32, 15, 11, 12, SKIN_PALE)
    f.poly([(22, 22), (23, 13), (28, 8), (36, 9), (41, 14), (41, 18), (34, 15), (28, 16), (25, 24)], black)
    # her hammer: a haft with a censer on a chain, smoking with light
    f.line([(17, 56), (12, 39)], 2, WOOD)
    f.pxs([(11, 41), (10, 44), (9, 47), (9, 50), (8, 53), (8, 56)], "#9a9cae")
    f.poly([(4, 57), (12, 57), (13, 61), (8, 66), (3, 61)], STEEL)
    f.line([(5, 60), (11, 60)], 1, GLOW)
    f.glow(8, 60, 5, 1)
    for x, y, r in ((6, 70, 2), (3, 75, 2), (6, 80, 1)):
        light(f, [(x - r, y), (x, y - r), (x + r, y), (x, y + r)], 0.4)
    f.arm(black, STEEL, [(19, 33), (15, 43), (17, 54)], 5, 2)
    # a curved veil of light from the far hand
    light(f, [(49, 30), (54, 34), (57, 44), (55, 54), (49, 58), (52, 46), (52, 38)], 0.6)


DESIGNS = [
    ("Dawnhammer", "Tall, in white and blue over silver plate, leaning on a great hammer; a kite of light on his arm.",
     dawnhammer),
    ("The Lantern Friar", "Hooded in heavy robes, his hammer's head a caged lantern of light; a small dome of light.",
     lantern_friar),
    ("Bellstrike", "A bronze bell for a hammer-head, its mouth full of light; a green robe over mail; a tall pane of "
                   "written light.", bellstrike),
    ("Anvilheart", "Short and broad, a great red beard, an anvil-headed hammer; light shines in his shield's runes.",
     anvilheart),
    ("The Halo Keeper", "A tall temple guard with a stone hammer; a rayed disc of light behind his head comes round to "
                        "block.", halo_keeper),
    ("Wingward", "A lean, tall woman in silver and violet, a winged helm, a slender hammer, a tower of stacked light.",
     wingward),
    ("The Pilgrim", "A wanderer under a wide hat, a long pick-hammer for his staff, a buckler of light on his wrist.",
     pilgrim),
    ("The Graven Saint", "Huge, armoured in carved stone like a statue, light breaking through the cracks; a monolith "
                         "hammer.", graven_saint),
    ("The Prism Knight", "Crystal armour, a crystal hammer with light inside, a faceted pane of light.", prism_knight),
    ("The Censer Abbess", "In black and white with a steel breastplate; her hammer is a censer on a chain; a veil of "
                          "light.", censer_abbess),
]
