# TEN ROLLS BESIDE TEN STRIDES, FROM ABOVE, WITH THE TILES (check_free_roll.gd --frpart=sheet: <dir>/<hero>_way.json): python3 tools/free_roll_sheet.py <dir> <out.png> [hero ...]
# One band a hero: how far he has come, a dot a picture (thirty a second), as he only runs, as he rolls ten times in a row, and as he rolls and runs on ten times; a ring where a roll begins,
# and for the two of the rolls a flag where one who only ran would be when they were done.
import json, os, sys
from PIL import Image, ImageDraw, ImageFont
D, OUT, who = sys.argv[1], sys.argv[2], sys.argv[3:] or ['warrior', 'ranger', 'mage', 'tinkerer', 'demon', 'brawler', 'necromancer', 'assassin', 'cannoneer', 'gladiator', 'cleric', 'spellslinger']
T, PAD, H, W = 40, 150, 26, 0
F = ImageFont.load_default(size=13)
data = [json.load(open(f'{D}/{w}_way.json')) for w in who if os.path.exists(f'{D}/{w}_way.json')]
most = max(max(p[1] for p in d[k]['way']) for d in data for k in ('rolls', 'rolls and runs', 'runs'))
tiles = int(most) + 2
im = Image.new('RGB', (PAD + tiles * T + 190, len(data) * (3 * H + 14) + 40), (24, 24, 34)); g = ImageDraw.Draw(im)
g.text((8, 8), 'from above, one square a tile; a dot a picture (30 a second); a ring where a roll begins', font=F, fill=(200, 200, 214))
for i, d in enumerate(data):
    y0 = 34 + i * (3 * H + 14); pace = d['runs']['far'] / d['runs']['secs']
    for t in range(tiles):
        g.rectangle([PAD + t * T, y0, PAD + t * T + T - 1, y0 + 3 * H], fill=(44, 44, 58) if t % 2 else (50, 50, 66))
    g.text((8, y0 + 6), d['hero'], font=F, fill=(240, 240, 246)); g.text((8, y0 + 24), f"{pace:.2f} tiles a s", font=F, fill=(160, 160, 176))
    for r, (k, col) in enumerate((('runs', (150, 150, 168)), ('rolls', (92, 232, 226)), ('rolls and runs', (236, 190, 90)))):
        w = d[k]; y = y0 + r * H + H // 2; was = 0
        for t, x, busy in w['way']:
            px = PAD + 4 + x * T; c = col if busy or k == 'runs' else (150, 150, 168)
            if busy and busy != was: g.ellipse([px - 6, y - 6, px + 6, y + 6], outline=col)
            g.ellipse([px - 2, y - 2, px + 2, y + 2], fill=c); was = busy
        if k != 'runs':
            ran = PAD + 4 + pace * w['secs'] * T
            g.line([ran, y - 11, ran, y + 11], fill=(255, 255, 255), width=2)
            g.text((PAD + tiles * T + 8, y - 8), f"{w['far']:.1f} in {w['secs']:.2f} s: {100 * w['far'] / (pace * w['secs']):.0f} of 100", font=F, fill=col)
        else: g.text((PAD + tiles * T + 8, y - 8), 'only runs', font=F, fill=col)
im.save(OUT); print(im.size)
