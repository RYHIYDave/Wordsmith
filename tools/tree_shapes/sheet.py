"""The pages of the talent trees side by side, only the hero's name over each:
    python3 tools/tree_shapes/sheet.py <dir with tree_<class>.png> <out.jpg> [--cols=1] [--who=necromancer,spellslinger,warrior] [--half=1] [--scale=1.0]
--tree: nothing but the tree; --half: only the tree's half of the phone's picture."""
import sys, os
from PIL import Image, ImageDraw, ImageFont
a = dict(x[2:].split("=", 1) for x in sys.argv[1:] if x.startswith("--")); p = [x for x in sys.argv[1:] if not x.startswith("--")]
NAMES = {"spellslinger": "Gunslinger"}
ORDER = ["warrior", "ranger", "mage", "tinkerer", "brawler", "demon", "necromancer", "assassin", "cannoneer", "gladiator", "cleric", "spellslinger"]
who = a["who"].split(",") if "who" in a else ORDER
cols, z = int(a.get("cols", 1)), float(a.get("scale", 1))
ims = []
for c in who:
    im = Image.open(os.path.join(p[0], "tree_%s.png" % c)).convert("RGB")
    if a.get("tree") == "1": im = im.crop((im.width // 2 + 6, 106, im.width - 26, im.height))
    if a.get("half") == "1": im = im.crop((im.width // 2, 0, im.width, im.height))
    if z != 1: im = im.resize((round(im.width * z), round(im.height * z)), Image.LANCZOS)
    ims.append(im)
w, h = ims[0].size; g = 18; head = 54
f = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 34)
rows = -(-len(ims) // cols)
s = Image.new("RGB", (cols * (w + g) + g, rows * (h + head + g) + g), "#14141c"); d = ImageDraw.Draw(s)
for i, (c, im) in enumerate(zip(who, ims)):
    x, y = g + i % cols * (w + g), g + i // cols * (h + head + g)
    d.text((x + 4, y + 4), NAMES.get(c, c.capitalize()), font=f, fill="#efeadd"); s.paste(im, (x, y + head))
s.save(p[1], quality=93); print(p[1], s.size)
