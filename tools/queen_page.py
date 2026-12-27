#!/usr/bin/env python3
"""THE PAGES OF THE THREE NEW QUEENS, from the pictures tools/queen_look.ts paints (one dot to a dot).
   for q in dragon raven carried; do npx tsx tools/queen_look.ts $q <pictures> front,side,rear,swing,back; done
   python3 tools/queen_page.py <pictures> <out> [--beside=<demon.png>,<warrior.png>]
Writes the cut-outs (A_front.png ...), three.jpg (2556 x 1179: the three fronts as large as they go, the letters A, B, C), one page for each with her four sides, and with --beside all three
between the Demon and the Warrior at one scale. Figures slide into one another as far as eight free dots between them allow."""
import os, sys
from PIL import Image, ImageDraw, ImageFilter
SRC, OUT = sys.argv[1], sys.argv[2]
beside = next((a[9:].split(',') for a in sys.argv[3:] if a.startswith('--beside=')), None)
W, H, GROUND = 2556, 1179, (92, 90, 101)
WHO = (('A', 'dragon'), ('B', 'raven'), ('C', 'carried'))
SIDES = (('front', 'front'), ('side', 'side'), ('behind', 'rear'), ('swing', 'swing'), ('looks_back', 'back'))
# (letters of the page's own, drawn dot by dot: no font goes into the repository)
LETTER = {'A': ('..###..', '.#####.', '##...##', '##...##', '#######', '#######', '##...##', '##...##', '##...##'), 'B': ('######.', '#######', '##...##', '##..##.', '######.', '##..###', '##...##', '#######', '######.'),
          'C': ('.#####.', '#######', '##...##', '##.....', '##.....', '##.....', '##...##', '#######', '.#####.')}
os.makedirs(OUT, exist_ok=True)
pic = {}
for letter, who in WHO:
    for name, side in SIDES:
        f = f'{SRC}/{who}_{side}.png'
        if not os.path.exists(f): continue
        im = Image.open(f).convert('RGBA'); pic[letter, name] = im; im.crop(im.getbbox()).save(f'{OUT}/{letter}_{name}.png', optimize=True)

def spans(im):
    a = im.getchannel('A'); out = []
    for y in range(im.height):
        row = [x for x in range(im.width) if a.getpixel((x, y))]
        out.append((row[0], row[-1]) if row else None)
    return out
def pack(ims, free=8):
    """where each stands (its canvas's left edge), as close to the one before as `free` dots allow, looked at over as many rows up and down"""
    at = [0]; right = {}
    def lay(im, x0):
        for y, s in enumerate(spans(im)):
            if s: right[y] = max(right.get(y, -10**6), x0 + s[1])
    lay(ims[0], 0)
    for im in ims[1:]:
        s = spans(im); need = max(right[y + d] + free - s[y][0] for y in range(im.height) if s[y] for d in range(-free + 2, free - 1) if y + d in right)
        at.append(need + 1); lay(im, need + 1)
    lo = min(x + spans_min(im) for im, x in zip(ims, at)); return [x - lo for x in at], max(x + spans_max(im) for im, x in zip(ims, at)) - lo + 1
spans_min = lambda im: im.getbbox()[0]
spans_max = lambda im: im.getbbox()[2] - 1
def page(ims, letters=None, foot=0, shade=True, most=9):
    at, wide = pack(ims); top, low = min(i.getbbox()[1] for i in ims), max(i.getbbox()[3] for i in ims)
    k = min(most, (W - 50) // wide, (H - 50 - foot) // (low - top))
    s = Image.new('RGB', (W, H), GROUND); d = Image.new('L', (W, H), 0); p = ImageDraw.Draw(d)
    x0, y0 = (W - wide * k) // 2, (H - foot - (low - top) * k) // 2
    place = [(x0 + x * k, y0 - top * k) for x in at]
    if shade:
        for (x, y), im in zip(place, ims): cx, cy = x + 126 * k, y + 187 * k; p.ellipse([cx - 40 * k, cy - 9 * k, cx + 40 * k, cy + 9 * k], fill=120)
        s.paste((38, 34, 52), (0, 0), d.filter(ImageFilter.GaussianBlur(4 * k)))
    for (x, y), im in zip(place, ims): big = im.resize((im.width * k, im.height * k), Image.NEAREST); s.paste(big.convert('RGB'), (x, y), big.getchannel('A'))
    if letters:
        p = ImageDraw.Draw(s); b = 9
        for (x, y), l in zip(place, letters):
            for j, r in enumerate(LETTER[l]):
                for i, c in enumerate(r):
                    if c == '#': u, v = x + 124 * k - 31 + i * b, H - 40 - (9 - j) * b; p.rectangle([u, v, u + b - 1, v + b - 1], fill=(244, 240, 232))
    return s, k, wide
s, k, wide = page([pic[l, 'front'] for l, _ in WHO], 'ABC', foot=110); s.save(f'{OUT}/three.jpg', quality=95, subsampling=0); print('three.jpg', s.size, f'{k} to a dot, {wide} dots wide')
for l, _ in WHO:
    s, k, wide = page([pic[l, n] for n in ('front', 'side', 'behind', 'swing')]); s.save(f'{OUT}/{l}_all.jpg', quality=93, subsampling=0); print(f'{l}_all.jpg {k} to a dot, {wide} dots wide')
if beside:
    def stand(f):
        im = Image.open(f).convert('RGBA'); im = im.crop(im.getbbox()); c = Image.new('RGBA', (250, 230)); c.paste(im, (125 - im.width // 2, 196 - im.height)); return c
    ims = [stand(beside[0])] + [pic[l, 'front'] for l, _ in WHO] + [stand(beside[1])]
    s, k, wide = page(ims); s.save(f'{OUT}/beside.jpg', quality=93, subsampling=0); print(f'beside.jpg {k} to a dot, {wide} dots wide')
