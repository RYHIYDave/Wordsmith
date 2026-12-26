"""Figures enlarged beside each other on one ground, name and numbers under them. python3 the_sheet.py <out.jpg> <times> <columns> <figure>[@picture] ... (picture: 0 to 5 of the_list.py's six)"""
import os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
sys.path[:0] = [os.path.dirname(os.path.abspath(__file__))]
import the_list as T, outlines as O
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'


def cut(p):
    a = p[..., 3] > 0; ys, xs = np.where(a.any(1))[0], np.where(a.any(0))[0]
    return p[ys[0]:ys[-1] + 1, xs[0]:xs[-1] + 1]


def sheet(out, k, cols, items, ground=(86, 84, 98), cap=150):
    """items: [(name, [RGBA], line under it)]"""
    cells = []
    f = ImageFont.truetype(FONT, 15)
    for name, pics, told in items:
        P = [cut(p) for p in pics]; h = min(cap, max(p.shape[0] for p in P)); w = sum(min(cap * 2, p.shape[1]) for p in P) + 6 * (len(P) - 1)
        c = Image.new('RGB', (max(w * k + 12, 230), h * k + 46), ground); x = 6
        for p in P:
            p = p[:, :cap * 2]
            q = Image.fromarray(p[-cap:]).resize((p.shape[1] * k, min(cap, p.shape[0]) * k), Image.NEAREST); c.paste(q, (x, h * k + 4 - q.height), q); x += q.width + 6 * k
        d = ImageDraw.Draw(c); d.text((6, h * k + 8), name, (240, 236, 226), f); d.text((6, h * k + 26), told, (200, 196, 210), f)
        cells.append(c)
    rows = [cells[i:i + cols] for i in range(0, len(cells), cols)]
    W = max(sum(c.width + 8 for c in r) for r in rows); H = sum(max(c.height for c in r) + 8 for r in rows)
    im = Image.new('RGB', (W, H), (40, 39, 48)); y = 0
    for r in rows:
        h = max(c.height for c in r); x = 0
        for c in r: im.paste(Image.new('RGB', (c.width, h), ground), (x, y)); im.paste(c, (x, y + h - c.height)); x += c.width + 8
        y += h + 8
    im.save(out, quality=92); return im.size


if __name__ == '__main__':
    out, k, cols, *N = sys.argv[1:]; items = []
    for n in N:
        n, _, w = n.partition('@'); six = T.six(n); P = [six[int(i)][1] for i in (w or '0').split(',') if int(i) < len(six)]
        c = O.count(Image.fromarray(P[0])); items.append((n.split('/')[-1], P, f'line {c[1]:.1f}  edge {c[2]:.0f}'))
    print(sheet(out, int(k), int(cols), items))
