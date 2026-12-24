# poses.png of the Turnkey of the great key: python3 tools/turnkey_key_scenes.py <layers of tools/turnkey_key_scenes.ts> <plates of check_turnkey_anew.gd --what=plates> <its log> <out dir>
import re, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
sc, pl, log, out = sys.argv[1:5]
AT = {m[1]: [tuple(float(v) for v in m[i].split(', ')) for i in (2, 3)] for m in re.finditer(r'PLATE (\S+) \((.*?)\) \((.*?)\)', open(log).read())}
F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
AX, AY = 250, 270
def mask(a, b, foot):
    d = np.abs(np.asarray(a).astype(int) - np.asarray(b).astype(int)).sum(2); m = d > 70
    y, x = np.mgrid[:m.shape[0], :m.shape[1]]
    return Image.fromarray(((m & (abs(x - foot[0]) < 50) & (y > foot[1] - 82) & (y < foot[1] + 22)) * 255).astype('uint8'))
def scene(name, plate, high=1.0):
    a, b = (Image.open(f'{pl}/{plate}_{k}.png').convert('RGB') for k in ('hero', 'bare'))
    his, foot = AT[plate]; at = (round(his[0]) - AX, round(his[1]) - AY); m = mask(a, b, foot); o = a.copy().convert('RGBA')
    sh = Image.new('RGBA', o.size); r = 25 * high; ImageDraw.Draw(sh).ellipse((his[0] - r, his[1] - r / 2, his[0] + r, his[1] + r / 2), fill=(4, 4, 14, 120)); 
    layer = lambda k: Image.open(f'{sc}/{name}_{k}.png').convert('RGBA')
    def put(im):
        c = Image.new('RGBA', o.size); c.paste(im, at); o.alpha_composite(c)
    lock = plate.startswith('lock')
    try: put(layer('floor'))
    except FileNotFoundError: pass
    o.alpha_composite(sh)
    # (his key passes between the hero and the eye: he is drawn last there)
    if name in ('cut_1', 'cut_3'): put(layer('him'))
    else: put(layer('him')); o.paste(a, (0, 0), m)
    try: put(layer('front'))
    except FileNotFoundError: pass
    return o.convert('RGB')
ROWS = [('1  THE KEY, LEFT AND AT ONCE BACK AGAIN:  hauled round behind him  |  0.80 s, it lands  |  wrung round to his left, the mantle after it  |  1.14 s, and back', (400, 130, 800, 430), [('cut_0', 'cut_0', 1), ('cut_1', 'cut_0', 1), ('cut_2', 'cut_0', 1), ('cut_3', 'cut_0', 1)]),
  ('2  THE IRONS:  flung out of his hand  |  shut on the hero’s foot  |  he throws himself back and hauls him in  |  and the key is already up', (380, 90, 780, 390), [('haul_0', 'haul_0', 1), ('haul_1', 'haul_0', 1), ('haul_2', 'haul_1', 1), ('haul_3', 'haul_2', 1)]),
  ('3  THE LOCK:  he leaps with it  |  drives it into the floor to the ring  |  turns it with his whole weight: the flags turn under the hero  |  the bars are up, the gap closes, he comes', (400, 100, 800, 400), [('lock_0', 'lock_0', 0.6), ('lock_1', 'lock_0', 1), ('lock_2', 'lock_0', 1), ('lock_3', 'lock_0', 1)])]
W, H = 800, 600
o = Image.new('RGB', (W * 4, (H + 44) * 3), (24, 24, 36)); t = ImageDraw.Draw(o)
for r, (w, box, ps) in enumerate(ROWS):
    t.text((14, r * (H + 44) + 9), w, font=F(23), fill=(240, 232, 214))
    for i, (n, p, k) in enumerate(ps): o.paste(scene(n, p, k).crop(box).resize((W, H), 0), (i * W, r * (H + 44) + 44))
o.save(f'{out}/poses.png', optimize=True)
