#!/usr/bin/env python3
"""THE ONE PAGE OF THE THINGS PAINTED ANEW. First: node --import tsx tools/items_anew_page.ts <raw>; then
  python3 tools/items_anew_page.py pics <raw> <pics>       the pictures alone (40 dots a thing, 24 a stone, 32 a button), the words' signs laid in their stones
  python3 tools/items_anew_page.py page <pics> <bag today.png> <bag new.png> <out.png>"""
import glob, json, os, struct, sys
from PIL import Image, ImageDraw, ImageFont
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
A = os.path.join(R, "godot", "assets")
ICONS = {p["key"]: p for p in json.load(open(A + "/loot/icons.json"))}
SHEET, SIX = Image.open(A + "/loot/icons.png").convert("RGBA"), Image.open(A + "/loot/six_arms.png").convert("RGBA")
HUD, HUDP = json.load(open(A + "/hud/hud.json"))["pics"], Image.open(A + "/hud/hud.png").convert("RGBA")
SIXROW = ["scythe", "daggers", "gun", "swordshield", None, None, "flail", "wands"]


def today(key):
    k, _, q = key.partition(":")
    if k in SIXROW:
        x = (SIXROW.index(k) * 3 + int(q)) * 33
        return SIX.crop((x, 0, x + 32, 32))
    if key in ICONS:
        p = ICONS[key]
        return SHEET.crop((p["x"], p["y"], p["x"] + p["w"], p["y"] + p["h"]))
    x, y, w, h = HUD[key][:4]
    return HUDP.crop((x, y, x + w, y + h))


# what of a word's picture is stone: every colour that stands at its border or is met in more than half of all words
WORDS = [k for k in ICONS if k.startswith("word:")]
def stone_colours():
    n = {}
    for k in WORDS:
        for c in {c for _, c in today(k).getcolors(999)}:
            n[c] = n.get(c, 0) + 1
    return {c for c, m in n.items() if m > len(WORDS) * 0.5}


def cut_in(stone, word, greys):
    """The sign to the dot as it is, sunk in the stone: a dark lip toward the light, a pale one away from it."""
    o, w = stone.copy(), today("word:" + word)
    sign = {(x, y): w.getpixel((x, y)) for x in range(24) for y in range(24) if w.getpixel((x, y))[3] and w.getpixel((x, y)) not in greys}
    def shade(at, k):
        r, g, b, a = o.getpixel(at)
        if a: o.putpixel(at, tuple(max(0, min(255, int(v * k))) for v in (r, g, b)) + (a,))
    for x, y in {(x + dx, y + dy) for x, y in sign for dx, dy in ((-1, 0), (0, -1))} - set(sign):
        if 1 < x < 22 and 1 < y < 22: shade((x, y), 0.55)
    for x, y in {(x + dx, y + dy) for x, y in sign for dx, dy in ((1, 0), (0, 1))} - set(sign):
        if 1 < x < 22 and 1 < y < 22: shade((x, y), 1.3)
    for at, c in sign.items(): o.putpixel(at, c)
    return o


def pics(raw, out):
    os.makedirs(out, exist_ok=True)
    got = {}
    for f in glob.glob(raw + "/*.rgba"):
        b = open(f, "rb").read(); w, h = struct.unpack("II", b[:8])
        got[os.path.basename(f)[:-5]] = Image.frombytes("RGBA", (w, h), b[8:])
    for k, im in got.items():
        if k in ("stone", "meldstone"): continue
        if im.width == 48:
            x0, y0, x1, y1 = im.getbbox()
            if x1 - x0 > 40 or y1 - y0 > 40: print("TOO LARGE", k, x1 - x0, y1 - y0)
            c = Image.new("RGBA", (40, 40)); t = im.crop((x0, y0, x1, y1)); c.alpha_composite(t.crop((0, 0, min(40, t.width), min(40, t.height))), (max(0, (40 - t.width) // 2), max(0, (40 - t.height) // 2))); im = c
        im.save(f"{out}/{k.replace(':', '_')}.png")
    greys = stone_colours()
    for w in WORDS:
        n = w[5:]; meld = WORDS.index(w) > WORDS.index("word:vast") and not n.endswith("2")
        cut_in(got["meldstone" if meld else "stone"], n, greys).save(f"{out}/word_{n}.png")


ROW = [("greatsword:0", "Sword, plain"), ("greatsword:1", "Sword, blue"), ("greatsword:2", "Sword, yellow"), ("u:windcutter", "Windcutter"), ("battleaxe:0", "Battle axe"), ("warhammer:1", "Warhammer"), ("bow:2", "Bow"), ("staff:1", "Staff"), ("wrench:0", "Wrench"), ("wraps:0", "Wraps"),
       ("scythe:0", "Scythe"), ("daggers:1", "Two daggers"), ("gun:2", "Ship's gun"), ("swordshield:2", "Sword and shield"), ("flail:0", "Flail"), ("wands:1", "Bone wands"), ("helm:1", "Helm"), ("hood:0", "Hood"), ("armor:2", "Armour"), ("gloves:1", "Gloves"),
       ("boots:0", "Boots"), ("belt:2", "Belt"), ("ring:1", "Ring"), ("amulet:0", "Amulet"), ("u:deathknell", "Death Knell"), ("u:rimecrown", "The Rime Crown"), ("u:vaultdoor", "The Vault Door"), ("u:wardenskeys", "The Warden's Keys"), ("u:drownedarm", "The Drowned Arm"), ("u:thickskull", "Thick Skull"),
       ("potion", "The flask"), ("word:power", "POWER"), ("word:fire", "FLAME"), ("word:frost", "FROST"), ("word:eruption", "ERUPTION"), ("ability:strike", "Button: STRIKE"), ("ability:whirl", "Button: WHIRLWIND")]
BG, SLOT, EDGE, TEXT, DIM = (22, 19, 40), (30, 26, 56), (58, 52, 96), (240, 236, 250), (170, 162, 200)


def page(pdir, a, b, out):
    font = lambda s: ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", s)
    W, K, cols = 2400, 3, 10
    A1, B1 = Image.open(a).convert("RGB"), Image.open(b).convert("RGB")
    # (the phone's own dots, one for one: only the empty dark at its left edge is left off, 72 of 1266)
    A1, B1 = (i.crop((72, 0, 1266, i.height)) for i in (A1, B1)); half, bh = A1.size
    cw, slot = (W - 40) // cols, 40 * K + 12
    rowh = slot * 2 + 62; rows = (len(ROW) - 1) // cols + 1
    top = 70 + bh + 80
    im = Image.new("RGB", (W, top + rows * rowh + 20), BG); d = ImageDraw.Draw(im)
    for x, t, p in ((4, "TODAY", A1), (W - 4 - half, "NEW", B1)):
        d.text((x, 18), t, font=font(34), fill=TEXT); im.paste(p, (x, 66))
    d.text((20, top - 58), "Three times as large: today above, new below", font=font(30), fill=TEXT)
    for i, (key, name) in enumerate(ROW):
        cx, y = 20 + i % cols * cw + cw // 2, top + i // cols * rowh
        for j, pic in enumerate((today(key), Image.open(f"{pdir}/{key.replace(':', '_')}.png").convert("RGBA"))):
            x0, y0 = cx - slot // 2, y + j * (slot + 6)
            d.rectangle([x0, y0, x0 + slot - 1, y0 + slot - 1], fill=SLOT, outline=EDGE, width=2)
            z = pic.resize((pic.width * K, pic.height * K), 0)
            im.paste(z, (cx - z.width // 2, y0 + (slot - z.height) // 2), z)
        f = font(19); d.text((cx - d.textlength(name, font=f) / 2, y + slot * 2 + 14), name, font=f, fill=TEXT)
    im.save(out); print(out, im.size)


if sys.argv[1] == "pics": pics(*sys.argv[2:4])
else: page(*sys.argv[2:6])
