"""A FLOOR LAID NEW ON EACH VISIT (godot/scripts/new_floor.gd): a floor's layings side by side, for him to see, from their files.

Each laying (godot/assets/newfloor/layouts.json: today's first) drawn from its layout.json as the map of the whole floor, turned as
the game shows it (the floor's x to the lower right, its y to the lower left): the ground he may walk on, the walls, where he comes
in (green), the boss's hall (red ring), the chests (gold), the waypoint (cyan), the levers (orange), the fallen wordsmith (white),
the doors and gates (brown), the set rooms outlined (the lever's gated room, the Stoker's way, the cell row...); floor 4's miners'
strongbox and floor 5's keybearers (pink), the Fleshmancer's bone heaps (bone white) and the cage up the shaft (violet); on the open
floors (land.json, holds.json) the stronghold's gate (purple) and its altar, floor 9's troll chieftain and mist wolf (pink), their camp
and glade outlined.

    python3 tools/new_floor_sheet.py <today's name, e.g. floor1v4> <out.png> [how many, 4]
"""
import gzip
import json
import os
import sys

from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "godot", "assets")
CELL = 620  # each map's square on the sheet

FLOOR = (118, 112, 104)
WALL = (40, 38, 52)
SET = {"gated": (255, 150, 40), "nook": (255, 150, 40), "locks": (190, 110, 255), "stoker": (140, 230, 120), "row": (150, 170, 255),
       "temple": (220, 90, 200), "breach": (90, 200, 200)}
SET_NAMES = {"gated": "the lever's gate", "locks": "room that locks", "stoker": "the Stoker's way", "row": "the cell row", "temple": "the temple",
             "breach": "the diggers' breach"}
TITLES = {"floor1v4": "Floor 1, the King's Tomb", "floor2v3": "Floor 2, the Headsman's Yard", "floor3v4": "Floor 3, the Chained One's Pit",
          "floor4v4": "Floor 4, the Ossuary", "floor5v4": "Floor 5, the Fleshmancer's Lair", "floor9": "Floor 9, the Pinewood"}
HOLD = (170, 90, 255)
NAMED = {"warchief": "troll chieftain", "mistwolf": "mist wolf"}
KEYB = (255, 90, 160)
HEAP = (235, 225, 190)
SHAFT = (150, 110, 255)



def _layout(name):
    """A laying's layout: as it is, or zipped (tools/new_floor_pack.py)."""
    p = os.path.join(ROOT, name, "layout.json")
    if os.path.exists(p):
        return json.load(open(p))
    return json.loads(gzip.decompress(open(p + ".gz", "rb").read()))

def font(size):
    for f in ("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf"):
        if os.path.exists(f):
            return ImageFont.truetype(f, size)
    return ImageFont.load_default()


def draw(name):
    """The laying's map, turned as the game shows it, fitted to a cell: each tile a diamond."""
    L = _layout(name)
    w, h = L["w"], L["h"]
    walk = L["walk"] or L["tiles"]
    shown = [(i % w, i // w) for i in range(w * h) if walk[i] or L["tiles"][i] == 2]
    # (the open floors: the land is all wall but where he may walk; only the wall at the ground's edge shown, the map fitted to it)
    if os.path.exists(os.path.join(ROOT, name, "land.json")):
        near = lambda x, y: any(0 <= x + dx < w and 0 <= y + dy < h and walk[(y + dy) * w + x + dx] for dx in (-1, 0, 1) for dy in (-1, 0, 1))
        shown = [(x, y) for x, y in shown if walk[y * w + x] or near(x, y)]
    iso = lambda x, y: (x - y, (x + y) / 2.0)
    xs = [iso(x, y)[0] for x, y in shown] + [iso(x + 1, y)[0] for x, y in shown] + [iso(x, y + 1)[0] for x, y in shown]
    ys = [iso(x, y)[1] for x, y in shown] + [iso(x + 1, y + 1)[1] for x, y in shown]
    x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys)
    S = min((CELL - 30) / (x1 - x0), (CELL - 80) / (y1 - y0))
    im = Image.new("RGBA", (int((x1 - x0) * S) + 2, int((y1 - y0) * S) + 2), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    P = lambda x, y: ((iso(x, y)[0] - x0) * S, (iso(x, y)[1] - y0) * S)
    diamond = lambda x, y, x2, y2: [P(x, y), P(x2, y), P(x2, y2), P(x, y2)]
    for x, y in shown:
        i = y * w + x
        c = FLOOR if walk[i] else WALL if L["tiles"][i] == 2 else (90, 86, 80)
        d.polygon(diamond(x, y, x + 1, y + 1), fill=c + (255,))
    for dr in L.get("doors", []):
        for t in dr.get("tiles", []):
            x, y = (t[0], t[1]) if isinstance(t, list) else (t % w, t // w)
            d.polygon(diamond(x, y, x + 1, y + 1), fill=(170, 100, 40, 255))
    for r in L["rooms"]:
        box = diamond(r["x"], r["y"], r["x"] + r["w"], r["y"] + r["h"])
        for f, col in SET.items():
            if r.get(f):
                d.polygon(box, outline=col + (255,), width=2)
        if r["kind"] == "boss":
            d.polygon(box, outline=(230, 40, 40, 255), width=3)

    def dot(x, y, col, r=6):
        cx, cy = P(x, y)
        d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=col + (255,), outline=(0, 0, 0, 255), width=2)

    for p in L.get("props", []):
        if p["kind"] == "chest":
            cx, cy = P(p["tx"] + 0.5, p["ty"] + 0.5)
            d.rectangle([cx - 5, cy - 5, cx + 5, cy + 5], fill=(255, 200, 40, 255), outline=(0, 0, 0, 255), width=2)
    for v in L.get("levers", []):
        dot(v["x"] + 0.5, v["y"] + 0.5, (255, 150, 40), 5)
    if L.get("waypoint"):
        dot(L["waypoint"]["x"], L["waypoint"]["y"], (60, 230, 240), 7)
    if L.get("body"):
        dot(L["body"]["x"], L["body"]["y"], (255, 255, 255), 6)
    if L.get("breach"):
        dot(L["breach"]["box"][0] + 0.5, L["breach"]["box"][1] + 0.5, KEYB, 6)
    if L.get("keyGate"):
        for k in ("knife", "flame"):
            dot(L["keyGate"][k]["x"], L["keyGate"][k]["y"], KEYB, 6)
    for q in L.get("heaps") or []:
        dot(q["x"], q["y"], HEAP, 6)
    shaft = (L.get("ways") or {}).get("shaft")
    if shaft:
        dot(shaft["x"] + 0.5, shaft["y"] + 0.5, SHAFT, 7)
    # (the open floors: the side bosses' lairs outlined, the side bosses, the strongholds' gates and altars)
    here = os.path.join(ROOT, name)
    if os.path.exists(os.path.join(here, "land.json")):
        areas = json.load(open(os.path.join(here, "land.json"))).get("areas", [])
        for role in ("lair", "side"):
            ks = [a for a in areas if a["role"] == role]
            if ks:
                b = ks[-1]["blob"]
                import math
                pts = [P(b["x"] + math.cos(t / 24 * 6.2832) * b["rx"] * math.cos(b["rot"]) - math.sin(t / 24 * 6.2832) * b["ry"] * math.sin(b["rot"]),
                         b["y"] + math.cos(t / 24 * 6.2832) * b["rx"] * math.sin(b["rot"]) + math.sin(t / 24 * 6.2832) * b["ry"] * math.cos(b["rot"])) for t in range(24)]
                d.polygon(pts, outline=KEYB + (255,), width=2)
    if os.path.exists(os.path.join(here, "monsters.json")):
        for m in json.load(open(os.path.join(here, "monsters.json")))["monsters"]:
            if m["kind"] in NAMED:
                dot(m["x"], m["y"], KEYB, 7)
    if os.path.exists(os.path.join(here, "holds.json")):
        for q in json.load(open(os.path.join(here, "holds.json")))["holds"]:
            cx, cy = P(q["gx"], q["gy"] + 0.5)
            d.rectangle([cx - 7, cy - 7, cx + 7, cy + 7], fill=HOLD + (255,), outline=(0, 0, 0, 255), width=2)
    if L.get("boss"):
        dot(L["boss"]["x"], L["boss"]["y"], (230, 40, 40), 8)
    dot(L["start"]["x"], L["start"]["y"], (60, 220, 90), 8)
    if L.get("waypoint"):
        dot(L["waypoint"]["x"] + 1.5, L["waypoint"]["y"] - 1.5, (60, 230, 240), 6)
    # (the chests on top, so that a side boss's mark beside one does not hide it)
    for p in L.get("props", []):
        if p["kind"] == "chest":
            cx, cy = P(p["tx"] + 0.5, p["ty"] + 0.5)
            d.rectangle([cx - 5, cy - 5, cx + 5, cy + 5], fill=(255, 200, 40, 255), outline=(0, 0, 0, 255), width=2)
    return im, L


def main():
    base, out = sys.argv[1], sys.argv[2]
    most = int(sys.argv[3]) if len(sys.argv) > 3 else 4
    entry = json.load(open(os.path.join(ROOT, "newfloor", "layouts.json")))[base]
    names = [e["name"] for e in entry["layings"]][:most]
    sheet = Image.new("RGB", (CELL * len(names), CELL + 90), (16, 14, 22))
    d = ImageDraw.Draw(sheet)
    d.text((16, 10), "%s: the same floor laid %d ways (one is picked each time you come in)" % (TITLES.get(base, base), len(names)), fill=(235, 230, 220), font=font(26))
    for k, nm in enumerate(names):
        pic, L = draw(nm)
        x0 = k * CELL + (CELL - pic.width) // 2
        y0 = 60 + 50 + (CELL - 70 - pic.height) // 2
        sheet.paste(pic, (x0, y0), pic)
        label = "Today's" if nm == base else "New %d" % k
        d.text((k * CELL + 16, 62), label, fill=(120, 230, 240) if nm != base else (235, 230, 220), font=font(24))
        d.text((k * CELL + 16, 92), "%d by %d tiles, seed %d" % (L["w"], L["h"], L["seed"]), fill=(170, 165, 160), font=font(16))
    key = [("where you come in", (60, 220, 90)), ("the boss", (230, 40, 40)), ("chest", (255, 200, 40)), ("waypoint", (60, 230, 240)),
           ("lever", (255, 150, 40)), ("fallen wordsmith", (255, 255, 255)), ("door or gate", (150, 90, 40))]
    flags = set()
    for nm in names:
        LL = _layout(nm)
        for r in LL["rooms"]:
            flags.update(f for f in SET_NAMES if r.get(f))
    if LL.get("breach"):
        key.append(("miners' strongbox", KEYB))
    if LL.get("keyGate"):
        key.append(("the keybearers", KEYB))
    if LL.get("heaps"):
        key.append(("bone heaps", HEAP))
    if (LL.get("ways") or {}).get("shaft"):
        key.append(("cage up the shaft", SHAFT))
    if os.path.exists(os.path.join(ROOT, names[-1], "holds.json")):
        key.append(("the stronghold's gate", HOLD))
    if os.path.exists(os.path.join(ROOT, names[-1], "land.json")) and base == "floor9":
        key.append(("troll chieftain, mist wolf (and their camp, glade)", KEYB))
    key += [("(outline) " + SET_NAMES[f], SET[f]) for f in SET_NAMES if f in flags]
    x = 16
    for t, col in key:
        d.rectangle([x, CELL + 58, x + 16, CELL + 74], fill=col)
        d.text((x + 22, CELL + 56), t, fill=(200, 195, 190), font=font(16))
        x += 40 + int(d.textlength(t, font=font(16)))
    sheet.save(out)
    print("written %s: %s" % (out, ", ".join(names)))


if __name__ == "__main__":
    main()
