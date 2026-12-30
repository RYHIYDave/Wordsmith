"""The twelve shapes: where each talent stands and how the roads run (lay.py reads them; dots of a ground of 588 by 462, stretched to the window the page gets, tree_shapes.gd).
THE PLACES ARE THE ONES HE SAID YES TO (26 Dec 2026), moved only where a road was too short for a whole arrow (“Spread out the talent points enough so I can see all the arrows showing the
possible branch connections to the next available nodes”), and in the window of the inventory (“It’s still gotta fit in the inventory window dude”).
"starts": where the word START stands beside each talent the tree begins at; its arrow runs from it to the plate."""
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
    "at": {"ncswap": (232, 130), "nclonger": (356, 130),
        "ncmore": (158, 158), "nckeen": (90, 177), "ncshards": (26, 124), "ncopen": (56, 57),
        "ncwall": (152, 238), "ncdouble": (184, 308),
        "ncgiant": (294, 184), "ncheavy": (256, 258), "nctake": (250, 332), "ncfeed": (294, 405),
        "ncstun": (332, 258), "nccorpse": (338, 332),
        "ncsoul": (430, 158), "nclong": (498, 177), "ncdrain": (562, 124), "nclast": (532, 57),
        "nchook": (436, 238), "nccool": (404, 308)},
    "strokes": ["ncopen ncshards nckeen ncmore ncswap ncgiant", "nclast ncdrain nclong ncsoul nclonger ncgiant", "ncmore ncwall ncdouble",
        "ncgiant ncheavy nctake ncfeed", "ncgiant ncstun nccorpse", "ncsoul nchook nccool"],
    "thin": ["56,57! 74,104 116,130 168,122 228,94 294,84 360,94 420,122 472,130 514,104 532,57!",
        "184,192! 222,210 236,236 214,262 188,246 184,192!", flip("184,192! 222,210 236,236 214,262 188,246 184,192!"), "338,332 332,378 294,405"],
    "starts": {"ncswap": (232, 62), "nclonger": (356, 62)}, "taken": ["ncswap", "ncmore", "nckeen", "ncgiant"],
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
        "ssfast": (412, 298), "sscold": (490, 314)},
    "strokes": ["ssjump! ssload! ssaim! ssseven! ssflame!",
        "ssjump! 206,104 264,98 sstwice! sswall! ssstorm", "ssaim! sssixth! ssfar! ssheart", "ssflame! 206,358 264,364 ssfrost! ssbolt! sscurse",
        "ssjump ssboth ssring", "ssflame sswide ssfull", "ssaim ssfast sscold"],
    "thin": [ring(_x, _y, _r, 120, 160, 4), ring(_x, _y, _r, -120, -160, 4), ring(*on(_x, _y, _r, 180), 26), ring(_x, _y, 22), _rim(134, 24)],
    "starts": {"ssload": (347, 154), "ssseven": (347, 308)}, "taken": ["ssload", "ssjump", "ssaim", "sssixth"],
}

# THREE WEAPONS SIDE BY SIDE: axe, greatsword, hammer; the rail over them carries the last three. Each weapon has two ways up from its first talent.
# A ROAD FROM ONE WEAPON'S OWN TALENT TO WHAT EVERY WEAPON HAS is on the page only while he holds that weapon: nobody can walk it with another in his hands, and drawn all together they
# lay over each other.
_tops = {"executioner": 198, "mastertop": 294, "unbreakable": 390}
def _rail(e, x):
    return [("%s! %d,82! %s,82! %s!" % (e, x, v, i)) if v != x else "%s! %s!" % (e, i) for i, v in _tops.items()]
SHAPES["warrior"] = {
    "at": {"rend": (98, 336), "twinaxes": (28, 300), "redmist": (116, 236), "bulwark": (34, 178), "headlong": (108, 126),
        "sweepingcut": (294, 312), "gswhirlwind": (208, 296), "bigskewer": (380, 296), "drilledleap": (258, 232), "secondwind": (330, 178), "footwork": (294, 118),
        "heavyhead": (484, 336), "tremors": (556, 300), "bulldozer": (468, 236), "thickskin": (552, 136), "wideswing": (476, 126),
        "honededge": (188, 206), "giantslayer": (398, 206), "rollthrust": (346, 378), "resolute": (424, 382), "executioner": (198, 28), "mastertop": (294, 28), "unbreakable": (390, 28),
        "battleaxe": (98, 440), "greatsword": (294, 440), "warhammer": (484, 440)},
    "weapons": ["battleaxe", "greatsword", "warhammer"], "buttons": [98, 294, 484],
    "strokes": ["battleaxe! rend! redmist! headlong!", "greatsword! sweepingcut!", "warhammer! heavyhead!", "rend! twinaxes!", "rend! bulwark! headlong!", "redmist! honededge! drilledleap!", "secondwind! giantslayer! bulldozer!",
        "gswhirlwind! sweepingcut! bigskewer!", "sweepingcut! drilledleap! footwork!", "sweepingcut! secondwind! footwork!", "heavyhead! bulldozer! wideswing!", "heavyhead! thickskin! wideswing!", "heavyhead! tremors!"]
        + _rail("headlong", 108) + _rail("footwork", 294) + _rail("wideswing", 476)
        + ["battleaxe! 146,411! 310,411! rollthrust!", "greatsword! rollthrust!", "warhammer! 440,413! 380,413! rollthrust!", "rollthrust! resolute!",
            "rend! 136,350! 304,350! 326,340! 392,340! resolute!", "sweepingcut! 326,340! 392,340! resolute!", "heavyhead! resolute!"],
    "thin": ["108,98! 54,96 14,126! 2,170 4,216 12,254! 44,246 80,258!", "82,362! 82,416!", "114,362! 114,416!", "294,74! 230,150! 230,262!", "294,74! 362,150! 362,262!",
        "440,96! 584,96! 584,170! 440,170! 440,96!", "468,362! 468,416!", "500,362! 500,416!"],
    "starts": {"rend": (44, 378), "sweepingcut": (232, 352), "heavyhead": (540, 378)},
    "start_with": {"rollthrust": {"axe": (386, 414), "gsword": (386, 414), "hammer": (278, 388)}},
    "taken": ["greatsword", "sweepingcut", "drilledleap", "secondwind", "footwork"],
}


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
_at = {"asshadow": (_cx, 229), "asthrough": (_cx - 76, 234), "aslong": (_cx + 76, 234), "asvenom": (_cx - 108, 302), "asthrow": (_cx + 108, 302), "asthick": (_cx - 80, 368), "asquick": (_cx + 80, 368),
    "asburst": (_cx - 36, 300), "asten": (_cx + 36, 300), "asslip": (_cx, 366), "asagain": (_cx, 432)}
_cut = ["%d,368 %d,424 %d,462!" % (_cx - 80, _cx - 50, _cx), "%d,368 %d,424 %d,462!" % (_cx + 80, _cx + 50, _cx)]
for _ids, _base, _way, _g, _ts, _tip in ((("asnumb", "asspread", "asblack"), "asvenom", 205, 36, (75, 148, 224), 50), (("asbehind", "asfirst", "asvanish"), "asshadow", 140.5, 68, (98, 184, 270), 50),
        (("assleeves", "ashome", "asround"), "asthrow", 65.4, 37, (79.5, 152.5, 226), 40)):
    _three, _lines = dagger(_at[_base], _way, _g, _ts, _tip)
    _at.update(zip(_ids, _three)); _cut += _lines
SHAPES["assassin"] = {
    "at": _at,
    "strokes": ["asshadow asthrough asvenom asthick", "asshadow aslong asthrow asquick", "asvenom! asnumb! asspread! asblack", "asthrow! assleeves! ashome! asround", "asshadow! asbehind! asfirst! asvanish",
        "asshadow! asslip! asagain", "asthick! asburst!", "asquick! asten!"],
    "thin": _cut, "starts": {"asthrough": (184, 234), "aslong": (428, 166)},
    "taken": ["asthrough", "asvenom", "asnumb", "asshadow"],
}


def sparks(c, a, r=36):
    """what a burning fuse throws off, on the side `a` its end points to: a few strokes, no two alike"""
    return ["%g,%g! %g,%g!" % (on(c[0], c[1], r, a + d) + on(c[0], c[1], r + l, a + d + 3)) for d, l in ((-62, 9), (-30, 15), (4, 10), (34, 17), (66, 8))]


# A POWDER BARREL and three fuses that curl up and away from it
SHAPES["cannoneer"] = {
    "at": {"cnfour": (218, 262), "cnboot": (190, 184), "cnkick": (370, 262), "cnbutt": (294, 248), "cnbigger": (142, 250), "cngrape": (446, 250),
        "cnshort": (122, 332), "cnleave": (142, 416), "cnfirm": (294, 340), "cnbell": (294, 424), "cnchainshot": (466, 332), "cnbring": (446, 416),
        "cnchain": (122, 174), "cnnails": (50, 150), "cntrip": (46, 72),
        "cnwide": (262, 183), "cnbelly": (328, 123), "cnland": (270, 57),
        "cnhot": (466, 174), "cnlong": (416, 104), "cnbroad": (500, 60)},
    "strokes": ["cnbigger cnfour cnbutt cnkick cngrape", "cnbigger cnshort cnleave", "cnfour! cnboot!", "cnbutt! cnfirm! cnbell", "cngrape cnchainshot cnbring",
        "cnbigger cnchain cnnails cntrip", "cnbutt cnwide cnbelly cnland", "cngrape cnhot cnlong cnbroad"],
    "thin": ["142,250 160,222 294,206 428,222 446,250", "142,416 206,440 294,450 382,440 446,416", "124,296 200,310 294,314 388,310 464,296", "124,368 200,384 294,388 388,384 464,368"]
        + sparks((46, 72), 100) + sparks((270, 57), 170) + sparks((500, 60), 10),
    "starts": {"cnfour": (218, 330), "cnkick": (370, 330)}, "taken": ["cnfour", "cnbigger", "cnchain", "cnnails"],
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
        "glwall glheal glring", "glquick glfeet glblood",
        "glduel! 250,396 glthird 84,350 glthumb", "glduel! 338,396 glshow 504,350 glencore"],
    "thin": [ring(*_sh, 110, 70, 6), ring(*_sh, 216, 324, 12), ring(294, 154, 62), ring(294, 154, 26), guard((262, 319), 128, 30, -8), guard((326, 319), 52, 30, 8)] + leaves(_wl) + leaves(flip(_wl)),
    "starts": {"glside": (152, 306), "glborn": (436, 306)}, "taken": ["glside", "glwall", "glborn", "glquick"],
}

# HER FLAIL: a haft, three chains, three spiked heads
_at = {"clpush": (228, 104), "clchain": (186, 172), "clcold": (300, 148), "clember": (226, 34), "clstatic": (222, 242),
    "clhot": (330, 36), "clblaze": (434, 60), "clashes": (524, 134),
    "clnumb": (376, 158), "clthick": (444, 212), "clshatter": (498, 294),
    "clquick": (304, 254), "clanswer": (350, 330), "clthree": (358, 404),
    "clwarm": (146, 52), "clmartyr": (68, 100), "clwalk": (372, 234), "cldeep": (426, 368), "clwaves": (150, 314), "clcircle": (70, 400)}
SHAPES["cleric"] = {
    "at": _at,
    "strokes": ["clpush! clember!", "clember clhot clblaze clashes", "clpush! clcold!", "clcold clnumb clthick clshatter", "clchain! clcold!", "clchain! clstatic!", "clstatic clquick clanswer clthree", "clember clwarm clmartyr",
        "clstatic! clwaves! clcircle", "clcold clwalk cldeep"],
    "thin": spikes(_at["clashes"]) + spikes(_at["clshatter"]) + spikes(_at["clthree"]) + ["206,216! 54,384!", "240,254! 90,418!"],
    "starts": {"clpush": (138, 112), "clchain": (96, 172)},
    "slim": ["clhot", "clblaze", "clnumb", "clthick", "clquick", "clanswer"],
    "taken": ["clpush", "clember", "clhot", "clchain"],
}

# HIS CLAW: three long bent talons out of the palm; the way of four is a talon's back, the short one its inner edge
def _talon(x): return {0: (x, 102), 1: (x - 70, 154), 2: (x - 106, 226), 3: (x - 34, 392), 4: (x + 2, 182), 5: (x - 22, 274)}
_a, _b, _c = _talon(150), _talon(326), _talon(502)
_b[0] = (326, 112)
SHAPES["demon"] = {
    "at": {"dmpursuit": (250, 52), "dmfeast": (402, 52), "bigmaw": (326, 28),
        "dmfours": _a[0], "dmlust": _a[1], "dmwave": _a[2], "dmsouls": _a[3], "dmpounce": _a[4], "dmdevour": _a[5],
        "dmfan": _b[0], "dmdrag": _b[1], "dmpyre": _b[2], "dmearth": _b[3], "dmtwice": (_b[4][0], 190), "dmrites": _b[5],
        "dmhide": _c[0], "dmdread": _c[1], "dmward": _c[2], "dmunquench": _c[3], "dmcloser": _c[4], "dmroar": _c[5]},
    "strokes": ["dmpursuit! dmfours! dmlust dmwave %d,316 dmsouls" % (150 - 98), "dmfours dmpounce dmdevour", "dmpursuit! dmfan! dmdrag dmpyre %d,316 dmearth" % (326 - 98), "dmfan dmtwice dmrites", "dmfeast! dmfan!", "dmfan! bigmaw!",
        "dmfeast! dmhide! dmdread dmward %d,316 dmunquench" % (502 - 98), "dmhide dmcloser dmroar"],
    "thin": ["%d,268 %d,330 %d,392" % (x - 22, x - 34, x - 34) for x in (150, 326, 502)],
    "starts": {"dmpursuit": (161, 34), "dmfeast": (491, 34)}, "taken": ["dmpursuit", "dmfours", "dmlust", "dmfan"],
}

# HIS BOW, fully drawn: the arrow the middle way, the string from tip to tip over its nock, the limbs TRAPS and ARROWS
_at = {"steadyaim": (36, 231), "quickdraw": (112, 231), "longshot": (188, 231), "lightstep": (274, 231), "huntersmark": (406, 231), "piercing": (474, 231), "farsight": (552, 231),
    "fleet": (260, 28), "rolltumble": (336, 28), "keeneye": (260, 434), "widetraps": (424, 150), "splitshot": (424, 312), "snare": (411, 72), "snipe": (411, 390), "minefield": (502, 156), "hail": (502, 306),
    "windrunner": (211, 160), "wildcompanion": (286, 162), "rally": (360, 162), "evasive": (286, 95), "countershot": (356, 95),
    "venom": (246, 310), "huntcompanion": (322, 318), "bigbarrage": (156, 302)}
SHAPES["ranger"] = {
    "at": _at,
    "strokes": ["steadyaim! quickdraw! longshot! lightstep! huntersmark! piercing! farsight", "fleet! steadyaim! keeneye!", "huntersmark widetraps snare", "huntersmark splitshot snipe", "widetraps! minefield! 504,197! farsight!", "splitshot! hail! 504,265! farsight!",
        "fleet rolltumble", "fleet! 246,86! windrunner! quickdraw!", "keeneye! venom! 214,272 164,256! quickdraw!", "quickdraw! bigbarrage!", "windrunner! wildcompanion! rally!", "windrunner! evasive! countershot!", "venom! huntcompanion!"],
    "thin": ["400,74 368,42 328,30", "400,388 342,424 262,434", "246,10 262,14 336,14 404,54 442,140 418,231 442,322 404,408 336,448 262,450 246,452", "88,231! 70,209!", "80,231! 62,209!", "88,231! 70,253!", "80,231! 62,253!"],
    "slim": ["widetraps-minefield", "splitshot-hail", "fleet-windrunner", "windrunner-quickdraw", "keeneye-venom", "venom-quickdraw", "bigbarrage", "wildcompanion", "rally", "evasive", "countershot", "huntcompanion"],
    "starts": {"fleet": (166, 28), "keeneye": (166, 434)}, "taken": ["steadyaim", "quickdraw", "longshot", "lightstep"],
}

# ONE STAFF upright: its shaft three lines side by side, its head two arms round the crystal; fire licks up out of it, lightning jumps, frost grows straight
_at = {"root": (294, 442), "kindling": (294, 354), "searing": (294, 268), "aura": (294, 184), "ball": (358, 296),
    "charged": (184, 352), "forking": (186, 262), "nova": (100, 370), "bigprism": (106, 290), "bittercold": (420, 358), "deepfreeze": (408, 262), "spear": (506, 374),
    "flamewarp": (212, 106), "fuel": (288, 106), "inferno": (360, 70), "lasting": (446, 60),
    "stormwarp": (186, 172), "overload": (118, 124), "stormcaller": (56, 66), "rollblink": (110, 204),
    "frostwarp": (390, 166), "rime": (470, 160), "shatter": (544, 122), "iceshell": (466, 236), "wardingwarp": (546, 246)}
SHAPES["mage"] = {
    "at": _at,
    "strokes": ["root! kindling! searing! aura!", "root! charged! forking! aura!", "root! bittercold! deepfreeze! aura!", "kindling! ball!", "charged! nova!", "forking! bigprism!", "bittercold! spear!",
        "aura! flamewarp! fuel! inferno! lasting!", "aura! stormwarp! overload! stormcaller! 126,46! 190,10! 408,10! lasting!", "stormwarp! rollblink!", "aura! frostwarp! rime! shatter! lasting!", "frostwarp! iceshell! wardingwarp!"],
    "thin": ["274,424! 274,216!", "314,424! 314,216!"],
    "starts": {"charged": (184, 412), "kindling": (357, 362), "bittercold": (420, 418)},
    "taken": ["kindling", "searing", "aura", "flamewarp"],
}

# A GEAR: six teeth, cut by the ring's own line, six spokes to its hub
_g = (302, 231)
_p = lambda a, r=182: on(_g[0], _g[1], r, a)
_at = {"bombsaway": _p(180), "clustervials": _p(150), "tar": _p(120), "madmixture": _p(90), "alchemy": _p(60), "thebigone": _p(30), "growthserum": _p(0), "overdrive": _p(-30), "prospector": _p(-60), "markii": _p(-90),
    "shrapnel": _p(-120), "lightningrod": _p(-150), "fortune": (198, 231), "cointoss": (274, 231), "contraptions": (216, 160), "teslafence": (290, 160), "gunarm": (220, 304), "smokescreen": (408, 231), "bodyguard": (388, 300),
    "rollbomb": (58, 168), "bigcluster": (58, 294)}
def _tooth(a):
    # (a tooth stands on the ring between two talents: up one side, along, down the other)
    return " ".join("%g,%g!" % on(_g[0], _g[1], 182 + r, a + d) for d, r in ((-9, 12), (-7, 34), (7, 34), (9, 12)))
_ring = ["bombsaway", "clustervials", "tar", "madmixture", "alchemy", "thebigone", "growthserum", "overdrive", "prospector", "markii", "shrapnel", "lightningrod", "bombsaway"]
_hub = (338, 231)
SHAPES["tinkerer"] = {
    "at": _at,
    "strokes": ["%s! %s %s!" % (a, " ".join("%g,%g" % on(_g[0], _g[1], 182, 180 - 30 * i - d) for d in (10, 20)), b) for i, (a, b) in enumerate(zip(_ring, _ring[1:]))]
        + ["bombsaway! fortune! cointoss", "clustervials! contraptions! teslafence", "lightningrod! gunarm!", "growthserum! smokescreen", "overdrive! bodyguard", "bombsaway! rollbomb", "bombsaway! bigcluster"],
    "thin": [_tooth(a) for a in (135, 75, 15, -45, -105)] + [ring(_hub[0], _hub[1], 26), ring(_hub[0], _hub[1], 10), "274,231! 312,231!", "290,160! 324,208!", "220,304! 314,244!", "388,300! 354,252!", "408,231! 364,231!", "393,73! 346,206!"],
    "starts": {"bombsaway": (33, 231)},
    "taken": ["bombsaway", "clustervials", "tar", "contraptions"],
}

# A WRAPPED FIST COMING AT YOU: the way JUMP is the fist, its four knuckles, the fold of the fingers, the thumb; PUNCH and KICK are its wraps, flying off
_l = {"vlauncher": (34, 60), "vknockdown": (110, 60), "vguardup": (24, 152), "vviperjab": (181, 150), "vpoisonstance": (104, 154), "vstiffjab": (104, 294), "vquickhands": (26, 338), "vheavyhands": (170, 344), "vflurry": (62, 412), "vuppercut": (134, 414)}
_twin = dict(zip(_l, ["vthunderknee", "vaftershock", "vwallslam", "vlonglegs", "vlightningstance", "vswitchkick", "bigkicks", "vcannonkick", "vjumpknee", "vleapkick"]))
_at = dict(_l); _at.update({_twin[i]: (W - x, y) for i, (x, y) in _l.items()})
_at.update({"vfullset": (294, 62), "vhangtime": (294, 156), "vfirestance": (294, 246), "vfirestarter": (220, 238), "vstoke": (368, 238), "vlightfeet": (352, 344), "vmomentum": (272, 322), "rollshoulder": (276, 390)})
_ls = ["vlauncher! vknockdown!", "vknockdown! vfullset!", "vknockdown! vviperjab! vstiffjab!", "vknockdown! vguardup! vstiffjab!", "vviperjab! vpoisonstance! vguardup!", "vstiffjab! vquickhands!", "vstiffjab! vheavyhands!", "vstiffjab! vflurry!", "vstiffjab! vuppercut!"]
def _other(t):
    return " ".join((_twin[p.rstrip("!")] + ("!" if p.endswith("!") else "")) if p.rstrip("!") in _twin else (p if "," not in p else flip(p)) for p in t.split())
_top = "216,190 219,140 235,114 252,122!"
SHAPES["brawler"] = {
    "at": _at,
    "strokes": _ls + [_other(t) for t in _ls] + ["vfullset! vhangtime!", "vfirestarter " + _top + " vhangtime!", "vhangtime! " + " ".join(flip(_top).split()[::-1]) + " vstoke", "vfirestarter 206,320 212,404 240,436 284,432 316,400 vlightfeet!", "vlightfeet! vstoke!",
        "vfirestarter! vfirestance! vstoke!", "vlightfeet! vmomentum!", "vlightfeet! rollshoulder!"],
    "thin": ["256,130! 252,200 252,300!", "332,130! 336,200 336,300!", "272,322 244,334 236,362 248,390 276,390"],
    "starts": {"vstiffjab": (104, 208), "vswitchkick": (484, 208), "vlightfeet": (374, 424)},
    "taken": ["vlightfeet", "vfirestarter", "vhangtime", "vfullset"],
}


# WHERE A BRANCH'S TITLE STANDS: beyond the talent one reaches last on it, always the same way off (lay.py TITLE), centred on its plate: {branch: (that talent, over it, under it, or beside it)}.
# Beside it only where a branch runs out to a side and the page has room there. "foot": the branch is a figure of two halves (the laurel): one title for both, under its middle talent and
# under the lowest point of the figure.
for _c, _t in {
    "ranger": {"wind": ("rally", "down"), "eye": ("huntcompanion", "down"), "shaft": ("farsight", "down"), "traps": ("snare", "up"), "arrows": ("snipe", "down")},
    "mage": {"fire": ("inferno", "up"), "lightning": ("stormcaller", "up"), "frost": ("shatter", "down"), "aura": ("lasting", "right")},
    "tinkerer": {"vials": ("thebigone", "right"), "golem": ("overdrive", "right")},
    "brawler": {"punch": ("vlauncher", "up"), "jump": ("vfullset", "up"), "kick": ("vthunderknee", "up")},
    "demon": {"beast": ("dmsouls", "down"), "damnation": ("dmearth", "down"), "bonfire": ("dmunquench", "down")},
    "necromancer": {"bones": ("ncopen", "up"), "flesh": ("ncfeed", "down"), "souls": ("nclast", "up")},
    "assassin": {"venom": ("asblack", "down"), "shadow": ("asvanish", "up"), "knives": ("asround", "left")},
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
