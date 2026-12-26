# outline.png and look.png of the Warped Wordsmith painted anew, out of the pictures as baked:
#   python3 tools/wsboss_anew_sheet.py <--what=look with the switch off> <the same with it on> <out dir> <four pictures of the running game, new>
import json, sys
from PIL import Image, ImageDraw, ImageFont
g0, g1, out = sys.argv[1:4]; four = sys.argv[4:8]
M = 'godot/assets/monsters/'
BG, INK = (104, 100, 120), (250, 244, 230)
F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
_j, _s, _i = {}, {}, {}
def pic(fig, side, li, i):
    J = _j.setdefault(fig, json.load(open(f'{M}{fig}.json')))
    if 'map' not in J: J['map'] = {tuple(J['at'][q:q + 3]): J['at'][q + 3] for q in range(0, len(J['at']), 4)}
    f = J['frames'][J['map'][(side, li, i)]]; p = J['parts'][f[5]]; n = J['sheets'][f[0]]
    if n not in _s: _s[n] = Image.open(M + n)
    im = _s[n].crop((f[1], f[2], f[1] + f[3], f[2] + f[4]))
    if 'anew' in fig:
        ink = _i.setdefault(fig, list(Image.open(f'{M}{fig}_ink.png').convert('RGBA').getdata()))
        o = Image.new('RGBA', im.size); o.putdata([ink[v] if v else (0, 0, 0, 0) for v in im.convert('L').getdata()]); im = o
    return im.convert('RGBA'), round(p['ax'] * 2), round(p['ay'] * 2)
one = lambda im, col: (lambda c: (c.paste(col + (255,), (0, 0), im.split()[3].point(lambda a: 255 if a > 100 else 0)), c)[1])(Image.new('RGBA', im.size, (0, 0, 0, 0)))
def cell(q, W, H, fx, fy, flat=None):
    im, ax, ay = pic(*q); o = Image.new('RGBA', (W, H), (0, 0, 0, 0)); o.paste(one(im, flat) if flat else im, (fx - ax, fy - ay)); return o
ROUND = [0, 2, 3, 4, 5, 6, 1, 7]   # (front, toward, frontL, sideL, backL, away, back, side: as the figures' files number them, going round)
A, IDLE, _w, CHARGE, GORE, FOOT, SLAM, SPENT = 'wsboss_anew', 0, 1, 4, 6, 15, 16, 17
kn = one(Image.open('godot/assets/heroes/warrior-deadweight-0.png').convert('RGBA').crop((0, 0, 60, 76)), (150, 226, 236))
rows = [('IN THE SADDLE: standing', IDLE, 0, 200), ('WHEELING ROUND (he never walks: in the saddle he wheels and charges, on foot he stands his ground)', 5, 11, 215), ('THE CHARGE, full out', CHARGE, 40, 200), ('THE GORE, its forequarters thrown up', GORE, 22, 200), ('ON FOOT: standing up straight', FOOT, 0, 200),
        ('THE MELD, heaved up', SLAM, 30, 220), ('and driven down', SLAM, 39, 160)]
W = 290; o = Image.new('RGBA', (W * 8 + 90, sum(r[3] + 90 for r in rows)), BG + (255,)); t = ImageDraw.Draw(o); y = 0
for w, li, i, H in rows:
    t.text((12, y + 6), w, font=F(18), fill=INK); o.alpha_composite(kn, (24, y + 26 + H - 20 - 62))
    for n, s in enumerate(ROUND):
        c = cell((A, s, li, i), W, H + 64, 145, H - 20, (18, 14, 24)); o.alpha_composite(c, (90 + n * W, y + 26))
    y += H + 90
o.convert('RGB').save(f'{out}/outline.png', optimize=True); print(o.size)
flat = lambda im: (lambda b: (b.alpha_composite(im), b.convert('RGB'))[1])(Image.new('RGBA', im.size, BG + (255,)))
K, KB = 4, 12; W = 200; bw, bh = 176 * KB, 196 * KB; SH, FH = 200, 160
games = [[Image.open(f'{g}/look_{p}0.png').convert('RGB') for p in ('saddle', 'foot')] for g in (g0, g1)]
half = (SH + FH) * K * 2; wide = 4 * W * K + 2 * (bw + 30); each = max(half, bh) + 60
gw, gh = games[0][0].size; o = Image.new('RGB', (wide, 2 * each + 2 * (gh + 90)), BG); t = ImageDraw.Draw(o)
for r, (w, fig) in enumerate((('TODAY', 'wsboss'), ('NEW', A))):
    y0 = r * each; t.text((20, y0 + 10), w, font=F(36), fill=INK); y = y0 + 60
    for li, h in ((IDLE, SH), (FOOT, FH)):
        for n, s in enumerate(ROUND): o.paste(flat(cell((fig, s, li, 0), W, h, 100, h - 26)).resize((W * K, h * K), 0), ((n % 4) * W * K, y + (n // 4) * h * K))
        y += 2 * h * K
    for n, (li, s) in enumerate(((IDLE, 0), (FOOT, 2))): o.paste(flat(cell((fig, s, li, 0), 176, 196, 92, 166)).resize((bw, bh), 0), (4 * W * K + 30 + n * (bw + 30), y0 + 60))
for n, (im, w) in enumerate([(games[0][0], 'TODAY, on the phone, in the saddle'), (games[0][1], 'TODAY, on foot')] + [(Image.open(f).convert('RGB'), 'NEW: ' + w) for f, w in zip(four, ('in the saddle', 'on foot', 'the charge', 'Power'))]):
    r, c = (0, n) if n < 2 else (1, n - 2)
    x, y = 20 + c * (gw + 60), 2 * each + r * (gh + 90); t.text((x, y + 14), w, font=F(36), fill=INK); o.paste(im, (x, y + 66))
o.save(f'{out}/look.png', optimize=True); print(o.size)
