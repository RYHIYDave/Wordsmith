"""THE GLADIATOR (Strength + Dexterity): ten rough looks. sk.py paints them.
Not the Brawler (a bare-fisted fighter in wraps and a headband) and not the Warrior (a knight in plate): an arena fighter,
each with the arena's own gear."""
from sk import Mat, GLOW

TITLE = "GLADIATOR"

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


def hair(f, cx, top, w, h, mat):
    """Short hair over the crown and the back of the head (the face is to the right)."""
    hw = w / 2.0
    f.poly([(cx - hw - 1, top + h * 0.6), (cx - hw - 1, top + 1), (cx - hw + 2, top - 2), (cx + hw - 1, top - 2),
            (cx + hw + 1, top + 2), (cx + 1, top + 3), (cx - 2, top + 5), (cx - 3, top + h * 0.62)], mat, seam=False)


def neck(f, cx, y0, y1, w, mat):
    f.poly([(cx - w / 2, y0), (cx + w / 2, y0), (cx + w / 2 + 1, y1), (cx - w / 2 - 1, y1)], mat)


def chest(f, cx, y, mat):
    """Bare-chest marks: the line under the chest and down the middle."""
    d = mat.dark
    f.pxs([(cx - 6 + i, y + (1 if i > 2 else 0)) for i in range(6)], d)
    f.pxs([(cx + 1 + i, y + (1 if i < 3 else 0)) for i in range(6)], d)
    f.pxs([(cx + 1, y + 3 + i) for i in range(0, 10, 2)], d)


def netcaster(f):
    teal, rope = Mat("#2a7880"), Mat("#c4b088", flat=True)
    # the weighted net hanging from the far hand, beside the far leg
    f.poly([(43, 54), (50, 54), (58, 80), (54, 89), (44, 90), (40, 84)], Mat("#3a3028", flat=True))
    for a, b in (((44, 55), (41, 85)), ((46, 55), (45, 89)), ((48, 55), (50, 89)), ((50, 56), (55, 84))):
        f.line([a, b], 1, rope)
    for y in (62, 69, 76, 83):
        l = 43 - (y - 55) * 0.1
        r = 50 + (y - 55) * 0.3
        f.line([(l, y), (r, y + 1)], 1, rope)
    for x, y in ((41, 85), (45, 89), (50, 89), (55, 86)):
        f.ell(x, y, 1, 1, IRON, seam=False)
    f.arm(SKIN, BRONZE, [(42, 33), (47, 44), (46, 54)], 5, 2)
    f.legs(SKIN, LEATHER, cx=30, hip=58, sp=5, w=6, knee=73, toe=3)
    # lean: a narrow waist, bare chest
    f.torso(SKIN, cx=30, sh=31, waist=58, sw=22, ww=14)
    chest(f, 31, 38, SKIN)
    f.poly([(22, 56), (38, 56), (37, 66), (30, 69), (23, 66)], teal)
    f.line([(21, 57), (39, 57)], 3, BRONZE)
    # one tall bronze guard on the far shoulder, past the jaw
    f.poly([(37, 34), (41, 18), (46, 19), (48, 36)], BRONZE)
    neck(f, 31, 26, 32, 6, SKIN)
    f.head(31, 13, 12, 13, SKIN)
    hair(f, 31, 13, 12, 13, Mat("#2a2020"))
    # the trident, butt on the floor
    f.line([(14, 89), (14, 10)], 2, WOOD)
    f.poly([(8, 10), (20, 10), (20, 12), (8, 12)], STEEL)
    for x in (9, 14, 19):
        f.line([(x, 11), (x, 3)], 2, STEEL)
        f.px(x, 2, CY)
    f.arm(SKIN, LEATHER, [(19, 33), (13, 43), (15, 53)], 5, 2)


def crestbearer(f):
    red, pad = Mat("#a82a2e"), Mat("#d8ccb0")
    f.arm(pad, LEATHER, [(42, 33), (47, 44), (46, 52)], 7, 3)
    f.legs(SKIN, BRONZE, cx=30, hip=62, sp=7, w=8, knee=75, toe=2)
    # bronze greaves
    f.line([(22, 76), (22, 84)], 8, BRONZE)
    # stocky, bare-chested, a white loincloth
    f.torso(SKIN, cx=30, sh=31, waist=62, sw=28, ww=22)
    chest(f, 30, 39, SKIN)
    f.poly([(20, 60), (40, 60), (39, 71), (21, 71)], Mat("#e0dace"))
    f.line([(19, 61), (41, 61)], 4, BRONZE)
    # a full bronze helm, a grille for a face, a red fan crest front to back
    neck(f, 29, 25, 32, 8, SKIN)
    f.poly([(21, 14), (25, 8), (32, 7), (37, 11), (38, 18), (40, 22), (38, 27), (22, 27), (19, 23), (20, 18)], BRONZE)
    for x in (31, 33, 35):
        f.line([(x, 17), (x, 24)], 1, DARK)
    f.line([(30, 17), (37, 17)], 1, DARK)
    f.poly([(19, 14), (21, 5), (28, 1), (37, 3), (40, 9), (36, 10), (29, 6), (23, 12)], red)
    # near arm in a padded sleeve, the short sword low and forward
    f.arm(pad, LEATHER, [(17, 33), (13, 44), (16, 53)], 7, 3)
    for y in (37, 41, 45):
        f.line([(13, y), (19, y + 1)], 1, BRONZE)
    f.poly([(15, 56), (18, 56), (22, 70), (20, 72), (17, 70)], STEEL)
    f.line([(12, 55), (20, 55)], 2, BRONZE)
    # the tall curved shield before the far half
    f.poly([(31, 29), (45, 27), (50, 32), (50, 70), (47, 75), (32, 77), (30, 52)], BRONZE)
    f.poly([(33, 31), (44, 29), (48, 33), (48, 69), (45, 73), (34, 75), (32, 52)], red, seam=False)
    f.ell(40, 51, 3, 3, BRONZE)
    f.px(40, 51, CY)
    f.glow(40, 51, 4, 1)


def sickle_dancer(f):
    purple, plum = Mat("#6a3c98"), Mat("#45305e")
    # far arm low and out front, a hooked blade curling down
    f.arm(SKIN, LEATHER, [(40, 37), (46, 44), (50, 52)], 5, 2)
    f.poly([(50, 51), (55, 49), (59, 52), (60, 59), (58, 57), (55, 53), (51, 54)], STEEL)
    f.pxs([(59, 53), (60, 55), (60, 57)], CY)
    # small and quick: a wide stance, legs bent
    f.legs(SKIN, BRONZE, cx=31, hip=62, sp=9, w=6, knee=75, toe=3)
    f.torso(plum, cx=31, sh=34, waist=61, sw=20, ww=15)
    f.poly([(23, 59), (39, 59), (40, 70), (22, 70)], purple)
    f.line([(22, 60), (40, 60)], 3, BRONZE)
    neck(f, 32, 29, 35, 6, SKIN)
    f.head(32, 18, 12, 13, SKIN)
    # a brimmed helm whose crest curls forward like a wave
    f.poly([(24, 22), (26, 16), (31, 14), (37, 15), (39, 19), (42, 21), (40, 23), (33, 22), (26, 25), (22, 24)], BRONZE)
    f.poly([(25, 16), (28, 8), (36, 5), (43, 8), (45, 14), (42, 16), (41, 11), (36, 10), (31, 12), (28, 16)], purple)
    # near arm thrown up behind the head, the other blade hooked over
    f.arm(SKIN, LEATHER, [(22, 37), (15, 30), (14, 20)], 5, 2)
    f.poly([(13, 20), (12, 14), (16, 8), (23, 7), (24, 9), (18, 11), (15, 15), (15, 20)], STEEL)
    f.pxs([(19, 7), (21, 7), (23, 7)], CY)


def chainhook(f):
    rust = Mat("#9a4a2a")
    chain = Mat("#7a7e8e", flat=True)
    f.arm(SKIN_DARK, LEATHER, [(47, 37), (51, 50), (49, 60)], 8, 4)
    f.legs(Mat("#4a3a34"), LEATHER, cx=31, hip=64, sp=8, w=9, knee=77, toe=2)
    # a hunched brute: the back high, the head sunk low between the shoulders
    f.torso(SKIN_DARK, cx=31, sh=33, waist=64, sw=34, ww=26, lean=1)
    f.ell(18, 36, 6, 5, SKIN_DARK)
    f.ell(45, 35, 6, 5, SKIN_DARK)
    chest(f, 32, 43, SKIN_DARK)
    f.line([(19, 36), (42, 60)], 2, LEATHER)
    f.line([(44, 36), (22, 60)], 2, LEATHER)
    f.ell(32, 48, 2, 2, IRON)
    f.poly([(19, 61), (43, 61), (45, 73), (17, 73)], rust)
    f.line([(18, 62), (44, 62)], 3, LEATHER)
    # an iron mask, slits for eyes, a rag tied over the crown
    f.head(33, 22, 13, 13, SKIN_DARK, eyes=False)
    f.poly([(27, 22), (36, 21), (40, 24), (40, 31), (37, 35), (29, 35), (27, 30)], IRON)
    f.line([(31, 27), (33, 27)], 1, DARK)
    f.line([(35, 27), (37, 27)], 1, DARK)
    f.pxs([(32, 31), (34, 31), (36, 31)], "#141018")
    f.poly([(26, 23), (29, 19), (37, 19), (39, 22), (30, 23), (27, 26)], Mat("#8a3a24"))
    # near arm: the chain wound round the forearm, hanging to a great hook
    f.arm(SKIN_DARK, SKIN_DARK, [(15, 37), (12, 50), (15, 60)], 8, 4)
    for y in (49, 52, 55):
        f.line([(9, y), (17, y + 1)], 1, chain)
    for i in range(9):
        x = 15 + (1 if i % 2 else -1)
        y = 63 + i * 2.2
        f.ell(x, y, 1, 1, chain, seam=False)
    f.poly([(14, 82), (17, 82), (17, 86), (14, 90), (8, 89), (6, 85), (8, 84), (9, 87), (13, 86)], STEEL)
    f.px(6, 84, CY)


def pelted(f):
    pelt, hide, kilt = Mat("#b08446"), Mat("#7a5630"), Mat("#e2dccc")
    # the beast's hide down the back, wider than he is
    f.poly([(15, 30), (46, 28), (54, 76), (46, 72), (38, 78), (28, 74), (17, 80), (11, 74)], hide)
    f.arm(SKIN, BRONZE, [(44, 34), (48, 46), (47, 55)], 7, 3)
    f.legs(SKIN, LEATHER, cx=30, hip=62, sp=7, w=8, knee=76, toe=2)
    # big and proud: a deep chest
    f.torso(SKIN, cx=30, sh=31, waist=62, sw=30, ww=22)
    chest(f, 31, 40, SKIN)
    f.poly([(20, 60), (40, 60), (38, 72), (30, 74), (22, 72)], kilt)
    f.line([(19, 60), (41, 60)], 4, Mat("#4a3020"))
    f.px(31, 60, CY)
    f.glow(31, 60, 3, 1)
    neck(f, 31, 26, 32, 8, SKIN)
    f.head(31, 14, 13, 14, SKIN)
    f.poly([(29, 23), (38, 22), (37, 28), (31, 29)], Mat("#3a2820"), seam=False)
    # the hide's head worn as a hood: ears up, the upper jaw and fangs over his brow
    f.poly([(22, 26), (22, 12), (27, 7), (36, 7), (41, 12), (43, 17), (32, 17), (27, 20), (24, 27)], pelt)
    f.poly([(23, 10), (24, 3), (28, 8)], pelt)
    f.poly([(32, 8), (35, 2), (37, 9)], pelt)
    f.poly([(33, 13), (43, 14), (43, 17), (33, 17)], Mat("#6a4828"), seam=False)
    f.pxs([(34, 18), (37, 18), (40, 18), (35, 19), (38, 19), (41, 19)], "#f0ece0")
    f.px(36, 11, "#1a1020")
    # paws over the near shoulder
    f.poly([(14, 30), (24, 29), (23, 37), (15, 38)], pelt)
    # the broad curved blade resting back on the near shoulder
    f.poly([(17, 33), (13, 24), (10, 15), (12, 6), (17, 7), (16, 15), (19, 24), (21, 32)], STEEL)
    f.pxs([(10, 13), (10, 10), (11, 8)], CY)
    f.line([(15, 34), (22, 33)], 2, BRONZE)
    f.arm(SKIN, BRONZE, [(17, 34), (12, 45), (18, 35)], 7, 3)


def dune_glaive(f):
    sand, crim, wrap = Mat("#c8ac7a"), Mat("#a02838"), Mat("#e2d6b8")
    f.arm(sand, SKIN_DARK, [(41, 31), (45, 37), (38, 39)], 5, 2)
    # tall and lanky in loose trousers
    f.legs(sand, LEATHER, cx=30, hip=56, sp=6, w=7, knee=72, toe=3)
    f.torso(sand, cx=30, sh=29, waist=56, sw=22, ww=16)
    f.line([(23, 30), (37, 52)], 2, crim)
    f.line([(20, 54), (40, 54)], 4, crim)
    f.poly([(37, 55), (41, 55), (44, 70), (40, 70)], crim)
    # wrapped head, a crimson veil over the mouth
    neck(f, 31, 23, 30, 6, SKIN_DARK)
    f.head(31, 10, 12, 13, SKIN_DARK)
    f.poly([(24, 16), (24, 10), (28, 6), (36, 6), (38, 10), (38, 14), (31, 14), (27, 17), (26, 30), (21, 31), (22, 20)], wrap)
    f.poly([(28, 18), (38, 18), (37, 23), (29, 24)], crim, seam=False)
    # the long crescent glaive diagonal across the body
    f.line([(9, 89), (51, 10)], 2, WOOD)
    f.poly([(48, 13), (51, 7), (55, 1), (59, 4), (59, 11), (54, 15)], STEEL)
    f.pxs([(56, 2), (58, 4), (59, 6), (59, 8)], CY)
    f.hand(38, 39, SKIN_DARK, 2)
    f.arm(sand, SKIN_DARK, [(19, 31), (16, 44), (25, 56)], 5, 2)


def whipcrack(f):
    green, brown, boot = Mat("#3a7044"), Mat("#5a3c2a"), Mat("#3a2c22")
    hr = Mat("#5a2a1a")
    # a high ponytail swinging behind
    f.line([(24, 15), (19, 26), (18, 36)], 3, hr)
    f.legs(brown, boot, cx=30, hip=60, sp=6, w=6, knee=74, toe=3)
    f.line([(23, 75), (23, 84)], 7, boot)
    f.line([(37, 75), (37, 84)], 7, boot)
    f.arm(SKIN_PALE, boot, [(41, 34), (45, 42), (47, 46)], 5, 2)
    # athletic: a fitted green jerkin, a skirt of leather strips
    f.torso(green, cx=30, sh=32, waist=58, sw=20, ww=13)
    f.poly([(22, 56), (38, 56), (40, 68), (35, 65), (30, 69), (25, 65), (21, 68)], brown)
    f.line([(21, 57), (39, 57)], 2, boot)
    neck(f, 31, 27, 33, 5, SKIN_PALE)
    f.head(31, 15, 12, 13, SKIN_PALE)
    hair(f, 31, 15, 12, 13, hr)
    f.ell(20, 34, 4, 3, Mat("#4a8a54"))
    # a spiked buckler on the far forearm
    f.ell(49, 45, 4, 5, IRON)
    f.poly([(51, 44), (57, 44), (51, 47)], STEEL)
    # the barbed whip: a loop from the near hand down to the floor
    pts = [(17, 57), (13, 62), (10, 68), (11, 74), (16, 77), (20, 80), (19, 85), (14, 88), (8, 88)]
    f.line(pts, 1, Mat("#3a2820"))
    f.pxs([(7, 87), (5, 88), (3, 87)], CY)
    f.arm(SKIN_PALE, boot, [(19, 34), (15, 45), (17, 55)], 5, 2)


def showman(f):
    blue, red, white = Mat("#2a3c96"), Mat("#a82a34"), Mat("#e4e2e8")
    # a short cape, red lining at the far edge
    f.poly([(18, 30), (43, 29), (51, 70), (45, 74), (14, 72)], blue)
    f.poly([(43, 29), (51, 70), (47, 71), (42, 36)], red, seam=False)
    f.arm(white, INKY, [(41, 34), (44, 45), (44, 54)], 5, 2)
    f.poly([(43, 56), (45, 56), (45, 64), (44, 65)], STEEL)
    f.legs(Mat("#2a2838"), INKY, cx=30, hip=59, sp=5, w=6, knee=74, toe=3)
    f.line([(25, 74), (25, 84)], 7, INKY)
    f.line([(36, 74), (36, 84)], 7, INKY)
    # slim, a white doublet, a red sash
    f.torso(white, cx=30, sh=32, waist=59, sw=20, ww=14)
    f.line([(22, 33), (37, 55)], 2, red)
    f.line([(21, 57), (39, 57)], 2, INKY)
    neck(f, 31, 27, 33, 5, SKIN_PALE)
    f.head(31, 15, 12, 13, SKIN_PALE, eyes=False)
    hair(f, 31, 15, 12, 13, Mat("#2a2030"))
    # a white half-mask, a red feather swept up from its brow
    f.poly([(28, 18), (38, 17), (38, 23), (34, 22), (29, 23)], white, seam=False)
    f.pxs([(31, 20), (35, 20)], "#1a1020")
    f.poly([(35, 18), (42, 8), (44, 9), (38, 19)], red, seam=False)
    # the long blade raised in salute before his face
    f.line([(21, 31), (21, 2)], 2, STEEL)
    f.pxs([(21, 1), (21, 3), (21, 5)], CY)
    f.line([(18, 32), (24, 32)], 2, BRONZE)
    f.arm(white, INKY, [(18, 34), (12, 42), (21, 34)], 5, 2)


def falxbreaker(f):
    grey, orange, horn = Mat("#50545e"), Mat("#c0682a"), Mat("#e2d6b8")
    f.arm(SKIN, orange, [(46, 35), (51, 47), (37, 56)], 8, 3)
    f.legs(grey, INKY, cx=30, hip=62, sp=9, w=9, knee=76, toe=2)
    # massive: a slab of a chest, a scale skirt
    f.torso(SKIN, cx=30, sh=32, waist=62, sw=34, ww=26)
    chest(f, 31, 41, SKIN)
    f.poly([(16, 60), (44, 60), (46, 73), (14, 73)], grey)
    for y in range(63, 73, 3):
        f.pxs([(x + (y % 2), y) for x in range(16, 45, 3)], "#2e3038")
    f.line([(15, 61), (45, 61)], 4, orange)
    # a horned half-helm, a beard
    neck(f, 31, 25, 32, 9, SKIN)
    f.head(31, 14, 13, 13, SKIN)
    f.poly([(28, 22), (38, 21), (37, 27), (30, 28)], Mat("#3a2a20"), seam=False)
    f.poly([(23, 18), (24, 13), (29, 10), (36, 10), (39, 14), (39, 18)], Mat("#44444e", shine=True))
    f.poly([(24, 15), (18, 12), (16, 4), (20, 10), (26, 12)], horn)
    f.poly([(36, 13), (42, 10), (46, 2), (46, 9), (40, 15)], horn)
    # the huge forward-curved blade, both hands low on the long grip, its point near the floor
    f.line([(40, 54), (22, 64)], 2, WOOD)
    f.poly([(23, 63), (18, 67), (13, 73), (10, 82), (13, 85), (15, 77), (19, 70), (25, 66)], STEEL)
    f.pxs([(14, 75), (13, 78), (12, 81)], CY)
    f.arm(SKIN, orange, [(15, 35), (10, 48), (28, 60)], 8, 3)
    f.line([(42, 53), (23, 64)], 2, WOOD)
    f.hand(37, 56, orange, 3)
    f.hand(28, 61, orange, 3)


def moon_blade(f):
    jade, black, lac = Mat("#2e8c6c"), Mat("#26262e"), Mat("#7a2828")
    f.arm(black, SKIN_PALE, [(41, 33), (45, 45), (44, 55)], 6, 2)
    f.legs(black, INKY, cx=30, hip=60, sp=6, w=8, knee=74, toe=3)
    f.torso(black, cx=30, sh=31, waist=59, sw=24, ww=18)
    f.line([(20, 56), (40, 56)], 4, Mat("#e2ded2"))
    # a lacquered skirt of jade plates
    for x0 in (19, 26, 33):
        f.poly([(x0, 58), (x0 + 7, 58), (x0 + 7.5, 70), (x0 - 0.5, 70)], jade)
        for y in (62, 66):
            f.line([(x0, y), (x0 + 7, y)], 1, Mat("#1a5040"))
    # stepped shoulder plates
    f.poly([(36, 30), (44, 30), (48, 41), (40, 41)], jade)
    f.line([(38, 34), (46, 34)], 1, Mat("#1a5040"))
    f.line([(39, 38), (47, 38)], 1, Mat("#1a5040"))
    neck(f, 31, 26, 32, 6, SKIN_PALE)
    f.head(31, 14, 12, 13, SKIN_PALE)
    hair(f, 31, 14, 12, 13, Mat("#18141c"))
    f.ell(29, 10, 2, 3, Mat("#18141c"))
    f.line([(29, 12), (32, 12)], 1, lac)
    # the crescent-bladed polearm upright beside him
    f.line([(11, 89), (11, 14)], 2, lac)
    f.poly([(11, 14), (8, 11), (7, 6), (9, 1), (12, 0), (10, 4), (10, 8), (13, 12)], STEEL)
    f.line([(11, 14), (11, 2)], 1, STEEL)
    f.pxs([(7, 5), (7, 8), (8, 10)], CY)
    f.poly([(9, 15), (14, 15), (14, 17), (9, 17)], BRONZE)
    f.arm(black, SKIN_PALE, [(19, 33), (14, 44), (12, 52)], 6, 2)
    f.poly([(14, 30), (23, 30), (21, 41), (12, 41)], jade)
    f.line([(14, 34), (22, 34)], 1, Mat("#1a5040"))
    f.line([(13, 38), (21, 38)], 1, Mat("#1a5040"))


DESIGNS = [
    ("The Netcaster", "A lean arena fisher: a trident, a weighted net, one tall bronze guard on the shoulder.", netcaster),
    ("The Crestbearer", "A stocky shield-man: a full bronze helm with a red fan crest, a tall curved shield, a short sword.",
     crestbearer),
    ("The Sickle Dancer", "Small and quick, a hooked blade in each hand, a purple crest curling forward like a wave.",
     sickle_dancer),
    ("Chainhook", "A hunched brute in an iron mask; the chain wound on his arm ends in a great hook.", chainhook),
    ("The Pelted Champion", "Big and proud under a beast's hide, a broad curved blade resting on his shoulder.", pelted),
    ("Dune Glaive", "A tall, lanky desert fighter, veiled in crimson, a long crescent glaive across the body.", dune_glaive),
    ("The Whipcrack", "An athletic woman with a barbed whip in a loop and a spiked buckler.", whipcrack),
    ("The Showman", "A slim crowd-pleaser in a white half-mask and a short cape, a long blade raised in salute.", showman),
    ("Falxbreaker", "Massive, in a horned half-helm, a huge forward-curved two-hand blade held low.", falxbreaker),
    ("The Moon Blade", "Lacquered jade plates, a topknot, a crescent-bladed polearm upright beside him.", moon_blade),
]
