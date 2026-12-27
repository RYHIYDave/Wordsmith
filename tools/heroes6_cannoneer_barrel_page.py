# THE BARREL, one page: today's keg beside it on three floors, how he sets it down, how it goes up.
#   python3 tools/heroes6_cannoneer_barrel_page.py <before> <now> <out.jpg>      each: folders <..>_floor2, _floor4, _floor18 of pictures by godot/scripts/film_barrel.gd
import sys
from PIL import Image, ImageDraw, ImageFont
WAS, NOW, OUT = sys.argv[1:4]; F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
def pic(d, name, box, k): x, y, w, h = box; return Image.open(f'{d}/{name}.png').convert('RGB').crop((x, y, x + w, y + h)).resize((w * k, h * k), Image.NEAREST)
FL = lambda d: [(pic(f'{d}_floor{f}', 'front_045', (105, 100, 262, 136), 3), f'floor {f}') for f in (2, 4, 18)]
rows = [("TODAY'S KEG", FL(WAS)), ('THE BARREL, AT THE SAME MOMENT IN THE SAME PLACE', FL(NOW)),
        ('SETTING IT DOWN, FROM THE FRONT', [(pic(f'{NOW}_floor18', f'front_{i:03d}', (140, 112, 130, 122), 3), t) for i, t in ((2, 'the gun stamped down'), (3, 'both arms round it'), (5, 'round from behind him'), (7, 'down, with a thump'), (9, 'the hand up'), (10, 'one slap: it stands by itself'))]),
        ('FROM BEHIND', [(pic(f'{NOW}_floor18', f'away_{i:03d}', (110, 112, 197, 122), 3), t) for i, t in ((3, 'both arms round it'), (5, 'round, leaning back'), (7, 'down'), (10, 'one slap'))]),
        ('IT GOES UP', [(pic(f'{NOW}_floor2', f'front_{i:03d}', (90, 60, 296, 210), 2), '') for i in (98, 101, 106, 115)])]
W = max(sum(p.width + 8 for p, _ in r) for _, r in rows) + 12; H = 12 + sum((34 if t else 0) + max(p.height for p, _ in r) + (30 if any(c for _, c in r) else 8) for t, r in rows); o = Image.new('RGB', (W, H), (24, 20, 36)); d = ImageDraw.Draw(o); y = 8
for t, r in rows:
    if t: d.text((10, y), t, '#7af8f0', F(22)); y += 34
    x = 10
    for p, c in r: o.paste(p, (x, y)); d.text((x + 4, y + p.height + 3), c, '#ffffff', F(16)); x += p.width + 8
    y += max(p.height for p, _ in r) + (30 if any(c for _, c in r) else 8)
o.crop((0, 0, W, y)).save(OUT, quality=90); print(OUT, o.size)
