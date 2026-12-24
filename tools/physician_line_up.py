# THE PHYSICIAN BESIDE THE FOUR WITH A YES, one height, one ground, under each its measure of colour (strength: a dot's largest less its smallest part;
# strong: over 0.45): python3 tools/physician_line_up.py <the Drowned Eye's line_up.png, where the four stand> <dir of --what=alone> <out.png>
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
EYE, D, OUT = sys.argv[1:4]
FN = lambda n, b=True: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans' + ('-Bold' if b else '') + '.ttf', n)
BG = (58, 56, 74); page = Image.open(EYE).convert('RGB')
def strength(im):
    a = np.asarray(im.convert('RGBA')).astype(float); q = a[a[..., 3] > 128][:, :3]; s = (q.max(1) - q.min(1)) / 255; return s.mean(), (s > 0.45).mean() * 100
def four(box):
    c = page.crop(box).convert('RGBA'); a = np.asarray(c).copy(); a[..., 3] = np.where(np.abs(a[..., :3].astype(int) - a[2, 2, :3]).max(2) <= 3, 0, 255); c = Image.fromarray(a); return c.crop(c.getbbox())
def him(n): c = Image.open(f'{D}/alone_{n}.png').convert('RGBA'); return c.crop(c.getbbox())
F = [('THE STOKER', four((22, 18, 372, 492))), ('THE STAG', four((412, 18, 774, 492))), ('THE PHYSICIAN', him('idle')), ('HE, HIS RAP', him('rap')), ('THE WARDEN', four((22, 588, 542, 1062))), ('THE MOTH', four((582, 588, 946, 1062))), ('HE, THE RED ARM', him('clubhit'))]
W, H = 2200, 1180; im = Image.new('RGB', (W, H), BG); d = ImageDraw.Draw(im); x, y, tall = 24, 20, 470
for n, f in F:
    k = min(tall / f.height, 700 / f.width); q = f.resize((round(f.width * k), round(f.height * k)), Image.NEAREST if k >= 1 else Image.BOX)
    if x + q.width > W - 10 or n == 'THE WARDEN': x, y = 24, 590
    im.paste(q, (x, y + tall - q.height), q); a, b = strength(f); d.text((x, y + tall + 10), n, (240, 238, 246), FN(20)); d.text((x, y + tall + 36), f'mean {a:.2f}   strong {b:.1f} in 100', (206, 202, 218), FN(17, False)); print(f'{n}: mean {a:.3f}, strong {b:.1f}'); x += max(q.width, 250) + 40
im.save(OUT, optimize=True)
