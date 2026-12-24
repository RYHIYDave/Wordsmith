#!/usr/bin/env python3
"""THE LINE-UP OF ALL ORDINARY MONSTERS laid out: tools/line_up.py <dir> [<dir> ...] <out dir>. Each <dir> is what `--only=lineup --shots=<dir>` left (godot/scripts/check_line_up.gd).
Every dot of the game's picture is four, hard; both sides, toward us and away, on one ground; monsters_1, monsters_2: the 56 kinds, numbered; monsters_3: whoever of them is
drawn in more bodies than one (12b, 12c ...); monsters_phone: all at the size they have on a phone of 2532 dots; list.txt."""
import glob, json, os, re, sys
from PIL import Image, ImageDraw, ImageFont
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
A = os.path.join(ROOT, "godot", "assets")
GROUND, INK, DIM = (62, 60, 74), (240, 236, 226), (176, 172, 190)
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
# kind: (its floors, the row's flag, the folder, the painter, the figures' start)
SETS = {
    "deadanew": ("dead", {"skeleton": "dead_bones", "archer": "dead_bones", "champion": "dead_bones", "marksman": "dead_bones", "boneward": "dead_bones", "shade": "dead_shade", "golem": "dead_golem", "bat": "dead_bat"}),
    "cultanew": ("cult", {"cultist": "cult_anew", "dagger": "cult_anew", "priest": "cult_anew", "keyblade": "cult_anew, cult_keys", "keyflame": "cult_anew, cult_keys"}),
    "newfights": ("monsters", {"minifm": "fleshmancer_apprentice"}),
    "smalltrolls": ("small_trolls", {"brute": "troll_folk", "chieftain": "troll_folk", "chanter": "troll_cult", "firepot": "troll_cult"}),
    "mountainsmall": ("small", {"rubbling": "mountain_rubbling", "vulture": "mountain_vulture", "devil": "mountain_devil", "wolf": "mountain_wolf", "leech": "mountain_leech"}),
    "mountaintwo": ("mountain2", {"qgolem": "mountain2_golem", "crawler": "mountain2_crawler", "scorpion": "mountain2_scorpion", "deer": "mountain2_deer", "spawn": "mountain2_spawn", "drowned": "mountain2_drowned"}),
    "citysmall": ("city_small", {"hushed": "city_folk", "scribe": "city_folk", "fieldhand": "city_folk", "patient": "city_folk", "rat": "city_beasts", "inkling": "city_beasts"}),
    "citytwo": ("city_two", {"hound": "city_hound", "watch": "city_two", "dredger": "city_two", "carter": "city_two", "orderly": "city_two", "bookwarden": "city_two"}),
    "palacesmall": ("palace_small", {"swan": "palace_swan", "groom": "palace_folk", "gardener": "palace_folk", "lady": "palace_folk", "order": "palace_folk", "rshadow": "palace_shadow"}),
    "palaceguards": ("palace_guards", {"pguard": "palace_soldiers", "footman": "palace_soldiers", "qguard": "palace_soldiers", "xbow": "palace_soldiers", "kknight": "palace_soldiers"}),
    "dancersanew": ("dancers_small", {"dancer": "dancers_anew", "reflection": "reflections_broken", "hshape": "shades_anew", "rshade": "shades_anew"}),
}
# (which files are one figure's, where its key does not say)
FILES = {"skeleton": "dead_skeleton_*", "archer": "dead_archer_*", "champion": "dead_champion_*", "marksman": "dead_marksman_*", "boneward": "dead_boneward_*", "shade": "dead_shade_*", "golem": "dead_golem_*",
         "bat": "dead_bat_*", "cultist": "cult_cultist*", "dagger": "cult_dagger*", "priest": "cult_priest*", "keyblade": "cult_keyblade*", "keyflame": "cult_keyflame*", "minifm": "minifm_anew",
         "rubbling": "small_rubbling", "vulture": "small_vulture", "devil": "small_devil", "wolf": "small_wolf", "leech": "small_leech", "qgolem": "two_*golem", "crawler": "two_*crawler", "scorpion": "two_*scorpion", "deer": "two_*deer", "spawn": "two_*spawn", "drowned": "two_*drowned"}


def floors():
    import collections, gzip
    at = collections.defaultdict(set)
    for f in glob.glob(A + "/floor*/monsters.json*"):
        n = int(re.match(r"floor(\d+)", os.path.basename(os.path.dirname(f)))[1])
        with (gzip.open(f) if f.endswith("gz") else open(f)) as h:
            for m in json.load(h)["monsters"]:
                at[m["kind"]].add(n)
    return at


def span(ns):
    ns, out = sorted(ns), []
    for n in ns:
        if out and n == out[-1][1] + 1:
            out[-1][1] = n
        else:
            out.append([n, n])
    return ", ".join("%d" % a if a == b else "%d to %d" % (a, b) for a, b in out)


def weigh(folder, pats):
    """(pictures, MB on the disk as the game has them)"""
    n, b = 0, 0
    for p in pats:
        for f in glob.glob("%s/%s/%s.json" % (A, folder, p)):
            j = json.load(open(f))
            n += len(j["frames"]) if len(j["frames"]) and isinstance(j["frames"][0], list) else len(j["frames"])
            b += sum(os.path.getsize(q) for q in glob.glob(f[:-5] + "-[0-9]*.png"))
    return n, b / 1048576


def cut(d, name, side):
    p = Image.open("%s/one/%s_%s.png" % (d, name, side)).convert("RGBA")
    return p


def pair(o, k):
    """Both sides beside each other, `k` times the captured (two dots to one of the game's), feet on one line: (picture, where the feet's line is)."""
    ps = [cut(o["dir"], "%s-%s" % (o["kind"], o["key"]), s) for s in ("to", "from")]
    bs = [p.getbbox() or (300, 400, 340, 440) for p in ps]
    top, low = min(b[1] for b in bs), max(b[3] for b in bs)
    gap = 14
    im = Image.new("RGBA", (sum(b[2] - b[0] for b in bs) + gap, low - top), (0, 0, 0, 0))
    x = 0
    for p, b in zip(ps, bs):
        im.paste(p.crop((b[0], top, b[2], low)), (x, 0))
        x += b[2] - b[0] + gap
    return im.resize((im.width * k, im.height * k), Image.NEAREST), (440 - top) * k


def lay(items, k, wide, size, path, names=True, most=8):
    f1, f2 = ImageFont.truetype(FONT, size), ImageFont.truetype(FONT, max(10, int(size * 0.72)))
    rows, row, x, pad = [], [], 0, 26 if names else 10
    for no, o in items:
        im, foot = pair(o, k)
        t = ImageDraw.Draw(im).textlength(o["title"], f2) if names else 0
        w = max(im.width, int(t), int(f1.getlength(no))) + pad * 2
        if row and (x + w > wide or len(row) >= most):
            rows.append(row); row, x = [], 0
        row.append((no, o, im, foot, w)); x += w
    rows.append(row)
    lead = int(size * 2.5) if names else size + 4
    hs = [max(q[3] for q in r) + max(q[2].height - q[3] for q in r) + lead + pad for r in rows]
    page = Image.new("RGB", (wide, sum(hs) + pad), GROUND); d = ImageDraw.Draw(page); y = pad
    for r, h in zip(rows, hs):
        foot = y + max(q[3] for q in r); under = max(q[2].height - q[3] for q in r)
        spare = (wide - sum(q[4] for q in r)) // (len(r) + 1) if r is not rows[-1] else 0
        x = spare
        for no, o, im, ft, w in r:
            page.paste(im, (x + (w - im.width) // 2, foot - ft), im)
            c = x + w // 2
            d.text((c, foot + under + 4), no, INK, f1, anchor="ma")
            if names:
                d.text((c, foot + under + 8 + size), o["title"], DIM, f2, anchor="ma")
            x += w + spare
        y += h
    page.save(path, quality=90); print(path, page.size, "%.1f MB" % (os.path.getsize(path) / 1e6), "rows", [len(r) for r in rows])


def main():
    dirs, out = sys.argv[1:-1], sys.argv[-1]
    os.makedirs(out, exist_ok=True)
    got = []
    for d in dirs:
        for o in json.load(open(d + "/line_up.json")):
            got.append({**o, "dir": d})
    order = re.findall(r'"(\w+)": \d+', re.search(r"const FLOORS := \{(.*?)\}", open(os.path.join(ROOT, "godot/scripts/check_line_up.gd")).read(), re.S)[1])
    got.sort(key=lambda o: order.index(o["kind"]))
    seen, main_, more, at, text = {}, [], [], floors(), []
    said = {"troll_guard": "Brute, the red one", "dance_refl1": "the Ranger's", "dance_refl2": "the Mage's", "dance_refl3": "the Warlock's", "dance_refl4": "the Tinkerer's", "dance_refl5": "the Brawler's",
            "dance_refl6": "the Warrior's, axe", "dance_refl7": "the Warrior's, hammer", "palace_swant": "a torn wing", "guard_drawn": "sword drawn", "guard_bare": "shield, no spears", "guard_knightless": "no lance"}
    for o in got:
        k = o["kind"]
        flag, (folder, who) = next((f, v) for f, v in SETS.items() if k in v[1])
        o["title"] = o["name"]
        if k not in seen:
            seen[k] = [len(seen) + 1, 1]
            main_.append((str(seen[k][0]), o))
            keys = [q["key"] for q in got if q["kind"] == k]
            n, mb = weigh(folder, [FILES[k]] if k in FILES else keys)
            text.append("%2d | %s | %s | floor %s | --%s=1 | src/art/%s.ts | %d | %.1f | %d" % (seen[k][0], k, o["name"], span(at[k]) if at[k] else "called up only", flag, who[k].replace(", ", ".ts, src/art/"), n, mb, len(keys)))
        else:
            seen[k][1] += 1
            of = said.get(o["key"], re.sub(r"^(city2?|palace|guard|dance|troll)_", "", o["key"]))
            o["title"] = of if of[0].isupper() else "%s (%s)" % (o["name"], of)
            more.append(("%d%s" % (seen[k][0], "abcdefghijklmnop"[seen[k][1] - 1]), o))
    half = next(i for i, (no, _) in enumerate(main_) if int(no) > len(main_) // 2)
    lay(main_[:half], 2, 2400, 34, out + "/monsters_1.jpg")
    lay(main_[half:], 2, 2400, 34, out + "/monsters_2.jpg")
    lay(more, 2, 2400, 30, out + "/monsters_3.jpg")
    lay(main_ + more, 1, 2532, 18, out + "/monsters_phone.jpg", names=False, most=99)
    with open(out + "/list.txt", "w") as h:
        h.write("number | kind | its name in the game | floors | the switch that paints it | painted by | pictures | MB as PNG | bodies it is drawn in (monsters_3.jpg)\n" + "\n".join(text) + "\n")
    print(len(main_), "kinds", len(more), "more bodies")


main()
