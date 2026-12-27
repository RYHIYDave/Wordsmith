#!/usr/bin/env python3
# THE TINKERER PAINTED ANEW: the sheets laid out from tools/tinkerer_anew_pics.ts's raw pictures.
#   tinkerer_anew_sheet.py sides <raw dir> <out.png>     today_00..07 over new_00..07 at six times, one of each at twelve at the right
#   tinkerer_anew_sheet.py moves <raw dir> <out.png>     new_00..09 at six times
#   tinkerer_anew_sheet.py arms <raw dir> <out.png> <a word a weapon> ...   today and new, six sides a weapon (raw pictures 00..05 the first's), at four times
#   tinkerer_anew_sheet.py phone <shots dir> <out.png> <floor_moment> ...    TODAY left, NEW right, a row a moment
import sys
from PIL import Image, ImageDraw, ImageFont
BG = '#1b1840'
def font(n):
    for p in ('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',):
        try: return ImageFont.truetype(p, n)
        except OSError: pass
    return ImageFont.load_default(n)
def box(ims, pad=2):
    bs = [i.getbbox() for i in ims]
    return min(b[0] for b in bs) - pad, min(b[1] for b in bs) - pad, max(b[2] for b in bs) + pad, max(b[3] for b in bs) + pad
def up(i, b, k): c = i.crop(b); return c.resize((c.width * k, c.height * k), 0)
what, src, out = sys.argv[1:4]
load = lambda n: Image.open(f'{src}/{n}.png').convert('RGBA')
if what == 'sides':
    rows = [[load(f'{w}_{n:02d}') for n in range(8)] for w in ('today', 'new')]
    cols = [box([rows[0][n], rows[1][n]]) for n in range(8)]
    ys = min(c[1] for c in cols), max(c[3] for c in cols)
    cols = [(c[0], ys[0], c[2], ys[1]) for c in cols]
    k, h, head = 6, (ys[1] - ys[0]) * 6, 60
    # (at the right, his front at twelve times, both, one over the other)
    big = [up(r[0], box([rows[0][0], rows[1][0]]), 12) for r in rows]
    W = sum((c[2] - c[0]) * k + 10 for c in cols) + big[0].width + 44
    H = max(2 * (h + head), 2 * (big[0].height + head)) + 20
    o = Image.new('RGBA', (W, H), BG); d = ImageDraw.Draw(o)
    for r, name in enumerate(('TODAY', 'NEW')):
        y = r * H // 2; x = 24
        d.text((24, y + 10), name, font=font(44), fill='#f2ecff')
        for n in range(8):
            i = up(rows[r][n], cols[n], k); o.alpha_composite(i, (x, y + H // 2 - h - 8)); x += i.width + 10
        o.alpha_composite(big[r], (x + 12, y + H // 2 - big[r].height - 8))
elif what == 'moves':
    ims = [load(f'new_{n:02d}') for n in range(10)]
    bs = [box([i]) for i in ims]
    lines = [range(0, 5), range(5, 10)]
    W = max(sum((bs[n][2] - bs[n][0]) * 6 + 36 for n in l) for l in lines) + 36
    y0, y1 = min(b[1] for b in bs), max(b[3] for b in bs)
    H1 = [(max(bs[n][3] for n in l) - min(bs[n][1] for n in l)) * 6 + 40 for l in lines]
    o = Image.new('RGBA', (W, sum(H1) + 70), BG); y = 70
    ImageDraw.Draw(o).text((24, 10), 'NEW', font=font(44), fill='#f2ecff')
    for l, h in zip(lines, H1):
        top = min(bs[n][1] for n in l); gap = (W - sum((bs[n][2] - bs[n][0]) * 6 for n in l)) // 6; x = gap
        for n in l:
            i = up(ims[n], bs[n], 6); o.alpha_composite(i, (x, y + (bs[n][1] - top) * 6)); x += i.width + gap
        y += h
elif what == 'arms':
    # (a pair of rows for each weapon: today over new, six sides)
    N, k = 6, 4
    W = Image.open(f'{src}/new_00.png').width
    sets = [[[load(f'{w}_{r * N + n:02d}') for n in range(N)] for w in ('today', 'new')] for r in range(len(sys.argv) - 4)]
    hs = [box([i for l in two for i in l]) for two in sets]
    cw = max(b[2] - b[0] for b in hs) * k + 8
    o = Image.new('RGBA', (cw * N, sum((b[3] - b[1]) * k * 2 + 50 for b in hs)), BG); d = ImageDraw.Draw(o); y = 0
    for two, b in zip(sets, hs):
        for l, name in zip(two, ('TODAY', 'NEW')):
            d.text((12, y + 6), name, font=font(26), fill='#f2ecff')
            for n, i in enumerate(l): o.alpha_composite(up(i, b, k), (n * cw + 4, y + 20))
            y += (b[3] - b[1]) * k + 25
else:
    rows = [[load(f'{m}_{w}') for w in ('today', 'new')] for m in sys.argv[4:]]
    w, h = rows[0][0].size
    o = Image.new('RGBA', (w * 2 + 12, (h + 12) * len(rows) - 12 + 44), BG); d = ImageDraw.Draw(o)
    for r, two in enumerate(rows):
        for c, i in enumerate(two): o.paste(i, (c * (w + 12), 44 + r * (h + 12)))
    for c, name in enumerate(('TODAY', 'NEW')): d.text((c * (w + 12) + 12, 4), name, font=font(30), fill='#f2ecff')
o.convert('RGB').save(out, optimize=True); print(out, o.size)
