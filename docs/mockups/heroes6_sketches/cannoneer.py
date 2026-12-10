"""THE CANNONEER (Strength): ten rough looks. sk.py paints them."""
from sk import Mat, GLOW

TITLE = "CANNONEER"

BRONZE = Mat("#8a6a3a", shine=True)
IRON = Mat("#3e424e", shine=True)
STEEL = Mat("#9aa2ae", shine=True)
WOOD = Mat("#6e4526")
LEATHER = Mat("#5a3c28")
SKIN = Mat("#c08a68")
SKIN_PALE = Mat("#d8b8a0")
SKIN_DARK = Mat("#7a5038")
DARK = Mat("#141018")
CY = "#5ff0ff"


def muzzle(f, x, y, r=2):
    """The bore's cyan heat: his powder burns the friend's colour."""
    f.ell(x, y, r, r, Mat("#1a1420", flat=True), seam=False)
    f.px(x, y, CY)
    f.glow(x, y, r + 3, 0)


def iron_gunner(f):
    coat, coat_d = Mat("#4a5868"), Mat("#38444f")
    f.legs(Mat("#3a3430"), DARK, cx=30, hip=60, sp=7, w=8, knee=74, toe=2)
    # short and barrel-chested: a quilted coat
    f.torso(coat, cx=30, sh=30, waist=62, sw=28, ww=26)
    for y in range(36, 60, 5):
        f.line([(19, y), (41, y)], 1, coat_d)
    f.line([(17, 56), (43, 56)], 3, LEATHER)
    f.poly([(28, 55), (32, 55), (32, 58), (28, 58)], BRONZE)
    f.arm(coat, SKIN, [(17, 34), (14, 46), (18, 52)], 6, 3)
    # a broad head on a thick neck
    f.poly([(26, 22), (36, 22), (38, 31), (24, 31)], SKIN)
    f.head(31, 11, 14, 14, SKIN)
    f.poly([(24, 11), (30, 8), (38, 9), (39, 13), (24, 14)], Mat("#4a3a30"))
    # the bronze cannon on his shoulder, slung, pointing ahead
    f.poly([(12, 31), (16, 27), (54, 33), (55, 40), (16, 39)], BRONZE)
    for x in (24, 36, 47):
        f.line([(x, 29 + (x - 12) // 8), (x, 39)], 1, Mat("#5a4420"))
    f.ell(56, 36, 3, 4, BRONZE)
    muzzle(f, 57, 36, 2)
    f.line([(20, 39), (40, 55)], 2, LEATHER)
    f.arm(coat, SKIN, [(42, 37), (46, 43), (44, 41)], 6, 3)
    # the long braided moustache, hanging over the barrel
    f.line([(30, 21), (28, 36)], 2, Mat("#7a6a58"))
    f.line([(35, 21), (37, 36)], 2, Mat("#7a6a58"))
    f.pxs([(28, 37), (37, 37)], "#c8a860")


def harbour(f):
    stripe_w, stripe_n = Mat("#d8d4cc"), Mat("#2a3456")
    f.legs(Mat("#2a3040"), DARK, cx=30, hip=60, sp=7, w=8, knee=75, toe=2)
    # a huge sailor: a striped shirt, sleeves torn off
    f.torso(stripe_w, cx=30, sh=28, waist=62, sw=30, ww=24)
    for y in range(32, 60, 4):
        f.line([(17 + (y - 30) // 8, y), (43 - (y - 30) // 8, y)], 2, stripe_n)
    f.line([(18, 60), (42, 60)], 3, Mat("#2a2020"))
    # big bare arms, an anchor inked on one
    f.arm(SKIN, SKIN, [(16, 31), (13, 44), (22, 52)], 7, 3)
    # a knit cap, a stubbled jaw
    f.head(30, 14, 13, 14, SKIN)
    f.poly([(23, 15), (27, 9), (34, 8), (38, 12), (38, 16), (23, 17)], Mat("#a8282c"))
    f.pxs([(31, 25), (32, 26), (33, 26), (34, 25), (35, 26)], "#7a5a48")
    # the stubby carronade at his hip, both arms round it
    f.poly([(18, 50), (24, 46), (50, 48), (52, 56), (24, 60), (16, 56)], IRON)
    f.line([(28, 47), (28, 59)], 1, Mat("#2a2c34"))
    f.line([(40, 47), (40, 58)], 1, Mat("#2a2c34"))
    f.ell(52, 52, 3, 4, IRON)
    muzzle(f, 53, 52, 2)
    f.arm(SKIN, SKIN, [(44, 31), (48, 42), (42, 50)], 7, 3)
    f.pxs([(47, 38), (47, 39), (46, 40), (48, 40)], "#2a4a6a")


def matron(f):
    dress, apron, scarf = Mat("#5a4a6a"), Mat("#7a5838"), Mat("#9a2a28")
    # the ramrod across her back
    f.line([(10, 12), (50, 40)], 2, WOOD)
    f.poly([(7, 9), (12, 10), (12, 14), (7, 13)], IRON)
    # a big woman: a long skirt, a leather apron
    f.poly([(19, 52), (43, 52), (47, 86), (15, 86)], dress)
    f.pxs([(22, 87), (23, 87), (24, 87), (25, 87), (37, 87), (38, 87), (39, 87), (40, 87)], "#2a2020")
    f.poly([(15, 86), (47, 86), (47, 89), (15, 89)], DARK)
    f.torso(dress, cx=31, sh=28, waist=54, sw=26, ww=22)
    f.poly([(22, 36), (40, 36), (42, 80), (20, 80)], apron)
    f.arm(dress, SKIN, [(43, 31), (47, 42), (45, 50)], 6, 3)
    # a headscarf knotted at the nape, a strong jaw
    f.head(31, 14, 13, 14, SKIN)
    f.poly([(24, 15), (29, 10), (36, 10), (39, 14), (38, 18), (24, 20), (22, 22)], scarf)
    f.poly([(21, 22), (24, 20), (24, 26), (20, 27)], scarf)
    f.pxs([(32, 26), (33, 26), (34, 26)], "#7a3a30")
    # the squat mortar on her hip, held like a cauldron, its mouth up
    f.poly([(8, 44), (22, 44), (24, 50), (21, 62), (9, 62), (6, 50)], IRON)
    f.ell(15, 44, 7, 2, Mat("#1a1420", flat=True), seam=False)
    f.pxs([(14, 44), (15, 44), (16, 44)], CY)
    f.glow(15, 43, 6, 0)
    f.line([(7, 52), (23, 52)], 1, Mat("#2a2c34"))
    f.arm(dress, SKIN, [(19, 31), (14, 40), (12, 50)], 6, 3)


def powder_monk(f):
    robe, robe_d = Mat("#a84a28"), Mat("#7a3420")
    f.legs(Mat("#d8c8a8"), Mat("#5a4030"), cx=31, hip=58, sp=6, w=5, knee=74, toe=3)
    # robes tied up at the knee, one shoulder bare
    f.poly([(22, 28), (40, 28), (42, 50), (44, 66), (18, 66), (20, 50)], robe)
    f.poly([(22, 28), (28, 28), (36, 42), (24, 46)], SKIN)
    f.line([(20, 52), (42, 52)], 3, robe_d)
    # the long thin bronze cannon across both shoulders like a yoke, powder gourds hung at each end
    f.poly([(2, 25), (5, 22), (60, 24), (62, 27), (59, 29), (5, 29)], BRONZE)
    muzzle(f, 61, 26, 2)
    for x, y in ((6, 30), (55, 30)):
        f.line([(x, y), (x, y + 4)], 1, LEATHER)
        f.poly([(x - 3, y + 4), (x + 3, y + 4), (x + 4, y + 9), (x + 1, y + 13), (x - 2, y + 13), (x - 4, y + 9)],
               Mat("#c0a060"))
        f.line([(x - 1, y + 3), (x + 1, y + 3)], 1, LEATHER)
    # the arms up over the barrel
    f.arm(SKIN, SKIN, [(21, 31), (16, 24), (14, 26)], 5, 2)
    f.arm(robe, SKIN, [(41, 31), (46, 24), (48, 26)], 5, 2)
    # a bald head, calm
    f.head(31, 12, 12, 13, SKIN)
    f.pxs([(30, 19), (34, 19)], "#2a1a10")
    f.pxs([(27, 14), (29, 13)], "#e0b090")


def bombard_knight(f):
    plate, pavise = Mat("#7a808e", shine=True), Mat("#2a4a4a")
    f.legs(plate, plate, cx=31, hip=58, sp=7, w=8, knee=74, toe=2)
    f.torso(plate, cx=31, sh=26, waist=60, sw=26, ww=20)
    f.poly([(18, 24), (26, 20), (29, 27), (21, 33)], plate)
    f.poly([(35, 22), (42, 20), (46, 26), (41, 32)], plate)
    f.arm(plate, plate, [(43, 30), (47, 42), (44, 50)], 7, 3)
    # a rounded helm with a narrow slit
    f.poly([(25, 8), (31, 5), (37, 8), (39, 14), (39, 25), (23, 25), (23, 14)], plate)
    f.line([(27, 16), (38, 16)], 1, DARK)
    f.pxs([(31, 16), (35, 16)], CY)
    # the pavise: a tall shield with a cannon's barrel through it, carried before him
    f.poly([(6, 26), (22, 24), (24, 30), (24, 84), (8, 86), (5, 80)], pavise)
    f.line([(14, 26), (15, 84)], 1, Mat("#1e3434"))
    f.poly([(9, 30), (20, 29), (20, 40), (9, 41)], Mat("#c8c0a8"))
    f.line([(12, 32), (17, 38)], 1, Mat("#2a4a4a"))
    f.line([(17, 32), (12, 38)], 1, Mat("#2a4a4a"))
    f.ell(15, 56, 5, 5, IRON)
    muzzle(f, 15, 56, 3)


def corsair(f):
    coat, hat, plume = Mat("#6a1e2a"), Mat("#1a1418"), Mat("#ece8e0")
    f.legs(Mat("#2a2430"), Mat("#1a1418"), cx=31, hip=56, sp=5, w=6, knee=72, toe=3)
    # a long coat to the knee
    f.poly([(22, 26), (40, 26), (43, 50), (46, 74), (16, 74), (19, 50)], coat)
    f.poly([(27, 28), (35, 28), (35, 50), (27, 50)], Mat("#d8d0c0"))
    f.line([(20, 48), (42, 48)], 3, Mat("#2a2020"))
    for y in (32, 38, 44, 56, 62):
        f.pxs([(25, y), (37, y)], "#c8a860")
    # the swivel gun on its long pole, held upright like a halberd
    f.line([(48, 89), (48, 22)], 2, WOOD)
    f.poly([(44, 22), (48, 16), (58, 12), (60, 16), (50, 24)], BRONZE)
    muzzle(f, 59, 14, 1)
    f.poly([(46, 22), (51, 22), (51, 25), (46, 25)], IRON)
    f.arm(coat, SKIN, [(40, 29), (45, 40), (48, 46)], 5, 2)
    # a wide hat with a great white plume
    f.head(31, 13, 11, 13, SKIN)
    f.pxs([(29, 23), (30, 23), (34, 23), (35, 23)], "#2a1a10")
    f.poly([(17, 13), (27, 9), (38, 9), (46, 12), (40, 15), (22, 16)], hat)
    f.poly([(26, 10), (30, 5), (35, 5), (38, 10)], hat)
    f.line([(36, 8), (42, 3), (48, 4), (52, 8)], 3, plume)
    f.arm(coat, SKIN, [(23, 29), (19, 40), (19, 50)], 5, 2)


def foundry(f):
    apron, shirt, soot = Mat("#6a4a30"), Mat("#3a3238"), Mat("#2a2228")
    f.legs(Mat("#2a2428"), DARK, cx=30, hip=58, sp=6, w=7, knee=73, toe=2)
    f.torso(shirt, cx=30, sh=28, waist=60, sw=24, ww=20)
    f.poly([(21, 30), (39, 30), (41, 58), (42, 80), (18, 80), (19, 58)], apron)
    f.line([(19, 30), (24, 26)], 2, LEATHER)
    f.line([(41, 30), (36, 26)], 2, LEATHER)
    # a leather skullcap, a soot-black face, white eyes
    f.head(30, 13, 13, 14, Mat("#5a4038"), eyes=False)
    f.pxs([(30, 20), (31, 20), (34, 20), (35, 20)], "#e8e0d0")
    f.poly([(23, 13), (29, 9), (36, 10), (38, 15), (23, 16)], LEATHER)
    # the bellmouth: a short iron gun, its muzzle flared like a bell, held low in both gauntlets
    f.arm(shirt, soot, [(18, 31), (15, 44), (22, 54)], 6, 3)
    f.poly([(16, 50), (22, 47), (44, 50), (46, 44), (54, 42), (55, 62), (46, 60), (44, 56), (22, 58), (16, 56)], IRON)
    muzzle(f, 51, 52, 3)
    f.arm(shirt, soot, [(42, 31), (46, 42), (36, 52)], 6, 3)


def grenadier(f):
    coat, belt, fur = Mat("#2a4a34"), Mat("#e8e4d8"), Mat("#18141a")
    f.legs(Mat("#d8d0c0"), Mat("#1a1418"), cx=31, hip=56, sp=5, w=6, knee=72, toe=3)
    f.poly([(25, 70), (29, 70), (29, 82), (25, 82)], DARK)
    f.poly([(34, 70), (38, 70), (38, 82), (34, 82)], DARK)
    # a tall, upright soldier: a long-tailed coat, white belts crossed on his chest
    f.poly([(23, 28), (39, 28), (41, 58), (37, 66), (31, 58), (25, 66), (21, 58)], coat)
    f.line([(23, 30), (39, 52)], 2, belt)
    f.line([(39, 30), (23, 52)], 2, belt)
    f.poly([(29, 39), (33, 39), (33, 43), (29, 43)], Mat("#8a8a90", shine=True))
    f.arm(coat, SKIN, [(39, 31), (43, 42), (42, 52)], 5, 2)
    # the tall black fur cap
    f.head(31, 17, 11, 12, SKIN)
    f.pxs([(30, 25), (31, 25), (33, 25), (34, 25)], "#3a2a20")
    f.poly([(24, 18), (24, 7), (27, 3), (33, 2), (38, 4), (39, 8), (39, 18)], fur)
    for x, y in ((27, 6), (31, 3), (35, 8), (29, 12), (36, 14)):
        f.px(x, y, "#2e2a34")
    f.line([(24, 18), (39, 18)], 1, Mat("#8a1e22"))
    # a short cannon's tube carried under his near arm
    f.poly([(8, 40), (12, 36), (32, 40), (32, 47), (12, 46)], BRONZE)
    f.ell(8, 42, 3, 4, BRONZE)
    muzzle(f, 7, 42, 1)
    f.arm(coat, SKIN, [(23, 31), (20, 40), (24, 46)], 5, 2)


def hauler(f):
    pants = Mat("#5a4a38")
    # the cannon on its carriage behind him, its wheel big
    f.poly([(2, 46), (6, 40), (24, 34), (26, 40), (8, 50)], IRON)
    muzzle(f, 3, 47, 1)
    f.ell(14, 60, 11, 11, WOOD)
    f.ell(14, 60, 7, 7, Mat("#4a2c1a"))
    for a, b in ((14, 49), (14, 71), (3, 60), (25, 60), (7, 52), (21, 68), (7, 68), (21, 52)):
        f.line([(14, 60), (a, b)], 1, WOOD)
    f.ell(14, 60, 2, 2, IRON)
    # a huge man, bare to the waist, leaning into the harness
    f.legs(pants, Mat("#3a2c22"), cx=36, hip=58, sp=8, w=8, knee=73, toe=3)
    f.torso(SKIN, cx=36, sh=28, waist=60, sw=28, ww=22, lean=2)
    f.line([(24, 30), (48, 56)], 3, LEATHER)
    f.line([(23, 34), (14, 50)], 1, Mat("#8a7a5a"))
    f.line([(22, 58), (48, 58)], 3, Mat("#2a2020"))
    f.arm(SKIN, SKIN, [(50, 32), (54, 44), (50, 50)], 7, 3)
    f.head(38, 14, 13, 14, SKIN)
    f.poly([(31, 14), (37, 11), (44, 12), (45, 16), (31, 17)], Mat("#2a1a14"))
    f.poly([(36, 23), (44, 23), (43, 29), (37, 29)], Mat("#2a1a14"))
    f.arm(SKIN, SKIN, [(24, 32), (22, 44), (26, 48)], 7, 3)


def diver(f):
    suit, brass = Mat("#8a8470"), Mat("#9a7a3a", shine=True)
    f.legs(suit, Mat("#2a2c34"), cx=31, hip=58, sp=7, w=9, knee=74, toe=2)
    f.poly([(22, 80), (30, 80), (30, 84), (22, 84)], IRON)
    f.poly([(33, 80), (41, 80), (41, 84), (33, 84)], IRON)
    # a heavy canvas suit, a brass collar
    f.torso(suit, cx=31, sh=30, waist=60, sw=26, ww=22)
    f.line([(20, 58), (42, 58)], 3, LEATHER)
    f.arm(suit, Mat("#4a4038"), [(18, 33), (15, 46), (20, 52)], 7, 3)
    f.poly([(19, 27), (43, 27), (45, 33), (17, 33)], brass)
    # the round helmet, its porthole lit cyan
    f.ell(31, 17, 11, 11, brass)
    f.ell(33, 18, 5, 5, Mat("#1a3440", flat=True), seam=False)
    f.ell(33, 18, 3, 3, Mat("#5ff0ff", flat=True), seam=False)
    f.glow(33, 18, 6, 0)
    f.ell(22, 16, 2, 3, brass)
    f.line([(26, 7), (20, 2), (16, 6)], 2, Mat("#3a3a30"))
    # the harpoon gun, held at the hip, its barbed head out of the muzzle
    f.poly([(18, 48), (22, 44), (46, 46), (47, 52), (22, 54)], IRON)
    f.line([(47, 49), (58, 49)], 1, STEEL)
    f.pxs([(57, 47), (56, 48), (57, 51), (56, 50)], "#b8c0c8")
    f.px(58, 49, CY)
    f.arm(suit, Mat("#4a4038"), [(43, 33), (47, 44), (40, 49)], 7, 3)


DESIGNS = [
    ("Iron Gunner", "A short, barrel-chested gunner in a quilted blue-grey coat, a long braided moustache, a bronze cannon "
     "slung on his shoulder, its bore glowing cyan.", iron_gunner),
    ("Harbour Brute", "A huge sailor in a striped shirt and a red knit cap, an anchor inked on his arm, a stubby iron "
     "carronade hugged at his hip.", harbour),
    ("Siege Matron", "A big woman in a red headscarf and a leather apron, a squat mortar carried on her hip like a pot, a "
     "ramrod across her back.", matron),
    ("Powder Monk", "A calm, bald monk in rust robes tied up at the knee, a long thin cannon across his shoulders like a "
     "yoke, powder gourds hung at each end.", powder_monk),
    ("Bombard Knight", "A knight in heavy plate behind a tall painted shield with a cannon's barrel through it.",
     bombard_knight),
    ("Corsair Captain", "A captain in a long burgundy coat and a wide hat with a great white plume, a swivel gun on a long "
     "pole like a halberd.", corsair),
    ("Foundry Gunner", "A foundry worker black with soot, a leather cap and apron, a short iron gun with a bell-flared "
     "muzzle held low in both gauntlets.", foundry),
    ("Grenadier", "A tall, upright soldier in a tall black fur cap and a green coat with white belts crossed, a cannon's "
     "tube carried under his arm.", grenadier),
    ("Cannon Hauler", "A huge man bare to the waist, black-bearded, dragging his cannon on its big-wheeled carriage by a "
     "harness over his shoulder.", hauler),
    ("Deep-Sea Gunner", "A diver in a heavy canvas suit and a round brass helmet, its porthole glowing cyan, a harpoon "
     "cannon at his hip.", diver),
]
