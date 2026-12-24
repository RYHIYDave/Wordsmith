"""THE ASSASSIN'S BAKE SEEN: every list from every side, drawn from godot/assets/heroes/assassin_anew.json and its sheets alone, as the game reads them.
  python3 tools/heroes6_assassin_baked.py <dir>     moves_<side>.png, eight of them, and baked_things.png (the daggers' four kinds, his count, what he throws)"""
import json, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
R, O = 'godot/assets/heroes/', sys.argv[1].rstrip('/') + '/'
J = json.load(open(R + 'assassin_anew.json'))
SIDES = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side']
sheet = {}
def grey(f):
    if f not in sheet: sheet[f] = np.array(Image.open(R + f))
    return sheet[f]
def colours(look='plain', count=0):
    c = [(h + 'ff')[:9] if len(h) == 7 else h for h in J['inks']]
    for turn in (J['looks'][look]['inks'], J['worn']['inks'][count]):
        for k, v in turn.items(): c[int(k)] = v + 'ff'
    p = np.zeros((256, 4), np.uint8)
    for i, h in enumerate(c): p[i] = [int(h[k:k + 2], 16) for k in (1, 3, 5, 7)]
    return p
where = {}
K = J['keys'][0]
for i in range(0, len(K['at']), 4):
    v, l, n, f = K['at'][i:i + 4]; q = J['frames'][f]; where[v, l, n] = (J['sheets'][q[0]], *q[1:])
for p in J['packs']:
    for i in range(0, len(p['at']), 5):
        _, v, l, n, f = p['at'][i:i + 5]; where[v, l, n] = (p['sheet'], *p['frames'][f])
def pic(v, name, n, pal):
    f, x, y, w, h, part = where[v, J['names'][name], n]; P = J['parts'][part]
    return Image.fromarray(pal[grey(f)[y:y + h, x:x + w]], 'RGBA'), round(P['ax'] * 2), round(P['ay'] * 2)
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)
BG = (52, 49, 74, 255)
def sheet_of(v):
    pal, rows, y = colours('plain', 3), [], 0
    for name in [n for n in J['names'] if n != 'card']:
        N = J['lists'][name]['n']; st = 2 if N > 20 else 1
        got = [pic(v, name, n, pal) for n in range(0, N, st)]
        up, dn = max(q[2] for q in got), max(q[0].height - q[2] for q in got)
        rows.append((name, N, st, got, y + up + 20, y + 2)); y += up + dn + 26
    im = Image.new('RGBA', (110 + 104 * max(len(r[3]) for r in rows), y), BG); d = ImageDraw.Draw(im)
    for name, N, st, got, base, top in rows:
        d.text((6, base - 34), name, (236, 235, 240, 255), font); d.text((6, base - 18), '%d%s' % (N, ', every 2nd' if st == 2 else ''), (150, 146, 176, 255), font)
        for i, (q, ax, ay) in enumerate(got):
            L = Image.new('RGBA', im.size); x = 160 + i * 104 - ax
            im.alpha_composite(q.crop((max(0, -x), 0, q.width, q.height)), (max(0, x), base - ay))
    im.convert('RGB').save(O + 'moves_%s.png' % SIDES[v])
    return im.size
def things():
    T, D = Image.open(R + J['things']['sheet']).convert('RGBA'), J['things']
    im = Image.new('RGBA', (1240, 760), BG); d = ImageDraw.Draw(im)
    def put(r, x, y): im.alpha_composite(T.crop((r[0], r[1], r[0] + r[2], r[1] + r[3])), (x - r[4], y - r[5]))
    for j, look in enumerate(J['looks']):
        q, ax, ay = pic(0, 'tap3', 4, colours(look, 0)); im.alpha_composite(q, (70 + j * 110 - ax, 130 - ay)); put(D['weapons'][look], 520 + j * 90, 80)
        for i in range(0, 32, 4): put(D['dagger']['at'][look][i], 900 + (i // 4) * 44, 30 + j * 34)
        d.text((40 + j * 110, 142), look, (236, 235, 240, 255), font)
    for n in range(9):
        for k, v in enumerate((2, 5)):
            q, ax, ay = pic(v, 'stand', 0, colours('plain', n)); im.alpha_composite(q, (60 + n * 130 + k * 60 - ax, 250 - ay))
        d.text((60 + n * 130, 262), str(n), (236, 235, 240, 255), font)
    for i in range(8): put(D['marks']['at'][i], 40 + i * 40, 310)
    for i in range(0, 32, 2): put(D['stuck']['at']['plain'][i], 420 + i * 24, 310)
    for i in range(6):
        for k in ('paid_behind', 'paid_before'): put(D[k]['at'][i], 110 + i * 205, 440)
    for i, n in enumerate(range(12)): q, ax, ay = pic(2, 'big_1', n, colours()); im.alpha_composite(q, (60 + i * 100 - ax, 730 - ay))
    im.convert('RGB').save(O + 'baked_things.png')
if __name__ == '__main__':
    print([sheet_of(v) for v in range(8)]); things()
