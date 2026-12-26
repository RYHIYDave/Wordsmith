#!/usr/bin/env python3
# One sheet of signs a boss: each move that strikes a place on the floor, one still at half its warning, at the phone's size (tools/ranged_runs.sh <dir> still).
#   tools/ranged_signs.py <out.jpg> "<title>" <still.png>="<words under it>" ...      two beside each other, nothing scaled
import sys
from PIL import Image, ImageDraw, ImageFont
out, title, items = sys.argv[1], sys.argv[2], [a.split('=', 1) for a in sys.argv[3:]]
F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
W, H, CAP, TOP, GAP = 1266, 585, 64, 70, 12
rows = (len(items) + 1) // 2
S = Image.new('RGB', (2 * W + 3 * GAP, TOP + rows * (H + CAP + GAP) + GAP), '#e9e6df')
d = ImageDraw.Draw(S)
d.text((GAP, 18), title, font=F(30), fill='#1d1b26')
for i, (f, words) in enumerate(items):
    im = Image.open(f).convert('RGB')
    x, y = GAP + (i % 2) * (W + GAP), TOP + (i // 2) * (H + CAP + GAP)
    S.paste(im.crop((0, 0, min(W, im.width), min(H, im.height))), (x, y + CAP))
    a, _, b = words.partition('|')
    d.text((x, y + 4), a, font=F(24), fill='#1d1b26')
    d.text((x, y + 34), b, font=F(18), fill='#4a4658')
S.save(out, quality=84)
print(out, S.size)
