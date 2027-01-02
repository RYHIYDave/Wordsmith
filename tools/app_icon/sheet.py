"""THE SHEET he picks from: each icon large as a phone rounds it, and under it at 180, 120, 60 and 40 dots on a light and on a dark home screen of plain squares.
   sheet.py <out.png> <icon1.png> ... <icon6.png>        (numbers only; nothing here is text in an icon)"""
import sys
from PIL import Image, ImageDraw, ImageFont
def cut(im, n, round_=True):
    a = im.convert('RGB').resize((n, n), Image.LANCZOS).convert('RGBA'); k = 8; m = Image.new('L', (n * k, n * k), 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, n * k - 1, n * k - 1), n * k * .2237, 255)
    if round_: a.putalpha(m.resize((n, n), Image.LANCZOS))
    return a
out, fs = sys.argv[1], sys.argv[2:]; SZ = (180, 120, 60, 40); BIG = 512; PAD = 24; PW = BIG; CW = BIG + 2 * PAD; PH = 236; CH = 40 + BIG + 14 + 2 * (PH + 12) + 24; cols = 3; rows = (len(fs) + 2) // 3
S = Image.new('RGB', (CW * cols, CH * rows), (58, 60, 68)); D = ImageDraw.Draw(S)
try: F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 30)
except OSError: F = ImageFont.load_default(30)
for i, f in enumerate(fs):
    im = Image.open(f); x0, y0 = (i % cols) * CW + PAD, (i // cols) * CH; D.text((x0, y0 + 4), str(i + 1), (240, 240, 244), F)
    S.paste(im.convert('RGB').resize((BIG, BIG), Image.LANCZOS if BIG % 128 else Image.NEAREST), (x0, y0 + 40))
    for j, (back, tile) in enumerate((((228, 230, 234), (200, 203, 209)), ((26, 27, 31), (50, 52, 58)))):
        y = y0 + 40 + BIG + 14 + j * (PH + 12); P = Image.new('RGBA', (PW, PH), (*back, 255)); d = ImageDraw.Draw(P); xs = [22, 220, 358, 436]
        for x, n in zip(xs, SZ): q = cut(im, n); P.alpha_composite(q, (x, 24))
        # (beside it what else lies on a home screen: plain squares)
        for x, n, k in ((220, 60, 1), (358, 60, 1), (358, 60, 2), (436, 40, 1), (436, 40, 2), (436, 40, 3)):
            yy = 24 + (120 + 14 if n == 60 and x == 220 else k * (n + 14)); d.rounded_rectangle((x, yy, x + n - 1, yy + n - 1), n * .2237, (*tile, 255))
        S.paste(P.convert('RGB'), (x0, y))
S.save(out, optimize=True)
