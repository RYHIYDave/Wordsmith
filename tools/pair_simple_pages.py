#!/usr/bin/env python3
"""The pages of the lobster and the crane, from the running game's pictures (--only=pairsimple --what=stills, --what=beside):
   tools/pair_simple_pages.py <folder of still_*.png and beside_*.png> <out folder>
   moves_twice_1.jpg, moves_twice_2.jpg   each of the eight moves as two pictures, its sign and its blow, twice as large, three words under each
   moves_phone_1.jpg, moves_phone_2.jpg   the same, the phone's whole picture at its own size
   beside.jpg        both animals from in front, the side and behind, beside the hero and the Stoker, twice as large"""
import glob, os, sys
from PIL import Image, ImageDraw, ImageFont
src, out = sys.argv[1:3]
os.makedirs(out, exist_ok=True)
F = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', s)
MOVES = [('1_snap', 'Claw gapes wide', 'It snaps shut'), ('2_smash', 'He rears up', 'Claws smash down'), ('3_shot', 'Tail toward you', 'He shoots backwards'),
         ('4_stabs', 'She draws back', 'Her beak sticks'), ('5_dive', 'Her shadow hovers', 'She spears down'), ('6_wind', 'She lifts wings', 'Wind blows you'),
         ('7_claw', 'Caught, she charges', 'Beak hits claw'), ('8_drop', 'Shadow covers you', 'Lobster falls down')]
INK, PAPER = (24, 20, 40), (238, 232, 220)


def under(im, words, h, size):
    o = Image.new('RGB', (im.width, im.height + h), PAPER)
    o.paste(im, (0, 0))
    d = ImageDraw.Draw(o)
    d.text((im.width / 2, im.height + h / 2), words, font=F(size), fill=INK, anchor='mm')
    return o


def grid(tiles, cols, gap=10):
    w, h = tiles[0].size
    rows = (len(tiles) + cols - 1) // cols
    o = Image.new('RGB', (cols * w + (cols + 1) * gap, rows * h + (rows + 1) * gap), INK)
    for i, t in enumerate(tiles):
        o.paste(t, (gap + (i % cols) * (w + gap), gap + (i // cols) * (h + gap)))
    return o


def pic(name):
    f = '%s/still_%s.png' % (src, name)
    return Image.open(f).convert('RGB') if os.path.exists(f) else None


# where to look in each picture: the middle of what the twice enlarged one shows
AT = {'1a': (550, 235), '1b': (560, 270), '2a': (590, 200), '2b': (540, 320), '3a': (580, 300), '3b': (640, 250), '4a': (640, 230), '4b': (650, 240), '5a': (640, 290), '5b': (650, 240), '6a': (640, 300), '6b': (600, 310),
      '7a': (560, 290), '7b': (590, 290), '8a': (640, 300), '8b': (540, 300)}
for a in sys.argv[3:]:
    k, v = a.split('=')
    AT[k] = tuple(int(x) for x in v.split(','))
W, H = 640, 400
twice, phone = [], []
for name, a, b in MOVES:
    for q, words in (('a', a), ('b', b)):
        im = pic('%s_%s' % (name, q))
        if im is None:
            continue
        x, y = AT.get('%s%s' % (name.split('_')[0], q), (im.width // 2, im.height // 2 - 40))
        x0, y0 = max(0, min(im.width - W, x - W // 2)), max(0, min(im.height - H, y - H // 2))
        twice.append(under(im.crop((x0, y0, x0 + W, y0 + H)).resize((W * 2, H * 2), Image.NEAREST), words, 56, 34))
        phone.append(under(im, words, 44, 28))
if twice:
    for i in (0, 1):
        p = grid(twice[i * 8:i * 8 + 8], 2)
        p.save('%s/moves_twice_%d.jpg' % (out, i + 1), quality=88)
        print('moves_twice_%d' % (i + 1), p.size)
        p = grid(phone[i * 8:i * 8 + 8], 2)
        p.save('%s/moves_phone_%d.jpg' % (out, i + 1), quality=88)
        print('moves_phone_%d' % (i + 1), p.size)
B = sorted(glob.glob('%s/beside_*.png' % src))
if B:
    t = []
    for f, words in zip(B, ('from in front', 'from the side', 'from behind')):
        im = Image.open(f).convert('RGB')
        x, y = AT.get('beside', (im.width // 2 - 55, im.height // 2 - 10))
        w, h = 860, 280
        x0, y0 = max(0, min(im.width - w, x - w // 2)), max(0, min(im.height - h, y - h // 2))
        t.append(under(im.crop((x0, y0, x0 + w, y0 + h)).resize((w * 2, h * 2), Image.NEAREST), words, 52, 32))
    p = grid(t, 1)
    p.save('%s/beside.jpg' % out, quality=90)
    print('beside', p.size)
