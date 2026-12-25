#!/usr/bin/env python3
"""FLOOR 7 TO SCALE: two places of it, today over new, at one times; then pieces of each four times enlarged beside a ruler of ten dots; the sizes under it.
   ledge_scale.py <today dir> <new dir> <out.png>"""
import sys
from PIL import Image, ImageDraw, ImageFont
today, new, out = sys.argv[1:]
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 22)
W, H = 1266, 584
o = Image.new('RGB', (W * 2 + 12, (H + 34) * 2 + (4 * 130 + 40) * 2 + 330), (24, 20, 38)); d = ImageDraw.Draw(o)
def say(x, y, s): d.text((x, y), s, fill=(236, 230, 220), font=F)
for k, v in enumerate(('look', 'hall')):
    for i, (D, t) in enumerate(((today, 'today'), (new, 'new'))):
        o.paste(Image.open(f'{D}/{v}_{t}_bare.png').convert('RGB').crop((0, 0, W, H)), (i * (W + 12), k * (H + 34)))
        say(i * (W + 12) + 6, k * (H + 34) + H + 4, ('TODAY' if not i else 'NEW') + (': at a lookout' if not k else ': the eyrie'))
y = (H + 34) * 2
for name, v, (a, b) in (('things on the road', 'look', (560, 230)), ('the ground and the things of the eyrie', 'hall', (780, 280))):
    for i, (D, t) in enumerate(((today, 'today'), (new, 'new'))):
        c = Image.open(f'{D}/{v}_{t}_bare.png').convert('RGB').crop((a, b, a + 316, b + 130)).resize((1264, 520), Image.NEAREST)
        x = i * (W + 12); o.paste(c, (x, y))
        for q in range(30): d.rectangle([x + q * 40, y + 508, x + q * 40 + 39, y + 519], fill=(250, 210, 90) if q & 1 else (40, 40, 60))
        say(x + 6, y + 524, ('TODAY' if not i else 'NEW') + f', four times: {name} (the ruler: ten dots a piece)')
    y += 560
for s in ('In dots, measured in the pictures, today | new:   chest 47 wide | 47;   crate 38 wide | 42;   basket 22 wide, 31 high | 24, 33;   cairn 50 high | 49;   rail post 34 high | 32;   feather standard 102 high | 103;',
          'dead tree 97 high | 97;   bird cage 45 wide | 46;   snow drift 50 wide | 51;   dead vulture 60 wide | 60;   perching rock 84 high | 88;   her nest 120 wide | 118;   fort with its wings 235 wide | 200;',
          'the ground: bare rock in patches 20 to 60 across, no paving | flags 0.5 by 0.5 to 0.5 by 1.5 tiles (rows 16 deep);   the rock: lines 10 to 14 apart | leaves of 8.   The hero is 58 high in both.',
          'Large on purpose: the mountain itself, in tilted plates two to five tiles long and 1.4 thick.'):
    say(6, y + 6, s); y += 40
o.crop((0, 0, o.width, y + 12)).save(out, optimize=True)
