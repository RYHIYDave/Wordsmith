"""Today's Tinkerer cut from the game's own baked file: python3 -I tools/first/tinkerer_page.py old <dir>   -> old_<list>_<side>_<i>.png (lists: 0 stand, 2 run)
A row of cut-outs on floors, feet on one line: ... row <out.png> <times> <floor,floor> <pictures...>
The three holds, 2556 x 1179: ... holds <out.jpg> <dir of the cut-outs> (A_stand_frontL ... C_run_frontL). The one picked, 2556 x 1179: ... shoulder <out.jpg> <dir of the cut-outs> (B_stand_front ...). Black shapes beside others': ... shapes <out.png> <times> <pictures...>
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

def holds(out, d):
    """A | B | C: each its stand as large as fits, its run small beneath it, feet on two lines."""
    W, H, big, small = 2556, 1179, 9, 3
    im, col = Image.new("RGB", (W, H), (56, 52, 68)), W // 3
    shade, put, at = Image.new("L", (W, H), 0), [], json.load(open(d + "/floor_points.json"))
    s = ImageDraw.Draw(shade)
    for i, c in enumerate("ABC"):
        for mv, k, line in (("stand", big, 812), ("run", small, 1146)):
            n = f"{c}_{mv}_frontL"
            p = Image.open(f"{d}/{n}.png").convert("RGBA")
            fx, fy = at[n]
            p = p.resize((p.width * k, p.height * k), Image.NEAREST)
            x, y = i * col + (col - p.width) // 2 + (20 if k == big else 0), line - fy * k
            print(n, p.size, "from", x - i * col, y, "to", x - i * col + p.width, y + p.height)
            cx = x + fx * k
            s.ellipse((cx - 21 * k, line - 8 * k, cx + 21 * k, line + 8 * k), fill=120)
            put.append((p, (x, y)))
    im = Image.composite(Image.new("RGB", (W, H), (20, 16, 30)), im, shade)
    t = ImageDraw.Draw(im)
    for i in (1, 2):
        t.rectangle((i * col - 2, 0, i * col + 1, H), fill=(30, 26, 42))
    for p, a in put:
        im.paste(p, a, p)
    f = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 150)
    for i, c in enumerate("ABC"):
        t.text((i * col + 40, 14), c, font=f, fill=(244, 240, 232))
    im.save(out, quality=94, subsampling=0)

def shoulder(out, d):
    """ON HER RIGHT SHOULDER: standing from the front right and the front left, large; running and from behind, small. No words."""
    W, H = 2556, 1179
    im, shade, put, at = Image.new("RGB", (W, H), (56, 52, 68)), Image.new("L", (W, H), 0), [], json.load(open(d + "/floor_points.json"))
    s = ImageDraw.Draw(shade)
    for n, k, cx, line in (("B_stand_front", 11, 370, 1010), ("B_stand_frontL", 11, 1060, 1010), ("B_run_front_11", 5, 1840, 500), ("B_run_frontL", 5, 2290, 500), ("B_stand_back", 5, 1840, 1070), ("B_stand_backL", 5, 2290, 1070)):
        p = Image.open(f"{d}/{n}.png").convert("RGBA")
        fx, fy = at[n]
        p = p.resize((p.width * k, p.height * k), Image.NEAREST)
        x, y = cx - fx * k, line - fy * k
        print(n, "from", x, y, "to", x + p.width, y + p.height)
        s.ellipse((cx - 21 * k, line - 8 * k, cx + 21 * k, line + 8 * k), fill=120)
        put.append((p, (x, y)))
    im = Image.composite(Image.new("RGB", (W, H), (20, 16, 30)), im, shade)
    for p, a in put:
        im.paste(p, a, p)
    im.save(out, quality=94, subsampling=0)

def shapes(out, k, names):
    """Flat black shapes, feet on one line."""
    pics = [Image.open(n).convert("RGBA") for n in names]
    pics = [p.crop(p.getbbox()) for p in pics]
    h, x = max(p.height for p in pics) + 8, 8
    im = Image.new("RGB", (sum(p.width + 10 for p in pics) + 8, h), (168, 164, 170))
    for p in pics:
        im.paste((10, 8, 16), (x, h - 4 - p.height), p.split()[3].point(lambda v: 255 if v else 0))
        x += p.width + 10
    im.resize((im.width * k, h * k), Image.NEAREST).save(out)

if __name__ == "__main__":
    if sys.argv[1] == "old":
        old(sys.argv[2])
    elif sys.argv[1] == "page":
        page(sys.argv[2], sys.argv[3], sys.argv[4], sys.argv[5:])
    elif sys.argv[1] == "holds":
        holds(sys.argv[2], sys.argv[3])
    elif sys.argv[1] == "shoulder":
        shoulder(sys.argv[2], sys.argv[3])
    elif sys.argv[1] == "shapes":
        shapes(sys.argv[2], int(sys.argv[3]), sys.argv[4:])
    elif sys.argv[1] == "row":
        row(sys.argv[2], int(sys.argv[3]), sys.argv[4].split(","), sys.argv[5:])
