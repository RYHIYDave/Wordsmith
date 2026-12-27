#!/usr/bin/env python3
"""ONE OF THE LATER TOWNS, ITS STILLS: today as the phone shows it beside what is new, then the new one from every edge.
  place_page.py <out.png> <TITLE> <today.png> <the text beside it, | between lines> <new.png>:<caption> ...      the first new one goes across the whole width; pictures 1266 x 584"""
import sys
from PIL import Image, ImageDraw, ImageFont
out, title, today, text = sys.argv[1:5]; N = [q.split(':', 1) for q in sys.argv[5:]]
F = lambda s, b=True: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if b else ''), s)
PAPER, INK, SOFT = (243, 238, 226), (34, 28, 48), (104, 94, 116)
W, M = 2532, 24
def fit(f, w):
    i = Image.open(f).convert('RGB'); i = i.crop((0, 0, 1266, 584))
    return i.resize((i.width * 2, i.height * 2), 0) if w == 2532 else i.resize((i.width * 3, i.height * 3), 0).resize((w, round(w * 584 / 1266)), Image.LANCZOS)
tw = 1160; th = round(tw * 584 / 1266); cw = (W - 3 * M) // 2; ch = round(cw * 584 / 1266); rows = -(-(len(N) - 1) // 2)
H = 140 + th + 40 + 1168 + 70 + rows * (ch + 66)
P = Image.new('RGB', (W, H), PAPER); d = ImageDraw.Draw(P)
d.text((M, 26), title, INK, F(70)); y = 140
P.paste(fit(today, tw), (M, y)); d.text((M + tw + 44, y), 'TODAY, AND BELOW IT NEW', INK, F(40))
for i, t in enumerate(text.split('|')): d.text((M + tw + 44, y + 72 + i * 42), t, SOFT, F(31, False))
y += th + 40; P.paste(fit(N[0][0], 2532), (0, y)); d.text((M, y + 1168 + 10), N[0][1], INK, F(32)); y += 1168 + 70
for k, (f, t) in enumerate(N[1:]):
    x, Y = M + (k % 2) * (cw + M), y + (k // 2) * (ch + 66); P.paste(fit(f, cw), (x, Y)); d.text((x, Y + ch + 10), t, INK, F(30))
P.save(out, optimize=True); print(P.size)
