#!/usr/bin/env python3
"""THE THINGS PAINTED ANEW, INTO THE GAME (godot/scripts/items_anew.gd, --itemsanew=1). First: node --import tsx tools/items_anew_page.ts <raw>; then
  python3 tools/items_anew_bake.py <raw>
Writes, beside today's files and in their shape:
  assets/loot/icons_anew.png, .json    every picture of icons.png (what is not painted anew is taken over), the six heroes' arms (six:0..29) and the talons
  assets/hud/hud_anew.png              hud.png, dot for dot where it was
  assets/loot/items_large.png, .json   the new menus' size: 54 dots a thing in 56, 48 a button; baked from the solids, never scaled. Nothing loads it by itself.
(The runes are not made here: tools/runes_carved_bake.py. Whatever of today's sheets is a word is left out.)"""
import json, os, struct, sys
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "godot", "assets")
O = lambda p: Image.open(os.path.join(R, p)).convert("RGBA")
ICONS = [p for p in json.load(open(R + "/loot/icons.json")) if not p["key"].startswith("word:")]; ICON = {p["key"]: p for p in ICONS}
LOOT, SIX, TAL, HUD = O("loot/icons.png"), O("loot/six_arms.png"), O("loot/talons.png"), O("hud/hud.png")
HP = json.load(open(R + "/hud/hud.json"))["pics"]
SIXROW = ["scythe", "dagger", "gun", "roundshield", "gladius", "gladius2", "flail", "bonewand", "bonewand2", "dagger2"]
TALONS = ["talons:0", "talons:1", "talons:2", "u:dmcollectors", "u:dmlongburn", "u:dmunsigned"]
cut = lambda im, x, y, w, h: im.crop((int(x), int(y), int(x + w), int(y + h)))
def raw(d, box, k):
    f = f"{d}/{box}/{k}.rgba"
    if not os.path.exists(f): return None
    b = open(f, "rb").read(); w, h = struct.unpack("II", b[:8]); return Image.frombytes("RGBA", (w, h), b[8:])


def bake(d):
    old, small, large, kept = {}, {}, {}, []
    for k, p in ICON.items(): old[k] = (cut(LOOT, p["x"], p["y"], p["w"], p["h"]), p["ax"], p["ay"])
    for i in range(3 * len(SIXROW)): old[f"six:{i}"] = (cut(SIX, i * 33, 0, 32, 32), 16, 16)
    for i, k in enumerate(TALONS): old[k] = (cut(TAL, i * 33, 0, 32, 32), 16, 16)
    def even(im, least=0):
        w, h = max(least, im.width + im.width % 2), max(least, im.height + im.height % 2); o = Image.new("RGBA", (w, h)); o.alpha_composite(im, ((w - im.width) // 2, (h - im.height) // 2)); return o
    for k, (im, ax, ay) in old.items():
        q = f"{SIXROW[int(k[4:]) // 3]}:{int(k[4:]) % 3}" if k.startswith("six:") else k
        n, l = raw(d, 39, q), raw(d, 54, q)
        if n is None: small[k] = (im, ax, ay); kept.append(k); continue
        slot = im.width == 32 and im.height == 32
        n = even(n, 40 if slot else 0); large[k] = even(l, 56 if slot else 0)
        # (it stands on the ground as today's did: its middle as far from the point as the old one's)
        x0, y0, x1, y1 = im.getbbox(); small[k] = (n, round(n.width / 2 + ax - (x0 + x1) / 2), round(n.height / 2 + ay - (y0 + y1) / 2))
    for k in HP:
        if k.startswith("ability:") and raw(d, 54, k): large[k] = raw(d, 54, k)
    def pack(items, W):
        x = y = row = 0; at = {}
        for k, im in sorted(items.items(), key=lambda q: (-q[1].height, q[0])):
            if x + im.width > W: x, y, row = 0, y + row + 1, 0
            at[k] = (x, y); x += im.width + 1; row = max(row, im.height)
        o = Image.new("RGBA", (W, y + row))
        for k, im in items.items(): o.paste(im, at[k])
        return o, at
    im, at = pack({k: v[0] for k, v in small.items()}, 1024); im.save(R + "/loot/icons_anew.png", optimize=True)
    json.dump([{"key": k, "x": at[k][0], "y": at[k][1], "w": v[0].width, "h": v[0].height, "ax": v[1], "ay": v[2]} for k, v in small.items()], open(R + "/loot/icons_anew.json", "w"), separators=(",", ":"))
    big, ab = pack(large, 1024); big.save(R + "/loot/items_large.png", optimize=True)
    json.dump({k: [*ab[k], large[k].width, large[k].height] for k in large}, open(R + "/loot/items_large.json", "w"), separators=(",", ":"))
    hud, done = HUD.copy(), 0
    for k, p in HP.items():
        x, y, w, h = p[:4]
        n = raw(d, 39, {"gold": "gold:0", "potion": "hud:potion"}.get(k, k))
        if k in ("stone", "meldstone") or n is None: continue
        c = Image.new("RGBA", (w, h)); c.alpha_composite(n.crop((0, 0, min(w, n.width), min(h, n.height))), (max(0, (w - n.width) // 2), max(0, (h - n.height) // 2))); hud.paste(c, (x, y)); done += 1
    hud.save(R + "/hud/hud_anew.png", optimize=True)
    print(f"small {len(small)} of today's {len(old)}, taken over as they are: {kept}")
    print("today's sheet", LOOT.size, "new", im.size, "large", big.size, len(large), "| hud", done, "of", len(HP))
    left = [k for k in HP if k.startswith("ability:") and raw(d, 39, k) is None]; print("buttons not painted:", left)


bake(sys.argv[1])
