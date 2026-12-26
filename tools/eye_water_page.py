"""THE DROWNED EYE'S WATER, the page the owner judges: `python3 tools/eye_water_page.py <folder of pictures> <the old frame> <out.jpg>`.
Each picture the phone's whole (1266 x 585); under it all, for us, the grey test: four times smaller and grey, the stone pale, the water dark."""
import sys
from PIL import Image, ImageDraw, ImageFont
src, old, out = sys.argv[1:4]
W, M, G = 2400, 40, 24
F = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', s)
CELL = (W - 2 * M - G) // 2
rows = [
    ('THE STILL SWAMP', [(old, 'As you saw it'), ('still', 'New. His light is his eye, and goes with him')]),
    ('HE STRIKES, HE RISES', [('arm', 'His arm across the stone'), ('opens', 'He comes up at the far side and opens')]),
    ('HE DRINKS THE SWAMP', [('drink1', 'All of it runs to his mouth'), ('drink2', 'It sinks, the wrecks go in')]),
    (None, [('drink3', 'The last of it'), ('bed', 'Dry: he lies there whole')]),
    ('HE GIVES IT BACK', [('wave', 'The wave breaks over the stone'), ('belly', 'In his stomach: his tongue swings, no beam')]),
]
H = CELL * 585 // 1266
page = Image.new('RGB', (W, 6000), '#ece8df'); d = ImageDraw.Draw(page); y = M
d.text((M, y), 'THE DROWNED EYE: HIS WATER', font=F(64), fill='#1c1a18'); y += 100
grey = []
for title, cells in rows:
    if title: d.text((M, y), title, font=F(44), fill='#1c1a18'); y += 62
    for i, (f, words) in enumerate(cells):
        im = Image.open(f if f == old else f'{src}/{f}.png').convert('RGB').resize((1266, 585), Image.LANCZOS) if f == old else Image.open(f'{src}/{f}.png').convert('RGB')
        grey.append((words, im.convert('L').resize((316, 146), Image.BOX)))
        page.paste(im.resize((CELL, H), Image.LANCZOS), (M + i * (CELL + G), y))
        d.text((M + i * (CELL + G), y + H + 10), words, font=F(32), fill='#3a3630')
    y += H + 74
d.line((M, y, W - M, y), fill='#8a857a', width=3); y += 16
d.text((M, y), 'For us: small and grey', font=F(26), fill='#6a655c'); y += 44
for i, (_, g) in enumerate(grey):
    x = M + (i % 5) * 464; page.paste(g.resize((440, 203), Image.NEAREST), (x, y + (i // 5) * 219))
y += 2 * 219 + M
page.crop((0, 0, W, y)).save(out, quality=90); print(out, W, y)
