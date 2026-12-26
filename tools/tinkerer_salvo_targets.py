# THE TARGET SNAPPING SHUT, out of the running game (film_hero.gd --scene=stills): five ages of one, then on a big one, a boss, in a heap.   python3 tools/tinkerer_salvo_targets.py <dir of the pictures, its log.txt in it>
import re, sys
from PIL import Image, ImageDraw, ImageFont
G = sys.argv[1]; F = lambda s, b=False: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if b else ''), s)
at = {}
for l in open(f'{G}/log.txt', errors='ignore'):
    m = re.match(r'SNAP (\S+) (\d+) (-?\d+) (-?\d+) ([\d.]+) (\d+)', l)
    if m: at.setdefault(m[1], []).append((int(m[2]), int(m[3]), int(m[4]), float(m[5])))
W, INK, SOFT = 2400, (28, 26, 44), (92, 88, 112); out = Image.new('RGB', (W, 1184), (236, 235, 242)); d = ImageDraw.Draw(out)
d.text((24, 10), 'THE RED TARGET', font=F(30, True), fill=(18, 122, 140)); d.text((326, 16), 'four corners fly in, turn a quarter and snap shut on him; then the dot', font=F(24), fill=INK)
def put(name, X, Y, w, h, k, x, y, say):
    c = Image.open(f'{G}/{name}.png').convert('RGB').crop((X - w // 2, Y - h // 2, X + w // 2, Y + h // 2)).resize((w * k, h * k), Image.NEAREST); out.paste(c, (x, y)); d.text((x, y + h * k + 4), say, font=F(20), fill=SOFT); return x + w * k + 12
x = 24
for i in (1, 2, 3, 4, 6): _, X, Y, t = at['1_sideways'][i]; x = put(f'1_sideways_snap_{i:02d}', X, Y, 230, 220, 2, x, 58, f'after {t:.2f} s')
q = lambda n, i=0: at[n][i]; x = 24
x = put('5_big', q('5_big')[1], q('5_big')[2] + 26, 230, 300, 2, x, 540, 'on a big one: up to three')
x = put('3_boss', q('3_boss')[1], q('3_boss')[2] + 112, 300, 300, 2, x, 540, 'on a boss: all eight, each in its own place')
x = put('2_heap', q('2_heap')[1], q('2_heap')[2] + 10, 290, 300, 2, x, 540, 'six in a heap, all locked (the stag twice)')
out.save(f'{G}/targets.png')
# (the second page: the game's own four pictures, dot for dot)
if len(sys.argv) > 2:
    im = Image.new('RGB', (2552, 1280), (236, 235, 242)); d = ImageDraw.Draw(im)
    for i, (k, t) in enumerate([('1_sideways', 'She walks sideways and sweeps: eight are taken'), ('2_heap', 'Six in a heap, all locked (the stag twice)'), ('3_boss', 'The Troll Chieftain with eight'), ('4_air_13', 'Eight dragons in the air')]):
        a, b = (i % 2) * 1276 + 5, (i // 2) * 634 + 6; d.text((a + 4, b + 4), t, font=F(26), fill=INK); p = Image.open(f'{G}/{k}.png').convert('RGB'); assert p.size == (1266, 584); im.paste(p, (a, b + 42))
    im.save(sys.argv[2])
