# Run: python3 tools/audit/monster_heads.py [figure ...]   (from the repository's root; no figure: every monster figure; --sheet DIR writes each one's standing picture, 4x, with a mark every 5 game pixels over its floor point)
#
# THE MONSTERS' HEADS (the launch audit, 13 Dec 2026; godot/scripts/bars_by_figure.gd TOPS): a figure's top, in game pixels over its
# floor point, read from its standing picture as the game draws it: the front's first frame (frames[0]), its highest row with any
# pixel more than faintly opaque (alpha over 8), over the part's anchor (ay), at the part's density (sheet pixels to a game pixel).
# Beside it, the top the game gives it today: FIGURE_SIZE (godot/assets/fx/looks.json) of the figure's own name, else of its kind
# (monster.gd _head), and the difference. This is the picture's top: a raised weapon, a banner pole or a tall crest counts. Where
# the bar is to stand over the HEAD, look at the picture (--sheet) before taking the number.
import glob
import gzip
import json
import os
import re
import sys

from PIL import Image, ImageDraw

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "godot", "assets")
MON = os.path.join(ROOT, "monsters")


def figure(name):
    return json.load(open(os.path.join(MON, name + ".json")))


def standing(name):
    d = figure(name)
    sh, x, y, w, h, pi = d["frames"][0][:6]
    p = d["parts"][pi]
    im = Image.open(os.path.join(MON, d["sheets"][sh])).convert("RGBA").crop((x, y, x + w, y + h))
    return im, p


def top(name):
    im, p = standing(name)
    a = im.getchannel("A").load()
    den = p.get("density", 1)
    for r in range(im.height):
        if any(a[c, r] > 8 for c in range(im.width)):
            return p["ay"] - r / den
    return None


def kinds():
    out = {}
    for f in glob.glob(os.path.join(ROOT, "*", "monsters.json*")):
        try:
            d = json.load(gzip.open(f) if f.endswith(".gz") else open(f))
        except Exception:
            continue
        for m in d.get("monsters", []):
            out.setdefault(m["figure"], m["kind"])
    return out


def sheet(name, out_dir):
    im, p = standing(name)
    den = p.get("density", 1)
    k = 4
    big = im.resize((im.width * k, im.height * k), Image.NEAREST)
    c = Image.new("RGBA", (big.width + 60, big.height), (40, 40, 48, 255))
    c.paste(big, (60, 0), big)
    d = ImageDraw.Draw(c)
    gp = 0
    while True:
        row = (p["ay"] - gp) * den * k
        if row < 0:
            break
        if row <= c.height:
            d.line((40 if gp % 10 == 0 else 50, row, c.width, row), fill=(255, 80, 80, 140) if gp % 10 == 0 else (255, 200, 80, 70))
            if gp % 10 == 0:
                d.text((2, row - 6), str(gp), fill=(255, 255, 255, 255))
        gp += 5
    c.save(os.path.join(out_dir, name + ".png"))


def main(argv):
    out_dir = None
    if "--sheet" in argv:
        i = argv.index("--sheet")
        out_dir = argv[i + 1]
        argv = argv[:i] + argv[i + 2:]
        os.makedirs(out_dir, exist_ok=True)
    fs = json.load(open(os.path.join(ROOT, "fx", "looks.json")))["FIGURE_SIZE"]
    kind_of = kinds()
    names = argv or sorted(os.path.basename(f)[:-5] for f in glob.glob(os.path.join(MON, "*.json")) if not f.endswith("_lists.json") and not f.endswith("/lists.json"))
    for n in names:
        try:
            t = top(n)
        except Exception:
            continue
        base = re.sub(r"(_\d+|\d+k?)$", "", n)
        kind = kind_of.get(n) or kind_of.get(re.sub(r"_\d+$", "", n)) or kind_of.get(base) or base
        # (monster.gd _head: FIGURE_SIZE of the figure's own name, else of its kind; "own" where it has an entry of its own)
        whose = "own" if n in fs else "kind"
        took = fs.get(n, fs.get(kind, {})).get("top")
        diff = "" if took is None or t is None else "%+.1f" % (t - took)
        print("%-16s kind %-12s takes %-6s (%s) top %-6s %s" % (n, kind, took, whose, t, diff))
        if out_dir:
            sheet(n, out_dir)


if __name__ == "__main__":
    main(sys.argv[1:])
