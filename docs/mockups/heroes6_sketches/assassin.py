"""THE ASSASSIN (Dexterity): ten rough looks. sk.py paints them."""
from sk import Mat, GLOW

TITLE = "ASSASSIN"

STEEL = Mat("#a8b0bc", shine=True)
IRON = Mat("#4a4e5c", shine=True)
WOOD = Mat("#6e4526")
LEATHER = Mat("#4a3428")
SKIN_PALE = Mat("#d8b8a0")
SKIN = Mat("#c08a68")
SKIN_DARK = Mat("#7a5038")
DARK = Mat("#141018")
CY = "#5ff0ff"


def knife(f, x, y, dx, dy, n=8):
    """A blade from a fist at (x, y), n pixels along (dx, dy), the friend's cyan along its edge."""
    f.line([(x, y), (x + dx * n, y + dy * n)], 2, STEEL)
    f.px(x + dx * (n - 1), y + dy * (n - 1), CY)


def porcelain(f):
    cloth, cloth_d = Mat("#3a2a4e"), Mat("#262038")
    # a cape cut into long strips, streaming behind
    for i, x in enumerate((16, 19, 22, 25)):
        f.poly([(x + 6, 28), (x + 9, 28), (x + 2 - i, 70 - i * 3), (x - 1 - i, 68 - i * 3)], cloth_d)
    # low, knees bent, weight forward
    f.limb([(32, 54), (40, 64), (38, 78)], 5, cloth)
    f.poly([(35, 77), (41, 77), (45, 81), (35, 82)], DARK)
    f.limb([(28, 54), (22, 66), (26, 80)], 5, cloth)
    f.poly([(23, 79), (29, 79), (33, 84), (22, 84)], DARK)
    f.torso(cloth, cx=31, sh=30, waist=55, sw=15, ww=11, lean=2)
    f.line([(25, 48), (37, 46)], 2, Mat("#8a8098"))
    f.arm(cloth_d, SKIN_PALE, [(38, 32), (43, 41), (46, 46)], 4, 2)
    knife(f, 46, 46, 0, 1, 9)
    # a close hood; the pale mask with one cyan slit
    f.poly([(26, 16), (31, 13), (38, 15), (41, 22), (40, 31), (26, 31), (24, 24)], cloth)
    f.poly([(30, 18), (39, 18), (40, 26), (37, 30), (31, 29)], Mat("#ecead8"))
    f.line([(32, 22), (38, 22)], 1, Mat("#5ff0ff", flat=True))
    f.arm(cloth, SKIN_PALE, [(25, 33), (20, 42), (17, 46)], 4, 2)
    knife(f, 17, 46, -1, 1, 6)


def desert(f):
    robe, robe_d, sash = Mat("#c8b088"), Mat("#a08a68"), Mat("#8a3a28")
    f.legs(robe_d, LEATHER, cx=31, hip=56, sp=5, w=6, knee=72)
    # loose robes, tall and lean, open below the sash
    f.poly([(23, 26), (39, 26), (42, 56), (46, 76), (38, 74), (34, 60), (28, 60), (24, 74), (16, 76), (20, 56)], robe)
    f.poly([(22, 50), (40, 50), (40, 55), (22, 55)], sash)
    f.poly([(36, 54), (41, 54), (44, 66), (39, 66)], sash)
    f.arm(robe_d, SKIN, [(39, 29), (44, 40), (46, 48)], 4, 2)
    f.line([(46, 48), (49, 52), (50, 58), (48, 62)], 2, STEEL)
    f.px(49, 60, CY)
    # the head wrap and a veil over the face, the eyes alone showing
    f.poly([(24, 10), (32, 6), (40, 9), (42, 16), (41, 26), (24, 26), (22, 18)], robe)
    f.poly([(29, 15), (40, 15), (40, 18), (29, 18)], SKIN)
    f.pxs([(32, 16), (36, 16)], "#20140c")
    f.poly([(29, 18), (41, 18), (40, 25), (30, 25)], robe_d)
    f.poly([(22, 14), (20, 20), (18, 32), (22, 30), (24, 20)], robe_d)
    f.arm(robe, SKIN, [(24, 29), (19, 40), (16, 46)], 4, 2)
    f.line([(16, 46), (13, 50), (12, 56), (14, 60)], 2, STEEL)
    f.px(12, 57, CY)


def cat(f):
    leather, leather_d = Mat("#2e4a36"), Mat("#203428")
    hair = Mat("#1a1418")
    # crouched low on her toes, small
    f.limb([(33, 60), (42, 68), (38, 80)], 4, leather_d)
    f.poly([(35, 79), (40, 79), (44, 83), (35, 84)], DARK)
    f.limb([(28, 60), (21, 70), (27, 82)], 4, leather)
    f.poly([(24, 81), (29, 81), (33, 85), (24, 86)], DARK)
    f.torso(leather, cx=31, sh=37, waist=60, sw=13, ww=10, lean=3)
    f.line([(26, 52), (37, 51)], 1, LEATHER)
    # a short hooded capelet
    f.poly([(25, 34), (40, 33), (43, 42), (36, 46), (27, 46), (23, 42)], leather_d)
    f.arm(leather_d, SKIN_PALE, [(39, 39), (45, 45), (49, 44)], 3, 1)
    for i in range(3):
        f.line([(50, 42 + i * 2), (55, 40 + i * 2)], 1, STEEL)
    f.px(55, 42, CY)
    # cropped dark hair, a sharp face
    f.head(33, 23, 10, 11, SKIN_PALE)
    f.poly([(27, 22), (34, 20), (39, 22), (39, 25), (34, 25), (30, 28), (28, 30), (27, 26)], hair)
    f.arm(leather, SKIN_PALE, [(26, 40), (20, 48), (18, 56)], 3, 1)
    for i in range(3):
        f.line([(17 + i * 2, 57), (15 + i * 2, 62)], 1, STEEL)
    f.px(17, 62, CY)


def coat_of_knives(f):
    coat, coat_in, hat = Mat("#7a7e86"), Mat("#3a3640"), Mat("#2a2830")
    f.legs(Mat("#2e2c34"), DARK, cx=31, hip=56, sp=4, w=5, knee=72)
    # a long coat, open, its lining hung with knives
    f.poly([(21, 26), (41, 26), (44, 50), (47, 84), (38, 80), (24, 80), (15, 84), (18, 50)], coat)
    f.poly([(27, 30), (35, 30), (37, 74), (25, 74)], coat_in)
    for y in range(34, 72, 6):
        f.line([(27, y), (27, y + 4)], 1, STEEL)
        f.line([(35, y + 2), (35, y + 6)], 1, STEEL)
    f.poly([(24, 26), (29, 26), (31, 34), (26, 40)], coat)
    f.poly([(33, 26), (38, 26), (36, 40), (31, 34)], coat)
    f.arm(coat, SKIN_PALE, [(40, 29), (44, 42), (43, 52)], 4, 2)
    knife(f, 43, 52, 0, 1, 7)
    # a low, wide brim: in its shadow two cyan points
    f.head(31, 14, 10, 12, SKIN_PALE, eyes=False)
    f.poly([(28, 18), (37, 18), (37, 21), (28, 21)], DARK, seam=False)
    f.pxs([(31, 19), (34, 19)], CY)
    f.poly([(17, 16), (45, 15), (42, 18), (20, 19)], hat)
    f.poly([(25, 16), (38, 16), (37, 9), (26, 9)], hat)
    f.arm(coat, SKIN_PALE, [(22, 29), (18, 40), (19, 50)], 4, 2)
    knife(f, 19, 50, 0, 1, 7)


def marsh(f):
    reed, reed_d, reed_l = Mat("#6a6a3a"), Mat("#4a4a28"), Mat("#8a8448")
    f.legs(Mat("#3a3a2a"), None, cx=31, hip=58, sp=4, w=5, knee=73, ankle=88)
    f.pxs([(26, 89), (27, 89), (28, 89), (35, 89), (36, 89), (37, 89)], "#5a4030")
    # a shaggy cloak of reeds from the crown to the knees
    f.poly([(27, 12), (36, 11), (44, 22), (48, 46), (50, 68), (12, 68), (15, 46), (19, 22)], reed_d)
    for i in range(14):
        x = 13 + i * 2.7
        f.line([(x + 2, 30 + (i % 3) * 4), (x, 70 + (i % 2) * 3)], 1, reed_l if i % 2 else reed)
    for i in range(8):
        f.line([(24 + i * 2, 12), (21 + i * 3, 26)], 1, reed_l)
    # the face, a strip of shadow, the eyes
    f.poly([(28, 18), (38, 18), (38, 24), (28, 24)], DARK, seam=False)
    f.pxs([(31, 21), (35, 21)], CY)
    # the blowpipe at his mouth, held level; a long knife at his hip
    f.line([(36, 23), (58, 26)], 2, WOOD)
    f.hand(42, 26, SKIN_DARK, 1)
    f.hand(52, 27, SKIN_DARK, 1)
    f.line([(16, 56), (14, 72)], 2, STEEL)
    f.line([(15, 54), (17, 58)], 2, LEATHER)


def masquerade(f):
    doublet, black, ruff = Mat("#8a1c2c"), Mat("#1a1418"), Mat("#ece8dc")
    f.legs(black, black, cx=31, hip=54, sp=4, w=4, knee=70, toe=4)
    f.poly([(25, 50), (37, 50), (39, 58), (23, 58)], doublet)
    f.torso(doublet, cx=31, sh=26, waist=52, sw=14, ww=11)
    for y in range(30, 50, 4):
        f.px(31, y, "#e0c890")
    # a short cape on the far shoulder only
    f.poly([(33, 25), (41, 24), (45, 34), (44, 52), (38, 50), (35, 34)], black)
    f.arm(black, SKIN_PALE, [(39, 29), (44, 38), (47, 38)], 3, 1)
    f.line([(47, 38), (49, 30)], 1, STEEL)
    f.line([(45, 38), (49, 38)], 1, STEEL)
    # the ruff, the half mask with its long nose, a plumed cap
    f.poly([(23, 24), (39, 24), (41, 27), (37, 29), (25, 29), (21, 27)], ruff)
    f.head(31, 12, 10, 12, SKIN_PALE, eyes=False)
    f.poly([(27, 15), (38, 15), (38, 20), (42, 21), (38, 22), (27, 20)], Mat("#f4f0e8"))
    f.pxs([(31, 17), (35, 17)], CY)
    f.pxs([(31, 22), (32, 22), (33, 22)], "#5a2028")
    f.poly([(25, 13), (32, 9), (38, 11), (39, 14), (25, 14)], black)
    f.line([(28, 10), (22, 4), (19, 4)], 2, ruff)
    # the long thin stiletto in his near hand, held out
    f.arm(doublet, SKIN_PALE, [(25, 29), (19, 36), (14, 38)], 3, 1)
    f.line([(14, 38), (4, 44)], 1, STEEL)
    f.line([(14, 36), (15, 41)], 1, STEEL)
    f.px(6, 43, CY)


def strangler(f):
    vest, pants = Mat("#5a3a28"), Mat("#3a3240")
    f.legs(pants, DARK, cx=31, hip=58, sp=7, w=8, knee=73, toe=2)
    # broad and heavy: a bare chest, a leather vest, big arms
    f.torso(SKIN, cx=31, sh=26, waist=60, sw=30, ww=22)
    f.poly([(16, 27), (26, 27), (26, 58), (20, 60)], vest)
    f.poly([(36, 27), (46, 27), (42, 60), (36, 58)], vest)
    f.line([(20, 57), (43, 57)], 3, Mat("#2a2020"))
    for y in (36, 40, 44):
        f.line([(30, y), (33, y + 1)], 1, Mat(SKIN.dark, flat=True))
    # a small bald head on a thick neck, a scar
    f.poly([(24, 26), (30, 21), (35, 21), (40, 26)], SKIN)
    f.head(32, 13, 12, 13, SKIN)
    f.line([(35, 16), (37, 21)], 1, Mat("#8a4a3a"))
    # both fists up, a wire glowing cyan between them; the arms banded with dark wraps
    arm = Mat("#b07a5a")
    f.arm(arm, SKIN, [(44, 30), (49, 40), (43, 45)], 6, 3)
    f.arm(arm, SKIN, [(18, 30), (13, 40), (20, 45)], 6, 3)
    f.line([(12, 38), (16, 38)], 2, Mat("#2a2020"))
    f.line([(47, 38), (51, 38)], 2, Mat("#2a2020"))
    f.line([(22, 45), (41, 45)], 1, Mat("#5ff0ff", flat=True))
    f.glow(32, 45, 4, 0)


def snake_charmer(f):
    shirt, pants, turban = Mat("#c87a28"), Mat("#2a5a5a"), Mat("#e8e0cc")
    snake = Mat("#4a6a3a")
    # baggy trousers gathered at the ankle
    f.poly([(24, 54), (31, 54), (30, 82), (22, 82), (21, 70)], pants)
    f.poly([(32, 54), (39, 54), (42, 70), (41, 82), (33, 82)], pants)
    f.poly([(22, 82), (29, 82), (32, 89), (21, 89)], LEATHER)
    f.poly([(34, 82), (41, 82), (44, 89), (34, 89)], LEATHER)
    f.torso(shirt, cx=31, sh=27, waist=56, sw=16, ww=13)
    f.poly([(24, 50), (38, 50), (39, 55), (23, 55)], pants)
    f.arm(shirt, SKIN_DARK, [(38, 30), (43, 42), (42, 50)], 4, 2)
    # the snake over his shoulders, its head up by his near side
    f.line([(44, 50), (46, 38), (40, 27), (31, 25), (22, 28), (17, 24), (16, 18)], 3, snake)
    f.poly([(13, 15), (18, 14), (20, 17), (16, 19)], snake)
    f.px(17, 16, CY)
    f.px(12, 17, "#c84a4a")
    # a turban, a short beard
    f.head(31, 13, 10, 12, SKIN_DARK)
    f.poly([(25, 8), (31, 4), (38, 6), (40, 12), (38, 15), (25, 15), (24, 12)], turban)
    f.px(32, 9, "#2a5a5a")
    f.poly([(30, 22), (37, 22), (35, 26), (31, 26)], DARK)
    # the wavy kris in his near hand
    f.arm(shirt, SKIN_DARK, [(24, 30), (20, 40), (19, 48)], 4, 2)
    f.line([(19, 48), (18, 52), (20, 55), (18, 58), (20, 61), (19, 64)], 2, STEEL)
    f.px(19, 62, CY)


def prisoner(f):
    rags, rags_d = Mat("#7a766e"), Mat("#5a564e")
    f.legs(rags_d, None, cx=31, hip=56, sp=4, w=5, knee=72, ankle=88)
    f.pxs([(25, 89), (26, 89), (27, 89), (36, 89), (37, 89), (38, 89)], "#5a4030")
    # an iron ring on each ankle
    f.poly([(24, 82), (29, 82), (29, 84), (24, 84)], IRON)
    f.poly([(34, 82), (39, 82), (39, 84), (34, 84)], IRON)
    # tall and starved: torn rags
    f.poly([(24, 26), (38, 26), (41, 50), (42, 62), (38, 59), (34, 64), (30, 59), (26, 64), (22, 60), (21, 50)], rags)
    f.line([(25, 34), (37, 42)], 1, rags_d)
    f.arm(SKIN_PALE, SKIN_PALE, [(38, 28), (43, 40), (45, 50)], 3, 1)
    # the shackle on his far wrist, its broken chain hanging
    f.poly([(43, 46), (48, 46), (48, 49), (43, 49)], IRON)
    f.line([(46, 49), (48, 54), (46, 58), (49, 62)], 1, IRON)
    # the iron mask, a bucket with a slit
    f.poly([(25, 8), (38, 8), (39, 11), (39, 25), (24, 25), (24, 11)], IRON)
    f.line([(27, 15), (37, 15)], 1, DARK)
    f.pxs([(30, 15), (34, 15)], CY)
    for x, y in ((26, 10), (37, 10), (26, 23), (37, 23)):
        f.px(x, y, "#8a90a0")
    # the near arm: a shackle, a sharpened shiv
    f.arm(SKIN_PALE, SKIN_PALE, [(24, 28), (19, 38), (16, 44)], 3, 1)
    f.poly([(14, 40), (19, 40), (19, 43), (14, 43)], IRON)
    f.line([(15, 44), (12, 52)], 2, Mat("#8a8a80", shine=True))
    f.line([(16, 43), (18, 50), (16, 54)], 1, IRON)


def feathers(f):
    cloth, feather, feather_l = Mat("#1e2a44"), Mat("#18161e"), Mat("#34303e")
    f.legs(cloth, DARK, cx=31, hip=55, sp=4, w=5, knee=71, toe=4)
    f.torso(cloth, cx=31, sh=28, waist=55, sw=14, ww=11)
    f.line([(25, 50), (37, 50)], 2, LEATHER)
    # the mantle of black feathers over his shoulders, long behind
    f.poly([(19, 26), (31, 22), (44, 26), (46, 42), (40, 38), (36, 44), (31, 38), (26, 44), (22, 38), (16, 42)], feather)
    for i, (x, y) in enumerate([(20, 30), (24, 32), (28, 31), (33, 32), (38, 31), (42, 30)]):
        f.line([(x, y), (x - 1, y + 6)], 1, feather_l)
    # a sharp hood; the face painted white round the eyes
    f.poly([(26, 18), (30, 9), (33, 5), (37, 10), (40, 18), (40, 27), (25, 27)], feather)
    f.poly([(29, 15), (38, 15), (38, 24), (35, 26), (30, 25)], SKIN_PALE)
    f.poly([(30, 16), (38, 16), (38, 19), (30, 19)], Mat("#f4f2ee"))
    f.pxs([(32, 17), (36, 17)], CY)
    # a small crossbow in his far hand, a dagger in his near
    f.arm(cloth, SKIN_PALE, [(40, 30), (46, 36), (51, 36)], 4, 2)
    f.line([(48, 36), (57, 35)], 2, WOOD)
    f.line([(56, 31), (55, 35), (56, 40)], 1, Mat("#3a3640"))
    f.px(58, 35, CY)
    f.arm(cloth, SKIN_PALE, [(24, 31), (20, 42), (20, 48)], 4, 2)
    knife(f, 20, 48, 0, 1, 7)


DESIGNS = [
    ("Porcelain Mask", "A lean killer bent low, in plum and night blue, a cape cut into long strips, a white mask with one "
     "cyan slit, two knives held point down.", porcelain),
    ("Desert Veil", "Tall and lean in loose sand-coloured robes and a red sash, a head wrap and a veil, two curved daggers.",
     desert),
    ("Rooftop Cat", "A small woman crouched on her toes in dark green leathers and a hooded capelet, cropped black hair, "
     "steel claws on both hands.", cat),
    ("Coat of Knives", "A long grey coat lined inside with knives, a wide low hat, nothing of his face in its shadow but "
     "two cyan points.", coat_of_knives),
    ("Marsh Stalker", "A shaggy cloak of reeds from his crown to his knees, a blowpipe at his lips, a long knife at his hip.",
     marsh),
    ("Masquerade Duelist", "A slim courtier in crimson and black, a white ruff, a half mask with a long nose, a plumed cap, "
     "a needle-thin stiletto held out.", masquerade),
    ("The Strangler", "A broad, bald brute in a leather vest, his fists up with a cyan wire drawn tight between them.",
     strangler),
    ("Snake Charmer", "A turbaned killer in saffron and teal, a live snake across his shoulders, a wavy kris dagger.",
     snake_charmer),
    ("Escaped Prisoner", "Tall and starved in grey rags, an iron mask he never got off, shackles with broken chains, a "
     "sharpened shiv. Out of the Crypt's own cells.", prisoner),
    ("Feather Mantle", "Night blue under a mantle of black feathers, a sharp hood, his face painted white round the eyes, a "
     "small crossbow and a dagger.", feathers),
]
