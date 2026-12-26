# Lay out a figure's sheet of sides (src/dev/facings_f13_16.ts wrote its frames): every side standing and mid-attack, at the game's
# size (its picture as the game holds it, two picture pixels to a game pixel, as a phone shows it) and at three times it, on the dark of a floor.
#   python3 tools/facings_sheet_f13.py <frames dir> <figure> <out.png>
import json, os, sys
from PIL import Image, ImageDraw

src, name, out = sys.argv[1], sys.argv[2], sys.argv[3]
d = os.path.join(src, name)
meta = json.load(open(os.path.join(d, 'meta.json')))
n = meta['n']
NAMES4 = ['0 front', '1 back', '2 frontL', '3 backL']
NAMES8 = ['0 front', '1 back', '2 toward', '3 frontL', '4 sideL', '5 backL', '6 away', '7 side']
names = NAMES8 if n == 8 else NAMES4

def crop(im):
    bb = im.getbbox()
    return im.crop(bb) if bb else im

cells = []
for i in range(n):
    row = []
    for pose in ('stand', 'attack'):
        im = crop(Image.open(os.path.join(d, f's{i}_{pose}.png')).convert('RGBA'))
        game = im
        big = game.resize((game.width * 3, game.height * 3), Image.NEAREST)
        row.append((game, big))
    cells.append(row)
gw = max(c[0].width for r in cells for c in r) + 8
bw = max(c[1].width for r in cells for c in r) + 12
bh = max(c[1].height for r in cells for c in r) + 26
W = 2 * gw + 2 * bw + 20
H = n * bh + 30
sheet = Image.new('RGBA', (W, H), (22, 20, 28, 255))
dr = ImageDraw.Draw(sheet)
dr.text((6, 6), f'{name}: {n} sides (game size, then 3x; standing, then mid-attack)', fill=(220, 220, 230, 255))
for i, row in enumerate(cells):
    y = 30 + i * bh
    dr.text((6, y), names[i], fill=(170, 200, 220, 255))
    x = 6
    for game, big in row:
        sheet.alpha_composite(game, (x, y + 14 + (bh - 26 - game.height)))
        x += gw
    for game, big in row:
        sheet.alpha_composite(big, (x, y + 14))
        x += bw
sheet.save(out)
print(out, sheet.size)
