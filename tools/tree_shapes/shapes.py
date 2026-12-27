"""The twelve shapes: where each talent stands and how the roads run (lay.py reads them; dots of the page's ground, 776 by 452).
LAID ANEW on 26 Dec 2026, the ground a third wider, for his words “Spread out the talent points enough so I can see all the arrows showing the possible branch connections to the next available
nodes”: between two joined plates lies road enough for a whole arrow, no two roads cross, no road goes by another talent nearer than a few dots. The shapes are the ones he said yes to, broader."""
import math
SHAPES = {}
W, H = 776, 452
MID = W / 2


def flip(s, w=W):
    """a stroke of points alone, seen in the mirror"""
    out = []
    for p in s.split():
        c = "!" if p.endswith("!") else ""
        x, y = p.rstrip("!").split(",")
        out.append("%g,%s%s" % (w - float(x), y, c))
    return " ".join(out)


def ring(cx, cy, r, a0=0, a1=360, n=24, ry=None):
    """an arc from a0 to a1 (degrees, 0 to the right, up is 90)"""
    ry = ry or r
    return " ".join("%.1f,%.1f" % (cx + r * math.cos(math.radians(a0 + (a1 - a0) * i / n)), cy - ry * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1))


def on(cx, cy, r, a, ry=None):
    return (round(cx + r * math.cos(math.radians(a))), round(cy - (ry or r) * math.sin(math.radians(a))))


def spikes(c, r=31, tip=42, n=8, turn=22.5, half=9.0):
    """the spikes of an iron head round its talent"""
    out = []
    for i in range(n):
        a = turn + 360.0 * i / n
        p, q, s = on(c[0], c[1], r, a - half), on(c[0], c[1], tip, a), on(c[0], c[1], r, a + half)
        out.append("%g,%g! %g,%g! %g,%g!" % (p + q + s))
    return out


def sparks(c, a, r=32):
    """what a burning fuse throws off, on the side `a` its end points to: a few strokes, no two alike"""
    return ["%g,%g! %g,%g!" % (on(c[0], c[1], r, a + d) + on(c[0], c[1], r + l, a + d + 3)) for d, l in ((-62, 9), (-30, 15), (4, 10), (34, 17), (66, 8))]


def dagger(a, b, half=30, tip=36, bar=36):
    """a dagger's edges and its guard along the way from `a` (where the guard sits) to `b`, its point `tip` beyond"""
    d = math.hypot(b[0] - a[0], b[1] - a[1]); ux, uy = (b[0] - a[0]) / d, (b[1] - a[1]) / d
    p = lambda t, q, c="": "%.1f,%.1f%s" % (a[0] + ux * t - uy * q, a[1] + uy * t + ux * q, c)
    return [" ".join([p(0, half * 0.85 * k, "!"), p(d * 0.4, half * k), p(d * 0.75, half * k), p(d + tip, 0, "!")]) for k in (1, -1)] + [p(0, -bar, "!") + " " + p(0, bar, "!")]


def leaves(line, size=17, every=26, side=(1, -1)):
    """laurel leaves along a stroke of points: small and pointed, by turns on this side and that"""
    from lay import soft
    ps = soft([(float(w.split(",")[0]), float(w.split(",")[1]), False) for w in line.split()])
    out, run = [], 0.0
    for p, q in zip(ps, ps[1:]):
        d = math.hypot(q[0] - p[0], q[1] - p[1])
        run += d
        if run >= every:
            run = 0.0
            ux, uy = (q[0] - p[0]) / d, (q[1] - p[1]) / d
            for s_ in side:
                vx, vy = -uy * s_, ux * s_
                a = (q[0] + vx * 12, q[1] + vy * 12)
                t = (a[0] + ux * size + vx * size * 0.8, a[1] + uy * size + vy * size * 0.8)
                m = ((a[0] + t[0]) / 2, (a[1] + t[1]) / 2)
                nx, ny = (t[1] - a[1]) * 0.28, -(t[0] - a[0]) * 0.28
                out.append("%.1f,%.1f! %.1f,%.1f %.1f,%.1f! %.1f,%.1f %.1f,%.1f!" % (a[0], a[1], m[0] + nx, m[1] + ny, t[0], t[1], m[0] - nx, m[1] - ny, a[0], a[1]))
    return out


# HER DRAGON'S SKULL FROM BEFORE: the horns BONES and SOULS, the snout FLESH, the short ways the cheekbones and the snout's other side
_l = {"ncswap": (308, 122), "ncmore": (212, 150), "nckeen": (116, 174), "ncshards": (32, 132), "ncopen": (62, 44), "ncwall": (172, 242), "ncdouble": (208, 336)}
_r = {"nclonger": "ncswap", "ncsoul": "ncmore", "nclong": "nckeen", "ncdrain": "ncshards", "nclast": "ncopen", "nchook": "ncwall", "nccool": "ncdouble"}
_at = dict(_l); _at.update({i: (W - _l[o][0], _l[o][1]) for i, o in _r.items()})
_at.update({"ncgiant": (388, 184), "ncheavy": (334, 256), "nctake": (318, 344), "ncfeed": (388, 398), "ncstun": (442, 256), "nccorpse": (458, 344)})
_eye = "232,196! 268,212 290,246 262,278 228,248 232,196!"
SHAPES["necromancer"] = {
    "at": _at,
    "strokes": ["ncopen ncshards nckeen ncmore ncswap! ncgiant!", "nclast ncdrain nclong ncsoul nclonger! ncgiant!", "ncmore ncwall ncdouble", "ncgiant ncheavy nctake ncfeed", "ncgiant ncstun nccorpse", "ncsoul nchook nccool"],
    "thin": ["62,44! 100,104 160,118 240,100 310,66 388,54 466,66 536,100 616,118 676,104 714,44!", _eye, flip(_eye), "458,344 450,380 388,398", "208,336 250,392 330,420"],
    "starts": {"ncswap": (308, 48), "nclonger": (468, 48)},
    "taken": ["ncswap", "ncmore", "nckeen", "ncgiant"],
}

# THE SIX-GUN CYLINDER, its six chambers (five talents and one that is empty), the flutes in its rim, three wands out of it
_x, _y, _q = 262, 226, 106
def _rim(r, deep):
    # (between two chambers a flute is cut into the rim)
    out = []
    for i in range(6):
        a = 60 * i
        out += [on(_x, _y, r, a + d) for d in (-17, -8, 0, 8, 17)]
        out += [on(_x, _y, r - deep * 0.8, a + 23), on(_x, _y, r - deep, a + 30), on(_x, _y, r - deep * 0.8, a + 37)]
    out.append(out[0])
    return " ".join("%g,%g" % p for p in out)
SHAPES["spellslinger"] = {
    "at": {"ssaim": on(_x, _y, _q, 0), "ssload": on(_x, _y, _q, 60), "ssseven": on(_x, _y, _q, -60), "ssjump": on(_x, _y, _q, 120), "ssflame": on(_x, _y, _q, -120),
        "sstwice": (424, 84), "sswall": (536, 70), "ssstorm": (652, 56), "sssixth": (474, 226), "ssfar": (580, 226), "ssheart": (690, 226),
        "ssfrost": (424, 368), "ssbolt": (536, 382), "sscurse": (652, 396), "ssboth": (118, 90), "ssring": (52, 158), "sswide": (118, 362), "ssfull": (52, 294), "ssfast": (486, 300), "sscold": (596, 308)},
    "strokes": ["ssjump! ssload! ssaim! ssseven! ssflame!", "ssjump! 250,84 330,78 sstwice! sswall! ssstorm!", "ssaim! sssixth! ssfar! ssheart!", "ssflame! 250,368 330,374 ssfrost! ssbolt! sscurse!",
        "ssjump! ssboth! ssring!", "ssflame! sswide! ssfull!", "ssaim! ssfast! sscold!"],
    "thin": [ring(*on(_x, _y, _q, 180), 26), ring(_x, _y, 24), _rim(158, 26)],
    "starts": {"ssload": (406, 134), "ssseven": (406, 318)},
    "taken": ["ssload", "ssjump", "ssaim", "sssixth"],
}

# THREE WEAPONS SIDE BY SIDE: axe, greatsword, hammer; the rail over them carries the last three. Each weapon has two ways up from its first talent: the two sides of a shaft, the
# two edges of the blade. A ROAD FROM ONE WEAPON'S OWN TALENT TO WHAT EVERY WEAPON HAS is on the page only while he holds that weapon (tree_shapes.gd `mine`): nobody can walk it with another
# in his hands, and drawn all together they lay over each other.
_tops = {"executioner": 280, "mastertop": 388, "unbreakable": 496}
def _rail(e, x):
    return [("%s! %d,92! %s,92! %s!" % (e, x, v, i)) if v != x else "%s! %s!" % (e, i) for i, v in _tops.items()]
SHAPES["warrior"] = {
    "at": {"rend": (130, 318), "twinaxes": (34, 296), "redmist": (162, 228), "bulwark": (62, 212), "headlong": (130, 138),
        "sweepingcut": (388, 318), "gswhirlwind": (286, 296), "bigskewer": (490, 296), "drilledleap": (342, 228), "secondwind": (434, 228), "footwork": (388, 146),
        "heavyhead": (646, 318), "tremors": (742, 296), "bulldozer": (614, 228), "thickskin": (714, 212), "wideswing": (646, 138),
        "honededge": (252, 206), "giantslayer": (524, 206), "rollthrust": (483, 376), "resolute": (573, 380), "executioner": (280, 28), "mastertop": (388, 28), "unbreakable": (496, 28),
        "battleaxe": (130, 433), "greatsword": (388, 433), "warhammer": (646, 433)},
    "weapons": ["battleaxe", "greatsword", "warhammer"], "buttons": [130, 388, 646],
    "strokes": ["battleaxe! rend! redmist! headlong!", "greatsword! sweepingcut!", "warhammer! heavyhead!", "rend! twinaxes!", "rend! bulwark! headlong!", "redmist! honededge! drilledleap!", "secondwind! giantslayer! bulldozer!",
        "gswhirlwind! sweepingcut! bigskewer!", "sweepingcut! drilledleap! footwork!", "sweepingcut! secondwind! footwork!", "heavyhead! bulldozer! wideswing!", "heavyhead! thickskin! wideswing!", "heavyhead! tremors!"]
        + _rail("headlong", 130) + _rail("footwork", 388) + _rail("wideswing", 646)
        + ["battleaxe! 190,404! 430,404! rollthrust!", "greatsword! rollthrust!", "warhammer! 600,410! 520,410! rollthrust!", "rollthrust! resolute!",
            "rend! 178,354! 416,354! 444,336! 532,336! resolute!", "sweepingcut! 444,336! 532,336! resolute!", "heavyhead! resolute!"],
    "thin": ["130,106! 78,98 30,122! 2,170 2,220 14,262! 60,252 96,262!", "112,350! 112,412!", "148,350! 148,412!",
        "388,100! 304,184! 304,266!", "388,100! 472,184! 472,266!", "236,330! 330,338!", "370,352! 370,412!", "406,352! 406,412!",
        "586,100! 766,100! 766,178! 586,178! 586,100!", "628,350! 628,412!", "664,350! 664,412!"],
    "starts": {"rend": (62, 366), "sweepingcut": (318, 364), "heavyhead": (714, 366)},
    "start_with": {"rollthrust": {"axe": (548, 418), "gsword": (548, 418), "hammer": (416, 390)}},
    "taken": ["greatsword", "sweepingcut", "drilledleap", "secondwind", "footwork"],
}

# A MASK, three daggers fanned out behind it; a stripe runs from each eye to the jaw
_cx = 450
_at = {"asshadow": (_cx, 180), "asthrough": (_cx - 96, 192), "aslong": (_cx + 96, 192), "asvenom": (_cx - 140, 276), "asthrow": (_cx + 140, 276), "asthick": (_cx - 92, 354), "asquick": (_cx + 92, 354),
    "asburst": (_cx - 62, 266), "asten": (_cx + 62, 266), "asslip": (_cx, 312), "asagain": (_cx, 408),
    "asnumb": (214, 308), "asspread": (124, 338), "asblack": (32, 368), "asbehind": (352, 104), "asfirst": (258, 66), "asvanish": (160, 32), "assleeves": (662, 204), "ashome": (716, 126), "asround": (750, 38)}
SHAPES["assassin"] = {
    "at": _at,
    "strokes": ["asshadow! asthrough! asvenom asthick!", "asshadow! aslong! asthrow asquick!", "asvenom! asnumb! asspread! asblack!", "asthrow! assleeves! ashome! asround!", "asshadow! asbehind! asfirst! asvanish!",
        "asshadow! asslip! asagain!", "asthick! asburst!", "asquick! asten!"],
    "thin": dagger((268, 290), (32, 368), 28, 40) + dagger((404, 142), (160, 32), 30, 40) + dagger((618, 248), (750, 38), 28, 30) + ["%d,354 %d,412 %d,446!" % (_cx - 92, _cx - 60, _cx), "%d,354 %d,412 %d,446!" % (_cx + 92, _cx + 60, _cx)],
    "starts": {"asthrough": (262, 178), "aslong": (546, 116)},
    "taken": ["asthrough", "asvenom", "asnumb", "asshadow"],
}

# A POWDER BARREL and three fuses that curl up and away from it
SHAPES["cannoneer"] = {
    "at": {"cnfour": (292, 256), "cnkick": (484, 256), "cnbutt": (388, 238), "cnbigger": (196, 238), "cngrape": (580, 238),
        "cnshort": (160, 326), "cnleave": (196, 416), "cnfirm": (388, 326), "cnbell": (388, 418), "cnchainshot": (616, 326), "cnbring": (580, 416),
        "cnchain": (160, 154), "cnnails": (76, 122), "cntrip": (54, 32), "cnwide": (352, 154), "cnbelly": (426, 104), "cnland": (372, 30), "cnhot": (616, 154), "cnlong": (572, 76), "cnbroad": (654, 32)},
    "strokes": ["cnbigger! cnfour! cnbutt! cnkick! cngrape!", "cnbigger cnshort cnleave", "cnbutt! cnfirm! cnbell!", "cngrape cnchainshot cnbring",
        "cnbigger cnchain cnnails cntrip", "cnbutt cnwide cnbelly cnland", "cngrape cnhot cnlong cnbroad"],
    "thin": ["196,238 220,206 300,192 388,190 476,192 556,206 580,238", "196,416 260,440 330,450 446,450 516,440 580,416", "162,296 260,308 388,312 516,308 614,296", "162,366 260,380 388,384 516,380 614,366"]
        + sparks((54, 32), 200) + sparks((372, 30), 170) + sparks((654, 32), 100),
    "starts": {"cnfour": (292, 334), "cnkick": (484, 334)},
    "taken": ["cnfour", "cnbigger", "cnchain", "cnnails"],
}

# TWO SWORDS CROSSED before his round shield, a laurel wreath round their hilts
_wl = "388,338 330,384 232,392 130,350 64,262"
_sh = (388, 132, 104)
SHAPES["gladiator"] = {
    "at": {"glduel": (388, 338), "glside": (302, 280), "glwall": (222, 222), "glanswer": (152, 164), "glspikes": (88, 102), "gltower": (30, 26),
        "glborn": (474, 280), "glquick": (554, 222), "glcuts": (624, 164), "glapplause": (688, 102), "glboth": (746, 26),
        "glheal": (276, 130), "glring": (330, 50), "glfeet": (500, 130), "glblood": (446, 50), "glthird": (232, 392), "glthumb": (64, 262), "glshow": (544, 392), "glencore": (712, 262)},
    "strokes": ["glduel! glside! glwall! glanswer! glspikes! gltower!", "glduel! glborn! glquick! glcuts! glapplause! glboth!", "glwall glheal glring", "glquick glfeet glblood",
        "glduel! 330,384 glthird 130,350 glthumb", "glduel! 446,384 glshow 646,350 glencore"],
    "thin": [ring(*_sh), ring(388, 132, 70), ring(388, 132, 28), "318,330! 352,292!", "458,330! 424,292!"] + leaves(_wl) + leaves(flip(_wl)),
    "starts": {"glside": (206, 292), "glborn": (570, 292)},
    "taken": ["glside", "glwall", "glborn", "glquick"],
}

# HER FLAIL: a haft, three chains, three spiked heads
_at = {"clpush": (304, 122), "clchain": (236, 204), "clcold": (398, 176), "clember": (304, 28), "clstatic": (274, 296),
    "clhot": (410, 26), "clblaze": (520, 44), "clashes": (630, 92), "clnumb": (500, 168), "clthick": (596, 196), "clshatter": (686, 260),
    "clquick": (366, 308), "clanswer": (446, 354), "clthree": (546, 390), "clwarm": (206, 44), "clmartyr": (108, 76), "clwalk": (454, 250), "cldeep": (550, 294), "clwaves": (180, 346), "clcircle": (84, 404)}
SHAPES["cleric"] = {
    "at": _at,
    "strokes": ["clpush! clember!", "clember clhot clblaze clashes", "clpush! clcold!", "clcold clnumb clthick clshatter", "clchain! clcold!", "clchain! clstatic!", "clstatic clquick clanswer clthree", "clember clwarm clmartyr",
        "clstatic! clwaves! clcircle!", "clcold! clwalk! cldeep!"],
    "thin": spikes(_at["clashes"]) + spikes(_at["clshatter"]) + spikes(_at["clthree"]) + ["254,274! 62,390!", "290,322! 98,438!", "62,390! 56,424! 98,438!"],
    "starts": {"clpush": (208, 122), "clchain": (140, 204)},
    "taken": ["clpush", "clember", "clhot", "clchain"],
}

# HIS CLAW: three long bent talons out of the palm; the way of four is a talon's back, the short one its inner edge
def _talon(x, y): return {0: (x, y), 1: (x - 80, 172), 2: (x - 124, 254), 3: (x - 50, 396), 4: (x + 22, y + 96), 5: (x - 4, y + 194)}
_a, _b, _c = _talon(212, 114), _talon(434, 126), _talon(656, 114)
_b[1] = (346, 184); _b[2] = (308, 266)
SHAPES["demon"] = {
    "at": {"dmpursuit": (336, 58), "dmfeast": (532, 58), "bigmaw": (434, 30),
        "dmfours": _a[0], "dmlust": _a[1], "dmwave": _a[2], "dmsouls": _a[3], "dmpounce": _a[4], "dmdevour": _a[5],
        "dmfan": _b[0], "dmdrag": _b[1], "dmpyre": _b[2], "dmearth": _b[3], "dmtwice": _b[4], "dmrites": _b[5],
        "dmhide": _c[0], "dmdread": _c[1], "dmward": _c[2], "dmunquench": _c[3], "dmcloser": _c[4], "dmroar": _c[5]},
    "strokes": ["dmpursuit! dmfours! dmlust dmwave %d,330 dmsouls" % (212 - 112), "dmfours dmpounce dmdevour", "dmpursuit! dmfan! dmdrag dmpyre %d,336 dmearth" % (434 - 112), "dmfan dmtwice dmrites", "dmfeast! dmfan!", "dmfan! bigmaw!",
        "dmfeast! dmhide! dmdread dmward %d,330 dmunquench" % (656 - 112), "dmhide dmcloser dmroar"],
    "thin": ["%d,%d %d,360 %d,396" % (x - 4, y, x - 18, x - 50) for x, y in ((212, 308), (434, 320), (656, 308))],
    "starts": {"dmpursuit": (244, 34), "dmfeast": (624, 34)},
    "taken": ["dmpursuit", "dmfours", "dmlust", "dmfan"],
}

# HIS BOW, fully drawn: the arrow the middle way, the string from tip to tip over its nock, the limbs TRAPS and ARROWS
_at = {"steadyaim": (28, 230), "quickdraw": (124, 230), "longshot": (218, 230), "lightstep": (346, 230), "huntersmark": (552, 230), "piercing": (650, 230), "farsight": (748, 230),
    "fleet": (240, 28), "rolltumble": (352, 28), "keeneye": (240, 425), "widetraps": (584, 146), "splitshot": (584, 314), "snare": (536, 64), "snipe": (536, 396), "minefield": (680, 146), "hail": (680, 314),
    "windrunner": (250, 146), "wildcompanion": (352, 160), "rally": (456, 160), "evasive": (352, 92), "countershot": (450, 92),
    "venom": (256, 320), "huntcompanion": (356, 312), "bigbarrage": (168, 319)}
SHAPES["ranger"] = {
    "at": _at,
    "strokes": ["steadyaim! quickdraw! longshot! lightstep! huntersmark! piercing! farsight!", "fleet! steadyaim! keeneye!", "huntersmark! widetraps! snare!", "huntersmark! splitshot! snipe!", "widetraps! minefield! 694,192! farsight!", "splitshot! hail! 694,268! farsight!",
        "fleet! rolltumble!", "fleet! windrunner! quickdraw!", "keeneye! venom! 214,270 174,256! quickdraw!", "quickdraw! bigbarrage!", "windrunner! wildcompanion! rally!", "windrunner! evasive! countershot!", "venom! huntcompanion!"],
    "thin": ["240,28 300,8 420,10 500,34 536,64", "240,425 300,446 420,448 500,426 536,396", "536,64 600,120 616,230 600,340 536,396", "74,230! 52,206!", "84,230! 62,206!", "74,230! 52,254!", "84,230! 62,254!"],
    "starts": {"fleet": (138, 28), "keeneye": (138, 425)},
    "taken": ["steadyaim", "quickdraw", "longshot", "lightstep"],
}

# ONE STAFF upright: its shaft three lines side by side, its head two arms round the crystal; fire licks up out of it, lightning jumps, frost grows straight
_at = {"root": (388, 435), "kindling": (388, 346), "searing": (388, 255), "aura": (388, 168), "ball": (468, 288),
    "charged": (268, 350), "forking": (252, 252), "beam": (160, 366), "bigprism": (152, 280), "bittercold": (536, 356), "deepfreeze": (532, 252), "spear": (640, 368),
    "flamewarp": (300, 88), "fuel": (388, 88), "inferno": (474, 58), "lasting": (580, 54),
    "stormwarp": (254, 156), "overload": (170, 110), "stormcaller": (84, 58), "rollblink": (160, 192),
    "frostwarp": (510, 152), "rime": (616, 148), "shatter": (712, 84), "iceshell": (604, 222), "wardingwarp": (704, 226)}
SHAPES["mage"] = {
    "at": _at,
    "strokes": ["root! kindling! searing! aura!", "root! charged! forking! aura!", "root! bittercold! deepfreeze! aura!", "kindling! ball!", "charged! beam!", "forking! bigprism!", "bittercold! spear!",
        "aura! flamewarp! fuel! inferno! lasting!", "aura! stormwarp! overload! stormcaller! 170,44! 260,10! 538,10! lasting!", "stormwarp! rollblink!", "aura! frostwarp! rime! shatter! lasting!", "frostwarp! iceshell! wardingwarp!"],
    "thin": ["366,418! 366,204!", "410,418! 410,204!"],
    "starts": {"charged": (268, 416), "kindling": (466, 352), "bittercold": (536, 422)},
    "taken": ["kindling", "searing", "aura", "flamewarp"],
}

# A GEAR: its ring the way round, six teeth outside it, six spokes to its hub
_g = (400, 226)
_p = lambda a, rx=244, ry=196: (round(_g[0] + rx * math.cos(math.radians(a))), round(_g[1] - ry * math.sin(math.radians(a))))
_at = {"bombsaway": _p(180), "clustervials": _p(150), "tar": _p(120), "madmixture": _p(90), "alchemy": _p(60), "thebigone": _p(30), "growthserum": _p(0), "overdrive": _p(-30), "prospector": _p(-60), "markii": _p(-90),
    "shrapnel": _p(-120), "lightningrod": _p(-150), "fortune": (256, 226), "cointoss": (346, 226), "contraptions": (292, 146), "teslafence": (386, 146), "gunarm": (290, 312), "smokescreen": (542, 226), "bodyguard": (508, 306),
    "rollbomb": (80, 144), "bigcluster": (80, 308)}
def _tooth(a):
    # (a tooth stands on the ring between two talents: up one side, along, down the other)
    q = lambda d, r: "%g,%g!" % (_g[0] + (244 + r) * math.cos(math.radians(a + d)), _g[1] - (196 + r) * math.sin(math.radians(a + d)))
    return " ".join([q(-8, 14), q(-6, 34), q(6, 34), q(8, 14)])
_ring = ["bombsaway", "clustervials", "tar", "madmixture", "alchemy", "thebigone", "growthserum", "overdrive", "prospector", "markii", "shrapnel", "lightningrod", "bombsaway"]
_hub = (442, 226)
SHAPES["tinkerer"] = {
    "at": _at,
    "strokes": ["%s! %s %s!" % (a, " ".join("%g,%g" % _p(180 - 30 * i - d) for d in (10, 20)), b) for i, (a, b) in enumerate(zip(_ring, _ring[1:]))]
        + ["bombsaway! fortune! cointoss!", "clustervials! contraptions! teslafence!", "lightningrod! gunarm!", "growthserum! smokescreen!", "overdrive! bodyguard!", "bombsaway! rollbomb!", "bombsaway! bigcluster!"],
    "thin": [_tooth(a) for a in (135, 75, 15, -45, -105)] + [ring(_hub[0], _hub[1], 30), ring(_hub[0], _hub[1], 12), "346,226! 412,226!", "386,146! 426,200!", "290,312! 416,242!", "508,306! 462,250!", "542,226! 472,226!", "%g,%g! 454,198!" % _p(60)],
    "starts": {"bombsaway": (62, 226)},
    "taken": ["bombsaway", "clustervials", "tar", "contraptions"],
}

# A WRAPPED FIST COMING AT YOU: the way JUMP is the fist, its four knuckles, the fold of the fingers, the thumb; PUNCH and KICK are its wraps, flying off
_l = {"vlauncher": (40, 62), "vknockdown": (138, 62), "vguardup": (44, 150), "vviperjab": (230, 146), "vpoisonstance": (138, 164), "vstiffjab": (138, 268), "vquickhands": (36, 322), "vheavyhands": (224, 326), "vflurry": (74, 408), "vuppercut": (168, 408)}
_twin = dict(zip(_l, ["vthunderknee", "vaftershock", "vwallslam", "vlonglegs", "vlightningstance", "vswitchkick", "bigkicks", "vcannonkick", "vjumpknee", "vleapkick"]))
_at = dict(_l); _at.update({_twin[i]: (W - x, y) for i, (x, y) in _l.items()})
_at.update({"vfullset": (388, 56), "vhangtime": (388, 152), "vfirestance": (388, 246), "vfirestarter": (294, 236), "vstoke": (482, 236), "vlightfeet": (474, 340), "vmomentum": (376, 318), "rollshoulder": (372, 394)})
_ls = ["vlauncher! vknockdown!", "vknockdown! vfullset!", "vknockdown! vviperjab! vstiffjab!", "vknockdown! vguardup! vstiffjab!", "vviperjab! vpoisonstance! vguardup!", "vstiffjab! vquickhands!", "vstiffjab! vheavyhands!", "vstiffjab! vflurry!", "vstiffjab! vuppercut!"]
def _other(t):
    return " ".join((_twin[p.rstrip("!")] + ("!" if p.endswith("!") else "")) if p.rstrip("!") in _twin else (p if "," not in p else flip(p)) for p in t.split())
_top = "276,180 286,130 310,112 332,122!"
SHAPES["brawler"] = {
    "at": _at,
    "strokes": _ls + [_other(t) for t in _ls] + ["vfullset! vhangtime!", "vfirestarter " + _top + " vhangtime!", "vhangtime! " + " ".join(flip(_top).split()[::-1]) + " vstoke", "vfirestarter 274,320 286,400 320,432 392,434 vlightfeet!", "vlightfeet! vstoke!",
        "vfirestarter! vfirestance! vstoke!", "vlightfeet! vmomentum!", "vlightfeet! rollshoulder!"],
    "thin": ["338,126! 332,200 332,300!", "438,126! 444,200 444,300!", "376,318 336,330 324,364 338,392 372,394"],
    "starts": {"vstiffjab": (48, 262), "vswitchkick": (728, 262), "vlightfeet": (488, 422)},
    "taken": ["vlightfeet", "vfirestarter", "vhangtime", "vfullset"],
}


# WHERE A BRANCH'S TITLE STANDS: beyond the talent one reaches last on it, always the same way off (lay.py TITLE), centred on its plate: {branch: (that talent, over it, under it, or beside it)}.
# Beside it only where a branch runs out to a side and the page has room there. "foot": the branch is a figure of two halves (the laurel): one title for both, under its middle talent and
# under the lowest point of the figure.
for _c, _t in {
    "ranger": {"wind": ("rally", "down"), "eye": ("huntcompanion", "down"), "shaft": ("farsight", "down"), "traps": ("snare", "up"), "arrows": ("snipe", "down")},
    "mage": {"fire": ("inferno", "down"), "lightning": ("stormcaller", "up"), "frost": ("shatter", "up"), "aura": ("lasting", "down")},
    "tinkerer": {"vials": ("thebigone", "right"), "golem": ("overdrive", "right")},
    "brawler": {"punch": ("vlauncher", "up"), "jump": ("vfullset", "up"), "kick": ("vthunderknee", "up")},
    "demon": {"beast": ("dmsouls", "down"), "damnation": ("dmearth", "down"), "bonfire": ("dmunquench", "down")},
    "necromancer": {"bones": ("ncopen", "right"), "flesh": ("ncfeed", "down"), "souls": ("nclast", "left")},
    "assassin": {"venom": ("asblack", "down"), "shadow": ("asvanish", "left"), "knives": ("asround", "left")},
    "cannoneer": {"powder": ("cntrip", "right"), "iron": ("cnland", "left"), "shot": ("cnbroad", "right")},
    "gladiator": {"shield": ("gltower", "right"), "crowd": ("glduel", "foot"), "twin": ("glboth", "left")},
    "cleric": {"ember": ("clashes", "down"), "frost": ("clshatter", "down"), "storm": ("clthree", "down")},
    "spellslinger": {"rico": ("ssstorm", "up"), "dead": ("ssheart", "up"), "hexes": ("sscurse", "down")},
}.items():
    SHAPES[_c]["titles"] = _t
# (a branch that had no name in the talents' own table: the Ranger's middle path, eight talents)
SHAPES["ranger"]["names"] = {"shaft": "BOW"}


# what each is called (a tree's "shape")
for _c, _t in {
    "necromancer": "her dragon’s skull",
    "spellslinger": "a six-gun’s cylinder and three wands",
    "warrior": "his three weapons, side by side",
    "assassin": "a mask and three daggers",
    "cannoneer": "a powder barrel and three fuses",
    "gladiator": "a round shield, two swords and a laurel wreath",
    "cleric": "her flail",
    "demon": "a claw",
    "ranger": "a drawn bow",
    "mage": "her staff and what bursts out of it",
    "tinkerer": "a gear",
    "brawler": "a wrapped fist",
}.items():
    SHAPES[_c]["title"] = _t
