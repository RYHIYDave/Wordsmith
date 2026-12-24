#!/usr/bin/env python3
"""THE THINGS PAINTED ANEW, INTO THE GAME (godot/scripts/items_anew.gd, --itemsanew=1). First: node --import tsx tools/items_anew_page.ts <raw>; then
  python3 tools/items_anew_bake.py <raw>
Writes, beside today's files and in their shape:
  assets/loot/icons_anew.png, .json    every picture of icons.png (what is not painted anew is taken over), the six heroes' arms (six:0..23) and the talons
  assets/hud/hud_anew.png              hud.png, dot for dot where it was
  assets/words/melds52_anew.png, class_melds_anew.png    the stones, where they were
  assets/loot/items_large.png, .json   the new menus' size: 54 dots a thing in 56, 36 a stone, 48 a button; baked from the solids, never scaled. Nothing loads it by itself.
  python3 tools/items_anew_bake.py words <raw> <out.png>    a sheet of every stone, today's above the new"""
import json, os, struct, sys
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "godot", "assets")
O = lambda p: Image.open(os.path.join(R, p)).convert("RGBA")
ICONS = json.load(open(R + "/loot/icons.json")); ICON = {p["key"]: p for p in ICONS}
LOOT, SIX, TAL, HUD, M52, CM = O("loot/icons.png"), O("loot/six_arms.png"), O("loot/talons.png"), O("hud/hud.png"), O("words/melds52.png"), O("words/class_melds.png")
HP = json.load(open(R + "/hud/hud.json"))["pics"]; M = json.load(open(R + "/words/melds52.json")); C = json.load(open(R + "/words/class_melds.json"))
SIXROW = ["scythe", "daggers", "gun", "swordshield", "arenasword", "twinswords", "flail", "wands"]
TALONS = ["talons:0", "talons:1", "talons:2", "u:dmcollectors", "u:dmlongburn", "u:dmunsigned"]
cut = lambda im, x, y, w, h: im.crop((int(x), int(y), int(x + w), int(y + h)))
def raw(d, box, k):
    f = f"{d}/{box}/{k}.rgba"
    if not os.path.exists(f): return None
    b = open(f, "rb").read(); w, h = struct.unpack("II", b[:8]); return Image.frombytes("RGBA", (w, h), b[8:])

# --- the words: every stone there is, by its place, and what of it is the sign
WORDS = {k[5:]: cut(LOOT, p["x"], p["y"], 24, 24) for k, p in ICON.items() if k.startswith("word:")}
for ids, sh in ((M["stones"], M52), (C["stones"], CM)):
    for k, at in ids.items(): WORDS.setdefault(k, cut(sh, at[0], at[1], 24, 24))
def greys():
    n = {}
    for w in WORDS.values():
        for c in {c for _, c in w.getcolors(999)}: n[c] = n.get(c, 0) + 1
    return {c for c, m in n.items() if m > len(WORDS) * 0.5}
GREY = greys()
def sign(w):
    """The sign, by its cells of two dots."""
    return {(x, y): w.getpixel((x * 2, y * 2)) for x in range(12) for y in range(12) if w.getpixel((x * 2, y * 2))[3] and w.getpixel((x * 2, y * 2)) not in GREY}
RANKS = set(M.get("ranks", {}))
def melded(k): return bool(sign_ticks(WORDS[k])) and k not in RANKS and not k.endswith("2")
def sign_ticks(w): return [w.getpixel((x * 2, 20)) for x in range(2, 10) if w.getpixel((x * 2, 20)) not in GREY and w.getpixel((x * 2, 20))[3]]
def stone(w, bare, k):
    """`w`'s sign to the cell as it is, sunk in the new stone: a dark lip toward the light, a pale one away from it. `k`: dots a cell."""
    o, S = bare.copy(), {(x * k + i, y * k + j): c for (x, y), c in sign(w).items() for i in range(k) for j in range(k)}
    def shade(at, f):
        if not (1 < at[0] < o.width - 2 and 1 < at[1] < o.height - 2): return
        r, g, b, a = o.getpixel(at)
        if a: o.putpixel(at, tuple(max(0, min(255, int(v * f))) for v in (r, g, b)) + (a,))
    for ds, f in ((((-1, 0), (0, -1)), 0.55), (((1, 0), (0, 1)), 1.3)):
        for at in {(x + dx, y + dy) for x, y in S for dx, dy in ds} - set(S): shade(at, f)
    for at, c in S.items(): o.putpixel(at, c)
    return o


def bake(d):
    st = {b: (raw(d, b, "stone"), raw(d, b, "meldstone")) for b in (39, 54)}
    word = lambda n, b: stone(WORDS[n], st[b][1 if melded(n) else 0], 2 if b == 39 else 3)
    old, small, large, kept = {}, {}, {}, []
    for k, p in ICON.items(): old[k] = (cut(LOOT, p["x"], p["y"], p["w"], p["h"]), p["ax"], p["ay"])
    for i in range(24): old[f"six:{i}"] = (cut(SIX, i * 33, 0, 32, 32), 16, 16)
    for i, k in enumerate(TALONS): old[k] = (cut(TAL, i * 33, 0, 32, 32), 16, 16)
    def even(im, least=0):
        w, h = max(least, im.width + im.width % 2), max(least, im.height + im.height % 2); o = Image.new("RGBA", (w, h)); o.alpha_composite(im, ((w - im.width) // 2, (h - im.height) // 2)); return o
    for k, (im, ax, ay) in old.items():
        if k.startswith("word:"): small[k] = (word(k[5:], 39), ax, ay); continue
        q = f"{SIXROW[int(k[4:]) // 3]}:{int(k[4:]) % 3}" if k.startswith("six:") else k
        n, l = raw(d, 39, q), raw(d, 54, q)
        if n is None: small[k] = (im, ax, ay); kept.append(k); continue
        slot = im.width == 32 and im.height == 32
        n = even(n, 40 if slot else 0); large[k] = even(l, 56 if slot else 0)
        # (it stands on the ground as today's did: its middle as far from the point as the old one's)
        x0, y0, x1, y1 = im.getbbox(); small[k] = (n, round(n.width / 2 + ax - (x0 + x1) / 2), round(n.height / 2 + ay - (y0 + y1) / 2))
    for k in WORDS: large["word:" + k] = word(k, 54)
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
        n = word(k[5:], 39) if k.startswith("word:") else raw(d, 39, {"gold": "gold:0", "potion": "hud:potion"}.get(k, k))
        if k in ("stone", "meldstone") or n is None: continue
        c = Image.new("RGBA", (w, h)); c.alpha_composite(n.crop((0, 0, min(w, n.width), min(h, n.height))), (max(0, (w - n.width) // 2), max(0, (h - n.height) // 2))); hud.paste(c, (x, y)); done += 1
    hud.save(R + "/hud/hud_anew.png", optimize=True)
    for ids, sh, f in ((M["stones"], M52, "melds52_anew"), (C["stones"], CM, "class_melds_anew")):
        o = sh.copy()
        for k, a in ids.items(): o.paste(stone(cut(sh, a[0], a[1], 24, 24), st[39][1 if melded(k) else 0], 2), (a[0], a[1]))
        o.save(f"{R}/words/{f}.png", optimize=True)
    print(f"small {len(small)} of today's {len(old)}, taken over as they are: {kept}")
    print("today's sheet", LOOT.size, "new", im.size, "large", big.size, len(large), "| hud", done, "of", len(HP), "| stones", len(WORDS), "melds", sum(melded(k) for k in WORDS))
    left = [k for k in HP if k.startswith("ability:") and raw(d, 39, k) is None]; print("buttons not painted:", left)


def words(d, out):
    st = (raw(d, 39, "stone"), raw(d, 39, "meldstone")); ks = list(WORDS); n = 32
    o = Image.new("RGB", (n * 50 + 8, ((len(ks) - 1) // n + 1) * 102 + 8), "#1b1848")
    for i, k in enumerate(ks):
        x, y = 8 + i % n * 50, 8 + i // n * 102
        for j, p in enumerate((WORDS[k], stone(WORDS[k], st[1 if melded(k) else 0], 2))): q = p.resize((48, 48), 0); o.paste(q, (x, y + j * 48), q)
    o.save(out); print(out, o.size, len(ks), "stones; greys", len(GREY))


if sys.argv[1] == "words": words(*sys.argv[2:4])
else: bake(sys.argv[1])
