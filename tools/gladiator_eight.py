# He runs in all eight directions, the direction he really went written under each (check_gladiator_two.gd --part=eight).   python3 tools/gladiator_eight.py <its folder> <its log> <out.png>
import math, sys
from PIL import Image, ImageDraw, ImageFont
D, log, out = sys.argv[1:4]
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 20)
NAME = ['RIGHT', 'DOWN RIGHT', 'DOWN', 'DOWN LEFT', 'LEFT', 'UP LEFT', 'UP', 'UP RIGHT']
rows = [l.split() for l in open(log, errors='ignore') if l.startswith('EIGHT ')]
im = Image.new('RGB', (8 * 324, 2 * 372 + 10), (24, 22, 40)); g = ImageDraw.Draw(im)
for _, way, i, dx, dy, side, on, name in rows:
    # (the floor lies flat: half as high as wide on the screen)
    a = round(math.degrees(math.atan2(float(dy) * 2, float(dx))) / 45) % 8
    p = Image.open(f'{D}/{way}_{i}.png').convert('RGB').resize((320, 300), 0); x, y = a * 324 + 2, (way == 'two') * 376 + 2
    im.paste(p, (x, y)); g.text((x + 160, y + 322), NAME[a], font=F, fill='white', anchor='mm'); g.text((x + 160, y + 346), f'{side}, point {on}', font=F, fill=(150, 160, 190), anchor='mm')
im.save(out); print(len(rows), 'pictures; the least his point goes with him:', min(float(r[6]) for r in rows))
