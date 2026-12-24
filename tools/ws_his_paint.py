# HIS PAINT ON ONE PAGE:  python3 tools/ws_his_paint.py <dir of pictures of the running game> <line-up.png> <out.png>
import sys
from PIL import Image, ImageDraw, ImageFont
d, line, out = sys.argv[1:]; W = 2532; BG = (38, 36, 46); F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
def crop(n, c, w=0): im = Image.open(f'{d}/{n}.png').convert('RGB'); k = im.width / 1266; return im.crop(tuple(round(v * k) for v in c)) if c else im
rows = [('ON THE BOAR, FROM FOUR SIDES (twice as large as on the phone)', [('look_saddle0', (430, 110, 746, 370)), ('look_saddle2', (470, 90, 786, 350)), ('look_saddle3', (530, 170, 846, 430)), ('look_saddle5', (450, 180, 766, 440))]),
        ('FIRE: FLAME, WILDFIRE', [('flame_5', None), ('wildfire_5', None)]), ('LIGHTNING: CALLED DOWN; THUNDER', [('lightning_0', None), ('thunder_2', None)]), ('ICE: FROST, AVALANCHE', [('frost_5', None), ('avalanche_3', None)]),
        ('HIS SHADE: IT STANDS AS HE STANDS; IT STRIKES HALF A HEARTBEAT AFTER HIM', [('look_foot2', None), ('eruption_1', None)])]
ims = []; H = 0
for t, L in rows:
    w = W // len(L); r = [crop(n, c).resize((w - 8, round((w - 8) * ((c[3] - c[1]) / (c[2] - c[0]) if c else 585 / 1266))), 0 if c else 1) for n, c in L]; ims.append((t, w, r)); H += 56 + r[0].height
lu = Image.open(line).convert('RGB'); lu = lu.resize((W, round(lu.height * W / lu.width)), 1); o = Image.new('RGB', (W, H + 56 + lu.height), BG); t = ImageDraw.Draw(o); y = 0
for n, w, r in ims:
    t.text((14, y + 12), n, font=F(28), fill=(250, 244, 230))
    for i, im in enumerate(r): o.paste(im, (i * w, y + 56))
    y += 56 + r[0].height
t.text((14, y + 12), 'THE LINE-UP, AND THE MEASURE OF COLOUR', font=F(28), fill=(250, 244, 230)); o.paste(lu, (0, y + 56)); o.save(out, optimize=True); print(o.size)
