# THE LINE-UP: he, on his boar and on foot, and his shade beside the bosses the owner has said yes to, on one ground; and the measure of colour (largest part less smallest, of each dot that is theirs).
#   python3 tools/ws_line_up.py <the eye's line_up.png (art/eye-fight)> <him.png> <shade.png> <out.png>     (him, shade: tools/wsboss_anew_look.ts with BG=60,56,75, one row of 200 x 190; 380 x 380)
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
eye, him, shade, out = sys.argv[1:]; BG = (60, 56, 75)
E = Image.open(eye).convert('RGB'); G = E.getpixel((5, 5)); F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
def cut(im, ground):
    a = np.asarray(im).astype(int); on = np.abs(a - np.array(ground)).max(2) > 2; ys, xs = np.where(on)
    b = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1); a, on = a[b[1]:b[3], b[0]:b[2]], on[b[1]:b[3], b[0]:b[2]]
    s = (a.max(2) - a.min(2))[on] / 255; o = a.copy(); o[~on] = BG
    return Image.fromarray(o.astype(np.uint8)), s.mean(), (s > 0.45).mean() * 100
H = Image.open(him).convert('RGB'); S = Image.open(shade).convert('RGB')
L = [('THE STOKER', cut(E.crop((10, 10, 385, 492)), G), 0), ('THE STAG', cut(E.crop((400, 10, 772, 490)), G), 0), ('HE, ON THE BOAR', cut(H.crop((0, 0, 200, 190)), BG), 3), ('FROM THE SIDE', cut(H.crop((200, 0, 400, 190)), BG), 3),
     ('THE WARDEN', cut(E.crop((10, 585, 545, 1062)), G), 0), ('THE MOTH', cut(E.crop((570, 585, 950, 1062)), G), 0), ('HE, ON FOOT', cut(H.crop((400, 0, 600, 190)), BG), 3), ('HIS SHADE', cut(S, BG), 2)]
W = 2400; o = Image.new('RGB', (W, 1240), BG); t = ImageDraw.Draw(o)
for i, (n, (im, m, s), k) in enumerate(L):
    if k: im = im.resize((im.width * k, im.height * k), 0)
    q = min(1, 540 / im.height, 580 / im.width); im = im if q == 1 else im.resize((round(im.width * q), round(im.height * q)), 1)
    x, y = 20 + (i % 4) * 595, (i // 4) * 620; o.paste(im, (x, y + 555 - im.height)); t.text((x, y + 562), n, font=F(20), fill=(250, 244, 230)); t.text((x, y + 588), f'mean {m:.2f}   strong {s:.1f} in 100', font=F(16), fill=(200, 196, 210)); print(n, round(m, 3), round(s, 1))
o.save(out, optimize=True)
