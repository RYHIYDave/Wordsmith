"""His signs side by side (docs/audit/2026-12-25/physician-page/signs.jpg): python3 tools/physician_signs_sheet.py <dir of the stills> <out.jpg>
The stills are check_physician_fight.gd's `--what=page --pose=rap,red,green,bed,leeches --masks=1 --signs=1`: each sign begun, at its last, and that last moment with neither him nor the hero in it."""
import sys
from PIL import Image, ImageDraw, ImageFont
D, OUT = sys.argv[1:3]; W, H = 760, 420
R = [('rap', 'THE RAP: the boards bend up, the nails jump, his green light between them'), ('club', 'THE RED ARM: its shade falls, the boards give under it'), ('dart', 'ON ALL FOURS: the green runs ahead of him, board after board'),
     ('bed', 'THE BED: its wheels plough their tracks ahead of it'), ('leeches', 'THE LEECHES, from far: what drips from them bursts where the hero stands')]
F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
o = Image.new('RGB', (3 * (W + 6) + 6, 26 + len(R) * (H + 28)), (20, 18, 28)); d = ImageDraw.Draw(o)
for i, t in enumerate(('BEGUN', 'THE LAST MOMENT', 'THE SAME WITHOUT HIM AND THE HERO')): d.text((10 + i * (W + 6), 5), t, font=F(15), fill=(240, 230, 200))
for j, (n, t) in enumerate(R):
    y = 26 + j * (H + 28); d.text((10, y + 4), t, font=F(14), fill=(190, 186, 210))
    for i, k in enumerate(('', '2', '2_bare')):
        im = Image.open(f'{D}/sign_{n}{k}.png').convert('RGB'); x = {'leeches': 420}.get(n, 300); o.paste(im.crop((x, 110, x + W, 110 + H)), (6 + i * (W + 6), y + 24))
o.save(OUT, quality=88)
