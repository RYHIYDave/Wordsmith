#!/usr/bin/env python3
"""THE PAGES OF THE NEW QUEENS, from the pictures tools/queen_look.ts paints (one dot to a dot).
   for q in dragon raven carried; do npx tsx tools/queen_look.ts $q <pictures> front,side,rear,swing; done
   python3 tools/queen_page.py <pictures> <out> [--beside=<demon.png>,<stoker.png>,<warrior.png>]
   python3 tools/queen_page.py <pictures> <out> --arms          only the raven queen: her four cut-outs, and raven_arms.jpg (front, side and swing, four to a dot, no letters)
Writes for A, the dragon's queen, and B, the raven queen: the cut-outs (A_front.png ...), two.jpg (2556 x 1179: both from in front, as large as they go, only their letters), two_swings.jpg, a page for each with her four
sides; with --beside both between the Demon, the Stoker and the Warrior at one scale, and on a dark, a pale and a red floor (floors.png). The third one drawn here lies by itself in second_c/. Figures slide into one
another as far as a few free dots between them allow."""
import os, random, sys
from PIL import Image, ImageDraw, ImageFilter
SRC, OUT = sys.argv[1], sys.argv[2]
beside = next((a[9:].split(',') for a in sys.argv[3:] if a.startswith('--beside=')), None)
W, H, GROUND = 2556, 1179, (92, 90, 101)
WHO, ALSO = (('A', 'dragon'), ('B', 'raven')), (('C', 'carried'),)
SIDES = (('front', 'front'), ('side', 'side'), ('behind', 'rear'), ('swing', 'swing'))
# (letters of the page's own, drawn dot by dot: no font goes into the repository)
LETTER = {'A': ('..###..', '.#####.', '##...##', '##...##', '#######', '#######', '##...##', '##...##', '##...##'), 'B': ('######.', '#######', '##...##', '##..##.', '######.', '##..###', '##...##', '#######', '######.'),
          'C': ('.#####.', '#######', '##...##', '##.....', '##.....', '##.....', '##...##', '#######', '.#####.')}
os.makedirs(f'{OUT}/second_c', exist_ok=True)
pic, where = {}, {'A': OUT, 'B': OUT, 'C': f'{OUT}/second_c'}
for letter, who in WHO + ALSO:
    for name, side in SIDES:
        f = f'{SRC}/{who}_{side}.png'
        if not os.path.exists(f): continue
        im = Image.open(f).convert('RGBA'); pic[letter, name] = im; im.crop(im.getbbox()).save(f'{where[letter]}/{letter}_{name}.png', optimize=True)

def spans(im):
    a = im.getchannel('A'); out = []
    for y in range(im.height):
        row = [x for x in range(im.width) if a.getpixel((x, y))]
        out.append((row[0], row[-1]) if row else None)
    return out
def pack(ims, free, off):
    """where each stands (its canvas's left edge), as close to the one before as `free` dots allow, looked at over as many rows up and down; `off`: how far nearer (lower) or farther (higher) it stands"""
    at = [0]; right = {}
    def lay(im, x0, dy):
        for y, s in enumerate(spans(im)):
            if s: right[y + dy] = max(right.get(y + dy, -10**6), x0 + s[1])
    lay(ims[0], 0, off[0])
    for im, dy in zip(ims[1:], off[1:]):
        s = spans(im); need = max(right[y + dy + d] + free - s[y][0] for y in range(im.height) if s[y] for d in range(-free + 2, free - 1) if y + dy + d in right)
        at.append(need + 1); lay(im, need + 1, dy)
    lo = min(x + im.getbbox()[0] for im, x in zip(ims, at)); return [x - lo for x in at], max(x + im.getbbox()[2] for im, x in zip(ims, at)) - lo
def page(ims, letters=None, foot=0, most=9, free=8, off=None, tall=False):
    off = off or [0] * len(ims); at, wide = pack(ims, free, off); top, low = min(i.getbbox()[1] + o for i, o in zip(ims, off)), max(i.getbbox()[3] + o for i, o in zip(ims, off))
    k = min(most, (W - 24) // wide, (H - (8 if tall else 24) - foot) // (low - top))
    s = Image.new('RGB', (W, H), GROUND); d = Image.new('L', (W, H), 0); p = ImageDraw.Draw(d)
    x0, y0 = (W - wide * k) // 2, (H - foot - (low - top) * k) // 2
    place = [(x0 + x * k, y0 + (o - top) * k) for x, o in zip(at, off)]
    # (a soft shade under each, on the ground they stand on)
    for x, y in place: cx, cy = x + 126 * k, y + 187 * k; p.ellipse([cx - 40 * k, cy - 9 * k, cx + 40 * k, cy + 9 * k], fill=120)
    s.paste((38, 34, 52), (0, 0), d.filter(ImageFilter.GaussianBlur(4 * k)))
    for (x, y), im in zip(place, ims): big = im.resize((im.width * k, im.height * k), Image.NEAREST); s.paste(big.convert('RGB'), (x, y), big.getchannel('A'))
    if letters:
        p = ImageDraw.Draw(s); b = 9 if tall else 6; im0 = {l: im.getbbox() for l, im in zip(letters, ims)} # (tall: the figures take the whole height, each letter stands in the free corner over her blade)
        full = d.copy(); full.paste(0, (0, 0, W, H))
        for (x, y), im in zip(place, ims): full.paste(255, (x, y), im.resize((im.width * k, im.height * k), Image.NEAREST).getchannel('A'))
        for (x, y), l in zip(place, letters):
            # (clear of what flies there: as far to the left as that takes)
            while tall and full.crop((x + im0[l][0] * k + 4, 20, x + im0[l][0] * k + 24 + 7 * b + 20, 60 + 9 * b)).getbbox(): x -= 8
            for j, r in enumerate(LETTER[l]):
                for i, c in enumerate(r):
                    if c == '#': u, v = (x + im0[l][0] * k + 24, 40 + j * b) if tall else (x + 125 * k - 21, H - 14 - (9 - j) * b); u += i * b; p.rectangle([u, v, u + b - 1, v + b - 1], fill=(244, 240, 232))
    return s, k, wide
if '--arms' in sys.argv:
    s, k, wide = page([pic['B', n] for n in ('front', 'side', 'swing')], most=4, free=12); s.save(f'{OUT}/raven_arms.jpg', quality=95, subsampling=0); print('raven_arms.jpg', s.size, f'{k} to a dot, {wide} dots wide'); sys.exit()
s, k, wide = page([pic[l, 'front'] for l, _ in WHO], 'AB', free=10, tall=True); s.save(f'{OUT}/two.jpg', quality=95, subsampling=0); print('two.jpg', s.size, f'{k} to a dot, {wide} dots wide')
s, k, wide = page([pic[l, 'swing'] for l, _ in WHO], 'AB', free=10, tall=True); s.save(f'{OUT}/two_swings.jpg', quality=95, subsampling=0); print(f'two_swings.jpg {k} to a dot, {wide} dots wide')
for l, _ in WHO + ALSO:
    s, k, wide = page([pic[l, n] for n in ('front', 'side', 'behind', 'swing')]); s.save(f'{where[l]}/{l}_all.jpg', quality=93, subsampling=0); print(f'{l}_all.jpg {k} to a dot, {wide} dots wide')
if beside:
    def stand(f):
        im = Image.open(f).convert('RGBA'); im = im.crop(im.getbbox()); c = Image.new('RGBA', (250, 260)); c.paste(im, (125 - im.width // 2, 196 - im.height if im.height < 190 else 214 - im.height)); return c
    ims = [stand(beside[0])] + [pic[l, 'front'] for l, _ in WHO] + [stand(f) for f in beside[1:]]
    s, k, wide = page(ims); s.save(f'{OUT}/beside.jpg', quality=93, subsampling=0); print(f'beside.jpg {k} to a dot, {wide} dots wide')
    # on a dark floor, a pale one and a red one, twice as large as in the game
    tight = [i.crop(i.getbbox()) for i in ims]; w, h = sum(i.width + 14 for i in tight) + 14, 226; out = Image.new('RGB', (w, h * 3))
    FLOORS = [[(26, 24, 40), (31, 29, 47), (37, 34, 54), (20, 18, 32)], [(172, 164, 156), (182, 174, 166), (192, 185, 176), (150, 142, 138)], [(74, 34, 34), (84, 40, 38), (94, 46, 42), (58, 26, 30)]]
    for n, tones in enumerate(FLOORS):
        r = random.Random(n); f = Image.new('RGBA', (w, h), tones[1] + (255,)); d = ImageDraw.Draw(f); x = 14
        for gy in range(-2, h // 16 + 3):
            for gx in range(-2, w // 64 + 3): a, b = gx * 64 + (gy % 2) * 32, gy * 16; d.polygon([(a, b), (a + 31, b + 15), (a, b + 31), (a - 32, b + 15)], fill=tones[r.choice((0, 1, 1, 1, 2))], outline=tones[3])
        for i in tight:
            m, q = x + i.width / 2, min(46, i.width * 0.4); under = Image.new('RGBA', f.size, (0, 0, 0, 0)); ImageDraw.Draw(under).ellipse([m - q, h - 24, m + q, h - 4], fill=(8, 6, 16, 110))
            f = Image.alpha_composite(f, under); f.alpha_composite(i, (x, h - 14 - i.height)); x += i.width + 14
        out.paste(f.convert('RGB'), (0, n * h))
    out.resize((w * 2, h * 6), Image.NEAREST).save(f'{OUT}/floors.png', optimize=True); print('floors.png', out.size, 'twice as large')
