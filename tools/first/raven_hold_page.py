# lays out what raven_hold_page.ts painted:  raven_hold_page.py <folder> <out.jpg>
import sys
from PIL import Image, ImageDraw, ImageFont
d, out = sys.argv[1:3]
W, H = Image.open(d + '/new_stand0.png').size
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 44)
rows = [('TODAY', ['was_stand%d' % i for i in range(4)]), ('NEW', ['new_stand%d' % i for i in range(4)]), ('TODAY', ['was_stand%d' % i for i in range(4, 8)]), ('NEW', ['new_stand%d' % i for i in range(4, 8)]), ('UNDER WAY: TODAY, NEW', ['was_run0', 'new_run0', 'was_run1', 'new_run1'])]
B = 64
p = Image.new('RGB', (W * 4, (H + B) * len(rows)), (24, 24, 34)); g = ImageDraw.Draw(p)
for r, (t, cells) in enumerate(rows):
    y = r * (H + B)
    g.text((24, y + 6), t, font=font, fill=(150, 236, 244) if t != 'TODAY' else (170, 168, 184))
    for c, n in enumerate(cells):
        p.paste(Image.open(f'{d}/{n}.png').convert('RGB'), (c * W, y + B))
p.save(out, quality=90); print(p.size)
