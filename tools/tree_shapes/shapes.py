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
        "ncmore": (160, 156), "nckeen": (93, 172), "ncshards": (26, 124), "ncopen": (56, 57),
        "ncwall": (152, 238), "ncdouble": (184, 308),
        "ncgiant": (294, 184), "ncheavy": (256, 258), "nctake": (250, 332), "ncfeed": (294, 405),
        "ncstun": (332, 258), "nccorpse": (338, 332),
        "ncsoul": (428, 156), "nclong": (495, 172), "ncdrain": (562, 124), "nclast": (532, 57),
        "nchook": (436, 238), "nccool": (404, 308)},
    "strokes": ["ncopen ncshards nckeen ncmore ncswap 266,160 ncgiant", "nclast ncdrain nclong ncsoul nclonger 322,160 ncgiant", "ncmore ncwall ncdouble",
        "ncgiant! 286,212 ncheavy nctake 256,378 ncfeed", "ncgiant! 302,212 ncstun nccorpse", "ncsoul nchook nccool"],
    "thin": ["56,57! 74,104 116,130 168,122 228,94 294,84 360,94 420,122 472,130 514,104 532,57!",
        "184,192! 222,210 236,236 214,262 188,246 184,192!", flip("184,192! 222,210 236,236 214,262 188,246 184,192!"), "338,332 332,378 294,405"],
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
        "sstwice": (330, 103), "sswall": (412, 81), "ssstorm": (500, 57),
        "sssixth": (386, 231), "ssfar": (464, 231), "ssheart": (540, 231),
        "ssfrost": (330, 359), "ssbolt": (412, 381), "sscurse": (500, 405),
        "ssboth": on(_x, _y, 166, 138), "ssring": on(_x, _y, 174, 166), "sswide": on(_x, _y, 166, -138), "ssfull": on(_x, _y, 174, -166),
        "ssfast": (398, 302), "sscold": (480, 316)},
    "strokes": ["ssjump " + "214,150" + " ssload! " + " ".join(hard(ring(_x, _y, _r, 56, 4, 6))) + " ssaim! " + " ".join(hard(ring(_x, _y, _r, -4, -56, 6))) + " ssseven " + "214,312" + " ssflame",
        "ssjump! 180,143! sstwice! sswall! ssstorm", "ssaim! sssixth! ssfar! ssheart", "ssflame! 180,319! ssfrost! ssbolt! sscurse",
        "ssjump ssboth ssring", "ssflame sswide ssfull", "ssaim ssfast sscold"],
    "thin": [ring(_x, _y, _r, 120, 160, 4), ring(_x, _y, _r, -120, -160, 4), ring(*on(_x, _y, _r, 180), 26), ring(_x, _y, 22), _rim(134, 24)],
    "taken": ["ssload", "ssjump", "ssaim", "sssixth"],
}

# THREE WEAPONS IN THEIR RACK: axe, greatsword, hammer; the rail over them carries the last three, the one under them what every weapon has. Each weapon has two ways up from
# its first talent: the two sides of a shaft, the two edges of the blade
_up = hard("112,96! 120,82 150,75 198,72")[:-1] + ["198,72!", "294,64!", "390,72!", "440,76!", "476,82!"]
_low = ["98,386!"] + hard("98,386! 118,391 190,391")[1:-1] + ["190,391!", "294,391!", "396,391!"] + hard("396,391 464,391 484,386!")[1:]
SHAPES["warrior"] = {
    "at": {"rend": (98, 336), "twinaxes": (32, 296), "redmist": (112, 240), "bulwark": (34, 168), "headlong": (112, 124),
        "sweepingcut": (294, 308), "gswhirlwind": (197, 296), "bigskewer": (391, 296), "drilledleap": (263, 236), "secondwind": (325, 170), "footwork": (294, 104),
        "heavyhead": (484, 336), "tremors": (551, 296), "bulldozer": (468, 240), "thickskin": (550, 126), "wideswing": (476, 126),
        "honededge": (190, 214), "giantslayer": (396, 216), "rollthrust": (190, 362), "resolute": (396, 362),
        "executioner": (198, 32), "mastertop": (294, 30), "unbreakable": (390, 32),
        "battleaxe": (98, 386), "greatsword": (294, 391), "warhammer": (484, 386)},
    "weapons": ["battleaxe", "greatsword", "warhammer"], "buttons": [98, 294, 484],
    "slim": ["honededge", "giantslayer", "rollthrust", "resolute", "executioner", "mastertop", "unbreakable"],
    "strokes": ["battleaxe! rend! 112,308! redmist! headlong", "greatsword! sweepingcut!", "warhammer! heavyhead!", "rend twinaxes",
        "rend! 80,308! 80,234! 54,254! bulwark 54,82! 84,106 headlong", "redmist honededge drilledleap", "secondwind giantslayer bulldozer",
        "gswhirlwind sweepingcut bigskewer", "sweepingcut! 263,304! drilledleap! 263,100! 294,64! footwork!", "sweepingcut! 325,304! secondwind! 325,100! 294,64! footwork!",
        "heavyhead! 468,308! bulldozer! 468,172! 402,172! 402,82! 476,82! wideswing!", "heavyhead! 502,308! 502,172! 550,172! thickskin! 550,82! 476,82! wideswing!", "heavyhead tremors"]
        + rail(_up, {"headlong": ["112,96!"], "footwork": ["294,64!"], "wideswing": ["476,82!"]}, {"executioner": "198,72", "mastertop": "294,64", "unbreakable": "390,72"})
        + rail(_low, {"battleaxe": ["98,386!"], "greatsword": ["294,391!"], "warhammer": ["484,386!"]}, {"rollthrust": "190,391"})
        + rail(_low, {"rend": ["98,386!"], "sweepingcut": ["294,391!"], "heavyhead": ["484,386!"], "rollthrust": ["190,391!"]}, {"resolute": "396,391"}),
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


def spikes(c, r=33, tip=44, n=8, turn=22.5, half=9.0):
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


def dagger(base, way, guard_at, ts, tip=52, half=30, bar=32):
    """a dagger that starts at the talent `base` and goes the way `way` (degrees): its guard `guard_at` dots out, three talents along the blade's middle at `ts`, its point `tip`
    beyond the last: ([the three places], [the two edges, the guard])"""
    ux, uy = math.cos(math.radians(way)), -math.sin(math.radians(way))
    at = lambda t, q=0: (base[0] + ux * t - uy * q, base[1] + uy * t + ux * q)
    p = lambda t, q, c="": "%.1f,%.1f%s" % (at(t, q) + (c,))
    edges = [" ".join([p(guard_at, half * 0.8 * k, "!"), p(ts[0], half * k), p(ts[1], half * 0.97 * k), p(ts[2], half * 0.6 * k), p(ts[2] + tip, 0, "!")]) for k in (1, -1)]
    return [tuple(round(v) for v in at(t)) for t in ts], edges + [p(guard_at, -bar, "!") + " " + p(guard_at, bar, "!")]


# A MASK, three daggers fanned out behind it; a stripe runs from each eye to the jaw
_cx = 352
_at = {"asshadow": (_cx, 229), "asthrough": (_cx - 70, 234), "aslong": (_cx + 70, 234), "asvenom": (_cx - 103, 300), "asthrow": (_cx + 103, 300), "asthick": (_cx - 80, 368), "asquick": (_cx + 80, 368),
    "asburst": (_cx - 36, 300), "asten": (_cx + 36, 300), "asslip": (_cx, 366), "asagain": (_cx, 432)}
_cut = ["%d,368 %d,424 %d,462!" % (_cx - 80, _cx - 50, _cx), "%d,368 %d,424 %d,462!" % (_cx + 80, _cx + 50, _cx)]
for _ids, _base, _way, _g, _ts, _tip in ((("asnumb", "asspread", "asblack"), "asvenom", 205, 36, (75, 148, 221), 52), (("asbehind", "asfirst", "asvanish"), "asshadow", 140.5, 68, (98, 184, 270), 50),
        (("assleeves", "ashome", "asround"), "asthrow", 65.4, 37, (79.5, 152.5, 226), 40)):
    _three, _lines = dagger(_at[_base], _way, _g, _ts, _tip)
    _at.update(zip(_ids, _three)); _cut += _lines
SHAPES["assassin"] = {
    "at": _at,
    "strokes": ["asshadow asthrough asvenom asthick", "asshadow aslong asthrow asquick", "asvenom! asnumb! asspread! asblack", "asthrow! assleeves! ashome! asround", "asshadow! asbehind! asfirst! asvanish",
        "asshadow! asslip! asagain", "asthick %d,344 asburst" % (_cx - 46), "asquick %d,344 asten" % (_cx + 46)],
    "cut": _cut, "thin": [],
    "taken": ["asthrough", "asvenom", "asnumb", "asshadow"],
}


def sparks(c, a, r=36):
    """what a burning fuse throws off, on the side `a` its end points to: a few strokes, no two alike"""
    return ["%g,%g! %g,%g!" % (on(c[0], c[1], r, a + d) + on(c[0], c[1], r + l, a + d + 3)) for d, l in ((-62, 9), (-30, 15), (4, 10), (34, 17), (66, 8))]


# A POWDER BARREL and three fuses that curl up and away from it
SHAPES["cannoneer"] = {
    "at": {"cnkick": (228, 262), "cnfour": (360, 262), "cnbutt": (294, 250), "cnbigger": (160, 250), "cngrape": (428, 250),
        "cnshort": (138, 330), "cnleave": (160, 416), "cnfirm": (294, 340), "cnbell": (294, 424), "cnchainshot": (450, 330), "cnbring": (428, 416),
        "cnchain": (134, 180), "cnnails": (60, 156), "cntrip": (52, 74),
        "cnwide": (262, 183), "cnbelly": (328, 123), "cnland": (270, 57),
        "cnhot": (452, 178), "cnlong": (416, 104), "cnbroad": (500, 60)},
    "strokes": ["cnbigger cnkick cnbutt cnfour cngrape", "cnbigger cnshort cnleave", "cnbutt! cnfirm! cnbell", "cngrape cnchainshot cnbring",
        "cnbigger cnchain 100,136 cnnails 26,120 cntrip", "cnbutt cnwide 272,146 cnbelly 338,84 cnland", "cngrape cnhot 440,136 cnlong 430,62 cnbroad"],
    "thin": ["160,250 176,224 294,210 412,224 428,250", "160,416 220,440 294,448 368,440 428,416", "140,300 210,314 294,318 378,314 448,300", "140,366 210,382 294,386 378,382 448,366"]
        + sparks((52, 74), 100) + sparks((270, 57), 170) + sparks((500, 60), 10),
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
_wl = "294,360 262,390 200,411 142,391 86,350 50,278"
_sh = (294, 154, 92)
SHAPES["gladiator"] = {
    "at": {"glduel": (294, 360), "glside": (242, 294), "glwall": (190, 228), "glanswer": (138, 162), "glspikes": (86, 96), "gltower": (34, 30),
        "glborn": (346, 294), "glquick": (398, 228), "glcuts": (450, 162), "glapplause": (502, 96), "glboth": (554, 30),
        "glheal": (204, 138), "glring": (257, 70), "glfeet": (384, 138), "glblood": (331, 70),
        "glthird": (142, 391), "glthumb": (50, 278), "glshow": (446, 391), "glencore": (538, 278)},
    "strokes": ["glduel! glside! glwall! glanswer! glspikes! gltower", "glduel! glborn! glquick! glcuts! glapplause! glboth",
        "glwall! " + " ".join(hard(ring(*_sh, 208, 178, 4))) + " glheal! " + " ".join(hard(ring(*_sh, 157, 123, 4))) + " glring!", "glquick! " + " ".join(hard(ring(*_sh, -28, 2, 4))) + " glfeet! " + " ".join(hard(ring(*_sh, 23, 57, 4))) + " glblood!",
        "glduel! 262,390 200,411 glthird 84,350 glthumb", "glduel! 326,390 388,411 glshow 504,350 glencore"],
    "thin": [ring(*_sh, 110, 70, 6), ring(*_sh, 216, 324, 12), ring(294, 154, 62), ring(294, 154, 26), guard((262, 319), 128, 30, -8), guard((326, 319), 52, 30, 8)] + leaves(_wl) + leaves(flip(_wl)),
    "taken": ["glside", "glwall", "glborn", "glquick"],
}

# HER FLAIL: a haft, three chains, three spiked heads
_at = {"clpush": (228, 100), "clchain": (190, 168), "clcold": (296, 146), "clember": (226, 34), "clstatic": (222, 236),
    "clhot": (330, 36), "clblaze": (434, 60), "clashes": (524, 134),
    "clnumb": (376, 158), "clthick": (444, 212), "clshatter": (498, 294),
    "clquick": (304, 254), "clanswer": (350, 330), "clthree": (358, 404),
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
_at = {"steadyaim": (36, 231), "quickdraw": (112, 231), "longshot": (188, 231), "lightstep": (274, 231), "huntersmark": (406, 231), "piercing": (474, 231), "farsight": (552, 231),
    "fleet": (262, 28), "rolltumble": (328, 30), "keeneye": (262, 434), "widetraps": (424, 150), "splitshot": (424, 312), "snare": (400, 74), "snipe": (400, 388), "minefield": (494, 156), "hail": (494, 306),
    "windrunner": (196, 160), "wildcompanion": (268, 162), "rally": (340, 162), "evasive": (262, 95), "countershot": (328, 96),
    "venom": (246, 310), "huntcompanion": (316, 320), "bigbarrage": (156, 302)}
SHAPES["ranger"] = {
    "at": _at,
    "strokes": ["steadyaim! quickdraw! longshot! lightstep! huntersmark! piercing! farsight", "fleet! steadyaim! keeneye", "huntersmark widetraps snare", "huntersmark splitshot snipe", "widetraps! minefield! farsight", "splitshot! hail! farsight",
        "fleet rolltumble", "fleet 222,88 windrunner 160,214 quickdraw", "keeneye 266,370 venom 214,268 156,262 quickdraw", "quickdraw bigbarrage", "windrunner wildcompanion rally", "windrunner evasive countershot", "venom huntcompanion"],
    "thin": ["400,74 368,42 328,30", "400,388 342,424 262,434", "246,10 262,14 336,14 404,54 442,140 418,231 442,322 404,408 336,448 262,450 246,452", "88,231! 70,209!", "80,231! 62,209!", "88,231! 70,253!", "80,231! 62,253!"],
    "slim": ["widetraps-minefield", "splitshot-hail", "fleet-windrunner", "windrunner-quickdraw", "keeneye-venom", "venom-quickdraw", "bigbarrage", "wildcompanion", "rally", "evasive", "countershot", "huntcompanion"],
    "taken": ["steadyaim", "quickdraw", "longshot", "lightstep"],
}

# ONE STAFF upright: its shaft three lines side by side, its head two arms round the crystal; fire licks up out of it, lightning jumps, frost grows straight
_at = {"root": (294, 436), "kindling": (294, 342), "searing": (294, 268), "aura": (294, 198), "ball": (360, 296),
    "charged": (212, 322), "forking": (200, 250), "beam": (140, 344), "bigprism": (128, 270), "bittercold": (430, 322), "deepfreeze": (430, 252), "spear": (502, 344),
    "flamewarp": (262, 131), "fuel": (332, 104), "inferno": (262, 62), "lasting": (338, 31),
    "stormwarp": (188, 176), "overload": (114, 138), "stormcaller": (56, 72), "rollblink": (114, 204),
    "frostwarp": (398, 170), "rime": (468, 122), "shatter": (538, 58), "iceshell": (498, 198), "wardingwarp": (556, 266)}
SHAPES["mage"] = {
    "at": _at,
    "strokes": ["root! kindling! searing! aura", "root! 266,428! 266,372! 246,360! 254,348! charged! 190,292! 208,284! forking! 218,222! 236,228! aura!", "root! 322,428! 322,378! 398,360! bittercold! deepfreeze! 388,216! aura!",
        "kindling 322,316 ball", "charged! 184,318! 172,338! beam", "forking! 172,250! 160,272! bigprism", "bittercold! spear",
        "aura 262,168 flamewarp 298,92 fuel 312,72 inferno 300,40 lasting", "aura! 246,200! 238,170! stormwarp! 154,172! 146,144! overload! 90,102! 78,110! stormcaller! 106,60! 120,76! 172,30! 188,46! 250,10! 306,12! lasting!", "stormwarp! 152,182! 146,202! rollblink!",
        "aura! frostwarp! rime! shatter! 470,74! 384,60! lasting!", "frostwarp! iceshell! wardingwarp!"],
    "slim": ["beam", "bigprism", "ball", "spear", "lasting-stormcaller", "lasting-shatter"],
    "thin": ["266,372! 266,250!", "322,378! 322,250!"], "taken": ["kindling", "searing", "aura", "flamewarp"],
}

# A GEAR: six teeth, cut by the ring's own line, six spokes to its hub
_g = (294, 231)
_p = lambda a, r=182: on(_g[0], _g[1], r, a)
_at = {"bombsaway": _p(180), "clustervials": _p(150), "tar": _p(120), "madmixture": _p(90), "alchemy": _p(60), "thebigone": _p(30), "growthserum": _p(0), "overdrive": _p(-30), "prospector": _p(-60), "markii": _p(-90),
    "shrapnel": _p(-120), "lightningrod": _p(-150), "fortune": (181, 231), "cointoss": (247, 231), "contraptions": (206, 164), "teslafence": (274, 158), "gunarm": (212, 304), "smokescreen": (404, 231), "bodyguard": (376, 300),
    "rollbomb": (44, 197), "bigcluster": (44, 265)}
def _cog(i):
    # (from talent to talent round the ring: every other way is a tooth)
    a = 180 - 30 * i
    if i % 2 == 0:
        return " ".join("%g,%g!" % on(_g[0], _g[1], r, a - d) for r, d in ((184, 8.6), (217, 9.6), (217, 20.4), (184, 21.4)))
    return " ".join(hard(ring(_g[0], _g[1], 182, a - 5, a - 25, 4)))
_ring = ["bombsaway", "clustervials", "tar", "madmixture", "alchemy", "thebigone", "growthserum", "overdrive", "prospector", "markii", "shrapnel", "lightningrod", "bombsaway"]
_hub = (306, 231)
SHAPES["tinkerer"] = {
    "at": _at,
    "strokes": [a + "! " + _cog(i) + " " + b + "!" for i, (a, b) in enumerate(zip(_ring, _ring[1:]))]
        + ["bombsaway! fortune! cointoss", "clustervials! contraptions! teslafence", "lightningrod! gunarm!", "growthserum! smokescreen", "overdrive! bodyguard", "bombsaway! rollbomb", "bombsaway! bigcluster"],
    "thin": [ring(_hub[0], _hub[1], 26), "247,231! 280,231!", "274,158! 294,208!", "212,304! 288,250!", "376,300! 324,250!", "404,231! 332,231!", "385,73! 318,208!"],
    "taken": ["bombsaway", "clustervials", "tar", "contraptions"],
}

# A WRAPPED FIST COMING AT YOU: the way JUMP is the fist, its four knuckles, the fold of the fingers, the thumb; PUNCH and KICK are its wraps, flying off
_l = {"vlauncher": (38, 57), "vknockdown": (108, 57), "vguardup": (36, 124), "vviperjab": (130, 123), "vpoisonstance": (60, 191), "vstiffjab": (130, 226), "vquickhands": (54, 282), "vheavyhands": (140, 312), "vflurry": (40, 362), "vuppercut": (112, 402)}
_twin = dict(zip(_l, ["vthunderknee", "vaftershock", "vwallslam", "vlonglegs", "vlightningstance", "vswitchkick", "bigkicks", "vcannonkick", "vjumpknee", "vleapkick"]))
_at = dict(_l); _at.update({_twin[i]: (W - x, y) for i, (x, y) in _l.items()})
_at.update({"vfullset": (294, 64), "vhangtime": (294, 156), "vfirestance": (294, 240), "vfirestarter": (196, 232), "vstoke": (392, 232), "vlightfeet": (402, 384), "vmomentum": (288, 316), "rollshoulder": (302, 384)})
_ls = ["vlauncher! vknockdown 190,24 vfullset", "vknockdown vviperjab 166,160 173,194 163,217 vstiffjab", "vknockdown vguardup 18,170 48,226 vstiffjab", "vviperjab! vpoisonstance! vguardup",
    "vstiffjab 88,258 vquickhands", "vstiffjab 142,270 vheavyhands", "vstiffjab! 96,296 vflurry", "vstiffjab! 104,310 100,360 vuppercut"]
def _other(t):
    return " ".join((_twin[p.rstrip("!")] + ("!" if p.endswith("!") else "")) if p.rstrip("!") in _twin else (p if "," not in p else flip(p)) for p in t.split())
_top = "184,196 176,150 196,122 226,128 238,150! 244,120 262,108 278,114!"
SHAPES["brawler"] = {
    "at": _at,
    "strokes": _ls + [_other(t) for t in _ls] + ["vfullset! vhangtime!", "vfirestarter " + _top + " vhangtime!", "vhangtime! " + " ".join(flip(_top).split()[::-1]) + " vstoke", "vfirestarter 182,300 184,372 206,412! 250,420 340,420 386,414! vlightfeet!", "vlightfeet! 408,356 410,288 vstoke",
        "vfirestarter vfirestance vstoke", "vlightfeet! 408,356 410,288! 350,296 vmomentum", "vlightfeet! 406,362! 350,372 rollshoulder"],
    "cut": ["288,316 248,324 232,352 250,382 302,384"], "cut_slim": ["240,150! 240,322!", "348,150! 348,294!"], "thin": [],
    "taken": ["vlightfeet", "vfirestarter", "vhangtime", "vfullset"],
}


# WHERE A BRANCH'S TITLE STANDS: beyond the talent one reaches last on it, always the same way off (lay.py TITLE), centred on its plate: {branch: (that talent, over it, under it, or beside it)}.
# Beside it only where a branch runs out to a side and the page has room there. "foot": the branch is a figure of two halves (the laurel): one title for both, under its middle talent and
# under the lowest point of the figure.
for _c, _t in {
    "ranger": {"wind": ("rally", "down"), "eye": ("huntcompanion", "down"), "shaft": ("farsight", "down"), "traps": ("snare", "up"), "arrows": ("snipe", "down")},
    "mage": {"fire": ("inferno", "left"), "lightning": ("stormcaller", "up"), "frost": ("shatter", "up"), "aura": ("lasting", "right")},
    "tinkerer": {"vials": ("thebigone", "right"), "golem": ("overdrive", "right")},
    "brawler": {"punch": ("vlauncher", "up"), "jump": ("vfullset", "up"), "kick": ("vthunderknee", "up")},
    "demon": {"beast": ("dmsouls", "down"), "damnation": ("dmearth", "down"), "bonfire": ("dmunquench", "down")},
    "necromancer": {"bones": ("ncopen", "up"), "flesh": ("ncfeed", "down"), "souls": ("nclast", "up")},
    "assassin": {"venom": ("asblack", "down"), "shadow": ("asvanish", "up"), "knives": ("asround", "up")},
    "cannoneer": {"powder": ("cntrip", "up"), "iron": ("cnland", "up"), "shot": ("cnbroad", "up")},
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
