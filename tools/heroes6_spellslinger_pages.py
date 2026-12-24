# THE GUNSLINGER'S TWO PAGES for the owner, his line-up and his outline.
#   python3 tools/heroes6_spellslinger_pages.py <backgrounds> <fx> <heroes> <work> <out>
# <backgrounds>: pictures of real floors as the phone shows them, the hero hidden (floor<n>_<a|b>.png, floor<n>_a_empty.png, floor<n>.json)
# <fx>: tools/heroes6_spellslinger_fxsheet.ts; <heroes>: the other heroes painted anew, raw (<name>_<front|side|back>.png); <work>: his own raw pictures go there
import json, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
BG, FX, HE, WORK, OUT = sys.argv[1:6]
os.makedirs(WORK, exist_ok=True); os.makedirs(OUT, exist_ok=True)
FR = 1 / 30
FXAT = json.load(open(FX + '/fx.json'))
F = '/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf'
bold = lambda s: ImageFont.truetype(F % '-Bold', s)
plain = lambda s: ImageFont.truetype(F % '', s)
want, told = [], {}
def body(move, pic, side, lamps=6):
    k = '%s:%.5f:%s:%d' % (move, pic * FR, side, lamps)
    if k not in want: want.append(k)
    return k
def paint():
    subprocess.run(['node', '--import', 'tsx', 'tools/heroes6_spellslinger_pics.ts', WORK] + want, check=True)
    for i, t in enumerate(json.load(open(WORK + '/told.json'))): told[want[i]] = (Image.open('%s/%03d.png' % (WORK, i)).convert('RGBA'), t)
class Scene:
    """A place as the phone shows it, dot for dot; what is put on it stands at a point of the floor."""
    def __init__(s, bg): s.im = Image.open('%s/%s.png' % (BG, bg)).convert('RGB')
    def shade(s, x, y, k=0.42, rx=17, ry=8):
        a = np.asarray(s.im).astype(float); H, W = a.shape[:2]; Y, X = np.mgrid[0:H, 0:W]
        d = ((X - x) / rx) ** 2 + ((Y - y) / ry) ** 2
        m = np.where(d < 1, 1 - k * np.clip((1 - d) * 2, 0, 1), 1)[..., None]
        s.im = Image.fromarray((a * m).astype('uint8'))
    def glow(s, x, y, r, k=0.5, c=(60, 220, 232), flat=0.6):
        a = np.asarray(s.im).astype(float); H, W = a.shape[:2]; Y, X = np.mgrid[0:H, 0:W]
        d = np.hypot(X - x, (Y - y) / flat) / r
        m = (np.floor(np.clip(1 - d, 0, 1) ** 1.8 * 18) / 18 * k * 0.62)[..., None]
        s.im = Image.fromarray(np.clip(a + (np.array(c) * 0.5 + a * np.array(c) / 200) * m, 0, 255).astype('uint8'))
    def him(s, k, x, y, light=True):
        p, t = told[k]
        s.shade(x, y); s.im.paste(p, (x - t['ax'], y - t['ay']), p)
        return {'r': (x + t['r'][0], y + t['r'][1]), 'l': (x + t['l'][0], y + t['l'][1]), 'rd': t['rd'], 'ld': t['ld']}
    def fx(s, n, x, y):
        p = Image.open('%s/%s.png' % (FX, n)).convert('RGBA'); ax, ay = FXAT[n]
        s.im.paste(p, (round(x) - ax, round(y) - ay), p)
    def bolt(s, p, deg, far, i=0):
        a = np.radians(deg); x, y = p[0] + np.cos(a) * far, p[1] - np.sin(a) * far
        s.fx('shot_%d_%d' % (snap(deg), i % 3), x, y); return x, y
    def cut(s, x0, y0, w, h, z): return s.im.crop((x0, y0, x0 + w, y0 + h)).resize((w * z, h * z), 0)
def snap(d):
    d = round(d) % 360
    return min(list(range(0, 360, 15)) + [27, 153, 207, 333], key=lambda a: min(abs(a - d), 360 - abs(a - d)))
GROUND, WORD, HEAD, SAID = '#edebf0', '#16142a', '#0e7f94', '#57536b'
class Page:
    def __init__(s, title, line): s.im = Image.new('RGB', (2400, 6000), GROUND); s.d = ImageDraw.Draw(s.im); s.d.text((12, 10), title, WORD, bold(56)); s.d.text((12 + s.d.textlength(title, bold(56)) + 34, 34), line, SAID, plain(32)); s.y = 92
    def head(s, a, b): s.d.text((12, s.y + 8), a, HEAD, bold(40)); s.d.text((12 + s.d.textlength(a, bold(40)) + 28, s.y + 13), b, WORD, bold(32)); s.y += 66
    def row(s, pics, gap=12):
        x, low = 6, 0
        for im, say in pics:
            s.im.paste(im, (x, s.y))
            if say: s.d.text((x + 4, s.y + im.height + 5), say, WORD, plain(29))
            low = max(low, im.height); x += im.width + gap
        s.y += low + (50 if any(p[1] for p in pics) else 12)
    def save(s, n): s.im.crop((0, 0, 2400, s.y + 6)).save('%s/%s' % (OUT, n), optimize=True)

SHOTS = {}
def asked():
    S = SHOTS
    S['big'] = body('stand', 0, 'front'); S['behind'] = body('stand', 30, 'back'); S['row'] = body('stand', 0, 'front'); S['row2'] = body('stand', 0, 'side')
    S['tap1'] = body('tap1', 4, 'side', 5); S['tap2'] = body('tap2', 5, 'front', 4); S['tap3'] = body('tap3', 7, 'back', 3); S['ring'] = body('reload', 8, 'toward', 6)
    S['fan0'] = body('hold_on', 0, 'side', 4); S['fan1'] = body('hold_on', 1, 'side', 1)
    S['r1'] = body('roll', 1.5, 'side'); S['r2'] = body('roll', 5, 'side'); S['r3'] = body('roll', 9, 'side')
    S['in'] = body('big_in', 7, 'front'); S['end'] = body('big_end', 9, 'toward', 3)
    for i in range(24): S['on%d' % i] = body('big_on', i, 'side')
    for n in (6, 3, 0): S['hat%d' % n] = body('stand', 0, 'toward', n)
asked(); paint()

FOES = {(f, k): v for f in ('floor6', 'floor9', 'floor3') for k, v in json.load(open('%s/%s.json' % (BG, f))).items()}
def shoot(s, m, hand, target=None, i=0, far=(46, 0)):
    d = m[hand + 'd']; s.glow(m[hand][0], m[hand][1] + 14, 60, 0.7); s.fx('flash_%d_0' % snap(d), *m[hand])
    if target: s.fx('strike_%d_1' % snap(d), *target); s.glow(target[0], target[1] + 14, 44, 0.6)

# ------------------------------------------------------------------ page 1
P = Page('THE GUNSLINGER', 'A drawling old outlaw. His guns are two wands of bone.')
a = Scene('floor6_a_empty'); a.him(SHOTS['big'], 640, 340)
b = Scene('floor6_a_empty'); b.him(SHOTS['behind'], 640, 340)
P.row([(a.cut(566, 262, 149, 92, 8), 'Long, thin, never quite still.'), (b.cut(566, 262, 149, 92, 8), 'His coat is half of him, and it moves after him.')])
s = Scene('floor3_a')
m = s.him(SHOTS['tap1'], 676, 308); s.bolt(m['l'], 0, 40); shoot(s, m, 'l', (826, m['l'][1] + 4))
def icon(im, x0, k, box):
    # (his own wands in the two little squares)
    p = told[k][0].crop(box); q = Image.new('RGB', p.size, (14, 18, 40)); q.paste(p, (0, 0), p); im.paste(q, (x0, 537))
def button(im, x0, x1, word):
    # (the game's own letters on its two buttons: his shots' names in place of the hero's who was photographed)
    J = json.load(open('godot/assets/font/font.json'))['normal']['glyphs']; sheet = Image.open('godot/assets/font/normal.png').convert('RGBA')
    d = ImageDraw.Draw(im); y0, y1 = 540, 566; d.rectangle((x0, y0, x1, y1), fill=im.getpixel((x0, y0)))
    x = (x0 + x1) // 2 - sum(J[str(ord(c))][1] * 2 + 2 for c in word) // 2
    for c in word:
        gx, gw = J[str(ord(c))][:2]; g = sheet.crop((gx * 2, 0, (gx + gw) * 2, 16)); im.paste(Image.new('RGB', g.size, 'white'), (x, 545), g); x += gw * 2 + 2
icon(s.im, 528, SHOTS['tap1'], (*[int(v) for v in (told[SHOTS['tap1']][1]['ax'] + told[SHOTS['tap1']][1]['l'][0] - 26, told[SHOTS['tap1']][1]['ay'] + told[SHOTS['tap1']][1]['l'][1] - 15)], *[int(v) for v in (told[SHOTS['tap1']][1]['ax'] + told[SHOTS['tap1']][1]['l'][0] + 6, told[SHOTS['tap1']][1]['ay'] + told[SHOTS['tap1']][1]['l'][1] + 17)])); icon(s.im, 660, SHOTS['fan1'], (*[int(v) for v in (told[SHOTS['fan1']][1]['ax'] + told[SHOTS['fan1']][1]['r'][0] - 26, told[SHOTS['fan1']][1]['ay'] + told[SHOTS['fan1']][1]['r'][1] - 18)], *[int(v) for v in (told[SHOTS['fan1']][1]['ax'] + told[SHOTS['fan1']][1]['r'][0] + 6, told[SHOTS['fan1']][1]['ay'] + told[SHOTS['fan1']][1]['r'][1] + 14)]))
button(s.im, 572, 640, 'SHOT'); button(s.im, 704, 802, 'THE FAN')
hats = []
for n, say in ((6, 'Six shots: six lights on his hat.'), (3, 'Each shot puts one out.'), (0, 'All out: he loads, and all six come back.')):
    h = Scene('floor3_a_empty'); h.him(SHOTS['hat%d' % n], 640, 340); hats.append((h.cut(604, 268, 62, 18, 10), say))
P.head('ON THE PHONE', 'Exactly as big as you will see him.')
y0 = P.y; P.im.paste(s.im, (6, y0))
P.d.text((1300, y0 - 53), 'WHAT HE WEARS', HEAD, bold(40)); yy = y0
for im, say in hats:
    P.im.paste(im, (1290, yy)); P.d.multiline_text((1930, yy + 40), say.replace(': ', ':\n').replace('puts ', 'puts\n').replace('and ', '\nand '), WORD, plain(29), spacing=8); yy += 202
P.y = y0 + 584 + 14
P.head('BESIDE THE OTHERS', 'Warrior, Ranger, Mage, Tinkerer, Brawler, and he.')
NAMES = ['warrior', 'ranger', 'mage', 'tinkerer', 'brawler']
def lineup(bg, y, step=98, x=48, sides=('front',)):
    s = Scene(bg); 
    for i, n in enumerate(NAMES):
        p = Image.open('%s/%s_front.png' % (HE, n)).convert('RGBA'); bx = p.getbbox(); s.shade(x + i * step + XO, y); foot = FOOT[n]
        s.im.paste(p, (x + i * step + XO - foot[0], y - foot[1]), p)
    s.him(SHOTS['row'], x + 5 * step + XO + 6, y); return s
XO = 350
FOOT = json.load(open(HE + '/feet.json'))
l = lineup('floor6_a_empty', 350)
P.row([(l.cut(XO, 262, 597, 104, 4), None)])
P.save('page_1.png')
l3 = lineup('floor3_a_empty', 350)
im = Image.new('RGB', (2400, 1230), GROUND)
im.paste(l.cut(XO, 258, 600, 110, 4), (0, 0)); im.paste(l3.cut(XO, 258, 600, 110, 4), (0, 450)); im.paste(l.cut(XO - 50, 200, 700, 200, 1), (60, 960)); im.paste(l3.cut(XO - 50, 200, 700, 200, 1), (860, 960)); im.save(OUT + '/line_up.png', optimize=True)
# his outline among theirs: one flat colour
o = Image.new('RGB', (2400, 1100), '#3b3856')
for r, sd in enumerate(('front', 'side', 'back')):
    for i, n in enumerate(NAMES + ['he', 'demon']):
        if n == 'he': p, t = told[body('stand', 0 if r < 2 else 30, sd)] if r != 2 else told[SHOTS['behind']]; 
        elif os.path.exists('%s/%s_%s.png' % (HE, n, sd)): p = Image.open('%s/%s_%s.png' % (HE, n, sd)).convert('RGBA')
        else: continue
        q = p.crop(p.getbbox()); fl = Image.new('RGBA', q.size, (240, 232, 214, 255)); fl.putalpha(q.getchannel('A').point(lambda v: 255 if v else 0))
        if n == 'demon': o.paste(fl, (60 + i * 330, 330 + r * 345 - q.height), fl); continue
        o.paste(fl.resize((q.width * 3, q.height * 3), 0), (60 + i * 330, 330 + r * 345 - q.height * 3), fl.resize((q.width * 3, q.height * 3), 0)); o.paste(fl, (60 + i * 330 + q.width * 3 + 4, 330 + r * 345 - q.height), fl)
o.save(OUT + '/outline.png', optimize=True)

# ------------------------------------------------------------------ page 2
P = Page('THE GUNSLINGER', 'What he does.')
P.head('TAP', 'A shot. Left, right, left: three different ones, one after the other.')
a = Scene('floor6_a'); m = a.him(SHOTS['tap1'], 660, 364); a.bolt(m['l'], 0, 44); shoot(a, m, 'l', (790, m['l'][1] + 2))
b = Scene('floor9_a'); m = b.him(SHOTS['tap2'], 650, 357); b.bolt(m['r'], 333, 42, 1); shoot(b, m, 'r', (792, 392))
c = Scene('floor6_a'); m = c.him(SHOTS['tap3'], 690, 378); c.bolt(m['l'], 27, 42, 2); shoot(c, m, 'l', (824, 280))
P.row([(a.cut(585, 270, 264, 146, 3), 'Straight from the ribs, leaning away.'), (b.cut(568, 292, 264, 146, 3), 'High from the shoulder, stepping through.'), (c.cut(606, 252, 264, 146, 3), 'Right round on his heel, and down into it.')])
P.head('HOLD', 'All the shots he has left, at once.')
a = Scene('floor9_a'); m = a.him(SHOTS['fan0'], 622, 366); a.bolt(m['r'], 0, 88); a.fx('smoke_0_2', *m['r'])
b = Scene('floor9_a'); m = b.him(SHOTS['fan1'], 622, 366)
for i, (f, dy) in enumerate(((36, 0), (66, 2), (96, 5))): b.bolt((m['r'][0], m['r'][1] + dy), 0, f, i)
shoot(b, m, 'r', (790, 334)); b.fx('strike_0_2', 796, 326)
c = Scene('floor3_a'); m = c.him(SHOTS['ring'], 690, 262); c.glow(690, 262, 130, 0.9); c.him(SHOTS['ring'], 690, 262); c.fx('sparks_2', 690, 254)
P.row([(a.cut(562, 275, 264, 146, 3), 'One wand beats on the other like a drumstick.'), (b.cut(562, 275, 264, 146, 3), 'A shot on every beat.'), (c.cut(558, 184, 264, 146, 3), 'After the sixth: loaded, and a ring of sparks.')])
P.head('SWIPE', 'The dodge roll.')
R = []
for k, x, say in (('r1', 575, 'Head down, one hand to his hat.'), ('r2', 640, 'Over one shoulder.'), ('r3', 700, 'Up, with both wands already out.')):
    s = Scene('floor6_a'); s.him(SHOTS[k], x, 330); R.append((s.cut(508, 246, 264, 112, 3), say))
P.row(R)
P.head('SWIPE AND HOLD', "The Gunslinger's Dance. Hold for up to three seconds; your thumb leads him.")
s = Scene('floor6_b'); s.him(SHOTS['in'], 633, 296)
def dance(s, at, x, y, foes, light=1.0, long=5):
    m = s.him(SHOTS['on%d' % at], x, y); GO = ['r', 'l', 'rl', 'rl', 'r', 'l']; Z = []
    for back in range(long, -1, -1):
        k = (at // 4 - back) % 6; q = told[SHOTS['on%d' % (k * 4)]][1]
        for h in GO[k]:
            far = 34 + back * 58; d = q[h + 'd']; p0 = (x + q[h][0], y + q[h][1]); a = np.radians(d)
            Z.append((back, h, d, p0, (p0[0] + np.cos(a) * far, p0[1] - np.sin(a) * far)))
    for back, h, d, p0, p in Z:
        if back == 0: s.glow(p0[0], p0[1] + 16, 80, 0.8 * light)
        s.glow(p[0], p[1] + 22, 34, 0.6 * light)
    s.him(SHOTS['on%d' % at], x, y)
    for back, h, d, p0, p in Z:
        if back == 0: s.fx('flash_%d_0' % snap(d), *p0)
        if 0 < back: s.fx('shot_%d_%d' % (snap(d), back % 3), *p)
    for i, (n, fx_, fy) in enumerate(foes): dd = np.degrees(np.arctan2(y - fy, fx_ - x)); s.fx('strike_%d_%d' % (snap(dd), (i * 2) % 3), fx_ - np.cos(np.radians(dd)) * 6, fy - 24); s.glow(fx_, fy - 6, 34, 0.5 * light)
s2 = Scene('floor6_b'); fo = FOES[('floor6', 'b')]['foes']; dance(s2, 8, 633, 296, [fo[i] for i in (3, 6)], long=2)
s3 = Scene('floor3_a_empty'); m = s3.him(SHOTS['end'], 690, 262); s3.fx('smoke_0_6', *m['r']); s3.fx('smoke_1_3', *m['l']); s3.glow(690, 262, 44, 0.5)
P.row([(s.cut(501, 206, 264, 146, 3), 'He folds down over his crossed wands.'), (s2.cut(501, 206, 264, 146, 3), 'He turns through them, a shot on every step.'), (s3.cut(558, 172, 264, 146, 3), 'Let go: he stops dead. His hat lights up again.')])
g = Scene('floor3_b'); fo = FOES[('floor3', 'b')]['foes']; dance(g, 8, 633, 316, [fo[i] for i in (0, 2, 3, 4, 6, 7, 9)], 1.2)
P.row([(g.cut(333, 162, 597, 262, 4), 'In front, behind, under the arm, over the shoulder. Nobody stands near him for long.')])
P.save('page_2.png')
