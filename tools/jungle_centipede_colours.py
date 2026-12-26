#!/usr/bin/env python3
# THE GIANT CENTIPEDE IN OTHER COLOURS: the same sheets (one byte a dot) read through another list of colours; no picture is painted for it.
#   jungle_centipede_colours.py lists <godot/assets/junglefolk>                      its lists for the mountain: centipede-mountain-<a, b, c>.png
#   jungle_centipede_colours.py page <godot/assets/junglefolk> <shots dir> <out.jpg>   a page of the three (the shots: --only=centipede --what=colours)
# Nine tones a stuff, from the deepest to the lightest, in the places of the jungle's own; the pink edge stays; the deepest of each is a deep tone of its own, never near black.
import json, os, sys
from PIL import Image, ImageDraw, ImageFont
WAS = {'shell': '1d3838 234240 2b4e4a 375d56 476f64 608877 84a78f b2cba9 e6eecb', 'legs': '56231a 7a3216 a04614 c65e14 e37a1c f59734 ffb552 ffd084 fff0c4', 'head': '4a121a 60141a 7a1816 941c14 ae2412 c63014 dc4420 ee6c3c fba47c', 'eye': '7a1058 c0206a ff4f8a ff7a86 ff9a78 ffb070 ffd088 fff0a0 fffbe0'}
NEW = {
    # bone-white plates, wine-red legs, feelers and head
    'a': {'shell': '4c4868 6a6484 8a829a afa6b0 d0c8c2 e6dfd0 f3edde faf6ea fffdf6', 'legs': '4e1628 6a1a32 861f3a a32744 bd3550 d24e62 e27580 efa3a4 fad2cc', 'head': '4a1426 63182f 7e1c37 9a2340 b42c48 cc4055 de6470 ee949a fbccc8', 'belly': '5e4650 7a5c64 96757a b08f90 c6a8a4 d8c0b8 e6d4ca f2e6de fdf8f2'},
    # slate-blue plates, bright yellow legs, feelers and head (its eyes deep blue: yellow ones would be lost in it)
    'b': {'shell': '2c3c66 36497a 435a90 526ea6 6585bc 7d9ccd 9bb6dc bccfea e0ebf8', 'legs': '6a4a10 8c6412 b08416 d2a41c ecc22a fbd848 ffe878 fff2a8 fffbd8', 'head': '6a4410 8e5e10 b67c12 d89a16 f0b81e fbd03a ffe266 fff09c fffad0', 'eye': '26345c 26345c 26345c 26345c 26345c 26345c 26345c 26345c 26345c'},
    # pale ice-blue plates, deep violet legs, feelers and head
    'c': {'shell': '3a5c86 5480aa 74a2c6 9ac4dc bcdcec d6ebf5 e8f6fb f3fbfd fbffff', 'legs': '3a1c6e 4a2488 5c30a4 723ebe 8a54d4 a272e4 bb96ee d5baf6 eedffc', 'head': '3c1c6c 4c2486 602fa0 763eba 8c52ce a470de be96ea d8baf4 f0e0fc', 'belly': '5a5480 726c9a 8c86b2 a6a2c6 bfbcd8 d4d2e6 e4e4f0 f0f0f8 fcfcff'},
}
rgb = lambda s: [tuple(int(c[i:i + 2], 16) for i in (0, 2, 4)) for c in s.split()]
def place(P, tones):
    return next(i for i in range(1, 248) if all(P[i + k][:3] == t for k, t in enumerate(tones)))
def lists(D):
    P = [Image.open(f'{D}/jungle-pal.png').convert('RGBA').getpixel((i, 0)) for i in range(256)]
    for n, C in NEW.items():
        Q = list(P)
        for stuff, tones in C.items():
            at = place(P, rgb(WAS[stuff])) if stuff in WAS else BELLY_AT(P)
            for k, t in enumerate(rgb(tones)): Q[at + k] = (*t, 255)
        im = Image.new('RGBA', (256, 1)); [im.putpixel((i, 0), c) for i, c in enumerate(Q)]; im.save(f'{D}/centipede-mountain-{n}.png')
# (its belly is the finback's: the sixth stuff, nine tones each, counted from the first)
def BELLY_AT(P): return place(P, rgb(WAS['shell'])) - (22 - 5) * 9
def page(D, shots, out):
    J = json.load(open(f'{D}/jungle_centipede.json')); L = [l['name'] for l in json.load(open(f'{D}/lists.json'))['jungle_centipede']['lists']]; S = [Image.open(f'{D}/{n}').convert('L') for n in J['sheets']]; at = {}
    for i in range(0, len(J['at']), 4): at[tuple(J['at'][i:i + 3])] = J['at'][i + 3]
    F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
    K, W, H, cw = 4, 158, 126, 1264; gh = 0; games = {}
    for n in 'abc': g = Image.open(f'{shots}/colours_{n}.png').convert('RGB'); w, h = g.size; g = g.crop((w // 2 - cw // 4, h // 2 - 190, w // 2 + cw // 4, h // 2 + 130)); games[n] = g.resize((cw, g.height * 2), 0); gh = g.height * 2
    ground = tuple(json.load(open(f'{shots}/ground.json')))
    pg = Image.new('RGB', (3 * cw + 48, 150 + 2 * H * K + gh + 16), (232, 226, 204)); d = ImageDraw.Draw(pg)
    for q, n in enumerate('abc'):
        P = [Image.open(f'{D}/centipede-mountain-{n}.png').convert('RGBA').getpixel((i, 0)) for i in range(256)]; x0 = q * (cw + 24); o = Image.new('RGBA', (2 * W, 2 * H), ground + (255,))
        for k, (l, v, f) in enumerate((('idle', 0, 0), ('idle', 3, 0), ('attack', 0, 12), ('die', 0, 27))):
            s, x, y, w, h, p = J['frames'][at[(v, L.index(l), f)]]; A = J['parts'][p]; g = S[s].crop((x, y, x + w, y + h)); a = Image.new('RGBA', (w, h))
            for j in range(h):
                for i in range(w):
                    b = g.getpixel((i, j))
                    if b: a.putpixel((i, j), P[b])
            t = Image.new('RGBA', o.size); cx, cy = (k % 2) * W + 78, (k // 2) * H + 92; e = Image.new('RGBA', o.size); ImageDraw.Draw(e).ellipse((cx - 40, cy - 14, cx + 44, cy + 16), fill=(14, 12, 34, 90)); o.alpha_composite(e); t.paste(a, (cx - int(A['ax'] * 2), cy - int(A['ay'] * 2))); o.alpha_composite(t)
        d.text((x0 + cw // 2, 75), n.upper(), font=F(120), fill=(30, 28, 44), anchor='mm'); pg.paste(o.resize((cw, 2 * H * K), 0).convert('RGB'), (x0, 150)); pg.paste(games[n], (x0, 150 + 2 * H * K + 16))
    pg.save(out, quality=90); print(pg.size)
lists(sys.argv[2]) if sys.argv[1] == 'lists' else page(*sys.argv[2:5])
