#!/usr/bin/env python3
"""A HERO'S HEAD ON THE RECORD STONE (godot/assets/menus/heads.png, record_page.gd), out of his new pictures: tools/first/head.py <hero> [x] [y] [list].  To be run as his name comes into first.gd IN:
before that the strip has to show who he was. 30 x 28 of his dots, two to a dot, off the first picture of him standing in town seen from the front; x, y: the middle of his head and the topmost row, dots of that
picture (without them: the middle of what its upper fifth shows, three rows over his hair)."""
import json, os, sys
import numpy as np
from PIL import Image
G = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "godot", "assets")
who = sys.argv[1]
# (looked at and found good: the middle of his head, the topmost row)
AT = {"mage": (38, 7), "spellslinger": (20, 2), "warrior": (27, 3), "ranger": (47, 18), "cannoneer": (54, 13), "tinkerer": (29, 3), "gladiator": (29, 9), "necromancer": (54, 46), "demon": (104, 54)}
# (who has no stance of their own for the town: the one they have everywhere, and the side of it that faces us)
FROM = {"tinkerer": ("stand", 2), "demon": ("stand", 0), "gladiator": ("town_stand", 3)}
of, side = FROM.get(who, ("town_stand", 0))
of = sys.argv[4] if len(sys.argv) > 4 else of
six = "%s/first/%s/%s_anew.json" % (G, who, who)
if os.path.exists(six):
    # (laid out as the game keeps its six, a sheet a list: the Gladiator, gladiator_lay.py)
    d = json.load(open(six))
    p = next(q for q in d["packs"] if q["name"] == of)
    sheet = p["sheet"]
    x, y, w, h = p["frames"][side * len(p["frames"]) // 8][:4]
else:
    d = json.load(open("%s/first/%s/%s.json" % (G, who, who)))
    n = d["lists"][of]["at"][side][0]
    s, x, y, w, h = d["frames"][n * 7:n * 7 + 5]
    sheet = d["sheets"][s]
inks = [bytes.fromhex(c[1:].ljust(8, "f")) for c in d["inks"]]
lut = np.zeros((256, 4), "u1")
lut[:len(inks)] = np.frombuffer(b"".join(inks), "u1").reshape(-1, 4)
him = lut[np.asarray(Image.open("%s/first/%s/%s" % (G, who, sheet)))[y:y + h, x:x + w]]
solid = him[..., 3] == 255
top = int(np.argmax(solid.any(1)))
mid = int(sys.argv[2]) if len(sys.argv) > 2 else AT[who][0] if who in AT else int(round(np.nonzero(solid[top:top + h // 7])[1].mean()))
at = int(sys.argv[3]) if len(sys.argv) > 3 else AT[who][1] if who in AT else top - 3
# (the Demon's head is twice as large as anybody's: a dot of his is one of the strip's, not two; as his old one was)
k = 1 if who == "demon" else 2
head = Image.new("RGBA", (60 // k, 56 // k))
head.paste(Image.fromarray(him, "RGBA"), (30 // k - mid, -at))
H = json.load(open(G + "/menus/heads.json"))
strip = Image.open(G + "/menus/heads.png").convert("RGBA")
assert (H["w"], H["h"]) == (60, 56)
strip.paste(head.resize((60, 56), Image.NEAREST), (H["at"][who], 0))
strip.save(G + "/menus/heads.png", optimize=True)
print("HEAD %s: the middle of it %d, from row %d" % (who, mid, at))
