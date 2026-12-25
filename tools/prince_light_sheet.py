#!/usr/bin/env python3
"""THE PRINCE'S LIGHT, SIX MOMENTS: before | after | the drawn page's picture, at a phone's own size and twice enlarged.
   python3 tools/prince_light_sheet.py <before dir> <after dir> <page 1> <page 2> <out dir>      (the pictures of `--only=princefight --what=light`)"""
import re, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
B, A, P1, P2, OUT = sys.argv[1:6]
F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
page = {1: Image.open(P1).convert('RGB'), 2: Image.open(P2).convert('RGB')}
# (moment, its words, which page, the picture on it, how many times enlarged it is drawn there, what stands in the middle of ours: between him and the hero)
ROWS = [('lunge', 'ONE, TWO, THREE', 1, (8, 638, 1198, 1037), 1.0), ('dance', 'MAY I HAVE THIS DANCE?', 1, (606, 1149, 1196, 1549), 1.5), ('six', 'WHICH ONE IS HE?', 1, (606, 1661, 1196, 2060), 1.0),
        ('clock', 'THE CLOCK STRIKES', 2, (606, 158, 1195, 557), 1.0), ('mask', 'WEAR MINE', 2, (8, 670, 798, 1069), 1.5), ('end_2', 'MIDNIGHT', 2, (1203, 1214, 1793, 1613), 1.5), ('end_3', 'MIDNIGHT, THE LAST PICTURE', 2, (1801, 1214, 2391, 1613), 1.5)]
W, H = 560, 380
at = {}
for d in (B, A):
    for l in open(d.rstrip('/') + '/log.txt', errors='ignore'):
        m = re.search(r'PF LIGHT (\w+): he \(([-\d.]+), ([-\d.]+)\), the hero \(([-\d.]+), ([-\d.]+)\)', l)
        if m: at[d, m[1]] = tuple(map(float, m.groups()[1:]))
def ours(d, n):
    im = Image.open(f'{d}/{n}_all.png').convert('RGB'); q = at[d, n]
    x, y = (q[0] + q[2]) / 2, (q[1] + q[3]) / 2 - 46
    if n == 'clock': x, y = min(x, W / 2 + 160), y - 40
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
    S.save(f'{OUT}/six_moments_{K}x.png'); print(S.size)
