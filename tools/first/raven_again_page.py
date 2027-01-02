# THE PICKED PICTURES BESIDE THE SOLID, one size, three dots to a dot: python3 raven_again_page.py <folder of the picked ones> <folder of raven_look sheets m0..> <out.jpg>
import sys
from PIL import Image, ImageDraw, ImageFont
a, m, out = sys.argv[1:4]; k = 3; BG = (92, 90, 100, 255); F = ImageFont.load_default(30)
def cut(i): i = i.convert('RGBA'); return i
def old(f): i = Image.open(f'{a}/raven_{f}.png').convert('RGBA'); i = i.crop(i.getbbox()); i = i.resize((i.width * k, i.height * k), 0); g = Image.new('RGBA', i.size, BG); g.alpha_composite(i); return g
def new(n):
    i = Image.open(f'{m}/m{n}/look.png').convert('RGB'); px = Image.new('RGB', i.size, BG[:3])
    from PIL import ImageChops
    return i.crop(ImageChops.difference(i, px).getbbox()).convert('RGBA')
rows = [[('PICKED', old('front')), ('NOW', new(0)), ('PICKED', old('side')), ('NOW', new(1))], [('PICKED', old('swing')), ('NOW', new(2)), ('RUNNING', new(3)), ('', new(4))], [('NOW, THE OTHER SIX SIDES', new(5))] + [('', new(i)) for i in range(6, 11)]]
W = max(sum(i.width + 24 for _, i in r) for r in rows) + 24; H = sum(max(i.height for _, i in r) + 56 for r in rows) + 16
o = Image.new('RGB', (W, H), BG[:3]); d = ImageDraw.Draw(o); y = 12
for r in rows:
    h = max(i.height for _, i in r); x = 24; gap = (W - 48 - sum(i.width for _, i in r)) // max(1, len(r) - 1)
    for w, i in r: d.text((x, y), w, font=F, fill=(240, 240, 246)); o.paste(i.convert('RGB'), (x, y + 40 + h - i.height)); x += i.width + min(gap, 80)
    y += h + 56
o.save(out, quality=90); print(o.size)
