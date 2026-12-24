#!/usr/bin/env python3
"""THE TOWN'S ONE PAGE: today as the phone shows it, the new one across the whole width, its four people large, today | new.
  town_page.py <today.png> <new.png> <out.png>     both 1266 x 584, of the same place and camera (check_town_anew.gd, town_look.ts)"""
import sys
from PIL import Image, ImageDraw, ImageFont
T, N = (Image.open(f).convert('RGB') for f in sys.argv[1:3])
W, M = 2400, 48
F = lambda s, b=True: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if b else ''), s)
PAPER, INK, SOFT = (243, 238, 226), (34, 28, 48), (104, 94, 116)
def up(im, w, h):
    """Enlarged dot for dot, then brought to size."""
    return im.resize((im.width * 4, im.height * 4), 0).resize((w, h), Image.LANCZOS)
# (each one's piece of the picture: its left upper corner in both; 94 by 100 dots, six times)
CW, CH, K = 94, 100, 6
WHO = [('THE ARMOURER', 'Bald, his beard to his chest, his shadow up the wall behind him.', (933, 262)), ('THE MYSTIC', 'His face is in the shadow of the cloth. Only the eyes shine.', (770, 336)),
       ('THE WORDSMITH', 'He stands in his ring, and its light runs through the floor.', (392, 226)), ('THE STRANGER', 'He leans in the dark. The moon only reaches his boots.', (517, 62))]
h1 = round(1160 * 584 / 1266); h2 = round(W * 584 / 1266)
cell = CH * K + 118
H = 150 + h1 + 100 + h2 + 60 + cell * 2 + 20
P = Image.new('RGB', (W, H), PAPER); d = ImageDraw.Draw(P)
d.text((M, 34), 'THE TOWN', INK, F(76))
y = 150
P.paste(up(T, 1160, h1), (M, y))
d.text((M + 1160 + 48, y + 4), 'TODAY', INK, F(44))
for i, t in enumerate(['The hall you come home to, as your phone shows it.', '', 'Below: the same hall, new. Everything stands where', 'it stands today. It is night, with snow outside and', 'fires inside, and the caravan really lives here now:', 'wagons, a horse, beds in the old cells, washing on', 'a line, a pot on the fire. A wagon beam bars the', 'gate, with a child\'s chalk drawing on it.']):
    d.text((M + 1160 + 48, y + 76 + i * 44), t, SOFT, F(33, False))
y += h1 + 28
d.text((M, y), 'NEW', INK, F(44)); y += 72
P.paste(up(N, W, h2), (0, y)); y += h2 + 50
for n, (name, line, (x0, y0)) in enumerate(WHO):
    X, Y = M + (n % 2) * (W // 2), y + (n // 2) * cell
    for k, im in enumerate((T, N)):
        P.paste(im.crop((x0, y0, x0 + CW, y0 + CH)).resize((CW * K - 28, round((CW * K - 28) * CH / CW)), 0) if False else im.crop((x0, y0, x0 + CW, y0 + CH)).resize((CW * K, CH * K), 0).crop((14, 0, CW * K - 14, CH * K)), (X + k * (CW * K - 28 + 8), Y))
        d.text((X + k * (CW * K - 28 + 8) + 14, Y + 10), ('TODAY', 'NEW')[k], (240, 236, 226), F(26), stroke_width=3, stroke_fill=(14, 12, 34))
    d.text((X, Y + CH * K + 8), name, INK, F(34)); d.text((X, Y + CH * K + 52), line, SOFT, F(30, False))
P.save(sys.argv[3])
print(P.size)
