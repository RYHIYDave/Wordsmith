"""THE NECROMANCER (Intelligence): ten rough looks. sk.py paints them."""
from sk import Mat, GLOW

TITLE = "NECROMANCER"

BONE = Mat("#d8cfb4")
BONE_D = Mat("#a89c80")
IRON = Mat("#4a4e5c", shine=True)
RUST = Mat("#7a4a32", shine=True)
WOOD = Mat("#6e4526")
SKIN_PALE = Mat("#c9b8a8")
SKIN = Mat("#c08a68")
SKIN_DARK = Mat("#7a5038")
DARK = Mat("#141018")
CY = "#5ff0ff"


def shepherd(f):
    moss, moss_d = Mat("#5d6650"), Mat("#454b3d")
    # the mantle behind him, ragged at the hem
    f.poly([(22, 24), (41, 24), (46, 60), (47, 86), (44, 84), (41, 88), (38, 85), (34, 88)], moss_d)
    f.poly([(25, 84), (30, 84), (31, 90), (24, 90)], DARK)
    f.poly([(32, 84), (37, 84), (39, 89), (33, 90)], DARK)
    # the robe, long and narrow, its hem torn
    f.poly([(24, 25), (38, 25), (40, 50), (42, 84), (39, 86), (36, 83), (33, 87), (30, 84), (27, 87), (24, 84), (21, 86),
            (21, 50)], moss)
    for i, y in enumerate(range(30, 62, 4)):
        x = 29 + i // 2
        f.poly([(x, y), (x + 3, y), (x + 3, y + 2), (x, y + 2)], BONE)
    f.arm(moss_d, SKIN_PALE, [(38, 28), (41, 40), (40, 51)], 4, 1)
    # the hood: tall, peaked toward the back, the face in shadow
    f.poly([(23, 12), (28, 7), (33, 6), (38, 9), (40, 15), (40, 26), (22, 27), (22, 18)], moss)
    f.poly([(29, 13), (37, 13), (38, 22), (35, 24), (30, 23)], DARK, seam=False)
    f.pxs([(32, 17), (35, 17)], CY)
    for x in (24, 27, 30, 33, 36):
        f.line([(x, 25), (x + 1, 29)], 1, BONE)
    # the crook: a spine, its hook curling out, the lantern of souls hung from it
    f.line([(13, 89), (13, 9)], 2, BONE)
    for y in range(12, 88, 3):
        f.px(13, y, "#9c917a")
    f.line([(13, 9), (12, 5), (9, 3), (6, 4), (4, 7)], 2, BONE)
    f.pxs([(5, 9), (5, 10)], "#3a3a44")
    f.poly([(2, 11), (8, 11), (9, 13), (9, 20), (7, 22), (3, 22), (1, 20), (1, 13)], IRON)
    f.poly([(3, 13), (7, 13), (7, 20), (3, 20)], GLOW, seam=False)
    f.pxs([(5, 13), (5, 14), (5, 19), (5, 20)], "#2a2a34")
    f.glow(5, 16, 6, 1)
    f.arm(moss, SKIN_PALE, [(25, 28), (19, 38), (14, 43)], 4, 2)


def gravedigger(f):
    coat, coat_d, patch = Mat("#6a5038"), Mat("#4c3828"), Mat("#7c6a48")
    # the coffin on his back, upright, behind his shoulders
    f.poly([(14, 10), (22, 6), (27, 9), (28, 44), (22, 50), (16, 46)], WOOD)
    f.pxs([(20, 16), (21, 22), (20, 28)], CY)
    f.glow(20, 22, 4, 0)
    f.line([(16, 18), (26, 14)], 1, IRON)
    f.line([(16, 36), (27, 32)], 1, IRON)
    # the shovel, planted at his far side
    f.line([(48, 18), (46, 80)], 2, WOOD)
    f.poly([(43, 78), (50, 78), (50, 86), (46, 90), (42, 86)], IRON)
    f.line([(46, 17), (51, 17)], 2, WOOD)
    f.legs(Mat("#3e3630"), DARK, cx=32, hip=56, sp=4, w=5, knee=71)
    # the long coat, hunched forward
    f.poly([(24, 28), (40, 26), (43, 34), (44, 72), (38, 74), (34, 70), (28, 74), (22, 72), (22, 40)], coat)
    f.poly([(27, 56), (32, 55), (32, 61), (27, 62)], patch)
    f.poly([(36, 40), (41, 40), (41, 45), (36, 45)], patch)
    f.line([(23, 50), (43, 48)], 2, Mat("#2a2020"))
    f.arm(coat_d, SKIN, [(40, 30), (45, 40), (47, 46)], 4, 2)
    # the head, low and forward; a flat cap
    f.head(36, 17, 11, 12, SKIN)
    f.poly([(30, 17), (34, 14), (41, 14), (44, 17), (46, 18), (41, 20), (30, 20)], Mat("#5a5048"))
    f.pxs([(38, 26), (39, 26), (40, 26)], "#5a4030")
    f.arm(coat, SKIN, [(26, 31), (30, 42), (36, 47)], 4, 2)


def queen(f):
    gown, gown_d = Mat("#1e3a3e"), Mat("#142628")
    hair = Mat("#18141c")
    # hair falling down her back
    f.poly([(25, 14), (36, 14), (34, 40), (24, 44), (22, 30)], hair)
    # the gown, a long bell to the floor
    f.poly([(26, 46), (36, 46), (44, 78), (47, 89), (16, 89), (19, 78)], gown)
    f.poly([(26, 46), (30, 46), (24, 89), (16, 89), (19, 78)], gown_d)
    # her waist, a corset of ribs
    f.poly([(25, 26), (37, 26), (36, 36), (34, 47), (28, 47), (26, 36)], gown)
    for y in (31, 35, 39, 43):
        f.line([(27, y), (34, y - 1)], 1, BONE)
    f.arm(gown_d, SKIN_PALE, [(35, 28), (39, 38), (38, 47)], 3, 1)
    f.head(31, 13, 10, 12, SKIN_PALE, eye="#2a6070")
    # the crown: long bones fanned above her head
    for i, (x2, y2) in enumerate([(20, 2), (25, 0), (31, -1), (37, 0), (42, 3)]):
        f.line([(27 + i * 2, 13), (x2, y2 + 4)], 2 if i == 2 else 1, BONE)
    f.poly([(25, 11), (37, 11), (37, 14), (25, 14)], BONE_D)
    f.px(31, 12, CY)
    # her wand of bone, held up
    f.arm(gown, SKIN_PALE, [(27, 28), (21, 34), (18, 26)], 3, 1)
    f.line([(18, 33), (15, 14)], 2, BONE)
    f.glow(15, 13, 4, 1)


def embalmer(f):
    apron, shirt = Mat("#8a6a48"), Mat("#d8d4c8")
    f.legs(Mat("#3a3238"), DARK, cx=30, hip=56, sp=6, w=7, knee=71)
    # a broad body, a white shirt, the leather apron to his shins
    f.torso(shirt, cx=30, sh=26, waist=56, sw=26, ww=22)
    f.poly([(21, 34), (39, 34), (41, 56), (42, 80), (18, 80), (19, 56)], apron)
    f.line([(21, 46), (40, 46)], 2, Mat("#4a3a2a"))
    # the bandolier of jars, a soul in each
    f.line([(19, 28), (41, 48)], 3, Mat("#3a2a20"))
    for x, y in ((24, 32), (30, 38), (36, 43)):
        f.poly([(x - 2, y - 2), (x + 2, y - 2), (x + 2, y + 3), (x - 2, y + 3)], Mat("#9ad8e0"), seam=False)
        f.px(x, y, CY)
        f.px(x, y + 1, CY)
    f.arm(shirt, Mat("#2e2a30"), [(41, 29), (45, 42), (44, 52)], 6, 3)
    # a big bald head, round spectacles
    f.head(30, 11, 14, 14, SKIN)
    f.pxs([(29, 18), (30, 18), (31, 18), (33, 18), (34, 18), (35, 18), (32, 18)], "#e8f0f0")
    f.pxs([(29, 19), (31, 19), (33, 19), (35, 19)], "#304048")
    f.pxs([(30, 23), (31, 23), (32, 23), (33, 23)], "#7a5040")
    # the hooked bone-saw in his near hand
    f.arm(shirt, Mat("#2e2a30"), [(19, 29), (14, 40), (12, 49)], 6, 3)
    f.poly([(11, 50), (13, 50), (13, 70), (9, 76), (6, 74), (9, 68)], BONE)
    for y in range(54, 72, 3):
        f.px(8 + (y - 54) // 6, y, "#8a806a")


def barrow_king(f):
    fur, scale = Mat("#7a7a78"), RUST
    f.legs(Mat("#4a3c30"), Mat("#3a2c22"), cx=30, hip=56, sp=5, w=6, knee=71)
    # the shield on his far arm: a tall board with a bone boss
    f.poly([(40, 32), (48, 30), (51, 40), (51, 66), (46, 74), (40, 68)], WOOD)
    f.ell(45, 50, 3, 4, BONE)
    # the bronze scale shirt
    f.torso(scale, cx=30, sh=27, waist=58, sw=20, ww=18)
    for y in range(32, 56, 3):
        for x in range(23 + (y % 2), 38, 3):
            f.px(x, y, "#4a2818")
    # the fur mantle, wide over the shoulders
    f.poly([(16, 28), (24, 22), (38, 22), (46, 28), (42, 34), (36, 31), (24, 31), (18, 34)], fur)
    # a pale, hollow-cheeked face; a crown of iron spikes
    f.head(31, 10, 12, 13, Mat("#b8b8a8"), eye=CY)
    f.pxs([(31, 18), (34, 18)], CY)
    f.poly([(24, 9), (38, 9), (38, 12), (24, 12)], IRON)
    for x in (25, 28, 31, 34, 37):
        f.line([(x, 9), (x, 4)], 1, IRON)
    # the short broad sword held low
    f.arm(scale, SKIN_PALE, [(22, 30), (18, 42), (17, 52)], 5, 2)
    f.poly([(15, 53), (19, 53), (19, 74), (17, 78), (15, 74)], Mat("#8a8a90", shine=True))
    f.line([(13, 53), (21, 53)], 2, RUST)


def widow(f):
    veil, veil_d, veil_l = Mat("#a8a8b0"), Mat("#80808c"), Mat("#c8c8d0")
    # the bell pole behind her near side: a crossbar, a grave bell hung from it
    f.line([(50, 89), (50, 6)], 2, WOOD)
    f.line([(50, 8), (59, 8)], 2, WOOD)
    f.line([(57, 9), (57, 12)], 1, IRON)
    f.poly([(55, 12), (59, 12), (61, 19), (53, 19)], Mat("#5a6068", shine=True))
    f.px(57, 20, "#3a4048")
    # veils: layered, from a small head to the floor, a wide cone
    f.poly([(30, 12), (36, 14), (44, 40), (49, 88), (12, 88), (19, 40), (25, 14)], veil_d)
    f.poly([(30, 12), (35, 14), (41, 40), (45, 76), (40, 72), (35, 78), (30, 72), (25, 78), (20, 72), (16, 76), (21, 40),
            (25, 14)], veil)
    f.poly([(28, 12), (34, 12), (39, 30), (35, 34), (30, 32), (25, 34), (23, 30)], veil_l)
    # under the veil, two cyan eyes
    f.pxs([(31, 21), (34, 21)], CY)
    f.glow(32, 21, 4, 0)
    # her thin hands on the pole
    f.line([(36, 40), (47, 44)], 2, veil_l)
    f.hand(49, 44, SKIN_PALE, 1)
    f.hand(49, 50, SKIN_PALE, 1)


def hermit(f):
    robe, beard = Mat("#6a5a48"), Mat("#e8e4dc")
    # the staff, gnarled, a ribcage at its top with a soul inside
    f.line([(48, 89), (47, 60), (49, 40), (47, 18)], 3, WOOD)
    for i, (a, b) in enumerate([(42, 10), (43, 6), (47, 4), (51, 6), (52, 10)]):
        f.line([(47, 18), (a, b + 4)], 1, BONE)
    f.line([(42, 13), (52, 13)], 1, BONE)
    f.glow(47, 12, 5, 1)
    # bare feet under a short ragged robe; he is short and bent
    f.poly([(24, 86), (29, 86), (31, 90), (23, 90)], SKIN_DARK)
    f.poly([(32, 86), (37, 86), (40, 90), (32, 90)], SKIN_DARK)
    f.poly([(23, 34), (39, 32), (42, 60), (43, 86), (40, 84), (36, 88), (32, 84), (28, 88), (24, 84), (20, 87), (21, 60)], robe)
    f.line([(21, 60), (42, 58)], 2, Mat("#a8946a"))
    f.arm(robe, SKIN, [(38, 36), (43, 42), (46, 44)], 4, 2)
    # a bald head bent forward, the long white beard to his waist
    f.head(33, 22, 12, 12, SKIN)
    f.poly([(28, 30), (39, 30), (38, 48), (34, 58), (30, 50)], beard)
    f.poly([(28, 26), (39, 26), (39, 31), (28, 31)], beard)
    f.pxs([(32, 28), (36, 28)], "#3a2a20")
    f.arm(robe, SKIN, [(24, 36), (22, 46), (25, 52)], 4, 2)


def puppeteer(f):
    coat, vest = Mat("#1c1a24"), Mat("#5a2a48")
    # the coat's tails behind him
    f.poly([(24, 44), (38, 44), (42, 70), (36, 66), (28, 70)], coat)
    f.legs(Mat("#2a2834"), DARK, cx=31, hip=52, sp=3, w=4, knee=69, toe=4)
    f.torso(coat, cx=31, sh=26, waist=50, sw=15, ww=11)
    f.poly([(28, 28), (34, 28), (34, 47), (28, 47)], vest)
    f.pxs([(31, 32), (31, 36), (31, 40)], "#c8c0a8")
    f.poly([(29, 26), (33, 26), (31, 30)], Mat("#e0dcd0"))
    f.arm(coat, SKIN_PALE, [(37, 29), (40, 40), (39, 49)], 4, 1)
    # a thin pale face, a thin moustache, a tall hat
    f.head(32, 14, 10, 12, SKIN_PALE)
    f.pxs([(31, 23), (32, 23), (34, 23), (35, 23)], "#2a2028")
    f.poly([(25, 14), (40, 14), (39, 12), (26, 12)], coat)
    f.poly([(27, 12), (38, 12), (37, 2), (28, 2)], coat)
    f.line([(27, 10), (38, 10)], 1, vest)
    # the crossbar raised in his near hand, cyan strings down to a little bone puppet
    f.arm(coat, SKIN_PALE, [(25, 29), (18, 26), (14, 20)], 4, 1)
    f.line([(8, 19), (20, 19)], 2, WOOD)
    for x0, x1, y1 in ((8, 6, 46), (12, 10, 40), (16, 14, 46), (20, 13, 60)):
        f.line([(x0, 20), (x1, y1)], 1, Mat("#5ff0ff", flat=True))
    f.ell(10, 42, 2, 3, BONE)
    f.pxs([(9, 42), (11, 42)], CY)
    f.line([(10, 45), (10, 54)], 2, BONE)
    f.line([(6, 47), (14, 47)], 1, BONE)
    f.line([(10, 54), (8, 62)], 1, BONE)
    f.line([(10, 54), (13, 61)], 1, BONE)


def tomb_knight(f):
    plate, stone = Mat("#2a2c34", shine=True), Mat("#6a6e78")
    f.legs(plate, plate, cx=32, hip=56, sp=6, w=7, knee=71, toe=2)
    f.torso(plate, cx=32, sh=26, waist=56, sw=24, ww=18)
    f.poly([(21, 25), (27, 21), (31, 26), (25, 33)], plate)
    f.poly([(37, 26), (42, 21), (47, 25), (43, 33)], plate)
    # the mace in his far hand
    f.arm(plate, plate, [(44, 30), (48, 42), (48, 50)], 6, 3)
    f.line([(48, 50), (50, 30)], 2, WOOD)
    f.poly([(47, 24), (53, 24), (54, 31), (46, 31)], IRON)
    # a helm whose visor is a jaw
    f.poly([(26, 10), (38, 10), (40, 14), (40, 26), (24, 26), (24, 14)], plate)
    f.poly([(27, 19), (38, 19), (38, 24), (27, 24)], BONE)
    for x in (28, 30, 32, 34, 36):
        f.px(x, 21, "#2a2620")
    f.pxs([(31, 16), (35, 16)], CY)
    # the tombstone he carries as a shield, on his near side
    f.arm(plate, plate, [(22, 30), (18, 40), (20, 46)], 6, 3)
    f.poly([(6, 30), (10, 26), (18, 25), (23, 29), (24, 78), (6, 78)], stone)
    f.line([(15, 35), (15, 52)], 1, Mat("#5ff0ff", flat=True))
    f.line([(15, 39), (11, 44)], 1, Mat("#5ff0ff", flat=True))
    f.line([(15, 43), (19, 38)], 1, Mat("#5ff0ff", flat=True))
    f.line([(15, 47), (11, 51)], 1, Mat("#5ff0ff", flat=True))
    f.glow(15, 42, 6, 0)
    for x, y in ((9, 60), (13, 66), (19, 58), (20, 70)):
        f.px(x, y, "#4a4e58")


def crone(f):
    shawl, skirt, moss = Mat("#7a3428"), Mat("#4a3a2a"), Mat("#5a6a3a")
    # the driftwood staff, a jaw bone lashed to it, a bottled wisp hanging
    f.line([(12, 89), (14, 50), (11, 24)], 3, Mat("#8a8070"))
    f.poly([(7, 22), (15, 20), (16, 24), (9, 26)], BONE)
    for x in (9, 11, 13):
        f.px(x, 25, "#f0ead8")
    f.line([(10, 27), (10, 31)], 1, Mat("#3a3020"))
    f.poly([(8, 31), (12, 31), (13, 38), (7, 38)], Mat("#9ad8e0"), seam=False)
    f.pxs([(10, 34), (10, 35)], CY)
    f.glow(10, 34, 5, 0)
    # a wide skirt of reeds and peat, squat
    f.poly([(22, 50), (42, 50), (48, 80), (50, 89), (14, 89), (17, 78)], skirt)
    for x in range(17, 48, 3):
        f.line([(x, 60 + (x % 4)), (x - 1, 88)], 1, Mat("#3a2c20"))
    # a shawl of dull red, hunched shoulders
    f.poly([(20, 34), (30, 30), (42, 34), (46, 54), (32, 58), (18, 54)], shawl)
    f.arm(shawl, SKIN_DARK, [(42, 38), (46, 48), (44, 56)], 5, 2)
    # a hood of moss with braids hung with little bones
    f.poly([(24, 20), (30, 15), (38, 16), (42, 24), (42, 36), (22, 36)], moss)
    f.poly([(29, 22), (39, 22), (39, 32), (30, 32)], SKIN_DARK)
    f.pxs([(32, 26), (36, 26)], CY)
    f.pxs([(33, 30), (34, 30), (35, 30)], "#3a2418")
    for x in (24, 41):
        f.line([(x, 34), (x, 46)], 2, moss)
        f.px(x, 47, "#e8e0c8")
    f.arm(shawl, SKIN_DARK, [(23, 38), (18, 44), (14, 46)], 5, 2)


DESIGNS = [
    ("Lantern Shepherd", "A tall, gaunt herder of the dead: moss-grey hood and torn mantle, a crook made of a spine, a lantern "
     "of trapped souls.", shepherd),
    ("Gravedigger", "A hunched digger in a patched brown coat and flat cap, a coffin strapped to his back with something awake "
     "inside, a shovel for a weapon.", gravedigger),
    ("Bone-Crown Queen", "A tall, cold queen in a black-teal gown with a corset of ribs, a crown of long bones fanned above "
     "her, a bone wand held high.", queen),
    ("The Embalmer", "A heavy, bald undertaker in spectacles and a leather apron, a hooked bone-saw in hand, jars of souls on "
     "his chest.", embalmer),
    ("Barrow King", "A dead king walked out of his mound: rusted bronze scales, a fur mantle, a crown of iron spikes, a short "
     "broad sword and a board shield.", barrow_king),
    ("Shroud Widow", "A tall cone of grey veils from head to floor, only two cyan eyes and thin hands showing, ringing a grave "
     "bell on a pole.", widow),
    ("Ribcage Hermit", "A small, bent old man, barefoot, his white beard to his waist, a gnarled staff topped with a ribcage "
     "that holds a soul.", hermit),
    ("Bone Puppeteer", "A tall, thin dandy in a top hat and tailcoat, cyan strings from his hand working a little skeleton "
     "puppet.", puppeteer),
    ("Tombstone Knight", "A heavy knight in black iron, his visor a jaw of bone, a gravestone carried as a shield and a mace "
     "in the other hand.", tomb_knight),
    ("Fen Crone", "A squat old woman in a red shawl and a skirt of reeds, a moss hood hung with little bones, a driftwood "
     "staff with a jaw and a bottled wisp.", crone),
]
