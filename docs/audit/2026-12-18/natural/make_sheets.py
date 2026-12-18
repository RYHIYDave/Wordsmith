"""THE NATURAL CHECK, BOSSES: one contact sheet per boss or champion, from the baked figures exactly as the game holds them
(godot/assets/monsters/<figure>.json and its sheets). One row per painted side, named in plain words; across it, the standing
frame at the game's own size, then at 3 times: the first frame of standing, the walk's first and middle frames, and of each
other move its first frame, its wind-up (about a third in), its blow (about the middle), and its end. Run from the repository's
root:  python3 docs/audit/2026-12-18/natural/make_sheets.py <out folder> [figure ...]
Nothing of the game is changed: pictures only."""
import json
import os
import sys

from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..", ".."))
MON = os.path.join(ROOT, "godot", "assets", "monsters")
BG = (30, 27, 38, 255)
FONT = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 14)
BIG = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 20)
# (the sides as the game numbers them: two, four, or eight in the heroes' order, baked_figure.gd EIGHT_ORDER)
TWO = ["facing you", "from behind"]
FOUR = ["facing you, turned right", "from behind, turned right", "facing you, turned left", "from behind, turned left"]
EIGHT = ["facing you, turned right", "from behind, turned right", "facing you", "facing you, turned left", "side-on, facing left",
         "from behind, turned left", "from behind", "side-on, facing right"]
FIGURES = ["warden", "wsboss", "qgolem", "qgolem4", "chief4", "chieftain", "warchief", "warchief8", "princess", "prince", "queen",
           "gqueen", "gking", "gking_1", "gking_2", "hshape", "moth", "chained", "chained1", "chained2", "ratking", "fleshmancer",
           "amalgam", "climber8", "irons8", "turnkey8", "champion"]
ALL_LISTS = json.load(open(os.path.join(MON, "lists.json")))
# (lists kept beside their own places: the cell row's two, the wall's climber; the war chief's redraw has the war chief's)
for extra in ("cellrow/lists.json", "climber/lists.json"):
    p = os.path.join(ROOT, "godot", "assets", extra)
    if os.path.exists(p):
        ALL_LISTS.update(json.load(open(p)))
ALL_LISTS.setdefault("warchief8", ALL_LISTS.get("warchief"))


def lists_of(name, n):
    for p in (os.path.join(MON, name + "_lists.json"),):
        if os.path.exists(p):
            return [l["name"] for l in json.load(open(p))["lists"]]
    base = name.split("_")[0] if name not in ALL_LISTS else name
    if name in ALL_LISTS:
        return [l["name"] for l in ALL_LISTS[name]["lists"]]
    if base in ALL_LISTS and len(ALL_LISTS[base]["lists"]) >= n:
        return [l["name"] for l in ALL_LISTS[base]["lists"]]
    return ["list %d" % (k + 1) for k in range(n)]


def side_names(n):
    # (one more than two, four or eight: its own true back, drawn in place of the mirrored back: baked_figure.gd true_back)
    back = ["from behind, turned right (its own true back)"]
    return {2: TWO, 3: TWO + back, 4: FOUR, 5: FOUR + back, 8: EIGHT, 9: EIGHT + back}.get(n, ["side %d" % (k + 1) for k in range(n)])


class Fig:
    def __init__(self, name):
        self.d = json.load(open(os.path.join(MON, name + ".json")))
        self.name = name
        self.img = {}
        self.idx = {}
        at = self.d["at"]
        for k in range(0, len(at), 4):
            self.idx[(at[k], at[k + 1], at[k + 2])] = at[k + 3]

    def sheet(self, si):
        if si not in self.img:
            self.img[si] = Image.open(os.path.join(MON, self.d["sheets"][si])).convert("RGBA")
        return self.img[si]

    def frame(self, side, l, i):
        fi = self.idx.get((side, l, i))
        if fi is None:
            return None
        sh, x, y, w, h, pi = self.d["frames"][fi]
        p = self.d["parts"][pi]
        im = self.sheet(sh).crop((x, y, x + w, y + h))
        dens = p.get("density", 1)
        if dens != 1:
            im = im.resize((max(1, round(w / dens)), max(1, round(h / dens))), Image.NEAREST)
        return im, p["ax"], p["ay"]


def picks(lname, n):
    if n <= 0:
        return []
    if lname == "idle":
        return [0]
    if lname == "walk":
        return sorted(set([0, n // 2]))
    return sorted(set([0, round((n - 1) * 0.35), round((n - 1) * 0.55), n - 1]))


def make(name, out):
    f = Fig(name)
    lens = f.d["lens"]
    sides = len(lens)
    lnames = lists_of(name, len(lens[0]))
    S = 3
    rows = []
    for v in range(sides):
        items = []
        for l, ln in enumerate(lnames[: len(lens[v])]):
            for i in picks(ln, lens[v][l]):
                got = f.frame(v, l, i)
                if got:
                    items.append((got, "%s %d/%d" % (ln, i + 1, lens[v][l])))
        if not items:
            continue
        top = max(int(ay) for (_, _, ay), _ in items)
        low = max(int(im.height - ay) for (im, _, ay), _ in items)
        stand = items[0][0]
        cw = max(im.width for (im, _, _), _ in items)
        W = stand[0].width + 16 + len(items) * (cw * S + 6) + 10
        H = (top + low) * S + 24
        row = Image.new("RGBA", (W, H + 26), BG)
        d = ImageDraw.Draw(row)
        d.text((6, 2), side_names(sides)[v] if v < len(side_names(sides)) else "side %d" % (v + 1), font=BIG, fill=(255, 220, 160))
        im0, ax0, ay0 = stand
        row.alpha_composite(im0, (6, 26 + (top - int(ay0)) * S + (top + low) * S - (top + low)))
        x = im0.width + 16
        for (im, ax, ay), lab in items:
            big = im.resize((im.width * S, im.height * S), Image.NEAREST)
            row.alpha_composite(big, (x + (cw - im.width) * S // 2, 26 + (top - int(ay)) * S))
            d.text((x, 26 + (top + low) * S + 4), lab, font=FONT, fill=(220, 216, 226))
            x += cw * S + 6
        rows.append(row)
    W = max(r.width for r in rows)
    H = sum(r.height + 8 for r in rows) + 40
    sheet = Image.new("RGBA", (W, H), BG)
    d = ImageDraw.Draw(sheet)
    d.text((8, 8), "%s: %d painted sides; standing at the game's own size, then its moves at 3 times" % (f.d.get("figure", name), sides), font=BIG, fill=(240, 236, 226))
    y = 40
    for r in rows:
        sheet.alpha_composite(r, (0, y))
        y += r.height + 8
    sheet.convert("RGB").save(os.path.join(out, name + ".png"), optimize=True)
    return sides, lnames, [len(x) for x in lens]


if __name__ == "__main__":
    out = sys.argv[1]
    os.makedirs(out, exist_ok=True)
    for name in (sys.argv[2:] or FIGURES):
        try:
            print(name, make(name, out))
        except Exception as e:  # noqa: BLE001
            print(name, "FAILED", e)
