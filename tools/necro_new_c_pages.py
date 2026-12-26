#!/usr/bin/env python3
"""THE NECROMANCER, DESIGNED NEW, C: her pictures. First:  npx tsx tools/necro_new_c_look.ts <scratch dir>   then:  python3 tools/necro_new_c_pages.py <scratch dir>
Cuts her four sides out (front, back, toward, side: transparent, 1:1), and makes page.jpg (front and back eight times enlarged) and beside.jpg (she between the
Queen of glass, the King and the Warden, each cut out of its own baked sheet, all at 1:1, four times enlarged); prints the numbers of the light."""
import json
import sys
from collections import Counter
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC, OUT, SHEETS = Path(sys.argv[1]), ROOT / 'docs/audit/2026-12-25/necromancer-new/C', ROOT / 'godot/assets/monsters'
GROUND = (42, 40, 48)


def cut(im):
    return im.crop(im.getchannel('A').getbbox())


def still(name):
    """The first picture of a boss standing, from in front, out of his own sheet (one byte a dot, its colours in <name>_ink.png)."""
    d = json.loads((SHEETS / f'{name}.json').read_text())
    at = d['at']
    k = next(k for k in range(0, len(at), 4) if at[k:k + 3] == [0, 0, 0])
    n, x, y, w, h, _ = d['frames'][at[k + 3]]
    ink = Image.open(SHEETS / f'{name}_ink.png').convert('RGBA').load()
    c = Image.open(SHEETS / d['sheets'][n]).crop((x, y, x + w, y + h)).load()
    o = Image.new('RGBA', (w, h))
    p = o.load()
    for v in range(h):
        for u in range(w):
            p[u, v] = ink[c[u, v], 0]
    return cut(o)


def row(ims, times, gap, pad):
    h = max(i.height for i in ims)
    o = Image.new('RGBA', (sum(i.width for i in ims) + gap * (len(ims) - 1) + 2 * pad, h + 2 * pad), GROUND + (255,))
    x = pad
    for i in ims:
        o.alpha_composite(i, (x, pad + h - i.height))
        x += i.width + gap
    return o.resize((o.width * times, o.height * times), Image.NEAREST).convert('RGB')


def light(c):
    lin = [v / 3294.6 if v <= 10.31 else ((v / 255 + 0.055) / 1.055) ** 2.4 for v in c[:3]]
    y = 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2]
    return 116 * y ** (1 / 3) - 16 if y > 0.008856 else 903.3 * y


def numbers(name, im):
    p, w, h = im.load(), im.width, im.height
    on = [(x, y) for y in range(h) for x in range(w) if p[x, y][3] >= 200]
    ls = [light(p[q]) for q in on]
    seen, sizes, diff, pairs = set(), [], 0, 0
    every = {(x, y) for y in range(h) for x in range(w) if p[x, y][3]}
    for q in every:
        for r in ((q[0] + 1, q[1]), (q[0], q[1] + 1)):
            if r in every:
                pairs += 1
                diff += p[q] != p[r]
        if q in seen:
            continue
        todo, n = [q], 0
        seen.add(q)
        while todo:
            a, b = todo.pop()
            n += 1
            for r in ((a + 1, b), (a - 1, b), (a, b + 1), (a, b - 1)):
                if r in every and r not in seen and p[r] == p[q]:
                    seen.add(r)
                    todo.append(r)
        sizes.append(n)
    print(f'{name:16s} {w:3d} x {h:3d}   under 10: {100 * sum(v < 10 for v in ls) / len(ls):4.1f} %   over 80: {100 * sum(v > 80 for v in ls) / len(ls):4.1f} %'
          f'   dots of one colour together: {sum(sizes) / len(sizes):4.1f}   neighbours of another colour: {100 * diff / pairs:4.1f} %')


OUT.mkdir(parents=True, exist_ok=True)
she = {s: cut(Image.open(SRC / f'{s}.png').convert('RGBA')) for s in ('front', 'back', 'toward', 'side')}
for s, im in she.items():
    im.save(OUT / f'{s}.png', optimize=True)
row([she['front'], she['back']], 8, 14, 8).save(OUT / 'page.jpg', quality=92, subsampling=0)
queen, king, warden = still('gqueen_fight'), still('gking_anew'), still('warden_anew')
row([queen, she['front'], king, warden], 4, 14, 10).save(OUT / 'beside.jpg', quality=93, subsampling=0)
for n, im in (('Queen of glass', queen), ('King', king), ('Warden', warden), *((f'she, {s}', i) for s, i in she.items())):
    numbers(n, im)
