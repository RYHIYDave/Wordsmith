"""The pictures of the talents' page in the inventory's window, for a phone's screen, lying (tools/tree_shapes/run.sh pics, ON=iphone; the glass shows a dot as two, so do these):
    python3 tools/tree_shapes/spread.py twelve <dir with tree_<class>.png> <out_1.jpg> <out_2.jpg>      six windows a sheet, three beside each other, true to their proportions
    python3 tools/tree_shapes/spread.py pair <today.png> <new.png> <out.jpg>                             the window alone, today's and the new one beside each other
    python3 tools/tree_shapes/spread.py whole <screen.png> <out.jpg>                                     one whole screen"""
import sys, os
from PIL import Image, ImageDraw, ImageFont
F = lambda z: ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", z)
NAMES = {"spellslinger": "Gunslinger"}
ORDER = ["warrior", "ranger", "mage", "tinkerer", "brawler", "demon", "necromancer", "assassin", "cannoneer", "gladiator", "cleric", "spellslinger"]
# (the window on his iPhone: the right half of the screen, to where the glass is round)
WINDOW = (638, 0, 1198, 589)
def window(p): im = Image.open(p).convert("RGB").crop(WINDOW); return im.resize((im.width * 2, im.height * 2), Image.NEAREST)
def beside(ims, out, cols, scale=1.0):
    w, h = ims[0][1].size; g, head = 20, 70
    s = Image.new("RGB", (cols * (w + g) + g, -(-len(ims) // cols) * (h + head + g)), "#101018"); d = ImageDraw.Draw(s)
    for i, (says, im) in enumerate(ims):
        x, y = g + i % cols * (w + g), i // cols * (h + head + g)
        d.text((x + 6, y + 6), says, font=F(50), fill="#efeadd"); s.paste(im, (x, y + head))
    if scale != 1.0: s = s.resize((round(s.width * scale), round(s.height * scale)), Image.LANCZOS)
    s.save(out, quality=92); print(out, s.size)
if sys.argv[1] == "twelve":
    for half, out in enumerate(sys.argv[3:5]):
        beside([(NAMES.get(c, c.capitalize()), window(os.path.join(sys.argv[2], "tree_%s.png" % c))) for c in ORDER[half * 6:half * 6 + 6]], out, 3, 0.8)
elif sys.argv[1] == "pair":
    beside([("Today", window(sys.argv[2])), ("New", window(sys.argv[3]))], sys.argv[4], 2)
else:
    im = Image.open(sys.argv[2]).convert("RGB"); im = im.resize((im.width * 2, im.height * 2), Image.NEAREST); im.save(sys.argv[3], quality=92); print(sys.argv[3], im.size)
