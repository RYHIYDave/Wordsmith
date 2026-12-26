"""The twelve shapes: where each talent stands and how the lines run (lay.py reads them; dots of the page's ground, 588 by 462)."""
import math
SHAPES = {}
W = 588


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


def hard(s):
    """a soft stroke as many short straight ones: what several ways run along together is then the same for each"""
    from lay import soft
    ps = []
    for w in s.split():
        x, y = w.rstrip("!").split(",")
        ps.append((float(x), float(y), w.endswith("!")))
    return ["%.1f,%.1f!" % p for p in soft(ps)]


def rail(rl, ends, heads):
    """from every end along one rail to every head: ends {id: [its own way to the rail...]}, heads {id: the rail's point under it}; the way's last
    point and the heads' are points of the rail"""
    out = []
    k = {tuple(float(v) for v in p.rstrip("!").split(",")): i for i, p in enumerate(rl)}
    for e, way in ends.items():
        for h, foot in heads.items():
            i = k[tuple(float(v) for v in way[-1].rstrip("!").split(","))]
            j = k[tuple(float(v) for v in foot.split(","))]
            run = rl[i:j + 1] if i <= j else rl[j:i + 1][::-1]
            out.append(" ".join([e + "!"] + way[:-1] + run + [h + "!"]))
    return out


# HER DRAGON'S SKULL FROM BEFORE: the horns BONES and SOULS, the snout FLESH, the short ways the cheekbones and the snout's other side
SHAPES["necromancer"] = {
    "at": {"ncswap": (227, 130), "nclonger": (361, 130),
        "ncmore": (160, 156), "nckeen": (93, 172), "ncshards": (32, 106), "ncopen": (58, 34),
        "ncwall": (152, 238), "ncdouble": (184, 308),
        "ncgiant": (294, 184), "ncheavy": (256, 258), "nctake": (250, 332), "ncfeed": (294, 420),
        "ncstun": (332, 258), "nccorpse": (338, 332),
        "ncsoul": (428, 156), "nclong": (495, 172), "ncdrain": (556, 106), "nclast": (530, 34),
        "nchook": (436, 238), "nccool": (404, 308)},
    "strokes": ["ncopen ncshards nckeen ncmore ncswap 266,160 ncgiant", "nclast ncdrain nclong ncsoul nclonger 322,160 ncgiant", "ncmore ncwall ncdouble",
        "ncgiant! 286,212 ncheavy nctake 256,390 ncfeed", "ncgiant! 302,212 ncstun nccorpse", "ncsoul nchook nccool"],
    "thin": ["58,34! 74,92 116,126 168,122 228,94 294,84 360,94 420,122 472,126 514,92 530,34!",
        "184,192! 222,210 236,236 214,262 188,246 184,192!", flip("184,192! 222,210 236,236 214,262 188,246 184,192!"), "338,332 332,390 294,420"],
    "taken": ["ncswap", "ncmore", "nckeen", "ncgiant"],
}

# THE SIX-GUN CYLINDER, its six chambers (five talents and one that is empty), the flutes in its rim, three wands out of it
_x, _y, _r = 214, 231, 88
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
    "at": {"ssaim": on(_x, _y, _r, 0), "ssload": on(_x, _y, _r, 60), "ssseven": on(_x, _y, _r, -60), "ssjump": on(_x, _y, _r, 120), "ssflame": on(_x, _y, _r, -120),
        "sstwice": (330, 92), "sswall": (412, 62), "ssstorm": (500, 32),
        "sssixth": (386, 231), "ssfar": (464, 231), "ssheart": (546, 231),
        "ssfrost": (330, 370), "ssbolt": (412, 400), "sscurse": (500, 430),
        "ssboth": on(_x, _y, 166, 138), "ssring": on(_x, _y, 174, 166), "sswide": on(_x, _y, 166, -138), "ssfull": on(_x, _y, 174, -166),
        "ssfast": (398, 302), "sscold": (480, 316)},
    "strokes": ["ssjump " + "214,150" + " ssload! " + " ".join(hard(ring(_x, _y, _r, 56, 4, 6))) + " ssaim! " + " ".join(hard(ring(_x, _y, _r, -4, -56, 6))) + " ssseven " + "214,312" + " ssflame",
        "ssjump! sstwice! sswall! ssstorm", "ssaim! sssixth! ssfar! ssheart", "ssflame! ssfrost! ssbolt! sscurse",
        "ssjump ssboth ssring", "ssflame sswide ssfull", "ssaim ssfast sscold"],
    "thin": [ring(_x, _y, _r, 120, 160, 4), ring(_x, _y, _r, -120, -160, 4), ring(*on(_x, _y, _r, 180), 26), ring(_x, _y, 22), _rim(134, 24)],
    "taken": ["ssload", "ssjump", "ssaim", "sssixth"],
}

# THREE WEAPONS IN THEIR RACK: axe, greatsword, hammer; the rail over them carries the last three, the one under them what every weapon has. Each weapon has two ways up from
# its first talent: the two sides of a shaft, the two edges of the blade
_up = hard("112,96! 120,82 150,75 198,72")[:-1] + ["198,72!", "294,64!", "390,72!", "440,76!", "476,82!"]
_low = ["98,386!"] + hard("98,386! 118,391 204,391")[1:-1] + ["204,391!", "294,391!", "384,391!"] + hard("384,391 464,391 484,386!")[1:]
SHAPES["warrior"] = {
    "at": {"rend": (98, 336), "twinaxes": (32, 326), "redmist": (112, 240), "bulwark": (34, 168), "headlong": (112, 124),
        "sweepingcut": (294, 308), "gswhirlwind": (197, 296), "bigskewer": (391, 296), "drilledleap": (263, 236), "secondwind": (325, 170), "footwork": (294, 104),
        "heavyhead": (484, 336), "tremors": (551, 306), "bulldozer": (468, 240), "thickskin": (550, 126), "wideswing": (476, 126),
        "honededge": (190, 214), "giantslayer": (396, 216), "rollthrust": (204, 362), "resolute": (384, 362),
        "executioner": (198, 32), "mastertop": (294, 30), "unbreakable": (390, 32),
        "battleaxe": (98, 386), "greatsword": (294, 391), "warhammer": (484, 386)},
    "weapons": ["battleaxe", "greatsword", "warhammer"], "buttons": [98, 294, 484],
    "slim": ["honededge", "giantslayer", "rollthrust", "resolute", "executioner", "mastertop", "unbreakable"],
    "strokes": ["battleaxe! rend! 112,308! redmist! headlong", "greatsword! sweepingcut!", "warhammer! heavyhead!", "rend twinaxes",
        "rend! 80,308! 80,234! 54,254! bulwark 54,82! 84,106 headlong", "redmist honededge drilledleap", "secondwind giantslayer bulldozer",
        "gswhirlwind sweepingcut bigskewer", "sweepingcut! 263,304! drilledleap! 263,100! 294,64! footwork!", "sweepingcut! 325,304! secondwind! 325,100! 294,64! footwork!",
        "heavyhead! 468,308! bulldozer! 468,172! 402,172! 402,82! 476,82! wideswing!", "heavyhead! 502,308! 502,172! 550,172! thickskin! 550,82! 476,82! wideswing!", "heavyhead tremors"]
        + rail(_up, {"headlong": ["112,96!"], "footwork": ["294,64!"], "wideswing": ["476,82!"]}, {"executioner": "198,72", "mastertop": "294,64", "unbreakable": "390,72"})
        + rail(_low, {"battleaxe": ["98,386!"], "greatsword": ["294,391!"], "warhammer": ["484,386!"]}, {"rollthrust": "204,391"})
        + rail(_low, {"rend": ["98,386!"], "sweepingcut": ["294,391!"], "heavyhead": ["484,386!"], "rollthrust": ["204,391!"]}, {"resolute": "384,391"}),
    "thin": ["112,152! 142,170! 112,188!"],
    "taken": ["greatsword", "sweepingcut", "drilledleap", "secondwind", "footwork"],
}


def links(at_, ids, big=(), size=9.0, step=15.0):
    """a chain between talents: its links, one on edge and one flat, along the straight way from each to the next"""
    out = []
    for a, b in zip(ids, ids[1:]):
        (x0, y0), (x1, y1) = at_[a], at_[b]
        d = math.hypot(x1 - x0, y1 - y0); ux, uy = (x1 - x0) / d, (y1 - y0) / d
        r0, r1 = (33 if a in big else 27), (33 if b in big else 27)
        n = max(1, int((d - r0 - r1) // step))
        gap = (d - r0 - r1 - n * step) / 2
        for i in range(n):
            t = r0 + gap + (i + 0.5) * step
            cx, cy = x0 + ux * t, y0 + uy * t
            w = size * (1.0 if i % 2 == 0 else 0.45); l = step * 0.62
            out.append(" ".join("%.1f,%.1f" % (cx + ux * l * math.cos(q) - uy * w * math.sin(q), cy + uy * l * math.cos(q) + ux * w * math.sin(q)) for q in [k * math.pi / 6 for k in range(13)]))
    return out


def spikes(c, r=33, tip=46, n=8, turn=0.0, half=9.0):
    """the spikes of an iron head round its talent"""
    out = []
    for i in range(n):
        a = turn + 360.0 * i / n
        p, q, s = on(c[0], c[1], r, a - half), on(c[0], c[1], tip, a), on(c[0], c[1], r, a + half)
        out.append("%g,%g! %g,%g! %g,%g!" % (p + q + s))
    return out


def guard(c, a, half=34, bend=9):
    """a dagger's guard, across the way `a` (degrees) at `c`: one arm bent up, the other down (never a plain bar across a line)"""
    ux, uy = math.cos(math.radians(a)), -math.sin(math.radians(a))
    vx, vy = -uy, ux
    ps = [(-half, -bend), (-half * 0.7, -1), (-10, 0), (10, 0), (half * 0.7, 1), (half, bend)]
    return " ".join("%.1f,%.1f" % (c[0] + vx * p + ux * q, c[1] + vy * p + uy * q) for p, q in ps)


def blade(a, b, half=27, tip=20):
    """a dagger's two edges along the way from a to b, drawn together to its point a little beyond b"""
    d = math.hypot(b[0] - a[0], b[1] - a[1]); ux, uy = (b[0] - a[0]) / d, (b[1] - a[1]) / d
    out = []
    for q in (1, -1):
        out.append("%.1f,%.1f! %.1f,%.1f %.1f,%.1f!" % (a[0] - uy * half * q, a[1] + ux * half * q, a[0] + ux * d * 0.7 - uy * half * 0.95 * q, a[1] + uy * d * 0.7 + ux * half * 0.95 * q, b[0] + ux * tip, b[1] + uy * tip))
    return out


def edges(a, b, half=12):
    """a dagger's blade: its two edges along the way from a to b"""
    d = math.hypot(b[0] - a[0], b[1] - a[1]); ux, uy = (b[0] - a[0]) / d, (b[1] - a[1]) / d
    return ["%.1f,%.1f! %.1f,%.1f!" % (a[0] - uy * half * q, a[1] + ux * half * q, b[0] - uy * half * q, b[1] + ux * half * q) for q in (1, -1)]


# A MASK, three daggers fanned out behind it, their hilts outward; a stripe runs from each eye to the jaw
_cx = 350
_at = {"asshadow": (_cx, 232), "asthrough": (_cx - 102, 246), "aslong": (_cx + 102, 246), "asvenom": (_cx - 112, 314), "asthrow": (_cx + 112, 314), "asthick": (_cx - 78, 382), "asquick": (_cx + 78, 382),
    "asburst": (_cx - 36, 300), "asten": (_cx + 36, 300), "asslip": (_cx, 366), "asagain": (_cx, 432),
    "asnumb": (170, 292), "asspread": (104, 271), "asblack": (34, 249), "asbehind": (320, 166), "asfirst": (290, 100), "asvanish": (260, 34),
    "assleeves": (519, 247), "ashome": (538, 164), "asround": (556, 80)}
_eye = "%d,316! %d,268 %d,262! %d,336 %d,316!" % (_cx - 10, _cx - 34, _cx - 84, _cx - 44, _cx - 10)
SHAPES["assassin"] = {
    "at": _at,
    "strokes": ["asshadow %d,226 asthrough asvenom asthick" % (_cx - 56), "asshadow %d,226 aslong asthrow asquick" % (_cx + 56), "asvenom! asnumb! asspread! asblack", "asthrow! assleeves! ashome! asround", "asshadow! asbehind! asfirst! asvanish",
        "asshadow! asslip! asagain", "asthick %d,352 asburst" % (_cx - 48), "asquick %d,352 asten" % (_cx + 48)],
    "thin": ["%d,382 %d,430 %d,456!" % (_cx - 78, _cx - 46, _cx), "%d,382 %d,430 %d,456!" % (_cx + 78, _cx + 46, _cx), _eye, flip(_eye, 2 * _cx),
        guard((69, 260), 162.5), guard((275, 67), 114.5), guard((547, 122), 78)],
    "taken": ["asthrough", "asvenom", "asnumb", "asshadow"],
}

# A POWDER BARREL and three fuses that curl up and away from it
SHAPES["cannoneer"] = {
    "at": {"cnkick": (228, 262), "cnfour": (360, 262), "cnbutt": (294, 250), "cnbigger": (160, 250), "cngrape": (428, 250),
        "cnshort": (138, 330), "cnleave": (160, 416), "cnfirm": (294, 340), "cnbell": (294, 424), "cnchainshot": (450, 330), "cnbring": (428, 416),
        "cnchain": (134, 180), "cnnails": (60, 156), "cntrip": (52, 74),
        "cnwide": (262, 180), "cnbelly": (316, 112), "cnland": (270, 34),
        "cnhot": (452, 178), "cnlong": (416, 104), "cnbroad": (500, 60)},
    "strokes": ["cnbigger cnkick cnbutt cnfour cngrape", "cnbigger cnshort cnleave", "cnbutt! cnfirm! cnbell", "cngrape cnchainshot cnbring",
        "cnbigger cnchain 100,136 cnnails 26,120 cntrip", "cnbutt cnwide 268,140 cnbelly 330,72 cnland", "cngrape cnhot 440,136 cnlong 430,62 cnbroad"],
    "thin": ["160,250 176,224 294,210 412,224 428,250", "160,416 220,440 294,448 368,440 428,416", "140,300 210,314 294,318 378,314 448,300", "140,366 210,382 294,386 378,382 448,366"],
    "taken": ["cnkick", "cnbigger", "cnchain", "cnnails"],
}

def leaves(line, size=17, every=26, side=(1, -1)):
    """laurel leaves along a stroke of points: small and pointed, by turns on this side and that"""
    from lay import soft
    ps = soft([(float(w.split(",")[0]), float(w.split(",")[1]), False) for w in line.split()])
    out, run, i = [], 0.0, 0
    for p, q in zip(ps, ps[1:]):
        d = math.hypot(q[0] - p[0], q[1] - p[1])
        run += d
        if run >= every:
            run = 0.0
            ux, uy = (q[0] - p[0]) / d, (q[1] - p[1]) / d
            for s_ in side:
                vx, vy = -uy * s_, ux * s_
                a = (q[0] + vx * 7, q[1] + vy * 7)
                t = (a[0] + ux * size + vx * size * 0.8, a[1] + uy * size + vy * size * 0.8)
                m = ((a[0] + t[0]) / 2, (a[1] + t[1]) / 2)
                nx, ny = (t[1] - a[1]) * 0.28, -(t[0] - a[0]) * 0.28
                out.append("%.1f,%.1f! %.1f,%.1f %.1f,%.1f! %.1f,%.1f %.1f,%.1f!" % (a[0], a[1], m[0] + nx, m[1] + ny, t[0], t[1], m[0] - nx, m[1] - ny, a[0], a[1]))
    return out


# TWO SWORDS CROSSED before his round shield, a laurel wreath round their hilts
_wl = "294,360 262,402 200,424 142,404 84,362 48,290"
_sh = (294, 146, 92)
SHAPES["gladiator"] = {
    "at": {"glduel": (294, 360), "glside": (242, 294), "glwall": (190, 228), "glanswer": (138, 162), "glspikes": (86, 96), "gltower": (34, 30),
        "glborn": (346, 294), "glquick": (398, 228), "glcuts": (450, 162), "glapplause": (502, 96), "glboth": (554, 30),
        "glheal": (204, 130), "glring": (257, 62), "glfeet": (384, 130), "glblood": (331, 62),
        "glthird": (142, 404), "glthumb": (48, 290), "glshow": (446, 404), "glencore": (540, 290)},
    "strokes": ["glduel! glside! glwall! glanswer! glspikes! gltower", "glduel! glborn! glquick! glcuts! glapplause! glboth",
        "glwall! " + " ".join(hard(ring(*_sh, 208, 178, 4))) + " glheal! " + " ".join(hard(ring(*_sh, 157, 123, 4))) + " glring!", "glquick! " + " ".join(hard(ring(*_sh, -28, 2, 4))) + " glfeet! " + " ".join(hard(ring(*_sh, 23, 57, 4))) + " glblood!",
        "glduel! 262,402 200,424 glthird 84,362 glthumb", "glduel! 326,402 388,424 glshow 504,362 glencore"],
    "thin": [ring(*_sh, 110, 70, 6), ring(*_sh, 216, 324, 12), ring(294, 146, 62), ring(294, 146, 26), guard((262, 319), 128, 30, -8), guard((326, 319), 52, 30, 8)] + leaves(_wl) + leaves(flip(_wl)),
    "taken": ["glside", "glwall", "glborn", "glquick"],
}

# HER FLAIL: a haft, three chains, three spiked heads
_at = {"clpush": (228, 100), "clchain": (190, 168), "clcold": (296, 146), "clember": (226, 34), "clstatic": (222, 236),
    "clhot": (330, 36), "clblaze": (434, 60), "clashes": (524, 134),
    "clnumb": (376, 158), "clthick": (444, 212), "clshatter": (492, 300),
    "clquick": (304, 254), "clanswer": (350, 330), "clthree": (358, 414),
    "clwarm": (146, 52), "clmartyr": (68, 100), "clwalk": (372, 234), "cldeep": (426, 368), "clwaves": (150, 314), "clcircle": (70, 400)}
SHAPES["cleric"] = {
    "at": _at,
    "strokes": ["clpush clember clhot clblaze clashes", "clpush clcold clnumb clthick clshatter", "clchain clcold", "clchain clstatic clquick clanswer clthree", "clember clwarm clmartyr",
        "clstatic! clwaves! clcircle", "clcold clwalk cldeep"],
    "thin": spikes(_at["clashes"]) + spikes(_at["clshatter"]) + spikes(_at["clthree"]),
    "chain": ["clember", "clhot", "clblaze", "clashes", "clcold", "clnumb", "clthick", "clshatter", "clstatic", "clquick", "clanswer", "clthree"],
    "slim": ["clhot", "clblaze", "clnumb", "clthick", "clquick", "clanswer"],
    "taken": ["clpush", "clember", "clhot", "clchain"],
}

# HIS CLAW: three long bent talons out of the palm; the way of four is a talon's back, the short one its inner edge
def _talon(x): return {0: (x, 84), 1: (x - 72, 140), 2: (x - 108, 216), 3: (x - 34, 392), 4: (x + 2, 166), 5: (x - 22, 268)}
_a, _b, _c = _talon(150), _talon(326), _talon(502)
_b[0] = (326, 104)
SHAPES["demon"] = {
    "at": {"dmpursuit": (254, 36), "dmfeast": (398, 36), "bigmaw": (326, 36),
        "dmfours": _a[0], "dmlust": _a[1], "dmwave": _a[2], "dmsouls": _a[3], "dmpounce": _a[4], "dmdevour": _a[5],
        "dmfan": _b[0], "dmdrag": _b[1], "dmpyre": _b[2], "dmearth": _b[3], "dmtwice": (_b[4][0], 176), "dmrites": _b[5],
        "dmhide": _c[0], "dmdread": _c[1], "dmward": _c[2], "dmunquench": _c[3], "dmcloser": _c[4], "dmroar": _c[5]},
    "strokes": ["dmpursuit dmfours dmlust dmwave %d,316 dmsouls" % (150 - 98), "dmfours dmpounce dmdevour", "dmpursuit! dmfan! dmdrag dmpyre %d,316 dmearth" % (326 - 98), "dmfan dmtwice dmrites", "dmfeast! dmfan!", "dmfan bigmaw",
        "dmfeast dmhide dmdread dmward %d,316 dmunquench" % (502 - 98), "dmhide dmcloser dmroar"],
    "thin": ["%d,268 %d,330 %d,392" % (x - 22, x - 34, x - 34) for x in (150, 326, 502)],
    "taken": ["dmpursuit", "dmfours", "dmlust", "dmfan"],
}

# HIS BOW, fully drawn: the arrow the middle way, the string from tip to tip over its nock, the limbs TRAPS and ARROWS
_at = {"steadyaim": (36, 231), "quickdraw": (112, 231), "longshot": (188, 231), "lightstep": (280, 231), "huntersmark": (400, 231), "piercing": (474, 231), "farsight": (552, 231),
    "fleet": (262, 28), "rolltumble": (328, 30), "keeneye": (262, 434), "widetraps": (424, 150), "splitshot": (424, 312), "snare": (394, 74), "snipe": (394, 388), "minefield": (494, 156), "hail": (494, 306),
    "windrunner": (196, 160), "wildcompanion": (272, 162), "rally": (346, 162), "evasive": (262, 95), "countershot": (328, 96),
    "venom": (246, 310), "huntcompanion": (316, 314), "bigbarrage": (156, 302)}
SHAPES["ranger"] = {
    "at": _at,
    "strokes": ["steadyaim! quickdraw! longshot! lightstep! huntersmark! piercing! farsight", "fleet! steadyaim! keeneye", "huntersmark widetraps snare", "huntersmark splitshot snipe", "widetraps! minefield! farsight", "splitshot! hail! farsight",
        "fleet rolltumble", "fleet 222,88 windrunner 160,214 quickdraw", "keeneye 266,370 venom 214,268 156,262 quickdraw", "quickdraw bigbarrage", "windrunner wildcompanion rally", "windrunner evasive countershot", "venom huntcompanion"],
    "thin": ["394,74 366,42 328,30", "394,388 340,424 262,434"],
    "slim": ["fleet-windrunner", "windrunner-quickdraw", "keeneye-venom", "venom-quickdraw", "bigbarrage", "wildcompanion", "rally", "evasive", "countershot", "huntcompanion"],
    "taken": ["steadyaim", "quickdraw", "longshot", "lightstep"],
}

# ONE STAFF upright, its crystal in the middle; fire licks up out of it, lightning jumps, frost grows straight
_at = {"root": (294, 436), "kindling": (294, 352), "searing": (294, 284), "aura": (294, 214), "ball": (362, 344),
    "charged": (212, 366), "forking": (200, 296), "beam": (142, 390), "bigprism": (128, 296), "bittercold": (430, 366), "deepfreeze": (386, 278), "spear": (500, 338),
    "flamewarp": (262, 148), "fuel": (332, 120), "inferno": (262, 76), "lasting": (340, 32),
    "stormwarp": (190, 196), "overload": (118, 160), "stormcaller": (54, 92), "rollblink": (108, 230),
    "frostwarp": (398, 180), "rime": (470, 134), "shatter": (538, 66), "iceshell": (468, 214), "wardingwarp": (540, 238)}
_foot = "root! 294,404!"
SHAPES["mage"] = {
    "at": _at,
    "strokes": ["root! 294,404! kindling! searing! aura", _foot + " 268,386! 256,398! charged! 192,336! 210,326! forking! 212,258! 232,262! aura!", _foot + " bittercold! 414,322! deepfreeze! aura!", "kindling 326,362 ball", "charged! 186,366! 176,386! beam", "forking! 172,284! 160,304! bigprism", "bittercold! spear",
        "aura 262,184 flamewarp 296,108 fuel 310,88 inferno 270,44 300,38 lasting", "aura! 246,214! 238,188! stormwarp! 156,192! 148,164! overload! 92,122! 80,130! stormcaller! 104,48! 120,62! 178,20! 196,38! 256,10! 310,12! lasting!", "stormwarp! 150,204! 146,226! rollblink!",
        "aura! frostwarp! rime! shatter! lasting!", "frostwarp! iceshell! wardingwarp!"],
    "slim": ["root-charged", "charged-forking", "forking-aura", "root-bittercold", "bittercold-deepfreeze", "deepfreeze-aura", "beam", "bigprism", "ball", "spear", "lasting-stormcaller", "lasting-shatter"],
    "thin": ["294,158! 340,190! 340,238! 294,272! 248,238! 248,190! 294,158!", "281,270! 281,456! 294,461! 307,456! 307,270!"], "taken": ["kindling", "searing", "aura", "flamewarp"],
}

# A GEAR: teeth without, six spokes to its hub
_g = (294, 231)
_p = lambda a, r=182: on(_g[0], _g[1], r, a)
_at = {"bombsaway": _p(180), "clustervials": _p(150), "tar": _p(120), "madmixture": _p(90), "alchemy": _p(60), "thebigone": _p(30), "growthserum": _p(0), "overdrive": _p(-30), "prospector": _p(-60), "markii": _p(-90),
    "shrapnel": _p(-120), "lightningrod": _p(-150), "fortune": (181, 231), "cointoss": (247, 231), "contraptions": (206, 164), "teslafence": (274, 158), "gunarm": (212, 304), "smokescreen": (404, 231), "bodyguard": (376, 300),
    "rollbomb": (44, 197), "bigcluster": (44, 265)}
def _rimmed(r0, r1, n=12, off=15, wide=8.5, top=6.0):
    out = []
    for i in range(n):
        a = off + 360 * i / n
        out += ["%g,%g!" % on(_g[0], _g[1], r, a + d) for r, d in ((r0, -wide), (r1, -top), (r1, top), (r0, wide))]
    return " ".join(out + out[:1])
_ring = ["bombsaway", "clustervials", "tar", "madmixture", "alchemy", "thebigone", "growthserum", "overdrive", "prospector", "markii", "shrapnel", "lightningrod", "bombsaway"]
_hub = (306, 231)
SHAPES["tinkerer"] = {
    "at": _at,
    "strokes": [a + "! " + " ".join(hard(ring(_g[0], _g[1], 182, 180 - 30 * i - 5, 180 - 30 * i - 25, 4))) + " " + b + "!" for i, (a, b) in enumerate(zip(_ring, _ring[1:]))]
        + ["bombsaway! fortune! cointoss", "clustervials! contraptions! teslafence", "lightningrod! gunarm!", "growthserum! smokescreen", "overdrive! bodyguard", "bombsaway! rollbomb", "bombsaway! bigcluster"],
    "thin": [_rimmed(188, 214), ring(_hub[0], _hub[1], 26), "247,231! 280,231!", "274,158! 294,208!", "212,304! 288,250!", "376,300! 324,250!", "404,231! 332,231!", "385,73! 318,208!"],
    "taken": ["bombsaway", "clustervials", "tar", "contraptions"],
}

# A WRAPPED FIST COMING AT YOU: the way JUMP is the fist, its four knuckles, the fold of the fingers, the thumb; PUNCH and KICK are its wraps, flying off
_l = {"vlauncher": (36, 32), "vknockdown": (106, 40), "vguardup": (36, 104), "vviperjab": (130, 118), "vpoisonstance": (62, 176), "vstiffjab": (130, 226), "vquickhands": (54, 282), "vheavyhands": (140, 312), "vflurry": (40, 362), "vuppercut": (112, 402)}
_twin = dict(zip(_l, ["vthunderknee", "vaftershock", "vwallslam", "vlonglegs", "vlightningstance", "vswitchkick", "bigkicks", "vcannonkick", "vjumpknee", "vleapkick"]))
_at = dict(_l); _at.update({_twin[i]: (W - x, y) for i, (x, y) in _l.items()})
_at.update({"vfullset": (294, 64), "vhangtime": (294, 156), "vfirestance": (294, 240), "vfirestarter": (196, 232), "vstoke": (392, 232), "vlightfeet": (294, 398), "vmomentum": (232, 322), "rollshoulder": (360, 326)})
_ls = ["vlauncher! vknockdown 190,24 vfullset", "vknockdown vviperjab vstiffjab", "vknockdown vguardup 18,170 48,226 vstiffjab", "vviperjab vpoisonstance vguardup",
    "vstiffjab 88,258 vquickhands", "vstiffjab 142,270 vheavyhands", "vstiffjab! 96,296 vflurry", "vstiffjab! 104,310 100,360 vuppercut"]
def _other(t):
    return " ".join((_twin[p.rstrip("!")] + ("!" if p.endswith("!") else "")) if p.rstrip("!") in _twin else (p if "," not in p else flip(p)) for p in t.split())
_top = "184,196 176,150 196,122 226,128 238,150! 244,120 262,108 278,114!"
SHAPES["brawler"] = {
    "at": _at,
    "strokes": _ls + [_other(t) for t in _ls] + ["vfullset! vhangtime!", "vfirestarter " + _top + " vhangtime!", "vhangtime! " + " ".join(flip(_top).split()[::-1]) + " vstoke", "vfirestarter 176,292 188,356 232,392 vlightfeet 356,392 400,356 412,292 vstoke",
        "vfirestarter vfirestance vstoke", "vlightfeet! 262,372! vmomentum", "vlightfeet! 330,372! rollshoulder"],
    "thin": ["240,156! 240,216!", "294,192! 294,206!", "348,156! 348,216!", "212,282! 296,290 376,284!"],
    "taken": ["vlightfeet", "vfirestarter", "vhangtime", "vfullset"],
}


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
