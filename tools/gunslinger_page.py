# The Gunslinger's report page: python3 tools/gunslinger_page.py <old bake dir> <old face png, 16 px a dot> <stills dir with cyl_floor<n>_<what>.png> <film frame png> <out.jpg>
import sys, json, math
from PIL import Image, ImageDraw, ImageFont
import numpy as np
old, face0, stills, frame, out = sys.argv[1:6]; NEW = 'godot/assets/heroes'
class Bake:
    def __init__(s, d):
        s.d = d; s.J = json.load(open(d + '/spellslinger_anew.json')); s.C = {}; s.at = {}
        s.inks = np.array([[int(c[i:i + 2], 16) for i in (1, 3, 5)] + [0 if c == '#00000000' else 255] for c in s.J['inks']], np.uint8)
        for p in s.J['packs']:
            for q in range(0, len(p['at']), 5): s.at[tuple(p['at'][q:q + 4])] = (p, p['at'][q + 4])
    def pic(s, l, side, i):
        p, n = s.at[(0, side, s.J['names'][l], i)]; x, y, w, h, pt = p['frames'][n]
        if p['sheet'] not in s.C: s.C[p['sheet']] = np.array(Image.open(s.d + '/' + p['sheet']).convert('L'))
        P = s.J['parts'][pt]; return Image.fromarray(s.inks[s.C[p['sheet']][y:y + h, x:x + w]]), int(P['ax'] * 2), int(P['ay'] * 2)
F = json.load(open(NEW + '/spellslinger_anew_fx.json')); FI = np.array([[int(c[i:i + 2], 16) for i in (1, 3, 5)] + [0 if c == '#00000000' else 255] for c in F['inks']], np.uint8); FS = np.array(Image.open(NEW + '/spellslinger_anew_fx.png').convert('L'))
def fx(c, n, o):
    x, y, w, h, ax, ay = F['at'][n]; im = Image.fromarray(FI[FS[y:y + h, x:x + w]]); c.alpha_composite(im, (o[0] - ax, o[1] - ay))
B0, B1 = Bake(old), Bake(NEW); G = (96, 88, 104, 255)
big = lambda im, z: im.resize((im.width * z, im.height * z), 0).convert('RGB')
W = 2400; page = Image.new('RGB', (W, 6000), (236, 234, 240)); d = ImageDraw.Draw(page); INK = (24, 20, 44); TEAL = (18, 126, 146)
font = lambda s, b=True: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if b else ''), s)
y = 14
def title(t, more=''):
    global y; d.text((12, y), t, fill=TEAL, font=font(38)); d.text((34 + d.textlength(t, font=font(38)), y + 9), more, fill=INK, font=font(27, False)); y += 56
def under(x, t): d.text((x + 4, y), t, fill=INK, font=font(26, False))
d.text((12, y), 'THE GUNSLINGER', fill=INK, font=font(60)); y += 84
# faces, eight times
title('HIS FACE', 'The old drawing, the one you saw, and the new one.')
w, h = 98, 46
def head(B, side, i, w, h, up=0):
    im, ax, ay = B.pic('stand', side, i); c = Image.new('RGBA', (w, h), G); c.alpha_composite(im, (w // 2 - ax, max(0, h - 14 + 40 - ay + up))) if h - 14 + 40 - ay + up >= 0 else c.alpha_composite(im.crop((0, -(h - 14 + 40 - ay + up), im.width, im.height)), (w // 2 - ax, 0)); return c
f = Image.open(face0).convert('RGB'); f = f.resize((f.width * 10 // 160, f.height * 10 // 160), 0)
c = Image.new('RGBA', (w, h), f.getpixel((0, 0)) + (255,)); c.paste(f.crop((0, 3, 72, 3 + h)), (12, 0)); faces = [c, head(B0, 0, 0, w, h, 6), head(B1, 0, 0, w, h, 6)]
for k, (c, t) in enumerate(zip(faces, ['The old drawing', 'The one you saw', 'New'])): page.paste(big(c, 8), (12 + k * 798, y))
y += h * 8 + 4
for k, t in enumerate(['The old drawing', 'The one you saw', 'New']): under(12 + k * 798, t)
y += 48
title('ALL THE WAY ROUND')
for k, s in enumerate([0, 2, 3, 4, 5, 6, 1, 7]): page.paste(big(head(B1, s, 0, 73, 58, 0), 4), (12 + k * 298, y))
y += 248
title('HE POINTS WHERE HE LOOKS', 'Standing, running, shooting: both wands go the way he faces.')
for l, i in (('stand', 0), ('run', 3), ('tap1', 4)):
    for k, q in enumerate([0, 2, 3, 4, 5, 6, 1, 7]):
        c = Image.new('RGBA', (147, 96), G); im, ax, ay = B1.pic(l, q, i); c.alpha_composite(im, (73 - ax, 74 - ay)); page.paste(big(c, 2), (12 + k * 298, y))
    y += 196
y += 12
# the cylinder
title('SIX SHOTS OVER HIS HEAD', 'A lit chamber is a shot you still have.')
TIPS = [11, 22, 34, 45, 54]
def cyl(lit, tip=0, turn=0, fly=None):
    c = Image.new('RGBA', (58, 62), G); o = (29, 32); fx(c, 'cyl_6_%d_%d' % (tip, turn), o)
    hole = lambda a: (round(math.sin(a) * 8.7), round(-math.cos(a) * 8.7 * math.cos(math.radians(TIPS[tip]))))
    for i in lit: p = hole(math.tau * i / 6); fx(c, 'lit_%d' % tip, (o[0] + p[0], o[1] + p[1]))
    if fly is not None: p = hole(math.tau * fly / 6); fx(c, 'load_1', (o[0] + p[0], o[1] + p[1] - 14))
    return c
for k, (c, t) in enumerate([(cyl(range(6)), 'Full'), (cyl([0, 5, 4]), 'Three left'), (cyl([]), 'Empty'), (cyl([], 2), 'It tips open'), (cyl([0, 1, 2], 4, 0, 3), 'The lights fly in')]):
    page.paste(big(c, 8), (12 + k * 478, y)); d.text((16 + k * 478, y + 500), t, fill=INK, font=font(26, False))
y += 548
title('ON THE PHONE', 'Exactly as big as you will see it.')
for k, (n, q) in enumerate([(n, q) for n in (2, 4, 18) for q in ('six', 'three', 'none')]):
    im = Image.open('%s/cyl_floor%d_%s.png' % (stills, n, q)).convert('RGB'); X, Y = im.width // 2, im.height // 2; page.paste(im.crop((X - 130, Y - 150, X + 130, Y + 80)), (12 + k * 265, y))
y += 250
# the whirl
title('THE WHIRL', 'One turn. Two and a half of them a second.')
for k in range(8):
    c = Image.new('RGBA', (198, 96), G); i = k * 3; o = (99, 80); a = (270 + i * 15) % 360
    fx(c, 'wheelb_%d' % a, (o[0], o[1] - 50)); im, ax, ay = B1.pic('big_on', 7, i); c.alpha_composite(im, (o[0] - ax, o[1] - ay)); fx(c, 'wheelf_%d' % a, (o[0], o[1] - 50))
    page.paste(big(c, 3), (12 + (k % 4) * 595, y + (k // 4) * 290))
y += 596
title('IN A PACK', 'Whoever a wand sweeps past is shot at.')
im = Image.open(frame).convert('RGB'); X0, Y0 = 250, 60; page.paste(im.crop((X0, Y0, X0 + 792, Y0 + 400)).resize((2376, 1200), 0), (12, y)); y += 1212
page.crop((0, 0, W, y)).save(out, quality=88, subsampling=0); print(page.size, y)
