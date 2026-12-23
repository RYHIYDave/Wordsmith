# THE OASIS TOWN'S FOUR: the stills of tools/town_look.ts + town_look.gd on one sheet, at the size the phone shows them, not scaled.
#   python3 tools/town_sheet.py <folder of the five stills> <out.png>
import sys
from PIL import Image, ImageDraw, ImageFont
D, O = sys.argv[1:3]
F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
S = [('pack', 'TWENTY TOGETHER in the burning bazaar: eleven imps, four lizards, four guards, the camel raider'),
     ('imps', 'FIRE IMPS. Left: at rest (plain, with a lantern, in a copper bowl, one on another\'s back; from behind). Right: throwing embers; running alight'),
     ('lizards', 'EMBER LIZARDS. Left: dark, from the front and from behind; between: the warning, lit from the tail up. Right: the bite, with its fire along the floor'),
     ('guards', 'CURSED GUARDS. Left: at rest, front, behind, front. Right: four in step, shields edge to edge, the thrust; from the front and from behind'),
     ('camel', 'THE CAMEL RAIDER. Above: at rest and running him down, from the front. Below: running him down and at rest, from behind')]
im = [Image.open(f'{D}/{n}.png').convert('RGB') for n, _ in S]
w, h = im[0].size
out = Image.new('RGB', (w * 2 + 12, (h + 34) * 3), (24, 16, 38))
q = ImageDraw.Draw(out)
# (the pack twice as wide as the rest would blur it: it has the first row, its own middle beside it, doubled)
at = [(0, 0), (0, 1), (1, 1), (0, 2), (1, 2)]
for (n, t), p, (x, y) in zip(S, im, at):
    X, Y = x * (w + 12), y * (h + 34)
    q.text((X + 8, Y + 8), t, font=F(14), fill=(244, 226, 190))
    out.paste(p, (X, Y + 34))
c = im[0].crop((420, 120, 420 + w // 2, 120 + h // 2)).resize((w, h), 0)
q.text((w + 20, 8), 'the same picture, its middle doubled', font=F(14), fill=(244, 226, 190))
out.paste(c, (w + 12, 34))
out.save(O, optimize=True)
