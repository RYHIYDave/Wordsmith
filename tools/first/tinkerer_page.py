"""Today's Tinkerer cut from the game's own baked file: python3 -I tools/first/tinkerer_page.py old <dir>   -> old_<list>_<side>_<i>.png (lists: 0 stand, 2 run)
A row of cut-outs on floors, feet on one line: ... row <out.png> <times> <floor,floor> <pictures...>
The page NOW | NEW, 2556 x 1179: ... page <out.jpg> <dir with old_* and the new cut-outs>"""
import json, os, sys, warnings
warnings.filterwarnings("ignore")
from PIL import Image, ImageDraw, ImageFont
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
FLOOR = {"dark": (38, 34, 52), "pale": (150, 144, 140), "red": (104, 40, 44), "grey": (96, 92, 104)}
SIDES = ["front", "back", "toward", "frontL", "sideL", "backL", "away", "side"]

def old(out):
    d = json.load(open(ROOT + "/godot/assets/heroes_anew/tinkerer.json"))
    k = next(q for q in d["keys"] if q["place"] == "dungeon")
    at = k["at"]
    where = {(at[i], at[i + 1], at[i + 2]): at[i + 3] for i in range(0, len(at), 4)}
    os.makedirs(out, exist_ok=True)
    for (v, l, i), f in where.items():
        if l not in (0, 2) or (l == 0 and i % 12):
            continue
        s, x, y, w, h, _p = d["frames"][f]
        Image.open(ROOT + "/godot/assets/heroes_anew/" + d["sheets"][s]).convert("RGBA").crop((x, y, x + w, y + h)).save(f"{out}/old_{l}_{SIDES[v]}_{i}.png")
    print("lists", k["lens"][0][:3])

def row(out, k, floors, names):
    pics = [Image.open(n).convert("RGBA") for n in names]
    pics = [p.crop(p.getbbox()) for p in pics]
    h, w, gap = max(p.height for p in pics) + 8, sum(p.width + 8 for p in pics) + 8, 8
    im = Image.new("RGB", (w, h * len(floors)))
    for r, f in enumerate(floors):
        im.paste(FLOOR[f], (0, r * h, w, r * h + h))
        x = gap
        for p in pics:
            im.paste(p, (x, r * h + h - 4 - p.height), p)
            x += p.width + gap
    im.resize((w * k, h * len(floors) * k), Image.NEAREST).save(out)

if __name__ == "__main__":
    if sys.argv[1] == "old":
        old(sys.argv[2])
    elif sys.argv[1] == "row":
        row(sys.argv[2], int(sys.argv[3]), sys.argv[4].split(","), sys.argv[5:])
