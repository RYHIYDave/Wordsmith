# poses.png of the Queen of Glass painted anew, from the pictures of `--only=gqueenanew --what=poses` (and `--pose=ring`), and four moments of her
# entrance (frames f_*.png of its film): python3 tools/gqueen_anew_poses.py <dir with all of them> <out.png>
import sys
from PIL import Image, ImageDraw, ImageFont
d, out = sys.argv[1:3]
P = [('comb_2', 'THE COMB: a statue'), ('comb_4', 'full length, two frames later'), ('glass_0', 'LOOKING GLASS: her hand on it'), ('glass_1', 'she breaks into eight panes'),
     ('glass_2', 'drawn through the frame'), ('out_0', 'out of the other: the panes fly together'), ('out_2', 'her face last'), ('reflect_0', 'REFLECTIONS: she calls them'),
     ('ring_24', 'THE RING: images comb in the LEFT hand'), ('shatter_2', 'SHATTER: every glass shows HIM'), ('shatter_3', 'the blow'), ('shatter_4', 'they go'),
     ('die_130', 'HER DEATH: on her knees, the comb fallen'), ('die_170', 'a figure of glass'), ('die_230', 'from the top down, in great panes'), ('die_360', 'her crown last'),
     ('f_1', 'THE ENTRANCE: she is there, in the glass'), ('f_2', '"on the wall"'), ('f_3', 'out, and her glass with her'), ('f_4', 'she comes down')]
W, H = 700, 440
f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 20)
o = Image.new('RGB', (W * 4 + 30, (H + 44) * 5), (24, 22, 34)); t = ImageDraw.Draw(o)
for n, (name, word) in enumerate(P):
    x, y = (n % 4) * (W + 10), (n // 4) * (H + 44)
    t.text((x + 8, y + 7), word, font=f, fill=(240, 232, 214))
    im = Image.open(f'{d}/{name}.png').convert('RGB'); X, Y = (283, 60) if not name.startswith('f_') else (200, 72)
    o.paste(im.crop((X, Y, X + 700, Y + 440)), (x, y + 34))
o.save(out); print(o.size)
