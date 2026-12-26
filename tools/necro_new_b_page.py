# HER PAGE AND HER PLACE AMONG THE BOSSES, and the numbers of their light.
#   python3 tools/necro_new_b_page.py <dir with her front.png, back.png, toward.png, side.png: page.jpg and beside.jpg are put beside them>
import json
import os
import sys
from PIL import Image

HER = sys.argv[1]
SHEETS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'godot', 'assets', 'monsters')
GROUND = (0x2A, 0x28, 0x30)


def standing(name):
    """a boss as he stands, from in front, cut out of his own sheet: one byte a dot, each a place in his strip of colours (<name>_ink.png)"""
    j = json.load(open(os.path.join(SHEETS, name + '.json')))
    at = j['at']
    f = next(at[k + 3] for k in range(0, len(at), 4) if at[k:k + 3] == [0, 0, 0])
    s, x, y, w, h = j['frames'][f][:5]
    dots = Image.open(os.path.join(SHEETS, j['sheets'][s])).crop((x, y, x + w, y + h))
    ink = Image.open(os.path.join(SHEETS, name + '_ink.png')).convert('RGBA')
    row = [ink.getpixel((v, 0)) for v in range(ink.width)]
    out, d = Image.new('RGBA', dots.size), dots.load()
    for q in range(dots.height):
        for p in range(dots.width):
            out.putpixel((p, q), row[d[p, q]])
    return out.crop(out.getbbox())


def pic(f):
    im = Image.open(f).convert('RGBA')
    return im.crop(im.getbbox())


def row(ims, times, gap, out):
    """side by side, their feet on one line, so many times larger"""
    w, h = sum(i.width for i in ims) + gap * (len(ims) + 1), max(i.height for i in ims) + 2 * gap
    o, x = Image.new('RGBA', (w, h), GROUND + (255,)), gap
    for i in ims:
        o.alpha_composite(i, (x, h - gap - i.height))
        x += i.width + gap
    o.convert('RGB').resize((w * times, h * times), Image.NEAREST).save(out, quality=95, subsampling=0)


def light(c):
    y = sum(k * ((v / 12.92) if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4) for k, v in zip((0.2126, 0.7152, 0.0722), (q / 255 for q in c[:3])))
    return 116 * y ** (1 / 3) - 16 if y > 0.008856 else 903.3 * y


def numbers(name, im):
    """how much of it is under 10 and over 80 of lightness; how large a patch of one colour is; how many neighbouring dots differ (the edge of light round a
    figure, half seen through, is not counted)"""
    w, h, px = im.width, im.height, im.load()
    on = {(x, y): px[x, y][:3] for y in range(h) for x in range(w) if px[x, y][3] > 200}
    ls = {c: light(c) for c in set(on.values())}
    n, seen, patches = len(on), set(), 0
    for p in on:
        if p in seen:
            continue
        patches += 1
        seen.add(p)
        todo = [p]
        while todo:
            x, y = todo.pop()
            for q in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                if q not in seen and on.get(q) == on[p]:
                    seen.add(q)
                    todo.append(q)
    pairs = [(on[p], on[q]) for p in on for q in ((p[0] + 1, p[1]), (p[0], p[1] + 1)) if q in on]
    lo, hi = sum(ls[c] < 10 for c in on.values()), sum(ls[c] > 80 for c in on.values())
    print(f'{name:14} {n:6} dots  under 10: {100 * lo / n:4.1f} %  over 80: {100 * hi / n:4.1f} %  patch {n / patches:5.1f}  differ {100 * sum(a != b for a, b in pairs) / len(pairs):4.1f} %  colours {len(ls)}')


her = {s: pic(f'{HER}/{s}.png') for s in ('front', 'back', 'toward', 'side')}
them = {'queen': standing('gqueen_fight'), 'king': standing('gking_anew'), 'warden': standing('warden_anew')}
row([her['front'], her['back']], 8, 8, f'{HER}/page.jpg')
row([them['queen'], her['front'], them['king'], them['warden']], 4, 8, f'{HER}/beside.jpg')
for k, v in {**{f'she, {s}': i for s, i in her.items()}, **them}.items():
    numbers(k, v)
