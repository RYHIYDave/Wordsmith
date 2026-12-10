"""THE SPELLSLINGER (Dexterity + Intelligence): ten rough looks. sk.py paints them.

Offered to him as "two wands drawn like pistols, quick-fire spell shots and trick shots that bounce": every one of the ten
carries two wands, held as pistols are held (the fist round the butt, the shaft out ahead like a barrel, a cyan spark at
the tip); all the rest (build, dress, era, colours, how the wands are carried) changes from one to the next.
"""
from sk import Mat

TITLE = "SPELLSLINGER"

BRASS = Mat("#8a7448", shine=True)
IRON = Mat("#4a4e5c", shine=True)
WOOD = Mat("#6e4526")
WOOD_D = Mat("#3e2a1e")
LEATHER = Mat("#4a3428")
SKIN = Mat("#c08a68")
SKIN_PALE = Mat("#d8b8a0")
SKIN_DARK = Mat("#7a5038")
DARK = Mat("#141018")
CY = "#5ff0ff"


def _unit(dx, dy):
    n = (dx * dx + dy * dy) ** 0.5
    return dx / n, dy / n


def wand(f, x, y, dx, dy, n, body, band=None, butt=None, spark=True):
    """A wand from the fist at (x, y), n pixels along (dx, dy): a shaft like a pistol's barrel, a band near the tip, the
    butt showing under the fist, the friend's cyan spark at the tip."""
    dx, dy = _unit(dx, dy)
    ex, ey = x + dx * n, y + dy * n
    f.line([(x, y), (ex, ey)], 2, body)
    if band is not None:
        f.line([(x + dx * (n - 3), y + dy * (n - 3)), (x + dx * (n - 2), y + dy * (n - 2))], 2, band)
    if butt is not None:
        f.line([(x - dx * 1, y - dy * 1 + 1), (x - dx * 2 - 1, y - dy * 2 + 3)], 2, butt)
    if spark:
        f.px(round(ex), round(ey), CY)
        f.glow(round(ex), round(ey), 3, 1)


def shoot(f, sleeve, skin, pts, w, d, n, body, fist=2, **kw):
    """An arm ending in a fist round a wand: the sleeve, the wand, then the fist over its butt."""
    f.limb(pts, w, sleeve)
    x, y = pts[-1]
    wand(f, x, y, d[0], d[1], n, body, **kw)
    f.hand(x, y, skin, fist)


# ---- 01 ---------------------------------------------------------------------------------------------------------------------
def rider(f):
    jacket, jacket_d = Mat("#b08a58"), Mat("#8a6840")
    chaps, denim, hat, band = Mat("#5a3826"), Mat("#3a4660"), Mat("#d8ccb0"), Mat("#4a3020")
    f.legs(denim, Mat("#3a2418"), cx=31, hip=55, sp=5, w=6, knee=71, toe=3)
    # leather chaps over both legs, fringed down the outer seam
    f.poly([(22, 55), (30, 55), (28, 80), (21, 80)], chaps)
    f.poly([(33, 55), (40, 55), (42, 80), (36, 80)], chaps)
    for x in (23, 40):
        f.line([(x, 58), (x, 78)], 1, Mat(chaps.light, flat=True))
    # a short buckskin jacket, open over the shirt, fringes under the yoke
    f.torso(jacket, cx=31, sh=26, waist=51, sw=17, ww=14)
    f.poly([(29, 27), (34, 27), (33, 42), (30, 42)], Mat("#e0d8c0"))
    f.pxs([(x, 33 + (x % 2)) for x in range(23, 29)] + [(x, 33 + (x % 2)) for x in range(35, 40)], jacket_d.dark)
    f.line([(22, 51), (40, 51)], 3, LEATHER)
    f.px(31, 51, BRASS.top)
    # the far hand fired from the hip: the first wand drawn and shot level
    f.limb([(40, 29), (44, 40), (47, 46)], 4, jacket)
    wand(f, 47, 46, 1, -0.1, 12, WOOD_D, band=BRASS)
    f.hand(47, 46, SKIN, 2)
    # the head, a red kerchief, a tall pale hat with a curled brim
    f.head(31, 13, 11, 12, SKIN)
    f.poly([(26, 24), (37, 24), (35, 29), (31, 31), (27, 28)], Mat("#a8302c"))
    f.poly([(25, 13), (37, 12), (36, 6), (33, 4), (29, 4), (26, 6)], hat)
    f.line([(30, 5), (32, 7)], 1, Mat(hat.dark, flat=True))
    f.line([(25, 11), (37, 10)], 2, band)
    f.poly([(16, 12), (21, 15), (41, 14), (47, 10), (45, 15), (38, 17), (24, 17), (18, 16)], hat)
    # the holster low on the near hip, the second wand in it, the near hand hovering over its butt
    f.poly([(15, 50), (21, 50), (20, 63), (16, 62)], Mat("#7a4a2a"))
    f.line([(18, 50), (16, 46)], 2, Mat("#2a1a14"))
    f.line([(18, 63), (18, 65)], 1, Mat("#2a1a14"))
    f.limb([(22, 29), (18, 37), (17, 42)], 4, jacket)
    f.hand(17, 42, SKIN, 2)
    f.pxs([(19, y) for y in range(32, 40, 2)], jacket_d.dark)


# ---- 02 ---------------------------------------------------------------------------------------------------------------------
def trickster(f):
    vest, shirt, black, spats = Mat("#2a6a4a"), Mat("#e4e0d4"), Mat("#1e1a22"), Mat("#d8d4c8")
    f.legs(black, black, cx=31, hip=56, sp=3, w=4, knee=72, toe=4)
    f.poly([(24, 80), (29, 80), (29, 85), (24, 85)], spats)
    f.poly([(34, 80), (39, 80), (39, 85), (34, 85)], spats)
    # thin as a rail: a white shirt, an emerald waistcoat, a watch chain
    f.torso(shirt, cx=31, sh=27, waist=56, sw=14, ww=10)
    f.poly([(25, 31), (37, 30), (36, 55), (31, 58), (26, 55)], vest)
    f.pxs([(31, y) for y in range(35, 54, 4)], BRASS.light)
    f.pxs([(32, 46), (33, 47), (34, 47), (35, 46)], BRASS.light)
    f.poly([(28, 26), (34, 26), (33, 30), (29, 30)], shirt)
    f.pxs([(30, 30), (31, 30), (32, 30)], "#8a2030")
    # the far arm: a wand sprung from the sleeve rig on his wrist into his palm
    f.limb([(38, 30), (43, 39), (48, 35)], 4, shirt)
    f.line([(43, 38), (47, 35)], 1, BRASS)
    wand(f, 48, 35, 1, 0.1, 11, black, band=spats)
    f.hand(48, 35, SKIN_PALE, 2)
    # a narrow face, a pencil moustache, slick hair under a bowler
    f.head(31, 13, 10, 12, SKIN_PALE)
    f.line([(31, 21), (35, 21)], 1, Mat("#2a1a14"))
    f.poly([(25, 13), (25, 9), (27, 6), (31, 5), (35, 6), (37, 9), (37, 13)], black)
    f.poly([(23, 14), (25, 12), (38, 12), (40, 14), (38, 15), (25, 15)], black)
    f.line([(26, 13), (37, 12)], 1, Mat("#4a2a3a"))
    # the near arm flicked down at his side, the second wand sprung out the same way
    f.limb([(24, 30), (21, 39), (21, 47)], 4, shirt)
    f.line([(20, 41), (20, 45)], 1, BRASS)
    wand(f, 21, 47, -0.2, 1, 11, black, band=spats)
    f.hand(21, 47, SKIN_PALE, 2)


# ---- 03 ---------------------------------------------------------------------------------------------------------------------
def courier(f):
    jacket, jacket_d, fleece = Mat("#6a4430"), Mat("#4e3022"), Mat("#e0d4b8")
    scarf, jodh, boots, cap = Mat("#c09838"), Mat("#a89870"), Mat("#2e2420"), Mat("#5a3a28")
    # the long scarf streaming out behind her
    f.poly([(26, 25), (30, 26), (20, 31), (10, 28), (3, 33), (9, 35), (19, 35), (28, 30)], scarf)
    f.poly([(25, 27), (20, 36), (12, 40), (16, 41), (24, 35)], Mat("#a07c28"))
    # riding breeches flared at the thigh, tall boots
    f.legs(jodh, boots, cx=31, hip=55, sp=4, w=5, knee=71, ankle=82)
    f.poly([(22, 57), (28, 55), (28, 68), (23, 66)], jodh)
    f.poly([(35, 55), (41, 57), (40, 66), (36, 68)], jodh)
    f.poly([(23, 70), (28, 70), (28, 81), (23, 81)], boots)
    f.poly([(35, 70), (40, 70), (41, 81), (36, 81)], boots)
    # a flight jacket, a fleece collar, a shoulder holster strap
    f.torso(jacket, cx=31, sh=27, waist=53, sw=15, ww=12)
    f.line([(31, 33), (31, 50)], 1, jacket_d)
    f.line([(24, 52), (38, 52)], 2, jacket_d)
    f.line([(27, 31), (37, 44)], 1, LEATHER)
    # the far wand held up by her shoulder, muzzle to the sky
    f.limb([(38, 29), (44, 35), (43, 25)], 4, jacket)
    wand(f, 43, 25, 0.15, -1, 11, WOOD, band=BRASS, butt=BRASS)
    f.hand(43, 25, SKIN, 2)
    f.poly([(23, 25), (38, 25), (39, 30), (34, 33), (28, 33), (22, 30)], fleece)
    # the leather flying cap, its ear flap, goggles pushed up
    f.head(31, 12, 11, 12, SKIN)
    f.poly([(25, 16), (25, 10), (28, 7), (35, 7), (38, 10), (38, 14), (30, 13), (27, 14)], cap)
    f.poly([(25, 14), (28, 14), (28, 22), (25, 21)], cap)
    f.line([(25, 11), (38, 10)], 2, BRASS)
    f.pxs([(29, 10), (30, 10), (34, 10), (35, 10)], "#9ab8c4")
    # the near arm across, aiming the second wand level
    f.limb([(24, 30), (27, 39), (37, 40)], 4, jacket)
    wand(f, 37, 40, 1, -0.05, 13, WOOD, band=BRASS, butt=BRASS)
    f.hand(37, 40, SKIN, 2)


# ---- 04 ---------------------------------------------------------------------------------------------------------------------
def outrider(f):
    coat, coat_d, trim = Mat("#9a2a2c"), Mat("#6a1a1e"), Mat("#e8dcc4")
    sash, fur, horn = Mat("#2a7a78"), Mat("#6a4a30"), Mat("#d8c8a0")
    f.legs(Mat("#3a2a24"), Mat("#5a3424"), cx=31, hip=58, sp=9, w=5, knee=73, toe=4)
    # a long quilted coat to the calf, split for the saddle, a cream trim down the front and round the hem
    f.poly([(22, 26), (40, 26), (46, 52), (50, 77), (37, 75), (31, 60), (25, 75), (12, 77), (16, 52)], coat)
    for y in range(34, 74, 6):
        f.line([(17 + (74 - y) // 12, y), (26, y)], 1, coat_d)
        f.line([(36, y), (45 - (74 - y) // 12, y)], 1, coat_d)
    f.line([(31, 28), (31, 60)], 2, trim)
    f.line([(12, 77), (25, 75)], 2, trim)
    f.line([(37, 75), (50, 77)], 2, trim)
    f.poly([(19, 48), (43, 48), (43, 53), (19, 53)], sash)
    f.poly([(36, 52), (40, 52), (42, 64), (38, 64)], sash)
    # both arms flung wide, a curved horn wand out to each side
    f.limb([(40, 29), (46, 35), (50, 38)], 5, coat)
    f.line([(46, 33), (46, 38)], 1, trim)
    wand(f, 50, 38, 1, 0.4, 11, horn, band=coat_d)
    f.hand(50, 38, SKIN, 2)
    # a drooping moustache, a fur cap with a peaked red crown and a tassel
    f.head(31, 13, 11, 12, SKIN)
    f.pxs([(31, 21), (32, 21), (33, 21), (34, 21), (35, 21), (30, 22), (36, 22), (30, 23), (36, 23)], "#3a2418")
    f.poly([(25, 10), (37, 9), (34, 4), (30, 2)], coat)
    f.pxs([(29, 2), (28, 3), (27, 4)], trim.mid)
    f.poly([(23, 15), (39, 14), (40, 9), (23, 10)], fur)
    f.limb([(22, 29), (16, 35), (12, 38)], 5, coat)
    f.line([(16, 33), (16, 38)], 1, trim)
    wand(f, 12, 38, -1, 0.45, 9, horn, band=coat_d)
    f.hand(12, 38, SKIN, 2)


# ---- 05 ---------------------------------------------------------------------------------------------------------------------
def chimney(f):
    coat, coat_d, cap = Mat("#4a4a52"), Mat("#34343c"), Mat("#6a5e52")
    skin = Mat("#d0a888")
    # small: bare shins, short trousers, boots too big
    f.legs(skin, None, cx=31, hip=66, sp=4, w=4, knee=76, ankle=84)
    for ax in (26, 37):
        f.poly([(ax - 3, 81), (ax + 2, 81), (ax + 6, 87), (ax + 6, 90), (ax - 3, 90)], Mat("#3a2a22"))
    f.poly([(24, 64), (39, 64), (40, 74), (33, 74), (31, 70), (29, 74), (23, 74)], Mat("#5a4030"))
    # an oversized patched coat, a rope for a belt
    f.limb([(38, 47), (44, 44), (47, 37)], 5, coat)
    f.poly([(46, 40), (49, 39), (49, 42), (46, 43)], coat_d)
    wand(f, 47, 37, 0.55, -1, 10, Mat("#8a5a34"), band=Mat("#5a3a22"))
    f.hand(47, 37, skin, 2)
    f.poly([(22, 44), (40, 44), (43, 58), (44, 69), (33, 68), (31, 61), (29, 68), (18, 69), (19, 58)], coat)
    f.poly([(37, 60), (41, 60), (42, 65), (37, 65)], Mat("#6a3a5a"))
    f.poly([(21, 50), (25, 50), (25, 54), (21, 54)], Mat("#7a5a3a"))
    f.line([(19, 58), (43, 58)], 2, Mat("#b09a6a"))

    # a big head under a flat cap, soot on the cheek
    f.head(31, 33, 11, 11, skin)
    f.pxs([(27, 38), (28, 39), (35, 40)], "#4a3a34")
    f.pxs([(26, 36), (26, 37), (27, 35)], "#5a3a24")
    f.poly([(24, 35), (25, 31), (30, 29), (37, 30), (40, 33), (44, 35), (38, 36), (25, 36)], cap)
    # the near hand low, a broken broom handle for a wand, aimed ahead
    f.limb([(23, 47), (26, 53), (35, 53)], 5, coat)
    f.poly([(32, 51), (35, 51), (35, 55), (32, 55)], coat_d)
    wand(f, 36, 53, 1, 0.1, 13, Mat("#d0b47a"))
    f.hand(36, 53, skin, 2)


# ---- 06 ---------------------------------------------------------------------------------------------------------------------
def bruiser(f):
    shirt, trousers, wood = Mat("#3e4a3a"), Mat("#6a2a30"), Mat("#5a3a24")
    vial = Mat("#7ad8e0", flat=True)
    f.legs(trousers, DARK, cx=31, hip=60, sp=7, w=8, knee=75, toe=2)
    # broad and heavy: a sleeveless undershirt, two bandoliers crossed, hung with glass charges
    f.torso(shirt, cx=31, sh=28, waist=62, sw=28, ww=24)
    belt = Mat("#8a5a34")
    f.line([(19, 30), (43, 60)], 4, belt)
    f.line([(43, 30), (19, 60)], 4, belt)
    for t in (0.15, 0.32, 0.68, 0.85):
        f.px(19 + 24 * t, 30 + 30 * t, vial.mid)
        f.px(43 - 24 * t, 30 + 30 * t, vial.mid)
    f.line([(18, 60), (44, 60)], 3, Mat("#2a2020"))
    # the far fist low at his hip, its iron-banded wand aimed out ahead
    shoot(f, SKIN, SKIN, [(45, 31), (52, 41), (50, 51)], 7, (1, 0.4), 11, wood, band=IRON, fist=3)
    # a bald head on a thick neck, a great moustache
    f.poly([(25, 27), (30, 22), (35, 22), (39, 27)], SKIN)
    f.head(32, 12, 13, 14, SKIN)
    f.poly([(26, 20), (29, 22), (33, 21), (37, 22), (40, 19), (42, 21), (39, 24), (33, 23), (28, 24), (25, 23)], Mat("#3a2418"))
    shoot(f, SKIN, SKIN, [(17, 31), (10, 41), (13, 51)], 7, (-0.5, 1), 14, wood, band=IRON, fist=3)


# ---- 07 ---------------------------------------------------------------------------------------------------------------------
def prodigy(f):
    cape, shirt, skirt = Mat("#2a3a6a"), Mat("#e4dcc8"), Mat("#5a5a66")
    hair, birch, ribbon = Mat("#7a3a24"), Mat("#e0d8c0"), Mat("#3a4a8a")
    f.legs(Mat("#e0d8c8"), DARK, cx=31, hip=60, sp=3, w=4, knee=74, toe=3)
    # the far arm down at her side, its wand pointed at the floor
    f.limb([(39, 30), (42, 42), (43, 51)], 4, cape)
    wand(f, 43, 51, 0.25, 1, 8, birch, band=ribbon)
    f.hand(43, 51, SKIN_PALE, 2)
    f.torso(shirt, cx=31, sh=28, waist=54, sw=13, ww=10)
    f.poly([(24, 52), (38, 52), (42, 66), (20, 66)], skirt)
    for x in (25, 29, 33, 37):
        f.line([(x, 55), (x + (x - 31) // 4, 65)], 1, Mat(skirt.dark, flat=True))
    # a satchel of books on a strap
    f.line([(37, 29), (22, 51)], 1, LEATHER)
    f.poly([(16, 49), (25, 49), (25, 58), (16, 58)], Mat("#7a4a2a"))
    f.pxs([(18, 48), (19, 48), (20, 48), (22, 48), (23, 48)], "#c8b890")
    # a short academy cape, a striped scarf
    f.poly([(21, 27), (41, 27), (45, 44), (38, 46), (34, 38), (28, 38), (24, 46), (17, 44)], cape)
    f.poly([(26, 25), (37, 25), (37, 29), (26, 29)], shirt)
    f.line([(33, 28), (35, 40)], 2, Mat("#c8b890"))
    f.pxs([(33, 31), (34, 34), (35, 37)], ribbon.mid)
    # a bob of auburn hair, round spectacles
    f.head(31, 14, 11, 12, SKIN_PALE)
    f.poly([(25, 15), (27, 12), (33, 11), (37, 13), (38, 17), (37, 23), (35, 18), (29, 16), (27, 23), (25, 22)], hair)
    f.pxs([(30, 19), (32, 19), (33, 19), (35, 19), (30, 20), (32, 20), (33, 20), (35, 20)], "#2a2230")
    # the near wand raised before her face, the duellist's salute, a ribbon at its butt
    f.limb([(23, 30), (17, 38), (21, 30)], 4, cape)
    wand(f, 21, 30, 0.05, -1, 15, birch, band=ribbon)
    f.hand(21, 30, SKIN_PALE, 2)
    f.pxs([(20, 33), (19, 34), (19, 35), (18, 36)], ribbon.mid)


# ---- 08 ---------------------------------------------------------------------------------------------------------------------
def straw_hat(f):
    jacket, jacket_d, trousers = Mat("#4a5a72"), Mat("#34405a"), Mat("#2e3040")
    wraps, straw, lacquer, cord = Mat("#d8ccb0"), Mat("#c8a860"), Mat("#a02a28"), Mat("#6a2a2a")
    # empty sheaths crossed on his back
    f.line([(19, 24), (41, 50)], 3, LEATHER)
    f.line([(43, 24), (21, 50)], 3, LEATHER)
    # low and wide, shins wrapped in cloth
    f.legs(trousers, DARK, cx=31, hip=58, sp=10, w=5, knee=72, ankle=83, toe=3)
    for ax in (20, 43):
        for y in range(74, 81, 2):
            f.line([(ax - 2, y), (ax + 3, y + 1)], 1, wraps)
    # a short wrapped jacket, a cord belt, the skirts of the jacket
    f.poly([(21, 54), (41, 54), (43, 63), (19, 63)], jacket_d)
    f.torso(jacket, cx=31, sh=30, waist=56, sw=15, ww=12)
    f.line([(27, 30), (36, 50)], 2, wraps)
    f.line([(23, 54), (39, 54)], 3, cord)
    # the far arm thrust ahead, the first lacquered wand level
    f.limb([(39, 33), (46, 36), (53, 36)], 4, jacket)
    wand(f, 53, 36, 1, 0, 8, lacquer, band=DARK)
    f.hand(53, 36, SKIN, 2)
    # the face under a wide conical straw hat, a cord at the chin
    f.head(31, 18, 11, 12, SKIN)
    f.poly([(10, 22), (26, 13), (31, 10), (36, 12), (52, 21), (47, 23), (16, 23)], straw)
    for x in (18, 24, 38, 44):
        f.line([(31, 11), (x, 22)], 1, Mat(straw.dark, flat=True))
    f.line([(27, 23), (31, 30), (36, 23)], 1, cord)
    # the near arm drawn back and up, the second wand cocked over his shoulder
    f.limb([(23, 33), (16, 31), (14, 24)], 4, jacket)
    wand(f, 14, 24, -0.35, -1, 10, lacquer, band=DARK)
    f.hand(14, 24, SKIN, 2)


# ---- 09 ---------------------------------------------------------------------------------------------------------------------
def rover(f):
    tartan, line_d, line_r = Mat("#2a5a5a"), Mat("#1a3448", flat=True), Mat("#8a2a2a", flat=True)
    shirt, hair, hose, thorn = Mat("#e0d8c4"), Mat("#b0582a"), Mat("#7a7068"), Mat("#2e2220")
    # big and tall: bare knees, wool hose, a calf strap on each
    f.legs(SKIN, None, cx=31, hip=60, sp=6, w=6, knee=72, ankle=84)
    for ax in (27, 36):
        f.poly([(ax - 3, 74), (ax + 3, 74), (ax + 3, 85), (ax - 3, 85)], hose)
        f.line([(ax - 3, 76), (ax + 3, 76)], 1, LEATHER)
        f.poly([(ax - 3, 85), (ax + 3, 85), (ax + 7, 88), (ax + 7, 90), (ax - 3, 90)], DARK)
    f.torso(shirt, cx=31, sh=27, waist=58, sw=22, ww=18)
    # a wrapped kilt in sea-green tartan, a fur pouch at the belt
    f.poly([(19, 54), (43, 54), (46, 72), (16, 72)], tartan)
    for x in range(19, 45, 5):
        f.line([(x, 56), (x - (31 - x) // 8, 71)], 1, line_d)
    f.line([(17, 64), (45, 64)], 1, line_r)
    f.line([(19, 55), (43, 55)], 3, LEATHER)
    f.poly([(28, 57), (34, 57), (35, 64), (31, 66), (27, 64)], Mat("#8a7a60"))
    # the far arm out ahead, a knotted blackthorn wand aimed
    f.limb([(42, 30), (49, 37), (54, 39)], 5, shirt)
    wand(f, 54, 39, 1, 0.1, 8, thorn, band=Mat("#5a4a3a"))
    f.hand(54, 39, SKIN, 2)
    # the plaid over the near shoulder and across the chest
    f.poly([(19, 27), (28, 27), (42, 50), (36, 54), (19, 40)], tartan)
    f.line([(22, 30), (38, 52)], 1, line_r)
    f.line([(19, 36), (31, 52)], 1, line_d)
    # a shaggy ginger head and beard
    f.head(31, 12, 13, 14, SKIN)
    f.poly([(28, 20), (38, 19), (39, 26), (34, 31), (29, 28)], hair)
    f.poly([(23, 14), (25, 9), (29, 6), (35, 6), (39, 9), (40, 14), (37, 12), (31, 11), (26, 13), (25, 20), (23, 19), (22, 16)],
           hair)
    f.pxs([(31, 22), (32, 22), (33, 22), (34, 22)], SKIN.dark)
    # the near hand at his hip, the second wand pointed at the floor
    f.limb([(20, 30), (15, 41), (17, 51)], 5, shirt)
    wand(f, 17, 51, -0.6, 1, 11, thorn, band=Mat("#5a4a3a"))
    f.hand(17, 51, SKIN, 2)


# ---- 10 ---------------------------------------------------------------------------------------------------------------------
def tundra(f):
    parka, parka_d, trim = Mat("#d8d2c4"), Mat("#a89e8c"), Mat("#7a5a3a")
    ruff, mitt, bone = Mat("#c0ae90"), Mat("#5a4a3a"), Mat("#ece4d0")
    antler = Mat("#4a3426")
    f.legs(Mat("#6a5040"), Mat("#4a3628"), cx=31, hip=66, sp=5, w=7, knee=76, ankle=84, toe=2)
    # the far arm, a thick sleeve, an antler wand held forward
    f.limb([(41, 34), (46, 43), (48, 47)], 7, parka_d)
    wand(f, 48, 47, 1, -0.2, 11, antler, band=bone)
    f.hand(48, 47, mitt, 2)
    # a stocky parka to the knee, a band of brown fur and stitching across the chest and round the hem
    f.poly([(20, 30), (42, 30), (47, 50), (48, 71), (14, 71), (15, 50)], parka)
    f.line([(15, 70), (47, 70)], 3, trim)
    f.line([(17, 47), (45, 47)], 2, trim)
    f.pxs([(x, 50) for x in range(19, 45, 3)], trim.dark)
    f.line([(31, 33), (31, 68)], 1, parka_d)
    # the hood up, a deep fur ruff round the face, bone snow goggles with one slit
    f.poly([(22, 16), (26, 10), (31, 8), (37, 9), (42, 14), (43, 22), (41, 29), (33, 32), (25, 31), (21, 25)], ruff)
    f.poly([(26, 15), (37, 15), (38, 24), (34, 28), (28, 27), (26, 22)], SKIN_DARK)
    f.line([(26, 19), (38, 19)], 2, bone)
    f.line([(28, 19), (36, 19)], 1, Mat("#1a1420", flat=True))
    f.pxs([(24, 12), (28, 9), (34, 8), (40, 12), (42, 18), (22, 22)], ruff.light)
    # the near arm, the second antler wand beside the first
    f.limb([(21, 34), (18, 45), (30, 49)], 7, parka_d)
    wand(f, 30, 49, 1, -0.25, 13, antler, band=bone)
    f.hand(30, 49, mitt, 2)


DESIGNS = [
    ("Fringe Rider", "A rider in buckskin with fringed sleeves, leather chaps and a tall pale hat, one wand drawn and fired "
     "from the hip, the other still in its low holster under his hand.", rider),
    ("Sleeve Trickster", "A thin stage conjurer in a bowler hat and an emerald waistcoat, two short black wands sprung "
     "from rigs up his sleeves, one aimed ahead, one flicked down at his side.", trickster),
    ("Sky Courier", "A flier in a leather cap, goggles and a fleece-collared jacket, a mustard scarf streaming, one wand "
     "held up by her shoulder, one aimed level.", courier),
    ("Steppe Outrider", "A rider in a long quilted crimson coat with cream trim and a fur cap, legs planted wide, a curved "
     "horn wand flung out to each side.", outrider),
    ("Chimney Kid", "A small soot-smudged kid in a flat cap and a patched coat too big for him, a chair leg and a broken "
     "broom handle for wands.", chimney),
    ("Bandolier Bruiser", "A broad, bald man with a great moustache, two bandoliers of glass spell charges crossed on his "
     "chest, two iron-banded wands low at his hips.", bruiser),
    ("Academy Prodigy", "A young scholar in a short navy cape and spectacles, a satchel of books, one birch wand raised "
     "in a duellist's salute and one pointed at the floor.", prodigy),
    ("Straw-Hat Courier", "A runner in a wide conical straw hat and a slate wrap jacket, crouched low and wide, one red "
     "lacquered wand thrust ahead and one cocked back over his shoulder.", straw_hat),
    ("Highland Rover", "A big ginger-bearded man in a sea-green tartan kilt and plaid, wool hose to the knee, one "
     "blackthorn wand aimed ahead and one hanging at his hip.", rover),
    ("Tundra Hunter", "A stocky hunter in a white parka with the hood up and a fur ruff, bone snow goggles with one slit, "
     "two dark antler wands tipped with bone, held close and level.", tundra),
]
