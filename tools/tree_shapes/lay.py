"""THE TALENT TREES SHAPED LIKE THEIR HEROES (godot/scripts/tree_shapes.gd): from the strokes in shapes.py to the lines the game draws
(godot/assets/menus/tree_shapes.json), and what must hold of them: every line of every tree drawn, none crossing another, none under a strange
talent, each talent its finger's room.
    python3 tools/tree_shapes/lay.py --trees=<trees.json of check_treeshapes.gd --part=dump> [--see=<out.png>] [--only=warrior,mage]
A STROKE is a line of points "x,y"; talents by their id ("rend"), "root"; "!" behind one is a corner, else the line bends softly through it.
Two talents after each other in one stroke are joined by what lies between them.  All in dots of the page's ground, 588 by 462."""
import json, math, sys, os
W, H = 588, 462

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

def cleared(line, ws, at, big, gap=8.0, boxes=()):
    """a thin line without what of it lies on a talent or on a line between two: it stops a little before them"""
    runs, now = [], []
    segs = [(p, q) for w in ws.values() for p, q in zip(w, w[1:])]
    for p in fine(line):
        shut = any(max(abs(p[0]-x), abs(p[1]-y), (abs(p[0]-x) + abs(p[1]-y)) / 1.5) < (29 if big.get(i) else 23) + 5 for i, (x, y) in at.items() if i in big) \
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

def linked(line, r0, r1, step=13.0):
    """a chain's links along a line, one flat and one on edge by turns, between the rims of its two talents"""
    ps = fine(line, 1.0); a = 0
    while a < len(ps) - 1 and math.hypot(ps[a][0]-ps[0][0], ps[a][1]-ps[0][1]) < r0: a += 1
    b = len(ps) - 1
    while b > a and math.hypot(ps[b][0]-ps[-1][0], ps[b][1]-ps[-1][1]) < r1: b -= 1
    n = max(1, round((b - a) / step)); out = []
    for i in range(n):
        m = a + (b - a) * (i + 0.5) / n; j = int(m)
        c = ps[j]; q, r = ps[max(0, j-4)], ps[min(len(ps)-1, j+4)]
        l = math.hypot(r[0]-q[0], r[1]-q[1]) or 1; ux, uy = (r[0]-q[0]) / l, (r[1]-q[1]) / l
        w, h = (6.5 if i % 2 == 0 else 2.5), (b - a) / n * 0.66
        out.append([(c[0] + ux * h * math.cos(k * math.pi / 6) - uy * w * math.sin(k * math.pi / 6), c[1] + uy * h * math.cos(k * math.pi / 6) + ux * w * math.sin(k * math.pi / 6)) for k in range(13)])
    return out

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

def check(cls, shape, tree):
    bad = []; at = shape["at"]
    nodes = {n["id"]: n for n in tree["nodes"] if not n.get("weapon")}
    for i in nodes:
        if i not in at: bad.append("no place: " + i)
    # (the Warrior's three weapons: no talents of the tree, but the grips his ways begin at)
    grips = [n["id"] for n in tree["nodes"] if n.get("weapon")]
    for i in at:
        if i not in nodes and i != "root" and i not in grips: bad.append("no such talent: " + i)
    if bad: return bad, {}, []
    ws, thin = ways(shape)
    want = {frozenset((n["id"], f)) for n in nodes.values() for f in n["from"] if f in nodes or f in grips}
    if "root" in at: want |= {frozenset((n["id"], "root")) for n in nodes.values() if not n["from"]}
    have = {frozenset(k) for k in ws}
    for k in want - have: bad.append("not drawn: " + "-".join(sorted(k)))
    for k in have - want: bad.append("no such line: " + "-".join(sorted(k)))
    ids = [i for i in at if i in nodes]
    least = 999
    for i, a in enumerate(ids):
        x, y = at[a]
        if not (24 <= x <= W - 24 and 24 <= y <= H - 24): bad.append("off the page: %s %s" % (a, at[a]))
        for b in ids[i+1:]:
            d = max(abs(at[a][0]-at[b][0]), abs(at[a][1]-at[b][1])); least = min(least, d)
            if d < shape.get("least", 66): bad.append("near: %s %s %.0f" % (a, b, d))
    keys = list(ws)
    for i, k in enumerate(keys):
        for m in keys[i+1:]:
            A, B = ws[k], ws[m]
            for p, q in zip(A, A[1:]):
                hit = next(((r, s) for r, s in zip(B, B[1:]) if meets(p, q, r, s)), None)
                if hit: bad.append("cross: %s x %s at %.0f,%.0f" % ("-".join(k), "-".join(m), p[0], p[1])); break
        for n in ids:
            if n in k: continue
            half = 29 if nodes[n]["big"] else 23
            d = min(off(at[n], p, q) for p, q in zip(ws[k], ws[k][1:]))
            if d < half + 4: bad.append("under: %s passes %s (%.0f)" % ("-".join(k), n, d))
    more, boxes = check_titles(shape, tree, nodes, ws); bad += more
    thin = [r for line in thin for r in cleared(line, ws, at, {n: nodes[n]["big"] for n in nodes}, boxes=list(boxes.values()))]
    thin += [l for q in ws if q[0] in shape.get("chain", ()) and q[1] in shape.get("chain", ()) for l in linked(ws[q], 32 if nodes[q[0]]["big"] else 26, 32 if nodes[q[1]]["big"] else 26)]
    return bad, ws, thin, least

# A TITLE: how far from its talent's plate, how high its letters (slate.gd LOW)
TITLE, HIGH = 14, 14
_kit = None
def wide(words):
    """how wide the page writes it (slate.gd width, LOW)"""
    global _kit
    if _kit is None: _kit = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../godot/assets/menus/kit.json")))
    f = _kit["fonts"]["2"]["glyphs"]
    return sum((f.get(str(ord(c))) or f[str(_kit["alike"].get(str(ord(c)), 63))])[2] + 2 for c in words) - 1

def lowest(shape, nodes, i, ws):
    """the lowest point of branch `i`'s figure: its roads, its plates, and the thin lines round them"""
    pts = [p for q, w in ws.items() if any(nodes[n]["path"] == i for n in q if n in nodes) for p in fine(w)] + [p for t in shape.get("thin", []) for p in soft([(x[0], x[1], x[2]) for x in read(t, shape["at"])])]
    return max([p[1] for p in pts] + [shape["at"][n][1] + (29 if nodes[n]["big"] else 23) for n in nodes if nodes[n]["path"] == i])

def title_box(shape, nodes, at, words, low=0):
    """(x0, y0, x1, y1) of a title"""
    n, side = at; x, y = shape["at"][n]; half = 29 if nodes[n]["big"] else 23; w = wide(words)
    if side == "foot": return x - w / 2, low + TITLE, x + w / 2, low + TITLE + HIGH
    if side in ("up", "down"):
        y0 = y - half - TITLE - HIGH if side == "up" else y + half + TITLE
        return x - w / 2, y0, x + w / 2, y0 + HIGH
    x0 = x - half - TITLE - w if side == "left" else x + half + TITLE
    return x0, y - HIGH / 2, x0 + w, y + HIGH / 2

def check_titles(shape, tree, nodes, ws):
    bad = []; boxes = {}
    names = {p["id"]: shape.get("names", {}).get(p["id"], p["name"]) for p in tree["paths"]}
    here = {i: w for i, w in names.items() if w and any(n["path"] == i for n in nodes.values())}
    if any(n.get("weapon") for n in tree["nodes"]): here = {}
    T = shape.get("titles", {})
    for i in here: 
        if i not in T: bad.append("no title: " + i)
    for i in T:
        if i not in here: bad.append("a title without a branch: " + i)
        elif nodes[T[i][0]]["path"] != i: bad.append("title %s at another branch's talent" % i)
        else: boxes[i] = title_box(shape, nodes, T[i], here[i], lowest(shape, nodes, i, ws) if T[i][1] == "foot" else 0)
    gap = lambda b, n: math.hypot(max(b[0] - shape["at"][n][0], 0, shape["at"][n][0] - b[2]), max(b[1] - shape["at"][n][1], 0, shape["at"][n][1] - b[3])) - (29 if nodes[n]["big"] else 23)
    lines = [("road " + "-".join(q), w) for q, w in ws.items()] + [("groove", w) for w, z in cuts(shape)]
    for i, b in boxes.items():
        if b[0] < 0 or b[1] < 0 or b[2] > W or b[3] > H: bad.append("title %s over the edge: %s" % (i, [round(v) for v in b]))
        own = min(gap(b, n) for n in nodes if nodes[n]["path"] == i) if T[i][1] == "foot" else gap(b, T[i][0])
        for n in nodes:
            if nodes[n]["path"] != i and gap(b, n) <= own: bad.append("title %s nearer to %s (%.0f)" % (i, n, gap(b, n)))
            if n != T[i][0] and gap(b, n) < 3: bad.append("title %s on %s (%.0f)" % (i, n, gap(b, n)))
        for what, w in lines:
            if any(b[0] - 6 < x < b[2] + 6 and b[1] - 6 < y < b[3] + 6 for x, y in fine(w)): bad.append("title %s on a %s" % (i, what))
        for j, c in boxes.items():
            if j > i and b[0] < c[2] + 8 and c[0] < b[2] + 8 and b[1] < c[3] + 4 and c[1] < b[3] + 4: bad.append("titles %s and %s" % (i, j))
    return bad, boxes

def cuts(shape):
    """grooves like the ways' own that join no talents (a blade's edges, the end of a thumb): [[points, slim]]"""
    return [(soft([(p[0], p[1], p[2]) for p in read(s, shape["at"])]), z) for k, z in (("cut", 0), ("cut_slim", 1)) for s in shape.get(k, [])]

def is_slim(shape, q):
    """a line that is no part of the figure itself (from one weapon to the next): slimmer"""
    return any(i in shape.get("slim", ()) for i in q) or "%s-%s" % q in shape.get("slim", ()) or "%s-%s" % q[::-1] in shape.get("slim", ())

# --- to look at ---
def see(cls, shape, tree, ws, thin, taken=(), bare=False, k=2):
    from PIL import Image, ImageDraw
    im = Image.new("RGB", (W * k, H * k), "#16143f"); d = ImageDraw.Draw(im)
    def line(ps, w, c, dx=0, dy=0):
        q = [((x + dx) * k, (y + dy) * k) for x, y in ps]
        d.line(q, fill=c, width=int(w * k), joint="curve")
        for x, y in (q[0], q[-1]):
            r = w * k / 2; d.ellipse((x - r, y - r, x + r, y + r), fill=c)
    fat = {q: 5 if is_slim(shape, q) else 8 for q in ws}
    cut = cuts(shape)
    for w, z in cut: line(w, 5 if z else 8, "#3d4590", 1.2, 1.6)
    for q, w in ws.items(): line(w, fat[q], "#3d4590", 1.2, 1.6)
    for w, z in cut: line(w, 4 if z else 7, "#08071c")
    for q, w in ws.items(): line(w, fat[q] - 1, "#08071c")
    for q, w in ws.items():
        if all(i in taken or i == "root" for i in q) and not bare: line(w, fat[q] - 3, "#3fc8cc"); line(w, 1.5, "#c8fffa", -0.5, -0.8)
    for t in thin: line(t, 2, "#343a80")
    if not bare:
        for n in tree["nodes"]:
            if n.get("weapon"): continue
            x, y = shape["at"][n["id"]]; r = 29 if n["big"] else 23
            def oct_(r, c):
                a = r * 0.5
                d.polygon([((x + p) * k, (y + q) * k) for p, q in [(-a, -r), (a, -r), (r, -a), (r, a), (a, r), (-a, r), (-r, a), (-r, -a)]], fill=c)
            on = n["id"] in taken
            oct_(r, "#7af8f0" if on else "#7378ac"); oct_(r - 3, "#0f5a72" if on else "#20255c")
            d.text((x * k, y * k), n["id"][:9], fill="#cfd4ff", anchor="mm", font_size=11 * k // 2)
        for i, b in check_titles(shape, tree, {n["id"]: n for n in tree["nodes"] if not n.get("weapon")}, ws)[1].items(): d.rectangle([v * k for v in b], fill=next(p["color"] for p in tree["paths"] if p["id"] == i))
        if cls == "warrior":
            for x in shape["buttons"]: d.rectangle(((x - 60) * k, 404 * k, (x + 60) * k, 460 * k), fill="#2a3070")
    return im

if __name__ == "__main__":
    a = dict(x.lstrip("-").split("=", 1) for x in sys.argv[1:] if "=" in x)
    here = os.path.dirname(os.path.abspath(__file__))
    sys.path.insert(0, here)
    from shapes import SHAPES
    trees = {c: renamed(t) for c, t in json.load(open(a["trees"])).items()}
    only = a["only"].split(",") if "only" in a else list(SHAPES)
    out, pics, wrong = {}, [], 0
    for c in only:
        r = check(c, SHAPES[c], trees[c])
        bad, ws, thin = r[0], r[1], r[2]
        print("%-13s %d talents, %d lines, %d thin, least place %s  %s" % (c, len(SHAPES[c]["at"]), len(ws), len(thin), r[3] if len(r) > 3 else "?", "OK" if not bad else "WRONG"))
        for b in bad: print("     ", b)
        wrong += len(bad)
        num = lambda ps: [[round(x, 1), round(y, 1)] for x, y in ps]
        out[c] = {"titles": {i: list(t) + ([round(lowest(SHAPES[c], {n["id"]: n for n in trees[c]["nodes"] if not n.get("weapon")}, i, ws), 1)] if t[1] == "foot" else []) for i, t in SHAPES[c].get("titles", {}).items()}, "names": SHAPES[c].get("names", {}), "title": SHAPES[c].get("title", ""), "at": SHAPES[c]["at"], "ways": [[q[0], q[1], num(w), 1 if is_slim(SHAPES[c], q) else 0] for q, w in ws.items()], "thin": [num(t) for t in thin], "cut": [[num(w), z] for w, z in cuts(SHAPES[c])]}
        for x in ("buttons",):
            if x in SHAPES[c]: out[c][x] = SHAPES[c][x]
        if "see" in a: pics.append((c, SHAPES[c], trees[c], ws, thin))
    if "see" in a:
        from PIL import Image
        z = 1 if len(pics) > 4 else 1
        cols = int(a.get("cols", 2)); sheet = None
        ims = []
        for p in pics:
            im1 = see(*p, taken=p[1].get("taken", ())).resize((W, H)) if a.get("what") != "bare" else see(*p, bare=True).resize((W, H))
            ims.append(im1)
            if a.get("what") == "both": ims.append(see(*p, bare=True).resize((W, H)))
        rows = -(-len(ims) // cols)
        sheet = Image.new("RGB", (cols * (W + 8), rows * (H + 8)), "#000")
        for i, im in enumerate(ims): sheet.paste(im, (i % cols * (W + 8), i // cols * (H + 8)))
        sheet.save(a["see"])
    if "only" not in a and not wrong and "write" in a:
        f = os.path.join(here, "../../godot/assets/menus/tree_shapes.json")
        json.dump(out, open(f, "w"), separators=(",", ":")); print("written", os.path.getsize(f), "bytes")
    sys.exit(1 if wrong else 0)
