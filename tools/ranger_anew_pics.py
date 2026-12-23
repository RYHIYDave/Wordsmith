"""THE RANGER PAINTED ANEW: the three pictures laid out from tools/ranger_anew_pics.ts's and check_ranger_anew.gd's.
  python3 tools/ranger_anew_pics.py <raw dir> <phone shots dir> <out dir>"""
import sys
from PIL import Image, ImageDraw, ImageFont
raw, ph, out = sys.argv[1:4]
GROUND = (38, 34, 58)
def font(n):
    return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
def fig(who, m, t, side, box):
    a = Image.open(f'{raw}/{who}_{m}_{t}_{side}.png').convert('RGBA')
    b = Image.new('RGBA', a.size, GROUND + (255,)); b.alpha_composite(a)
    return b.convert('RGB').crop(box)
SIDES = ['front', 'toward', 'frontL', 'sideL', 'backL', 'away', 'back', 'side']
# (today above, new below: his eight sides at six times; at the right the first of them at twelve)
def box(s):
    bs = [Image.open(f'{raw}/{w}_rstand_0.6_{s}.png').getbbox() for w in ('up', 'anew')]
    return (min(b[0] for b in bs) - 2, 54, max(b[2] for b in bs) + 2, 142)
BX = {s: box(s) for s in SIDES}
w = sum(b[2] - b[0] for b in BX.values()) * 6
f0 = BX['front']; bw = (f0[2] - f0[0]) * 12; rh = 88 * 12
im = Image.new('RGB', (w + bw, rh * 2), GROUND)
d = ImageDraw.Draw(im)
for r, who in enumerate(['up', 'anew']):
    x = 0
    for s in SIDES:
        f = fig(who, 'rstand', '0.6', s, BX[s])
        im.paste(f.resize((f.width * 6, f.height * 6), 0), (x, r * rh + 280)); x += f.width * 6
    f = fig(who, 'rstand', '0.6', 'front', f0)
    im.paste(f.resize((bw, rh), 0), (w, r * rh))
    d.text((40, 60 + r * rh), ['TODAY', 'NEW'][r], font=font(96), fill=(255, 255, 255))
im.save(f'{out}/ranger_anew.png', optimize=True)
print('ranger_anew', im.size)
MOVES = ['rrun_0.05_front', 'rrun_0.2_sideL', 'shot_0.15_side', 'shot_0.3_front', 'shot_0.4_frontL', 'volley_0.3_side', 'volley_0.5_sideL', 'rreel_0.1_front', 'roll_0.25_side', 'rfall_1.5333_front']
cells = [fig('anew', *m.split('_'), (36, 40, 136, 142)) for m in MOVES]
im = Image.new('RGB', (5 * 600, 2 * 612), GROUND)
for i, c in enumerate(cells): im.paste(c.resize((600, 612), 0), (i % 5 * 600, i // 5 * 612))
im.save(f'{out}/ranger_moves.png', optimize=True)
im = Image.new('RGB', (1266 * 2 + 8, 584 * 2 + 8), (255, 255, 255))
d = ImageDraw.Draw(im)
for r, n in enumerate(['floor1_stand', 'floor6_stand']):
    for c, who in enumerate(['today', 'new']):
        im.paste(Image.open(f'{ph}/{n}_{who}.png').convert('RGB'), (c * 1274, r * 592))
        x, y = c * 1274 + 20, r * 592 + 150
        d.rectangle((x - 8, y - 4, x + (130 if c == 0 else 86), y + 36), fill=(20, 16, 40)); d.text((x, y), ['TODAY', 'NEW'][c], font=font(30), fill=(255, 255, 255))
im.save(f'{out}/ranger_phone.png', optimize=True)
