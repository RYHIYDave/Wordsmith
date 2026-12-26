#!/usr/bin/env python3
"""THE TROLL CHIEFTAIN PAINTED ANEW, HIS SHEETS: python3 tools/chief_anew_sheets.py outline|look|poses <pictures' folder> <out.png>
The painter's own pictures come from tools/chief_anew_look.ts, the game's from --only=chiefanew (godot/scripts/check_chief_anew.gd)."""
import sys, glob, os
from PIL import Image, ImageDraw, ImageFont
what, d, out = sys.argv[1:4]
F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
P = lambda f: Image.open(os.path.join(d, f)).convert('RGB')
BG = (24, 26, 30)
def label(im, xy, t, n=26, c=(236, 232, 220)): ImageDraw.Draw(im).text(xy, t, font=F(n), fill=c, stroke_width=3, stroke_fill=(0, 0, 0))
def big(m, k): return m.resize((m.width * k, m.height * k), Image.NEAREST)
def stack(rows, gap=10):
    W = max(r.width for r in rows); H = sum(r.height + gap for r in rows)
    s = Image.new('RGB', (W, H), BG); y = 0
    for r in rows: s.paste(r, (0, y)); y += r.height + gap
    return s
def beside(ims, gap=10):
    s = Image.new('RGB', (sum(i.width + gap for i in ims), max(i.height for i in ims)), BG); x = 0
    for i in ims: s.paste(i, (x, 0)); x += i.width + gap
    return s
if what == 'outline':
    k = Image.open('godot/assets/heroes/warrior-deadweight-0.png').convert('RGBA').crop((0, 0, 60, 76)).split()[3].point(lambda a: 255 if a > 100 else 0)
    def with_hero(m, feet):
        s = Image.new('RGB', (m.width + 70, m.height), m.getpixel((0, 0))); s.paste(m, (70, 0))
        for y in feet: s.paste((120, 200, 214), (4, y - 66), k)
        return s
    rows = [with_hero(P('o1.png'), [250, 555]), with_hero(P('o2.png'), [330])]
    for r, t in zip(rows, ['Standing; walking: eight sides, the hero beside him', 'The smash; the slam']): label(r, (8, 4), t, 16)
    stack(rows).save(out)
elif what == 'look':
    def eight(f, t):
        m = P(f); w = m.width // 8
        r = stack([big(m.crop((w * 4 * i, 0, w * 4 * (i + 1), m.height)), 4) for i in (0, 1)], 0)
        label(r, (16, 10), t, 60); return r
    twelve = beside([big(P('t12.png'), 12), big(P('n12.png'), 12)])
    label(twelve, (16, 10), 'TODAY', 60); label(twelve, (big(P('t12.png'), 12).width + 26, 10), 'NEW', 60)
    # (the running game at one times, what the phone shows; he from before and from behind)
    game = stack([beside([P(f'g_today{k}.png'), P(f'g_new{k}.png')]) for k in ('', '_back')])
    label(game, (300, 60), 'TODAY, in the game, one times', 28); label(game, (P('g_today.png').width + 310, 60), 'NEW, in the game, one times', 28)
    stack([eight('t.png', 'TODAY'), eight('n.png', 'NEW'), twelve, game]).save(out)
else:
    w, cols, rows = 760, 4, []
    for line in open(os.path.join(d, 'poses.txt')):
        t, *fs = line.strip().split('|')
        ims = [P(f).crop((240, 20, 940, 444)).resize((w, 460), Image.LANCZOS) for f in fs]
        r = beside(ims, 6); label(r, (12, 8), t, 26); rows.append(r)
    stack(rows, 6).quantize(256, dither=Image.Dither.NONE).save(out, optimize=True)
print(out, Image.open(out).size)
