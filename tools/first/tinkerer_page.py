"""Today's Tinkerer cut from the game's own baked file: python3 -I tools/first/tinkerer_page.py old <dir>   -> old_<list>_<side>_<i>.png (lists: 0 stand, 2 run)
A row of cut-outs on floors, feet on one line: ... row <out.png> <times> <floor,floor> <pictures...>
The page NOW | NEW, 2556 x 1179: ... page <out.jpg> <dir of old_*> <dir of the new cut-outs> <old:new, six>"""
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
    feet = {}
    for (v, l, i), f in where.items():
        if l not in (0, 2) or (l == 0 and i % 12):
            continue
        s, x, y, w, h, q = d["frames"][f]
        feet[f"old_{l}_{SIDES[v]}_{i}"] = [d["parts"][q]["ax"] * 2, d["parts"][q]["ay"] * 2]
        Image.open(ROOT + "/godot/assets/heroes_anew/" + d["sheets"][s]).convert("RGBA").crop((x, y, x + w, y + h)).save(f"{out}/old_{l}_{SIDES[v]}_{i}.png")
    json.dump(feet, open(out + "/floor_points.json", "w"))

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

def page(out, now, new, names):
    """NOW | NEW: the same sides, the same scale, two rows of three; `names`: <old>:<new> six times."""
    W, H, k = 2556, 1179, 4
    im = Image.new("RGB", (W, H), (74, 70, 84))
    px = im.load()
    for x in range(W // 2 - 2, W // 2 + 2):
        for y in range(H):
            px[x, y] = (30, 26, 42)
    shade = Image.new("L", (W, H), 0)
    d, put = ImageDraw.Draw(shade), []
    for half in (0, 1):
        for i, nm in enumerate(names):
            f = nm.split(":")[half]
            p = Image.open(f"{(now, new)[half]}/{f}.png").convert("RGBA")
            fx, fy = json.load(open((now, new)[half] + "/floor_points.json"))[f]
            p = p.resize((p.width * k, p.height * k), Image.NEAREST)
            cx, foot = half * W // 2 + (232, 640, 1040)[i % 3], (590, 1110)[i // 3]
            d.ellipse((cx - 84, foot - 34, cx + 84, foot + 34), fill=110)
            put.append((p, (cx - fx * k, foot - fy * k)))
    im = Image.composite(Image.new("RGB", (W, H), (22, 18, 34)), im, shade)
    for p, at in put:
        im.paste(p, at, p)
    f = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 76)
    t = ImageDraw.Draw(im)
    for half, w in ((0, "NOW"), (1, "NEW")):
        t.text((half * W // 2 + 44, 26), w, font=f, fill=(244, 240, 232))
    im.save(out, quality=94, subsampling=0)

if __name__ == "__main__":
    if sys.argv[1] == "old":
        old(sys.argv[2])
    elif sys.argv[1] == "page":
        page(sys.argv[2], sys.argv[3], sys.argv[4], sys.argv[5:])
    elif sys.argv[1] == "row":
        row(sys.argv[2], int(sys.argv[3]), sys.argv[4].split(","), sys.argv[5:])
