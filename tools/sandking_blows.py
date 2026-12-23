# A blow of the king's, frame by frame (docs/audit/2026-12-23/desert-boss/blow-*.jpg): tools/sandking_film.ts `strip` paints the frames.
#   python3 tools/sandking_blows.py <dir> <move> <out.png> <title> <hit> <top> <frame> ...
import sys
from PIL import Image, ImageDraw, ImageFont
d, move, out, title, hit, top, *fs = sys.argv[1:]
F = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
f1, f2 = ImageFont.truetype(F, 30), ImageFont.truetype(F, 20)
W, H, C = 844, 389, 4
rows = (len(fs) + C - 1) // C
o = Image.new('RGB', (C * (W + 8) + 8, 60 + 2 * (rows * (H + 34) + 40)), '#14101c')
p = ImageDraw.Draw(o)
p.text((12, 12), title + '   (two thirds of the phone\'s size; 30 frames a second)', font=f1, fill='#f0e4d4')
y = 60
for side, word in (('front', 'FROM THE FRONT CORNER'), ('side', 'FROM THE SIDE')):
    p.text((12, y + 6), word, font=f2, fill='#ff9ac0'); y += 40
    for i, f in enumerate(fs):
        im = Image.frombytes('RGB', (1266, 584), open(f'{d}/{move}-{side}-{f}.rgb', 'rb').read()).resize((W, H), Image.LANCZOS)
        x, yy = 8 + (i % C) * (W + 8), y + (i // C) * (H + 34)
        n = int(f); tag = f'frame {f}' + (': THE BLOW LANDS' if n == int(hit) else ': the top of the wind-up' if n == int(top) else '')
        p.text((x + 4, yy + 4), tag, font=f2, fill='#fff0a0' if n == int(hit) else '#d8c8b8'); o.paste(im, (x, yy + 30))
    y += rows * (H + 34)
o.save(out, quality=92, subsampling=0) if out.endswith('.jpg') else o.save(out, optimize=True)
