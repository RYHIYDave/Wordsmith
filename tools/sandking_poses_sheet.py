"""His entrance's five stills on one sheet: python3 tools/sandking_poses_sheet.py <dir of pose1..5.png> <out.png>"""
import sys
from PIL import Image, ImageDraw, ImageFont
d, out = sys.argv[1:3]
im = [Image.open(f'{d}/pose{i}.png').convert('RGB') for i in range(1, 6)]
w, h = im[0].size
o = Image.new('RGB', (w * 2 + 12, h * 3 + 24), (18, 14, 24))
for i, p in enumerate(im):
    o.paste(p, ((i % 2) * (w + 12), (i // 2) * (h + 12)))
D = ImageDraw.Draw(o)
font = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', s)
x, y = w + 60, 2 * (h + 12) + 70
D.text((x, y), 'The entrance: five stills', font=font(38), fill=(240, 204, 140))
for i, t in enumerate(['An army lies here. The wind drops; the banner hangs.', 'Spears, banner and stone wander round the hero.', 'The last tip goes under; the grains run to one point.',
                       'One claw, broad side on, against the light.', 'All of him, and his name.']):
    D.text((x, y + 84 + i * 58), f'{i + 1}   {t}', font=font(27), fill=(216, 200, 190))
for i in range(5):
    D.text(((i % 2) * (w + 12) + 16, (i // 2) * (h + 12) + 8), str(i + 1), font=font(30), fill=(240, 204, 140))
o.save(out, optimize=True)
