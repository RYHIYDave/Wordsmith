"""THE TALENT TREES SHAPED LIKE THEIR HEROES (godot/scripts/tree_shapes.gd): from the strokes in shapes.py to the lines the game draws
(godot/assets/menus/tree_shapes.json), and what must hold of them: every road of every tree drawn, long enough for a whole arrow, none crossing another, nothing over an arrow,
each talent its finger's room.
    python3 tools/tree_shapes/lay.py --trees=<trees.json of check_tree_shapes.gd --part=dump> [--see=<out.png>] [--only=warrior,mage] [--write=1]
A STROKE is a line of points "x,y"; talents by their id ("rend"), "root"; "!" behind one is a corner, else the line bends softly through it.
Two talents after each other in one stroke are joined by what lies between them.  All in dots of a ground of 588 by 462.
THE GROUND IS THE WINDOW OF THE INVENTORY, the right half of the screen, and no phone's is quite like another's: the PLACES stretch with it, plates, arrows and letters keep their size
(tree_shapes.gd). So every tree is held against each of GROUNDS."""
import json, math, sys, os
W, H = 588, 462
# the grounds it must hold on: his iPhone (a Pixel is the same at 0.96), the ground of today's page, and that of the page whose row of names is a third smaller
GROUNDS = {"iphone": (533, 453), "today": (588, 462), "later": (612, 500)}
# (the least ground a plate has its whole size on; on a tablet's, half as wide as a phone's, everything is that much smaller)
LEAST = GROUNDS["iphone"]
# a plate's size: a talent's, a big one's, the rim round one the tree begins at (tree_shapes.gd SMALL, GREAT, RIM)
SMALL, GREAT, RIM = 32, 38, 12
# between the rims of two joined plates at least so much free road; two that are not joined at least so far apart
FREE, APART = 28, 16
# an arrow's head: how long, half how wide, how far its tip stays from the plate it leads to (tree_shapes.gd HEAD, WING, SHORT)
HEAD, WING, SHORT = 12, 8, 3
# START's own arrow is at least so long
STUB = 22

def soft(pts):
    """[(x, y, corner)] -> dense points: a centripetal-ish curve through them, straight between two corners"""
    out = []
    n = len(pts)
    for i in range(n - 1):
        a, b = pts[i], pts[i + 1]
        if a[2] and b[2]:
            out.append((a[0], a[1])); continue
        d = math.hypot(b[0] - a[0], b[1] - a[1])
        def tan(j, seg):
            p = pts[j]
            if p[2] or j == 0 or j == n - 1:
                return None
            q, r = pts[j - 1], pts[j + 1]
            dq = math.hypot(p[0] - q[0], p[1] - q[1]) or 1; dr = math.hypot(r[0] - p[0], r[1] - p[1]) or 1
            # (the direction weighted toward the nearer one: no bulges)
            tx = (p[0] - q[0]) / dq * dr + (r[0] - p[0]) / dr * dq
            ty = (p[1] - q[1]) / dq * dr + (r[1] - p[1]) / dr * dq
            l = math.hypot(tx, ty) or 1
            return tx / l, ty / l
        ta, tb = tan(i, 0), tan(i + 1, 1)
        if ta is None and tb is None:
            out.append((a[0], a[1])); continue
        k = d * 0.36
        if ta is None:
            c2 = (b[0] - tb[0] * k, b[1] - tb[1] * k)
            v = (c2[0] - a[0], c2[1] - a[1]); l = math.hypot(*v) or 1
            c1 = (a[0] + v[0] / l * k, a[1] + v[1] / l * k)
        elif tb is None:
            c1 = (a[0] + ta[0] * k, a[1] + ta[1] * k)
            v = (b[0] - c1[0], b[1] - c1[1]); l = math.hypot(*v) or 1
            c2 = (b[0] - v[0] / l * k, b[1] - v[1] / l * k)
        else:
            c1 = (a[0] + ta[0] * k, a[1] + ta[1] * k); c2 = (b[0] - tb[0] * k, b[1] - tb[1] * k)
        m = max(4, int(d / 5))
        for s in range(m):
            t = s / m; u = 1 - t
            out.append((u**3 * a[0] + 3*u*u*t * c1[0] + 3*u*t*t * c2[0] + t**3 * b[0], u**3 * a[1] + 3*u*u*t * c1[1] + 3*u*t*t * c2[1] + t**3 * b[1]))
    out.append((pts[-1][0], pts[-1][1]))
    return out

def read(stroke, at):
    out = []
    for w in stroke.split():
        c = w.endswith("!"); w = w.rstrip("!")
        if "," in w:
            x, y = w.split(","); out.append((float(x), float(y), c, None))
        else:
            out.append((at[w][0], at[w][1], c, w))
    return out

def ways(shape):
    """-> {(a, b): points}, thin: [points]"""
    at = shape["at"]; ws = {}
    for s in shape["strokes"]:
        ps = read(s, at)
        ids = [i for i, p in enumerate(ps) if p[3]]
        # the whole stroke curved as one, then cut at its talents
        dense = []; cut = {}
        for i in range(len(ps) - 1):
            cut[i] = len(dense)
            dense += soft_part(ps, i)
        cut[len(ps) - 1] = len(dense); dense.append((ps[-1][0], ps[-1][1]))
        for a, b in zip(ids, ids[1:]):
            ws[(ps[a][3], ps[b][3])] = dense[cut[a]:cut[b] + 1]
    thin = [soft([(p[0], p[1], p[2]) for p in read(s, at)]) for s in shape.get("thin", [])]
    return ws, thin

def soft_part(ps, i):
    pts = [(p[0], p[1], p[2]) for p in ps]
    lo, hi = max(0, i - 1), min(len(pts), i + 3)
    sub = pts[lo:hi]
    # (its neighbours only bend it: an end that is no end of the stroke keeps its bend)
    whole = soft(sub)
    # find the span
    def idx(p, start):
        for k in range(start, len(whole)):
            if abs(whole[k][0] - p[0]) < 1e-6 and abs(whole[k][1] - p[1]) < 1e-6: return k
        raise ValueError
    a = idx(pts[i], 0); b = idx(pts[i + 1], a + 1)
    return whole[a:b]

def fine(line, step=2.0):
    out = [line[0]]
    for a, b in zip(line, line[1:]):
        m = max(1, int(math.hypot(b[0]-a[0], b[1]-a[1]) / step))
        out += [(a[0] + (b[0]-a[0]) * i / m, a[1] + (b[1]-a[1]) * i / m) for i in range(1, m + 1)]
    return out

def cleared(line, ws, at, size, gap=11.0, boxes=()):
    """a thin line without what of it lies on a talent or on a line between two: it stops a little before them"""
    runs, now = [], []
    segs = [(p, q) for w in ws.values() for p, q in zip(w, w[1:])]
    for p in fine(line):
        shut = any(max(abs(p[0]-x), abs(p[1]-y), (abs(p[0]-x) + abs(p[1]-y)) / 1.5) < size[i] / 2 + 5 for i, (x, y) in at.items() if i in size) \
            or any(off(p, a, b) < gap for a, b in segs) or any(b[0] - 5 < p[0] < b[2] + 5 and b[1] - 5 < p[1] < b[3] + 5 for b in boxes)
        if shut:
            if len(now) > 4: runs.append(now)
            now = []
        else: now.append(p)
    if len(now) > 4: runs.append(now)
    # (no more points than its bends need)
    def slim(r):
        out = [r[0]]
        for i in range(1, len(r) - 1):
            if off(r[i], out[-1], r[min(len(r) - 1, i + 1)]) > 0.12 or math.hypot(r[i][0]-out[-1][0], r[i][1]-out[-1][1]) > 40: out.append(r[i])
        return out + [r[-1]]
    return [slim(r) for r in runs]

def cross(p, q, r): return (q[0]-p[0])*(r[1]-p[1]) - (q[1]-p[1])*(r[0]-p[0])
def meets(a, b, c, d):
    e = 1e-3
    d1, d2, d3, d4 = cross(c, d, a), cross(c, d, b), cross(a, b, c), cross(a, b, d)
    return ((d1 > e and d2 < -e) or (d1 < -e and d2 > e)) and ((d3 > e and d4 < -e) or (d3 < -e and d4 > e))
def off(p, a, b):
    vx, vy = b[0]-a[0], b[1]-a[1]; l = vx*vx + vy*vy
    t = 0 if l == 0 else max(0, min(1, ((p[0]-a[0])*vx + (p[1]-a[1])*vy) / l))
    return math.hypot(p[0]-a[0]-t*vx, p[1]-a[1]-t*vy)

# THE TINKERER A TURRET HERO: her new talents in the old ones' places (heroes/tinkerer_turrets.gd NODES); the shape knows them by the old names
OLD = {"totem": "cointoss", "assemblyline": "fortune", "crossfire": "alchemy", "saddleguns": "prospector", "onthemarch": "smokescreen"}
def renamed(tree):
    for n in tree["nodes"]:
        n["id"] = OLD.get(n["id"], n["id"]); n["from"] = [OLD.get(f, f) for f in n["from"]]
    return tree

def eight(x, y, s):
    """a plate's rim: a square `s` across, its corners cut by a quarter"""
    r, a = s / 2, s / 4
    return tuple((x + p, y + q) for p, q in [(-a, -r), (a, -r), (r, -a), (r, a), (a, r), (-a, r), (-r, a), (-r, -a)])
def within(p, poly):
    c = [cross(a, b, p) for a, b in zip(poly, poly[1:] + poly[:1])]
    return min(c) >= -1e-9 or max(c) <= 1e-9
def apart(A, B):
    """how far two shapes are from each other; 0 where they touch (a tuple: corners, all round; a list: a line)"""
    ra, rb = isinstance(A, tuple), isinstance(B, tuple)
    if ra and any(within(q, A) for q in B) or rb and any(within(q, B) for q in A): return 0.0
    ea = list(zip(A, A[1:] + (A[:1] if ra else A[:0]))); eb = list(zip(B, B[1:] + (B[:1] if rb else B[:0])))
    if any(meets(p, q, r, t) for p, q in ea for r, t in eb): return 0.0
    return min([off(p, r, t) for p in A for r, t in eb] + [off(r, p, q) for r in B for p, q in ea])

class Tree:
    """what may be taken when: whose each talent is, what is joined, where one begins"""
    def __init__(self, tree):
        self.nodes = {n["id"]: n for n in tree["nodes"]}
        self.grips = [n["id"] for n in tree["nodes"] if n.get("weapon")]
        self.arms = {self.nodes[g]["path"]: g for g in self.grips}
        self.near = {i: set() for i in self.nodes}
        for n in self.nodes.values():
            for f in n["from"]:
                self.near[n["id"]].add(f); self.near[f].add(n["id"])
        self.starts = [i for i, n in self.nodes.items() if i not in self.grips and all(f in self.grips for f in n["from"])]
        self.big = {i: bool(n["big"]) for i, n in self.nodes.items()}
    def size(self, i):
        if i == "root": return 34
        return (GREAT if self.big[i] else SMALL) + (RIM if i in self.starts else 0)
    def arm(self, a, b):
        """a road that is there only with one weapon in his hands: that weapon's path (else "")"""
        if not self.grips or "root" in (a, b): return ""
        pa, pb = self.nodes[a]["path"], self.nodes[b]["path"]
        if pa in self.arms and pb in self.arms and a not in self.grips and b not in self.grips: return ""
        return pa if pa in self.arms else (pb if pb in self.arms else "")
    def reach(self, without, arm):
        got = {"root"} | ({self.arms[arm]} if arm else set())
        ok = lambda i: i not in without and i not in got and i not in self.grips and (not arm or self.nodes[i]["path"] == arm or self.nodes[i]["path"] not in self.arms)
        more = True
        while more:
            more = [i for i in self.nodes if ok(i) and (not self.nodes[i]["from"] or self.near[i] & got)]
            got |= set(more)
        return got
    def hands(self): return list(self.arms) or [""]

def upto(line, rim):
    """a road as it is seen to its end's plate: what of it lies before the rim"""
    ps = fine(line, 1.0)
    while len(ps) > 1 and within(ps[-1], rim): ps.pop()
    return ps
def back(ps, d):
    """the point `d` dots before the end of a line"""
    for a, b in zip(ps[::-1], ps[::-1][1:]):
        l = math.hypot(b[0] - a[0], b[1] - a[1])
        if l >= d: return (a[0] + (b[0] - a[0]) * d / l, a[1] + (b[1] - a[1]) * d / l)
        d -= l
    return ps[0]
def head_of(ps):
    """an arrow's head on a road that ends at a rim: [its tip, its two wings]"""
    tip, foot = back(ps, SHORT), back(ps, SHORT + HEAD)
    l = math.hypot(tip[0] - foot[0], tip[1] - foot[1]) or 1; ux, uy = (tip[0] - foot[0]) / l, (tip[1] - foot[1]) / l
    foot = (tip[0] - ux * HEAD, tip[1] - uy * HEAD)
    return tip, (foot[0] - uy * WING, foot[1] + ux * WING), (foot[0] + uy * WING, foot[1] - ux * WING)

def start_of(shape, T, i, at=None):
    """the word START beside a talent: (its box, its arrow's line or None: one that has a road from where the tree begins has that road's arrow)"""
    x, y = at or shape["starts"][i]; w = wide("START")
    box = (x - w / 2, y - 7, x + w / 2, y + 7)
    if any("root" in q and i in q for q in shape["_ways"]) or T.grips: return box, None
    c = shape["at"][i]; d = math.hypot(c[0] - x, c[1] - y); ux, uy = (c[0] - x) / d, (c[1] - y) / d
    t = min((w / 2 + 6) / abs(ux) if abs(ux) > 1e-6 else 1e9, 12 / abs(uy) if abs(uy) > 1e-6 else 1e9)
    return box, upto([(x + ux * t, y + uy * t), c], eight(*c, T.size(i)))

def stretched(shape, ground):
    """the shape on another ground: its places and roads stretched, the words START as far from their plates as they were"""
    fx, fy = ground[0] / W, ground[1] / H; f = lambda ps: [(x * fx, y * fy) for x, y in ps]
    ws, thin = ways(shape); z = dict(shape)
    ix, iy = GROUNDS["iphone"][0] / W, GROUNDS["iphone"][1] / H
    z["at"] = {i: (x * fx, y * fy) for i, (x, y) in shape["at"].items()}
    off_ = lambda i, q: ((q[0] - shape["at"][i][0]) * ix, (q[1] - shape["at"][i][1]) * iy)
    z["_off"] = {(i, ""): off_(i, q) for i, q in shape["starts"].items()}
    z["_off"].update({(i, arm): off_(i, q) for i, by in shape.get("start_with", {}).items() for arm, q in by.items()})
    z["_ways"] = {k: f(w) for k, w in ws.items()}; z["_thin"] = [f(t) for t in thin]; z["_size"] = ground
    return z

def check(cls, shape, tree):
    bad = []; at = shape["at"]; T = Tree(tree); W, H = shape["_size"]
    nodes = {n["id"]: n for n in tree["nodes"] if not n.get("weapon")}
    for i in nodes:
        if i not in at: bad.append("no place: " + i)
    # (the Warrior's three weapons: no talents of the tree, but the grips his ways begin at)
    grips = T.grips
    for i in at:
        if i not in nodes and i != "root" and i not in grips: bad.append("no such talent: " + i)
    if bad: return bad, {}, [], {}
    ws, thin = shape["_ways"], shape["_thin"]
    want = {frozenset((n["id"], f)) for n in nodes.values() for f in n["from"] if f in nodes or f in grips}
    if "root" in at: want |= {frozenset((n["id"], "root")) for n in nodes.values() if not n["from"]}
    have = {frozenset(k) for k in ws}
    for k in want - have: bad.append("not drawn: " + "-".join(sorted(k)))
    for k in have - want: bad.append("no such line: " + "-".join(sorted(k)))
    if want != have: return bad, ws, thin, {}
    ids = [i for i in at if i in nodes]; rim = {i: eight(*at[i], T.size(i)) for i in at if i not in grips}
    far = {}; finger = 999; joined = {frozenset(k) for k in ws}
    for i, a in enumerate(ids):
        x, y = at[a]; r = T.size(a) / 2
        if not (r <= x <= W - r and r <= y <= H - r): bad.append("off the page: %s %s" % (a, at[a]))
        for b in ids[i+1:]:
            finger = min(finger, math.hypot(at[a][0]-at[b][0], at[a][1]-at[b][1]))
            d = apart(rim[a], rim[b]); far[(a, b)] = d
            if frozenset((a, b)) not in joined and d < APART: bad.append("near: %s %s %.0f" % (a, b, d))
    # THE ROADS, their free length
    free = {}
    grip_box = {g: ((at[g][0] - 42, at[g][1] - 15), (at[g][0] + 42, at[g][1] - 15), (at[g][0] + 42, at[g][1] + 15), (at[g][0] - 42, at[g][1] + 15)) for g in grips}
    rim.update(grip_box)
    seen = {}
    for k, w in ws.items():
        s = upto(upto(w, rim[k[1]])[::-1], rim[k[0]])[::-1]
        seen[k] = s; free[k] = sum(math.hypot(q[0]-p[0], q[1]-p[1]) for p, q in zip(s, s[1:]))
        if free[k] < FREE: bad.append("short: %s %.0f" % ("-".join(k), free[k]))
    keys = list(ws); together = lambda k, m: not (T.arm(*k) and T.arm(*m) and T.arm(*k) != T.arm(*m))
    for i, k in enumerate(keys):
        for m in keys[i+1:]:
            if not together(k, m): continue
            A, B = ws[k], ws[m]
            for p, q in zip(A, A[1:]):
                hit = next(((r, s) for r, s in zip(B, B[1:]) if meets(p, q, r, s)), None)
                if hit: bad.append("cross: %s x %s at %.0f,%.0f" % ("-".join(k), "-".join(m), p[0], p[1])); break
        for n in ids + grips:
            if n in k: continue
            if n in grips and T.arm(*k) == nodes.get(n, T.nodes[n])["path"]: continue
            d = apart(seen[k], rim[n]) if len(seen[k]) > 1 else 0
            if d < 7: bad.append("under: %s passes %s (%.0f)" % ("-".join(k), n, d))
    more, boxes = check_titles(shape, tree, nodes, ws, T); bad += more
    # THE WORDS START, each with its arrow
    begin = {}
    for i in T.starts:
        for arm in T.hands():
            if arm and T.nodes[i]["path"] in T.arms and T.nodes[i]["path"] != arm: continue
            got = shape["_off"].get((i, "")) or shape["_off"].get((i, arm))
            if got: got = (at[i][0] + got[0], at[i][1] + got[1])
            if not got: bad.append("no START: %s %s" % (i, arm)); continue
            begin[(i, arm)] = start_of(shape, T, i, got)
    square = lambda b, g=0: ((b[0]-g, b[1]-g), (b[2]+g, b[1]-g), (b[2]+g, b[3]+g), (b[0]-g, b[3]+g))
    for (i, arm), (b, line) in begin.items():
        if b[0] < 0 or b[1] < 0 or b[2] > W or b[3] > H: bad.append("START %s over the edge" % i)
        S = square(b)
        for n in ids + grips:
            if apart(S, rim[n]) < 5: bad.append("START %s on %s (%.0f)" % (i, n, apart(S, rim[n])))
        for j, c in boxes.items():
            if apart(S, square(c)) < 8: bad.append("START %s on the title %s" % (i, j))
        for k in keys:
            if arm and T.arm(*k) not in ("", arm): continue
            if apart(seen[k], S) < 6: bad.append("START %s%s on a road %s (%.0f)" % (i, arm, "-".join(k), apart(seen[k], S)))
            if line and apart(seen[k], line) < 5: bad.append("START %s's arrow on a road %s" % (i, "-".join(k)))
        if line and len(line) < STUB: bad.append("START %s's arrow short (%d)" % (i, len(line)))
        for (j, arm2), (c, l2) in begin.items():
            if j != i and arm2 == arm and apart(S, square(c)) < 20: bad.append("STARTs %s %s" % (i, j))
    # EVERY ARROW THAT CAN EVER BE: from a talent he has to one he has not; nothing lies over its head
    arrows = []
    for arm in T.hands():
        for k in keys:
            if arm and T.arm(*k) not in ("", arm): continue
            for a, b, s in ((k[0], k[1], seen[k]), (k[1], k[0], seen[k][::-1])):
                if b == "root" or b in grips or a not in T.reach({b}, arm) or len(s) < 5 or b not in T.reach(set(), arm): continue
                arrows.append((arm, a, b, head_of(s), k))
        for (i, ar), (b, line) in begin.items():
            if ar == arm and line: arrows.append((arm, "START", i, head_of(line), None))
    for x, (arm, a, b, h, k) in enumerate(arrows):
        name = "arrow %s>%s" % (a, b)
        if any(not (0 <= p[0] <= W and 0 <= p[1] <= H) for p in h): bad.append(name + " over the edge")
        for n in ids + grips:
            if n != b and apart(h, rim[n]) < 3: bad.append("%s on %s" % (name, n))
        if apart(h, rim[b]) < 1.5: bad.append("%s on its own plate (%.1f)" % (name, apart(h, rim[b])))
        for m in keys:
            if m == k or arm and T.arm(*m) not in ("", arm): continue
            if shape.get("rails") and k and set(k) & set(shape["rails"]) and set(m) & set(shape["rails"]) and b in m: continue
            if apart(h, seen[m]) < 3.5: bad.append("%s: a road lies on it: %s (%.1f)" % (name, "-".join(m), apart(h, seen[m])))
        for j, c in boxes.items():
            if apart(h, square(c)) < 4: bad.append("%s on the title %s" % (name, j))
        for (i, ar), (c, line) in begin.items():
            if ar == arm and i != b and apart(h, square(c)) < 4: bad.append("%s on START %s" % (name, i))
            if ar == arm and i == b and a != "START" and apart(h, square(c)) < 4: bad.append("%s on its own START" % name)
            if ar == arm and line and a != "START" and apart(h, line) < 3.5: bad.append("%s on START's arrow %s" % (name, i))
        for (ar2, a2, b2, h2, k2) in arrows[x+1:]:
            if ar2 != arm or (a2, b2) == (b, a) or apart(h, h2) >= 2: continue
            got = T.reach({b, b2}, arm)
            if (a == "START" or a in got) and (a2 == "START" or a2 in got): bad.append("%s and %s>%s lie on each other" % (name, a2, b2))
    stay = list(boxes.values()) + [b for b, l in begin.values()]
    lines = dict(ws); lines.update({("START", i, arm): l for (i, arm), (b, l) in begin.items() if l})
    thin = [r for line in thin for r in cleared(line, lines, at, {i: T.size(i) for i in rim if i not in grips}, boxes=stay + [(v[0][0], v[0][1], v[2][0], v[2][1]) for v in grip_box.values()])]
    told = {"road": min(free.values()), "which": "-".join(min(free, key=free.get)), "near": min(d for q, d in far.items() if frozenset(q) not in joined), "finger": finger, "arrows": len(arrows)}
    shape["_begin"] = begin; shape["_seen"] = seen; shape["_T"] = T
    return sorted(set(bad)), ws, thin, told

# A TITLE: how far from its talent's plate, how high its letters (slate.gd LOW)
TITLE, HIGH = 11, 14
_kit = None
def wide(words):
    """how wide the page writes it (slate.gd width, LOW)"""
    global _kit
    if _kit is None: _kit = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../godot/assets/menus/kit.json")))
    f = _kit["fonts"]["2"]["glyphs"]
    return sum((f.get(str(ord(c))) or f[str(_kit["alike"].get(str(ord(c)), 63))])[2] + 2 for c in words) - 1

def lowest(shape, nodes, i, ws):
    """the lowest point of branch `i`'s figure: its roads, its plates, and the thin lines round them"""
    pts = [p for q, w in ws.items() if any(nodes[n]["path"] == i for n in q if n in nodes) for p in fine(w)] + [p for t in shape["_thin"] for p in t]
    return max([p[1] for p in pts] + [shape["at"][n][1] + (GREAT if nodes[n]["big"] else SMALL) / 2 for n in nodes if nodes[n]["path"] == i])

def title_box(shape, nodes, at, words, low=0):
    """(x0, y0, x1, y1) of a title"""
    n, side = at; x, y = shape["at"][n]; half = (GREAT if nodes[n]["big"] else SMALL) / 2; w = wide(words)
    if side == "foot": return x - w / 2, low + TITLE, x + w / 2, low + TITLE + HIGH
    if side in ("up", "down"):
        y0 = y - half - TITLE - HIGH if side == "up" else y + half + TITLE
        return x - w / 2, y0, x + w / 2, y0 + HIGH
    x0 = x - half - TITLE - w if side == "left" else x + half + TITLE
    return x0, y - HIGH / 2, x0 + w, y + HIGH / 2

def check_titles(shape, tree, nodes, ws, T=None):
    bad = []; boxes = {}; W, H = shape["_size"]
    names = {p["id"]: shape.get("names", {}).get(p["id"], p["name"]) for p in tree["paths"]}
    here = {i: w for i, w in names.items() if w and any(n["path"] == i for n in nodes.values())}
    if any(n.get("weapon") for n in tree["nodes"]): here = {}
    S = shape.get("titles", {})
    for i in here: 
        if i not in S: bad.append("no title: " + i)
    for i in S:
        if i not in here: bad.append("a title without a branch: " + i)
        elif nodes[S[i][0]]["path"] != i: bad.append("title %s at another branch's talent" % i)
        else: boxes[i] = title_box(shape, nodes, S[i], here[i], lowest(shape, nodes, i, ws) if S[i][1] == "foot" else 0)
    gap = lambda b, n: math.hypot(max(b[0] - shape["at"][n][0], 0, shape["at"][n][0] - b[2]), max(b[1] - shape["at"][n][1], 0, shape["at"][n][1] - b[3])) - (GREAT if nodes[n]["big"] else SMALL) / 2
    lines = [("road " + "-".join(q), w) for q, w in ws.items()]
    for i, b in boxes.items():
        if b[0] < 0 or b[1] < 0 or b[2] > W or b[3] > H: bad.append("title %s over the edge: %s" % (i, [round(v) for v in b]))
        own = min(gap(b, n) for n in nodes if nodes[n]["path"] == i) if S[i][1] == "foot" else gap(b, S[i][0])
        for n in nodes:
            if nodes[n]["path"] != i and gap(b, n) <= own: bad.append("title %s nearer to %s (%.0f)" % (i, n, gap(b, n)))
            if n != S[i][0] and gap(b, n) < 3: bad.append("title %s on %s (%.0f)" % (i, n, gap(b, n)))
        for what, w in lines:
            if any(b[0] - 6 < x < b[2] + 6 and b[1] - 6 < y < b[3] + 6 for x, y in fine(w)): bad.append("title %s on a %s" % (i, what))
        for j, c in boxes.items():
            if j > i and b[0] < c[2] + 8 and c[0] < b[2] + 8 and b[1] < c[3] + 4 and c[1] < b[3] + 4: bad.append("titles %s and %s" % (i, j))
    return bad, boxes

# --- to look at ---
def shown(shape, taken):
    """what the page draws for what he has: [(road, how: "lit" | "go" | "on" | "still", from which end)], as talents_anew.gd `_poured`"""
    T, ws = shape["_T"], shape["_seen"]; has = set(taken) | {"root"}; hand = next((g for g in T.grips if g in has), None); arm = T.nodes[hand]["path"] if hand else ""
    can = lambda i: i not in has and i not in T.grips and (not arm or T.nodes[i]["path"] == arm or T.nodes[i]["path"] not in T.arms) and (not T.nodes[i]["from"] or bool(T.near[i] & has))
    ok = lambda i: i == "root" or i in has or not arm or T.nodes[i]["path"] == arm or T.nodes[i]["path"] not in T.arms
    dist = {i: 0 for i in has}; row = list(has); 
    for i in T.starts:
        if i not in dist and can(i): dist[i] = 1; row.append(i)
    while row:
        i = row.pop(0)
        for m in T.near.get(i, ()):
            if m not in dist and m not in T.grips and ok(m): dist[m] = dist[i] + 1; row.append(m)
    out = []
    for k in ws:
        if arm and T.arm(*k) not in ("", arm): continue
        a, b = k
        if a in has and b in has: out.append((k, "lit", False))
        elif a in has and can(b): out.append((k, "go", False))
        elif b in has and can(a): out.append((k, "go", True))
        elif not ok(a) or not ok(b) or a not in dist or b not in dist: out.append((k, "still", False))
        else: out.append((k, "on", dist[b] < dist[a]))
    return out, [i for i in T.starts if can(i)], arm

def see(cls, shape, tree, ws, thin, taken=(), bare=False, k=2):
    from PIL import Image, ImageDraw
    W, H = shape["_size"]
    im = Image.new("RGB", (W * k, H * k), "#16143f"); d = ImageDraw.Draw(im)
    def line(ps, w, c, dx=0, dy=0):
        q = [((x + dx) * k, (y + dy) * k) for x, y in ps]
        d.line(q, fill=c, width=int(w * k), joint="curve")
    T = shape["_T"]
    for t in thin: line(t, 1.5, "#272b66")
    roads, open_, arm = shown(shape, taken)
    for q, how, back_ in roads:
        s = shape["_seen"][q]; s = s[::-1] if back_ else s
        line(ws[q], 6, "#08071c"); 
        if how == "lit": line(s, 4, "#3fc8cc")
        elif how != "still":
            c = "#eef0ff" if how == "go" else "#5a63b4"; h = head_of(s) if how == "go" else None
            tip = back(s, SHORT); l = HEAD if how == "go" else 7
            foot = back(s, SHORT + l); n = [p for p in s if math.hypot(p[0]-tip[0], p[1]-tip[1]) > l - 2]
            line(n, 3.5 if how == "go" else 1.5, c)
            if h is None:
                m = math.hypot(tip[0]-foot[0], tip[1]-foot[1]) or 1; ux, uy = (tip[0]-foot[0]) / m, (tip[1]-foot[1]) / m
                h = [tip, (foot[0]-uy*5, foot[1]+ux*5), (foot[0]+uy*5, foot[1]-ux*5)]
            d.polygon([(x * k, y * k) for x, y in h], fill=c)
    for n in tree["nodes"]:
        x, y = shape["at"][n["id"]]
        if n.get("weapon"): d.rectangle(((x - 42) * k, (y - 15) * k, (x + 42) * k, (y + 15) * k), fill="#2a3070"); continue
        def oct_(z, c): d.polygon([(p * k, q * k) for p, q in eight(x, y, z)], fill=c)
        on = n["id"] in taken; z = GREAT if n["big"] else SMALL; can = any((q[1] if not b else q[0]) == n["id"] for q, how, b in roads if how == "go") or n["id"] in open_
        if n["id"] in T.starts: oct_(z + RIM, "#7af8f0"); oct_(z + RIM - 5, "#0b0a20")
        oct_(z, "#7af8f0" if on else ("#d6dcff" if can else "#3f4262")); oct_(z - 6, "#0f5a72" if on else ("#323a90" if can else "#121437"))
        d.text((x * k, y * k), n["id"][-6:], fill="#cfd4ff", anchor="mm", font_size=9 * k // 2 * 2)
    for i, b in check_titles(shape, tree, {n["id"]: n for n in tree["nodes"] if not n.get("weapon")}, ws)[1].items(): d.rectangle([v * k for v in b], fill=next(p["color"] for p in tree["paths"] if p["id"] == i))
    for (i, ar), (b, l) in shape["_begin"].items():
        if i in open_ and ar == arm:
            d.text(((b[0]+b[2]) / 2 * k, (b[1]+b[3]) / 2 * k), "START", fill="#7af8f0", anchor="mm", font_size=18 * k)
            if l: line(l[:-SHORT - 8], 3.5, "#eef0ff"); d.polygon([(x * k, y * k) for x, y in head_of(l)], fill="#eef0ff")
    if cls != "warrior": d.text((6 * k, 440 * k), cls, fill="#fff", font_size=10 * k)
    return im

if __name__ == "__main__":
    a = dict(x.lstrip("-").split("=", 1) for x in sys.argv[1:] if "=" in x)
    here = os.path.dirname(os.path.abspath(__file__))
    sys.path.insert(0, here)
    from shapes import SHAPES
    trees = {c: renamed(t) for c, t in json.load(open(a["trees"])).items()}
    only = a["only"].split(",") if "only" in a else list(SHAPES)
    out, pics, wrong = {}, [], 0
    num = lambda ps: [[round(x, 1), round(y, 1)] for x, y in ps]
    see_on = a.get("on", "iphone")
    for c in only:
        for g, size in GROUNDS.items():
            S = stretched(SHAPES[c], size)
            bad, ws, thin, told = check(c, S, trees[c])
            if told: print("%-13s %-7s %2d roads, the shortest %.1f (%s); not joined, the nearest %.0f; two middles %.0f; %d arrows can be  %s" % (c, g, len(ws), told["road"], told["which"], told["near"], told["finger"], told["arrows"], "OK" if not bad else "WRONG"))
            else: print(c, "WRONG")
            for b in bad: print("     ", b)
            wrong += len(bad)
            if not told: break
            T = S["_T"]; nodes = {n["id"]: n for n in trees[c]["nodes"] if not n.get("weapon")}
            if g == "iphone":
                fx, fy = size[0] / W, size[1] / H; un = lambda ps: [[round(x / fx, 1), round(y / fy, 1)] for x, y in ps]
                out[c] = {"titles": {i: list(t) + ([round(lowest(S, nodes, i, ws) / fy, 1)] if t[1] == "foot" else []) for i, t in S.get("titles", {}).items()}, "names": S.get("names", {}), "title": S.get("title", ""), "at": SHAPES[c]["at"],
                    "ways": [[q[0], q[1], un(w), T.arm(*q)] for q, w in ws.items()], "thin": [un(t) for t in thin], "begin": [[i, arm, [round(v, 1) for v in (S["_off"].get((i, "")) or S["_off"][(i, arm)])]] for i, arm in S["_begin"]]}
                if "buttons" in S: out[c]["buttons"] = S["buttons"]
            if "see" in a and g == see_on: pics.append(see(c, S, trees[c], ws, thin, taken=S["taken"][:3 if c == "warrior" else 2]))
    if pics:
        from PIL import Image
        cols = int(a.get("cols", 2)); z = pics[0].size
        sheet = Image.new("RGB", (cols * (z[0] + 8), -(-len(pics) // cols) * (z[1] + 8)), "#000")
        for i, im in enumerate(pics): sheet.paste(im, (i % cols * (z[0] + 8), i // cols * (z[1] + 8)))
        sheet.save(a["see"])
    if "only" not in a and not wrong and "write" in a:
        f = os.path.join(here, "../../godot/assets/menus/tree_shapes.json")
        json.dump(out, open(f, "w"), separators=(",", ":")); print("written", os.path.getsize(f), "bytes")
    sys.exit(1 if wrong else 0)
