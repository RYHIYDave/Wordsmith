"""The pictures of the wide talent page, for a phone's screen, lying:
    python3 tools/tree_shapes/spread.py twelve <dir with tree_<class>.png, ON=iphone> <out_1.jpg> <out_2.jpg>      six trees a sheet, three beside each other
    python3 tools/tree_shapes/spread.py pair <today.png> <new.png> <out.jpg>                                      a whole screen, today's over the new one"""
import sys, os
from PIL import Image, ImageDraw, ImageFont
F = lambda z: ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", z)
NAMES = {"spellslinger": "Gunslinger"}
ORDER = ["warrior", "ranger", "mage", "tinkerer", "brawler", "demon", "necromancer", "assassin", "cannoneer", "gladiator", "cleric", "spellslinger"]
if sys.argv[1] == "twelve":
    for half, out in enumerate(sys.argv[3:5]):
        ims = []
        for c in ORDER[half * 6:half * 6 + 6]:
            im = Image.open(os.path.join(sys.argv[2], "tree_%s.png" % c)).convert("RGB")
            # (the tree alone: right of the game's column, under the pages' names; twice as large, as the glass shows it)
            ims.append((c, im.crop((398, 78, 1192, 552)).resize((794 * 2, 474 * 2), Image.NEAREST)))
        w, h = ims[0][1].size; g, head = 16, 60
        s = Image.new("RGB", (3 * w + 4 * g, 2 * (h + head + g) + g), "#101018"); d = ImageDraw.Draw(s)
        for i, (c, im) in enumerate(ims):
            x, y = g + i % 3 * (w + g), g + i // 3 * (h + head + g)
            d.text((x + 8, y + 2), NAMES.get(c, c.capitalize()), font=F(46), fill="#efeadd"); s.paste(im, (x, y + head))
        s = s.resize((round(s.width * 0.75), round(s.height * 0.75)), Image.LANCZOS)
        s.save(out, quality=92); print(out, s.size)
else:
    a, b = (Image.open(p).convert("RGB") for p in sys.argv[2:4])
    # (the game draws a dot of the menus as two of the glass: so here)
    a, b = (q.resize((q.width * 2, q.height * 2), Image.NEAREST) for q in (a, b))
    head = 66; s = Image.new("RGB", (a.width, a.height + b.height + 2 * head), "#101018"); d = ImageDraw.Draw(s)
    for y, says, im in ((0, "Today", a), (a.height + head, "New", b)):
        d.text((24, y + 4), says, font=F(48), fill="#efeadd"); s.paste(im, (0, y + head))
    s.save(sys.argv[4], quality=92); print(sys.argv[4], s.size)
