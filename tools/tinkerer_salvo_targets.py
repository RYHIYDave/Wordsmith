# THE TARGET SNAPPING SHUT, out of the running game (film_hero.gd --scene=stills): a strip a body.   python3 tools/tinkerer_salvo_targets.py <dir of the pictures, its log.txt in it>
import re, sys
from PIL import Image, ImageDraw, ImageFont
G = sys.argv[1]; F = lambda s, b=False: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if b else ''), s)
at = {}
for l in open(f'{G}/log.txt', errors='ignore'):
    m = re.match(r'SNAP (\S+) (\d+) (-?\d+) (-?\d+) ([\d.]+) (\d+)', l)
    if m: at.setdefault(m[1], []).append((int(m[2]), int(m[3]), int(m[4]), float(m[5])))
W = 2400; out = Image.new('RGB', (W, 640), (236, 235, 242)); d = ImageDraw.Draw(out); d.text((24, 10), 'THE RED TARGET', font=F(30, True), fill=(18, 122, 140)); d.text((300, 16), 'snaps shut on him: on a small one, in a heap, on a big one', font=F(24), fill=(28, 26, 44)); x = 24; y = 58
for name, w, h, k, n in (('1_sideways', 74, 90, 3, 5), ('2_heap', 110, 90, 3, 3), ('3_boss', 150, 180, 3, 1)):
    pics = at.get(name, [])[:9]; pick = pics[:n]
    for i, X, Y, t in pick:
        im = Image.open(f'{G}/{name}_snap_{i:02d}.png').convert('RGB'); c = im.crop((X - w // 2, Y - h // 2, X + w // 2, Y + h // 2)).resize((w * k, h * k), Image.NEAREST)
        if x + c.width > W - 20: x = 24; y += h * k + 10
        out.paste(c, (x, y)); x += c.width + 6
out.save(f'{G}/targets.png')
