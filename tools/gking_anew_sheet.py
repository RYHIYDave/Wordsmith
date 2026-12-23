# outline.png and look.png of the King painted anew, out of the pictures as baked: python3 tools/gking_anew_sheet.py <today in game.png> <new in game.png> <out dir>
import json, sys
from PIL import Image, ImageDraw, ImageFont
g0, g1, out = sys.argv[1:4]
M = 'godot/assets/monsters/'
BG, INK = (30, 28, 42), (240, 232, 214)
F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
ink = list(Image.open(M + 'gking_anew_ink.png').convert('RGBA').getdata())
_j, _s = {}, {}
def pic(fig, side, li, i):
    J = _j.setdefault(fig, json.load(open(f'{M}{fig}.json')))
    if 'map' not in J: J['map'] = {tuple(J['at'][q:q + 3]): J['at'][q + 3] for q in range(0, len(J['at']), 4)}
    f = J['frames'][J['map'][(side, li, i)]]; p = J['parts'][f[5]]; n = J['sheets'][f[0]]
    if n not in _s: _s[n] = Image.open(M + n)
    im = _s[n].crop((f[1], f[2], f[1] + f[3], f[2] + f[4]))
    if 'anew' in fig:
        o = Image.new('RGBA', im.size); o.putdata([ink[v] if v else (0, 0, 0, 0) for v in im.convert('L').getdata()]); im = o
    return im.convert('RGBA'), int(p['ax'] * 2), int(p['ay'] * 2)
def cell(q, W, H, fx, fy, flat=None):
    im, ax, ay = pic(*q); o = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    if flat: c = Image.new('RGBA', im.size, (0, 0, 0, 0)); c.paste(flat + (255,), (0, 0), im.split()[3].point(lambda a: 255 if a > 100 else 0)); im = c
    o.paste(im, (fx - ax, fy - ay)); return o
ROUND = [0, 2, 3, 4, 5, 6, 1, 7]
k = Image.open('godot/assets/heroes/warrior-deadweight-0.png').convert('RGBA').crop((0, 0, 60, 76))
kn = Image.new('RGBA', k.size, (0, 0, 0, 0)); kn.paste((120, 200, 214, 255), (0, 0), k.split()[3].point(lambda a: 255 if a > 100 else 0))
W, H = 300, 262
rows = [('STANDING', 'gking_anew', 0, 0, ROUND), ('WALKING', 'gking_anew', 1, 4, ROUND), ('THE CHARGE', 'gking_anew', 2, 30, ROUND), ('THE DECREE, heaved up; and driven in (from the four sides he does it from)', 'gking_anew', 5, None, [0, 3, 5, 1]), ('HE ALONE', 'gking_anew_1', 0, 0, ROUND), ('THE HUSH ALONE', 'gking_anew_2', 0, 0, ROUND)]
o = Image.new('RGBA', (W * 8 + 80, (H + 26) * len(rows)), BG + (255,)); t = ImageDraw.Draw(o)
for r, (w, fig, li, i, sides) in enumerate(rows):
    y = r * (H + 26); t.text((12, y + 8), w, font=F(18), fill=INK); o.alpha_composite(kn, (20, y + 26 + 200 - 66))
    cs = [(s, i) for s in sides] if i is not None else [(s, n) for n in (36, 40) for s in sides]
    for n, (s, fr) in enumerate(cs): o.alpha_composite(cell((fig, s, li, fr), W, H, 150, 200, (226, 222, 214)), (80 + n * W, y + 26))
o.convert('RGB').save(f'{out}/outline.png', optimize=True)
W, H, K, KB = 190, 200, 4, 12
cw, bw, bh = W * K, 160 * KB, 190 * KB
wide = 4 * cw + bw + 40; each = max(2 * H * K, bh) + 60
games = [Image.open(p).convert('RGB') for p in (g0, g1)]
o = Image.new('RGB', (wide, 2 * each + games[0].height + 90), BG); t = ImageDraw.Draw(o)
def flat(im): b = Image.new('RGBA', im.size, BG + (255,)); b.alpha_composite(im); return b.convert('RGB')
for r, (w, fig) in enumerate((('TODAY', 'gking'), ('NEW', 'gking_anew'))):
    y0 = r * each; t.text((20, y0 + 14), w, font=F(34), fill=INK)
    for n, s in enumerate(ROUND): o.paste(flat(cell((fig, s, 0, 0), W, H, 100, 168)).resize((cw, H * K), 0), ((n % 4) * cw, y0 + 60 + (n // 4) * H * K))
    o.paste(flat(cell((fig, 0, 0, 0), 160, 190, 100, 160)).resize((bw, bh), 0), (4 * cw + 40, y0 + 60))
for i, (g, w) in enumerate(zip(games, ('TODAY, on the phone', 'NEW, on the phone'))):
    x = i * (wide // 2) + (wide // 2 - g.width) // 2
    t.text((x, 2 * each + 14), w, font=F(34), fill=INK); o.paste(g, (x, 2 * each + 66))
o.save(f'{out}/look.png', optimize=True); print(o.size)
