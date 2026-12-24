# THE CRIER BESIDE THE FOUR WITH A YES, one size, one ground, and the measure of colour (mean strength; dots stronger than 0.45 in a hundred):
#   python3 tools/crier_line_up.py <the Drowned Eye's line_up.png: the four stand in it> <a picture of his carpet on the new floor or -> <out.png>
import json, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
M = 'godot/assets/monsters/'
FN = lambda n, b=True: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans' + ('-Bold' if b else '') + '.ttf', n)
BG = (58, 56, 74)
def baked(fig, layers, side, i=0):
    """Pictures of a figure of one byte a dot, laid over each other as the game lays them."""
    J = json.load(open(M + fig + '.json')); L = json.load(open(M + fig + '_lists.json'))[fig]['lists']; ink = np.asarray(Image.open(M + fig + '_ink.png').convert('RGBA'))[0]; out = Image.new('RGBA', (900, 800))
    for name in layers:
        li = [q['name'] for q in L].index(name); at = J['at']; k = next(at[n + 3] for n in range(0, len(at), 4) if at[n] == side and at[n + 1] == li and at[n + 2] == i)
        s, x, y, w, h, p = J['frames'][k]; P = J['parts'][p]; a = np.asarray(Image.open(M + J['sheets'][s]).convert('L'))[y:y + h, x:x + w]; im = Image.fromarray(ink[a].astype(np.uint8), 'RGBA'); out.alpha_composite(im, (round(450 - P['ax'] * 2), round(600 - P['ay'] * 2)))
    return out.crop(out.getbbox())
def strength(im):
    a = np.asarray(im.convert('RGBA')).astype(float); q = a[a[..., 3] > 128][:, :3]; s = (q.max(1) - q.min(1)) / 255; return s.mean(), (s > 0.45).mean() * 100
def cut(im):
    g = np.asarray(im.convert('RGB')).astype(int); a = np.abs(g - np.array(BG)).max(2) > 3; o = im.convert('RGBA'); o.putalpha(Image.fromarray((a * 255).astype(np.uint8))); return o.crop(o.getbbox())
four = Image.open(sys.argv[1]).convert('RGB'); C = lambda *b: cut(four.crop(b))
F = [('THE STOKER', C(10, 10, 380, 496), 1), ('THE STAG', C(400, 10, 890, 494), 1), ('THE CRIER', baked('crier_fight', ['idle', 'idle.t0'], 0), 0), ('HE, FROM BEHIND', baked('crier_fight', ['idle', 'idle.t2', 'idle.h'], 6), 0),
     ('THE WARDEN', C(10, 580, 545, 1064), 1), ('THE MOTH', C(570, 580, 960, 1062), 1), ('HIS BELL-HOUSE', baked('crier_square', ['frame'], 0), 0), ('THE BELLS HE TOOK', baked('crier_square', ['heap'], 0), 0), ('HIS STAND', baked('crier_square', ['stand'], 3), 0)]
W, H = 2400, 1180; im = Image.new('RGB', (W, H), BG); d = ImageDraw.Draw(im); x, y, tall = 24, 20, 470
for n, f, own in F:
    t = {'THE BELLS HE TOOK': 250, 'HIS STAND': 270}.get(n, tall); k = t / f.height; g = f.resize((round(f.width * k), round(f.height * k)), Image.NEAREST)
    if n == 'THE WARDEN': x, y = 24, 590
    im.paste(g, (x, y + tall - g.height), g); a, b = strength(f); d.text((x, y + tall + 10), n, (240, 238, 246), FN(20)); d.text((x, y + tall + 36), f'mean {a:.2f}   strong {b:.1f} in 100', (206, 202, 218), FN(17, False)); print(f'{n}: mean {a:.3f}, strong {b:.1f}'); x += max(g.width, 250) + 46
if sys.argv[2] != '-':
    r = Image.open(sys.argv[2]).convert('RGB'); r = r.resize((round(r.width * 400 / r.height), 400), Image.NEAREST); im.paste(r, (W - r.width - 24, 60)); d.text((W - r.width - 24, 500), 'HIS CARPET, on the new square', (240, 238, 246), FN(20))
im.save(sys.argv[3], optimize=True)
