# outline.png and look.png of the Mist Wolf painted anew, from its baked pictures: python3 tools/mist_wolf_anew_sheet.py <today in game.png> <new in game.png> <out dir>
import json, sys
from PIL import Image, ImageDraw, ImageFont
g0, g1, out = sys.argv[1:4]
D = 'godot/assets/monsters/'
BG, INK = (52, 62, 58), (240, 232, 214)
F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
LISTS = {'mistwolf': [l['name'] for l in json.load(open(D + 'lists.json'))['mistwolf']['lists']], 'mistwolf_anew': [l['name'] for l in json.load(open(D + 'mistwolf_anew_lists.json'))['mistwolf_anew']['lists']]}
J = {n: json.load(open(D + n + '.json')) for n in LISTS}
AT = {n: {tuple(j['at'][k:k + 3]): j['at'][k + 3] for k in range(0, len(j['at']), 4)} for n, j in J.items()}
SH = {}
PAL = [v for p in Image.open(D + 'mistwolf_anew_ink.png').convert('RGBA').getdata() for v in p]
def pic(n, side, l, i):
    j = J[n]; f = j['frames'][AT[n][(side, LISTS[n].index(l), i)]]; p = j['parts'][f[5]]
    if (n, f[0]) not in SH: SH[(n, f[0])] = Image.open(D + j['sheets'][f[0]])
    im = SH[(n, f[0])].crop((f[1], f[2], f[1] + f[3], f[2] + f[4]))
    if n == 'mistwolf_anew':
        im = im.convert('L'); ch = [im.point([PAL[v * 4 + c] for v in range(256)]) for c in range(4)]; im = Image.merge('RGBA', ch)
    else: im = im.convert('RGBA')
    return im, round(p['ax'] * p['density']), round(p['ay'] * p['density'])
def cell(n, side, l, i, W, H, ax, ay, flat=False):
    o = Image.new('RGBA', (W, H), BG + (255,)); im, x, y = pic(n, side, l, i)
    if flat:
        a = im.split()[3].point(lambda v: 255 if v > 235 else 0); im = Image.new('RGBA', im.size, (232, 226, 212, 255)); im.putalpha(a)
    layer = Image.new('RGBA', (W, H)); layer.paste(im, (ax - x, ay - y)); o.alpha_composite(layer); return o.convert('RGB')
# --- outline: at one time, all of it that is not seen through in one colour, the knight beside it
k = Image.open('godot/assets/heroes/warrior-deadweight-0.png').convert('RGBA').crop((0, 0, 60, 76))
ROWS = [('STANDING, eight sides', 'idle', 0, range(8)), ('WALKING, eight sides', 'walk', 4, range(8)), ('THE LAST STROKE OF ITS CLAWS, hauled up and down (from the four sides it strikes from)', 'claw', None, [(s, i) for s in (0, 1, 3, 5) for i in (28, 30)]), ('THE BITE, thrown at you and shut', 'attack', None, [(s, i) for s in (0, 1, 3, 5) for i in (18, 20)])]
W, H = 280, 300
o = Image.new('RGB', (W * 8 + 90, (H + 28) * 4), BG); t = ImageDraw.Draw(o)
for r, (w, l, fr, cs) in enumerate(ROWS):
    y = r * (H + 28); t.text((12, y + 6), w, font=F(17), fill=INK)
    for c, s in enumerate(cs):
        s, i = s if isinstance(s, tuple) else (s, fr)
        o.paste(cell('mistwolf_anew', s, l, i, W, H, 140, 236, True), (90 + c * W, y + 28))
    o.paste((120, 200, 214), (18, y + 28 + 236 - 70), k.split()[3].point(lambda a: 255 if a > 100 else 0))
o.save(out + '/outline.png', optimize=True)
# --- look
W, H, K, KB = 280, 190, 4, 12
bw, bh = 200 * KB // 1, H * K * 2
wide = 4 * W * K + 1700
o = Image.new('RGB', (wide, 2 * (bh + 60) + 600 + 70), BG); t = ImageDraw.Draw(o)
for r, (n, w) in enumerate((('mistwolf', 'TODAY'), ('mistwolf_anew', 'NEW'))):
    y0 = r * (bh + 60); t.text((20, y0 + 12), w, font=F(34), fill=INK)
    for s in range(8): o.paste(cell(n, s, 'idle', 0, W, H, 140, 145).resize((W * K, H * K), 0), ((s % 4) * W * K, y0 + 60 + (s // 4) * H * K))
    big = cell(n, 0, 'idle', 0, W, H, 140, 145).crop((123, 33, 263, 153) if r else (107, 45, 247, 165)).resize((140 * KB, 120 * KB), 0)
    o.paste(big, (4 * W * K + 10, y0 + 60))
for i, (g, w) in enumerate(((g0, 'TODAY, on the phone'), (g1, 'NEW, on the phone'))):
    g = Image.open(g).convert('RGB'); x = i * (wide // 2) + (wide // 2 - g.width) // 2; y = 2 * (bh + 60)
    t.text((x, y + 10), w, font=F(34), fill=INK); o.paste(g, (x, y + 62))
o.save(out + '/look.png', optimize=True); print(o.size)
