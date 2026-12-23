"""THE WALKING HERD'S MAP: all the backs as they stand when they touch, from the baked pictures themselves, with the ways, the packs and the
gaps marked.   python3 tools/herd_map.py <out.png>"""
import json, math, struct, sys, zlib
from PIL import Image, ImageDraw, ImageFont
D = 'godot/assets/herd/'
A = json.load(open(D + 'herd.json')); L = json.load(open(D + 'land.json')); M = json.load(open(D + 'monsters.json'))['monsters']; W = json.load(open(D + 'who.json'))
P = json.load(open(D + 'layout.json'))['props']
sheets = {}
def pic(name):
    s, x, y, w, h, ox, oy = A[name]
    if s not in sheets:
        b = open(D + s + '.bin', 'rb').read(); W_, H_ = struct.unpack('<II', b[:8]); raw = zlib.decompress(b[8:])
        inks = Image.open(D + s + '_inks.png').convert('RGB'); pal = [c for i in range(256) for c in inks.getpixel((i, 0))]
        im = Image.frombytes('P', (W_, H_), raw); im.putpalette(pal); mask = Image.frombytes('L', (W_, H_), raw).point(lambda v: 255 if v else 0)
        sheets[s] = (im.convert('RGB'), mask)
    im, mask = sheets[s]; box = (x, y, x + w, y + h)
    return im.crop(box), mask.crop(box), ox, oy
k, F, V = L['k'], L['F'], L['L']
def at(i, f, l): return ((L['at'][i][0] + (F[0] * f + V[0] * l) * k) * 45.255, (L['at'][i][1] + (F[1] * f + V[1] * l) * k) * 22.627)
def of(w):
    x, y = w[0] - L['mid'][0], w[1] - L['mid'][1]
    return ((x - y) * 32, (x + y) * 16)
xs = [at(i, f, 0)[0] for i in range(10) for f in (-24, 40 if i == 9 else 30)]; ys = [at(i, 0, l)[1] for i in range(10) for l in (-16, 16)]
x0, y0 = min(xs) - 330, min(ys) - 330; w, h = int(max(xs) - x0) + 640, int(max(ys) - y0) + 190
img = Image.new('RGB', (w, h))
px = ImageDraw.Draw(img)
top, low = (118, 62, 66), (28, 74, 70)
for y in range(h):
    q = y / h; px.line([(0, y), (w, y)], fill=tuple(int(a + (b - a) * q) // 2 + 14 for a, b in zip(top, low)))
def put(name, p):
    im, m, ox, oy = pic(name); img.paste(im, (int(p[0] - x0 + ox), int(p[1] - y0 + oy)), m)
order = [9, 8, 7, 6, 5, 4, 3, 2, 1, 0]
for i in order:
    p = at(i, 0, 0)
    if L['backs'][i]['turner']: put('turn_0', p)
    put('back_%d' % i, p)
    for t in sorted(L['backs'][i]['things'], key=lambda t: at(i, t[1], t[2])[1]): put('st_' + t[0], at(i, t[1], t[2]))
for c in P: put('st_chest1', of((c['x'], c['y'])))
over = Image.new('RGBA', img.size, (0, 0, 0, 0)); d = ImageDraw.Draw(over)
font = lambda n: ImageFont.load_default(n)
COL = {'louse': '#ffe9d0', 'crab': '#ff8a5c', 'herder': '#c78bff', 'slinger': '#7fc4ff', 'charger': '#ff4f5e', 'hornet': '#ffd23e', 'vine': '#7fe08a'}
def s(p): return (p[0] - x0, p[1] - y0)
def label(p, text, size=26, fill='#ffffff', anchor='mm'):
    b = d.textbbox(p, text, font=font(size), anchor=anchor); d.rounded_rectangle((b[0] - 9, b[1] - 6, b[2] + 9, b[3] + 6), 6, fill=(16, 12, 34, 225)); d.text(p, text, font=font(size), fill=fill, anchor=anchor)
# the ways
KIND = {0: 'FALLEN TREE, then gone', 1: 'STEADY  touches 3.4 s', 2: 'FORK  touches 1.8 s', 3: 'FORK  touches 1.8 s', 4: 'ROOT  1.8 s', 5: 'FORK  1.8 s', 6: 'A MOMENT  1.4 s', 7: 'A MOMENT  1.3 s', 8: 'FORK  touches 1.8 s', 9: 'ROOT  2.3 s', 10: 'FORK  1.8 s'}
for e, (a, i, b, j) in enumerate(L['ways']):
    g, q = L['backs'][a]['far'][i], L['backs'][b]['near'][j]
    c0, c1, c2, c3 = s(at(a, g['f'], 0 if a else 3)), s(at(a, g['f'], g['end'])), s(at(b, q['f'], q['end'])), s(at(b, q['f'], 0.3))
    d.line([c0, c1, c2, c3], fill=(255, 250, 230, 235), width=7)
    m = ((c1[0] + c2[0]) / 2, (c1[1] + c2[1]) / 2); d.ellipse((m[0] - 15, m[1] - 15, m[0] + 15, m[1] + 15), fill='#ff4f8a', outline='#ffffff', width=3)
    label((m[0] + 26, m[1]), KIND[e], 24, '#ffd9e6', 'lm')
for i in range(10):
    B = L['backs'][i]; led = [g['f'] for g in B['near'] + B['far']] + ([23] if i == 9 else [])
    d.line([s(at(i, min(led), 0.3 if i else 3)), s(at(i, max(led), 0.3 if i else 3))], fill=(255, 250, 230, 235), width=7)
# the packs
packs = {}
for m in M: packs.setdefault(m['packId'], []).append(m)
for ms in packs.values():
    i, wave, how, word = W[str(ms[0]['id'])]
    for m in ms:
        p = s(of((m['x'], m['y']))); r = 9 if word == 'charger' else 5
        (d.ellipse if wave == 0 else d.arc)((p[0] - r, p[1] - r, p[0] + r, p[1] + r), **({'fill': COL[word], 'outline': '#1a1030'} if wave == 0 else {'start': 0, 'end': 360, 'fill': COL[word], 'width': 3}))
NAME = ['THE CLIFF', '1  THE GROVE AND ITS SPRING', '2  THE BROKEN STAIR', '3  THE THIN ONE  short, hard', '4  THE VILLAGE  long, a chest', '5  THE MUSHROOMS  it turns and looks', '6  THE OLD WOUND  it shakes itself', '7  THE YOUNG ONE  short, hard', '8  THE NESTS  long, a chest', '9  THE GREATEST  a chest; at its neck the mouth']
for i in range(10):
    B = L['backs'][i]; p = s(at(i, 0 if i != 9 else -2, max(o[1] + o[3] for o in B['lobes']) + (1.0 if i else 1)))
    n = {}
    for ms in packs.values():
        if W[str(ms[0]['id'])][0] == i: n[W[str(ms[0]['id'])][3]] = n.get(W[str(ms[0]['id'])][3], 0) + len(ms)
    if i in (4, 8): p = (p[0] + 330, p[1] + 20)
    label((p[0], p[1] + 62), NAME[i], 34)
    if n: label((p[0], p[1] + 108), '%d:  ' % sum(n.values()) + '   '.join('%d %s' % (c, q) for q, c in n.items()), 24, '#e8e2ff')
x = 30
for q, c in COL.items(): d.ellipse((x, 30, x + 22, 52), fill=c); d.text((x + 30, 41), q, font=font(26), fill='#ffffff', anchor='lm'); x += 60 + int(d.textlength(q, font=font(26)))
d.text((30, 78), 'full dot: there from the first     ring: comes up later     pink: where two backs touch     white: the ways', font=font(24), fill='#ffffff')
img = Image.alpha_composite(img.convert('RGBA'), over).convert('RGB')
f = min(1, 4000 / img.height, 4000 / img.width); img = img.resize((int(img.width * f), int(img.height * f)), Image.LANCZOS)
img.save(sys.argv[1]); print(img.size)
