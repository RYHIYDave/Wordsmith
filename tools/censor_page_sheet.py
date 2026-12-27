# The drawn page beside the game, each pair at one size, the hero as tall in the one as in the other (HELPERS.md 43): the day on his floor, and the sign of his stroke.
#   python3 tools/censor_page_sheet.py <pairs.json> <out.jpg>
# pairs.json: a list of [what it is, [page's picture, x, y, w, h], [the game's picture, middle x, middle y (as the phone has them, 1266 wide)], how tall the hero is on the page, pixels]
import json, sys
from PIL import Image, ImageDraw, ImageFont
pairs, out = json.load(open(sys.argv[1])), sys.argv[2]
W, HERO = 620, 60.0     # (a hero stands 60 pixels high in the game as the phone has it)
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 15)
cells = []
for says, (page, x, y, w, h), (game, mx, my), tall in pairs:
    H = round(W * h / w)
    a = Image.open(page).convert('RGB').crop((x, y, x + w, y + h)).resize((W, H), Image.LANCZOS)
    g = Image.open(game).convert('RGB')
    s = g.width / 1266
    gw, gh = w * HERO / tall, h * HERO / tall
    x0, y0 = min(max(0, mx - gw / 2), 1266 - gw), min(max(0, my - gh / 2), g.height / s - gh)
    b = g.crop([round(v * s) for v in (x0, y0, x0 + gw, y0 + gh)]).resize((W, H), Image.NEAREST)
    c = Image.new('RGB', (2 * W + 6, H + 28), (20, 22, 28))
    c.paste(a, (0, 26)); c.paste(b, (W + 6, 26))
    d = ImageDraw.Draw(c)
    d.text((6, 5), says + ' - THE PAGE', (240, 230, 200), font); d.text((W + 12, 5), 'THE GAME', (240, 230, 200), font)
    cells.append(c)
rows = [cells[i:i + 2] for i in range(0, len(cells), 2)]
sheet = Image.new('RGB', (4 * W + 12 + 14, sum(max(c.height for c in r) for r in rows) + 10 * len(rows)), (20, 22, 28))
y = 0
for r in rows:
    for i, c in enumerate(r):
        sheet.paste(c, (i * (2 * W + 20), y))
    y += max(c.height for c in r) + 10
sheet.save(out, quality=88)
print(sheet.size)
