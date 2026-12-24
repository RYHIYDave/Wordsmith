"""python3 tools/town_line_up.py <out.png> <folder of cut-outs> name:LABEL ...: figures at one height on one ground, each with its strength of colour
(a dot's largest part less its smallest, 0 to 1: the mean, and how many in a hundred are stronger than 0.45)."""
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
GROUND = (58, 56, 74)
out, folder, names = sys.argv[1], sys.argv[2], [q.split(':') for q in sys.argv[3:]]
F = '/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf'
b, s = ImageFont.truetype(F % '-Bold', 20), ImageFont.truetype(F % '', 17)
H, cards = 470, []
for n, label in names:
    i = Image.open(f'{folder}/{n}.png').convert('RGBA')
    i = i.crop(i.getchannel('A').getbbox())
    a = np.asarray(i).astype(float)
    on = a[a[..., 3] > 128][:, :3]
    c = (on.max(1) - on.min(1)) / 255
    k = H / i.height
    i = i.resize((round(i.width * k), H), Image.NEAREST if k > 1 else Image.LANCZOS)
    cards.append((i, label, f'mean {c.mean():.2f}   strong {100 * (c > 0.45).mean():.1f} in 100'))
rows = [cards[:4], cards[4:]]
wide = max(sum(max(c[0].width, 270) + 40 for c in r) for r in rows) + 40
im = Image.new('RGB', (wide, 40 + 570 * len(rows)), GROUND)
d = ImageDraw.Draw(im)
for j, r in enumerate(rows):
    x = 40
    for i, label, say in r:
        w, y = max(i.width, 270), 24 + j * 570
        im.paste(i, (x + (w - i.width) // 2, y), i)
        d.text((x, y + H + 12), label, (240, 236, 244), b)
        d.text((x, y + H + 38), say, (200, 196, 210), s)
        x += w + 40
im.save(out, optimize=True)
print(out, im.size, [c[2] for c in cards])
