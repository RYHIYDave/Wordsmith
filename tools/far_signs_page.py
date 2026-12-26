#!/usr/bin/env python3
"""One page a boss of his signs seen from far: each at half its warning as the phone shows it, and beside it the same picture without boss and hero.
   python3 tools/far_signs_page.py <dir of tools/far_signs.sh> <out dir> [bosses]"""
import os, re, sys
from PIL import Image, ImageDraw, ImageFont
SRC, OUT = sys.argv[1], sys.argv[2]
NAMES = {
    "chained": ("THE CHAINED ONE", [("slam", "THE GREAT STONE", "its shade grows where it will fall, his own runs out to it; the paving gives"), ("towed", "THE TOW", "the chain runs out over the floor and round, scoring the stone"), ("sweep", "THE SWEEP", "the chain's end is dragged round the way it will fly")]),
    "ratking": ("THE RAT KING", [("shake", "FLUNG RATS", "under each its shade, kicking, where it will land"), ("roll", "THE ROLL", "the pile's shade runs out along its way, coins and bones ahead of it"), ("string", "THE STRING", "a film of water is dragged round first, as far as the tails reach, his jars' light in it"), ("star", "THREE WAYS AT ONCE", "the tails tauten; the wet shivers in to the knot"), ("tower", "THE TOWER", "his shade falls as he begins to climb")]),
    "princess": ("THE PRINCESS", [("spear", "THE SPEAR", "the grass goes flat along its way, feathers fly"), ("burst", "THE BURST", "so it does before every bird that rears"), ("leap", "THE GHOST HORSE", "hoof prints of light run ahead to where it comes down"), ("arrow", "THE ARROWHEAD", "the shades of the birds cross the lawn before the birds do")]),
    "queen": ("THE CARRION QUEEN", [("drop", "THE DROP", "her own shade, wings spread, beating as it grows, the dust blown out from under her; the ledge's flags give"), ("gust", "THE GUST", "her feathers creep out along its way, the wind draws dust off the flags"), ("rake", "THE RAKE", "her claws' scores, the flags stirring under them")]),
    "stoker": ("THE STOKER", [("blowout", "THE BLOWOUT", "the floor goes hot all round him, as his run's does"), ("slam", "THE SHOVEL", "the whole shovel's shade falls long from his feet; along it his ember comes up in the joints, the stones sag")]),
    "moth": ("THE MOTH", [("swarm", "THE SWARM", "a pale light in the fog behind her"), ("eyes", "HER EYES", "the same light")]),
}
F = "/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf"
big, mid, small = ImageFont.truetype(F % "-Bold", 34), ImageFont.truetype(F % "-Bold", 24), ImageFont.truetype(F % "", 18)
for k in sys.argv[3:] or NAMES:
    title, rows = NAMES[k]
    log = open(f"{SRC}/{k}.log", errors="replace").read()
    rows = [r for r in rows if os.path.exists(f"{SRC}/{k}_{r[0]}_50_a.png")]
    W, H = 1266 * 2 + 36, 70 + len(rows) * (584 + 74)
    page = Image.new("RGB", (W, H), "#eae6df")
    d = ImageDraw.Draw(page)
    d.text((12, 14), title + ": each sign at half its warning, and the same moment without boss and hero", "#1b1826", big)
    y = 70
    for id_, name, what in rows:
        said = {int(p): (c, o) for p, o, c in re.findall(rf"FARSIGNS {k} {id_} at [\d.]+ s \((\d+) of 100 of its warning\), hero ([\d.]+) off: covered (\d+) of 100", log)}
        off = said.get(50, ("", "?"))[1]
        d.text((12, y), name, "#1b1826", mid)
        d.text((12, y + 30), f"{what}  (the hero {off} tiles off)", "#55506a", small)
        for i, q in enumerate("ab"):
            page.paste(Image.open(f"{SRC}/{k}_{id_}_50_{q}.png").convert("RGB").crop((0, 0, 1266, 584)), (12 + i * 1278, y + 58))
        y += 584 + 74
    os.makedirs(OUT, exist_ok=True)
    page.save(f"{OUT}/{k}.jpg", quality=88)
    print(k, page.size, {r[0]: {p: v[0] for p, v in ((int(p), (c, o)) for p, o, c in re.findall(rf"FARSIGNS {k} {r[0]} at [\d.]+ s \((\d+) of 100 of its warning\), hero ([\d.]+) off: covered (\d+) of 100", log))} for r in rows})
