#!/usr/bin/env python3
"""THE PRINCE'S LIGHT, SIX MOMENTS: before | after | the drawn page's picture, at a phone's own size and twice enlarged.
   python3 tools/prince_light_sheet.py <before dir> <after dir> <page 1> <page 2> <out dir> [<sides dir>]      (the pictures of `--only=princefight --what=light`, and of `--what=sides`)
   -> six_moments_1x.jpg, six_moments_2x.jpg, signs.jpg (the two signs on the floor, as they begin, half way through their warning, and as they burn), sides_4x.png (his sides 1, 2, 4, 6, four times)
   python3 tools/prince_light_sheet.py <after dir> <signs.jpg>      the signs alone"""
import re, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
def signs(A, to):
    S = Image.new('RGB', (2 * 1278 + 12, 584 + 2 * 40 + 400), (236, 234, 240)); D = ImageDraw.Draw(S)
    for i, (n, t, first, x0, y0) in enumerate((('sign_lane', 'THE THIRD STEP: where he will land', 'the window\'s own lane swings over the floor to the hero', 260, 80), ('sign_round', 'THE SIX: where all their blades meet', 'six lanes shoot in, one from each', 330, 90))):
        x = 12 + i * 1278; D.text((x + 2, 10), t + '. Half way through its warning, as big as on the phone', (150, 24, 70), F(18)); S.paste(Image.open(f'{A}/{n}_all.png').convert('RGB'), (x, 40))
        for k, (e, w) in enumerate((('a', 'first: ' + first), ('c', 'last: it burns'))):
            D.text((x + 2 + k * 639, 634), w, (30, 24, 48), F(16)); S.paste(Image.open(f'{A}/{n}_{e}_all.png').convert('RGB').crop((x0, y0, x0 + 627, y0 + 400)), (x + k * 639, 662))
    S.save(to, quality=93, subsampling=0)
if len(sys.argv) == 3: signs(*sys.argv[1:]); sys.exit()
B, A, P1, P2, OUT = sys.argv[1:6]
page = {1: Image.open(P1).convert('RGB'), 2: Image.open(P2).convert('RGB')}
# (moment, its words, which page, the picture on it, how many times enlarged it is drawn there, what stands in the middle of ours: between him and the hero)
ROWS = [('lunge', 'ONE, TWO, THREE', 1, (8, 638, 1198, 1037), 1.0), ('dance', 'MAY I HAVE THIS DANCE?', 1, (606, 1149, 1196, 1549), 1.5), ('six', 'WHICH ONE IS HE?', 1, (606, 1661, 1196, 2060), 1.0),
        ('clock', 'THE CLOCK STRIKES', 2, (606, 158, 1195, 557), 1.0), ('mask', 'WEAR MINE', 2, (8, 670, 798, 1069), 1.5), ('end_2', 'MIDNIGHT', 2, (1203, 1214, 1793, 1613), 1.5), ('end_3', 'MIDNIGHT, THE LAST PICTURE', 2, (1801, 1214, 2391, 1613), 1.5)]
W, H = 640, 400
at = {}
for d in (B, A):
    for l in open(d.rstrip('/') + '/log.txt', errors='ignore'):
        m = re.search(r'PF LIGHT (\w+): he \(([-\d.]+), ([-\d.]+)\), the hero \(([-\d.]+), ([-\d.]+)\)', l)
        if m: at[d, m[1]] = tuple(map(float, m.groups()[1:]))
def ours(d, n):
    im = Image.open(f'{d}/{n}_all.png').convert('RGB'); q = at[d, n]
    x, y = (q[0] + q[2]) / 2, (q[1] + q[3]) / 2 - 46
    if n == 'clock': x, y = x - 110, y - 60
    x = max(W / 2, min(im.width - W / 2, x)); y = max(H / 2, min(im.height - H / 2, y))
    return im.crop((int(x - W / 2), int(y - H / 2), int(x + W / 2), int(y + H / 2)))
for K in (1, 2):
    S = Image.new('RGB', (3 * (W * K + 12) + 12, len(ROWS) * (H * K + 44) + 40), (236, 234, 240)); D = ImageDraw.Draw(S)
    for i, t in enumerate(('BEFORE', 'AFTER', 'THE DRAWN PAGE')): D.text((14 + i * (W * K + 12), 8), t, (30, 24, 48), F(20))
    for r, (n, t, p, box, k) in enumerate(ROWS):
        y = 40 + r * (H * K + 44); D.text((14, y + 6), t, (150, 24, 70), F(18)); y += 34
        for i, im in enumerate((ours(B, n), ours(A, n))): S.paste(im.resize((W * K, H * K), 0), (12 + i * (W * K + 12), y))
        q = page[p].crop(box); f = K / k; q = q.resize((round(q.width * f), round(q.height * f)), 1 if f < 1 else 0); w, h = min(q.width, W * K), min(q.height, H * K)
        q = q.crop(((q.width - w) // 2, (q.height - h) // 2, (q.width - w) // 2 + w, (q.height - h) // 2 + h)); S.paste(q, (12 + 2 * (W * K + 12), y))
    S.save(f'{OUT}/six_moments_{K}x.jpg', quality=93, subsampling=0); print(S.size)

signs(A, OUT + '/signs.jpg')
if len(sys.argv) > 6:
    S = Image.new('RGB', (4 * 1052 + 12, 1040 + 48), (236, 234, 240)); D = ImageDraw.Draw(S)
    for i, (k, t) in enumerate(((1, 'SIDE 1, BACK'), (2, 'SIDE 2, TOWARD US'), (4, 'SIDE 4, TO THE LEFT'), (6, 'SIDE 6, AWAY FROM US'))):
        D.text((14 + i * 1052, 10), t, (150, 24, 70), F(20)); S.paste(Image.open(f'{sys.argv[6]}/side_{k}.png').convert('RGB').resize((1040, 1040), 0), (12 + i * 1052, 40))
    S.save(f'{OUT}/sides_4x.png', optimize=True)
