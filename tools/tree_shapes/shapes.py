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
        "184,192! 222,210 236,236 214,262 188,246 184,192!", flip("184,192! 222,210 236,236 214,262 188,246 184,192!"),
        "338,332 332,390 294,420", "184,308! 208,340 224,384!", flip("184,308! 208,340 224,384!"), "274,362! 283,382!", "314,362! 305,382!"],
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
    "thin": [ring(_x, _y, _r, 120, 160, 4), ring(_x, _y, _r, -120, -160, 4), ring(*on(_x, _y, _r, 180), 32), ring(_x, _y, 22), _rim(134, 24)] + [ring(*on(_x, _y, _r, a), 34) for a in (0, 60, 120, -60, -120)],
    "taken": ["ssload", "ssjump", "ssaim", "sssixth"],
}

# THREE WEAPONS IN THEIR RACK: axe, greatsword, hammer; the rail over them carries the last three, the one under them what every weapon has
_up = hard("112,96! 120,82 150,75 198,72")[:-1] + ["198,72!", "294,64!", "390,72!", "440,76!", "476,82!"]
_low = hard("112,360! 120,380 150,388 204,389")[:-1] + ["204,389!", "294,389!"] + hard("384,389 438,388 468,380 476,360!")
_grip = lambda x, y: ["%d,%d! %d,%d!" % (x + d, y, x + d, 380) for d in (-9, 9)]
SHAPES["warrior"] = {
    "at": {"rend": (112, 336), "twinaxes": (42, 306), "redmist": (112, 240), "bulwark": (34, 168), "headlong": (112, 124),
        "sweepingcut": (294, 302), "gswhirlwind": (226, 284), "bigskewer": (362, 284), "drilledleap": (294, 236), "secondwind": (325, 170), "footwork": (294, 104),
        "heavyhead": (476, 336), "tremors": (546, 306), "bulldozer": (476, 240), "thickskin": (550, 126), "wideswing": (476, 126),
        "honededge": (202, 216), "giantslayer": (394, 216), "rollthrust": (204, 350), "resolute": (384, 350),
        "executioner": (198, 32), "mastertop": (294, 30), "unbreakable": (390, 32)},
    "buttons": [112, 294, 476],
    "slim": ["honededge", "giantslayer", "rollthrust", "resolute", "executioner", "mastertop", "unbreakable"],
    "strokes": ["rend! redmist! headlong", "rend twinaxes", "redmist 84,228 54,254! bulwark 54,82! 84,108 headlong", "redmist honededge 250,228 drilledleap 338,228 giantslayer bulldozer",
        "gswhirlwind sweepingcut bigskewer", "sweepingcut! drilledleap", "drilledleap! 263,218! 263,100! 294,64! footwork!", "drilledleap! 325,218! secondwind! 325,100! 294,64! footwork!",
        "heavyhead! bulldozer! 476,172! 402,172! 402,82! 476,82! wideswing!", "bulldozer! 476,172! 550,172! thickskin! 550,82! 476,82! wideswing!", "heavyhead tremors"]
        + rail(_up, {"headlong": ["112,96!"], "footwork": ["294,64!"], "wideswing": ["476,82!"]}, {"executioner": "198,72", "mastertop": "294,64", "unbreakable": "390,72"})
        + rail(_low, {"rend": ["112,360!"], "sweepingcut": ["294,389!"], "heavyhead": ["476,360!"]}, {"rollthrust": "204,389", "resolute": "384,389"}),
    "thin": ["112,152! 142,170! 112,188!", "263,238! 263,296!", "325,238! 325,296!"] + _grip(112, 364) + _grip(294, 330) + _grip(476, 364),
    "taken": ["rend", "redmist", "bulwark", "headlong"],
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


# A NARROW MASK, three daggers fanned out behind it: the two eyes are what he begins with
SHAPES["assassin"] = {
    "at": {"asthrough": (392, 284), "aslong": (470, 284), "asshadow": (424, 218), "asslip": (432, 350), "asagain": (432, 424),
        "asvenom": (318, 250), "asnumb": (232, 224), "asspread": (146, 198), "asblack": (50, 169), "asthick": (290, 330), "asburst": (314, 414),
        "asbehind": (380, 152), "asfirst": (338, 88), "asvanish": (300, 31),
        "asthrow": (508, 214), "assleeves": (528, 147), "ashome": (544, 80), "asround": (478, 34), "asquick": (558, 292), "asten": (540, 376)},
    "strokes": ["asthrough asvenom! asnumb! asspread! asblack", "aslong asthrow! assleeves! ashome! asround", "asthrough 404,246 asshadow", "aslong 454,244 asshadow", "asshadow! asbehind! asfirst! asvanish",
        "asshadow 434,284 asslip! asagain", "asvenom asthick asburst", "asthrow asquick asten"],
    "thin": ["430,190 382,206 354,262 358,330 392,398 432,456!", "430,190 484,206 510,262 506,330 472,398 432,456!"],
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
SHAPES["gladiator"] = {
    "at": {"glduel": (294, 360), "glside": (242, 294), "glwall": (190, 228), "glanswer": (138, 162), "glspikes": (86, 96), "gltower": (34, 30),
        "glborn": (346, 294), "glquick": (398, 228), "glcuts": (450, 162), "glapplause": (502, 96), "glboth": (554, 30),
        "glheal": (212, 134), "glring": (256, 60), "glfeet": (376, 134), "glblood": (332, 60),
        "glthird": (142, 404), "glthumb": (48, 290), "glshow": (446, 404), "glencore": (540, 290)},
    "strokes": ["glduel! glside! glwall! glanswer! glspikes! gltower", "glduel! glborn! glquick! glcuts! glapplause! glboth", "glwall 196,180 glheal 224,90 glring", "glquick 392,180 glfeet 364,90 glblood",
        "glduel! 262,402 200,424 glthird 84,362 glthumb", "glduel! 326,402 388,424 glshow 504,362 glencore"],
    "thin": ["190,228 238,266 294,278 350,266 398,228", ring(294, 158, 34)] + leaves(_wl) + leaves(flip(_wl)),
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
    "taken": ["clpush", "clember", "clhot", "clchain"],
}
