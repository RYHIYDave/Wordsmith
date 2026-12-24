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
    S['tap2s'] = body('tap2', 5, 'side', 5); S['fan0'] = body('hold_on', 0, 'side', 4); S['fan1'] = body('hold_on', 1, 'side', 1)
    S['r1'] = body('roll', 1.5, 'side'); S['r2'] = body('roll', 5, 'side'); S['r3'] = body('roll', 9, 'side')
    S['in'] = body('big_in', 7, 'front'); S['end'] = body('big_end', 6, 'toward', 3)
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
# the foes cut out of their photograph (the same floor with them and without), to be thrown about
def cutouts(floor):
    A = np.asarray(Image.open('%s/%s_b.png' % (BG, floor)).convert('RGB')).astype(int); B = np.asarray(Image.open('%s/%s_a_empty.png' % (BG, floor)).convert('RGB')).astype(int)
    out = []
    for kind, x, y in FOES[(floor, 'b')]['foes']:
        x, y = round(x), round(y); x0, y0 = x - 34, y - 78; a, b = A[y0:y + 10, x0:x + 36], B[y0:y + 10, x0:x + 36]
        d = np.abs(a - b).max(2); ratio = (a.sum(2) + 1) / (b.sum(2) + 1); m = (d > 9) & ~((ratio < 1.0) & (np.ptp(a, 2) < 26) & (d < 46) & (np.arange(a.shape[0])[:, None] > 58))
        # (the piece at its feet's place and all that hangs on it)
        seen = np.zeros_like(m); st = [(r, c) for r in range(30, m.shape[0] - 8) for c in range(26, 44) if m[r, c]]
        for q in st: seen[q] = True
        while st:
            r, c = st.pop()
            for R, C in ((r - 1, c), (r + 1, c), (r, c - 1), (r, c + 1), (r - 1, c - 1), (r + 1, c + 1), (r - 1, c + 1), (r + 1, c - 1)):
                if 0 <= R < m.shape[0] and 0 <= C < m.shape[1] and m[R, C] and not seen[R, C]: seen[R, C] = True; st.append((R, C))
        px = np.dstack([np.clip(a * 1.12, 0, 255), np.where(seen, 255, 0)]).astype('uint8'); im = Image.fromarray(px, 'RGBA'); bx = im.getbbox()
        if bx: out.append((kind, im.crop(bx)))
    return out
SK = [q for k, q in cutouts('floor3') if k == 'skeleton']; AR = [q for k, q in cutouts('floor3') if k == 'archer']; DG = [q for k, q in cutouts('floor3') if k == 'shade']
def turned(im, deg, lit=0.0, c=(200, 255, 250)):
    q = im.rotate(deg, Image.NEAREST, expand=True); q = q.crop(q.getbbox())
    if lit:
        a = np.asarray(q).astype(float); a[..., :3] += (np.array(c) - a[..., :3]) * lit; q = Image.fromarray(a.astype('uint8'), 'RGBA')
    return q
def foe(s, im, x, y, air=0, deg=0, lit=0.0, c=(200, 255, 250)):
    q = turned(im, deg, lit, c); s.shade(x, y, 0.5, 17 - air * 0.12, 8 - air * 0.06); s.im.paste(q, (round(x - q.width / 2), round(y - air - q.height + 2)), q)
    return x, y - air - q.height / 2
def cast(s, k, x, y, way, long=0.85, dark=0.5):
    """His shadow thrown away from a flash: his own outline laid along the floor."""
    p, t = told[k]; a = np.asarray(p)[..., 3] > 0; im = np.asarray(s.im).astype(float); H, W = im.shape[:2]; m = np.zeros((H, W), bool); c, n = np.cos(np.radians(way)), np.sin(np.radians(way))
    for r, q in zip(*np.where(a)):
        h = max(0, t['ay'] - r); u = (q - t['ax']) * 0.75
        for e in (0, 0.5): X, Y = int(x + u * abs(n) + u * 0.35 + (h + e) * long * c), int(y - (h + e) * long * 0.55 * n + u * 0.2 * c); m[min(H - 1, max(0, Y)), min(W - 1, max(0, X))] = True
    m = m | np.roll(m, 1, 1) | np.roll(m, 1, 0); im[m] *= dark; s.im = Image.fromarray(im.astype('uint8'))
NEED = {}
def streak(a, b, i):
    d = round(np.degrees(np.arctan2(a[1] - b[1], b[0] - a[0]))) % 360; l = max(24, round(np.hypot(b[0] - a[0], b[1] - a[1]))); NEED['%d:%d:%d' % (d, l, i)] = 1; return 'streak_%d_%d_%d' % (d, l, i), d
def hue(n, ramp):
    """The same shot in a hex's own colours."""
    a = np.array(Image.open('%s/%s.png' % (FX, n)).convert('RGBA')); old = [(15, 90, 116), (22, 136, 164), (36, 188, 210), (98, 232, 238), (198, 255, 250), (255, 255, 255)]
    out = a.copy()
    for o, c in zip(old, ramp): out[(a[..., :3] == o).all(2), :3] = [int(c[i:i + 2], 16) for i in (1, 3, 5)]
    return Image.fromarray(out, 'RGBA')
def great(s, x, y, at, hits, back=None, turns=2.1, wide=150):
    """The Dance at a picture of it: `hits`: [figure, dx, dy, in the air, turned, how long ago]."""
    k = SHOTS['on%d' % at]; t = told[k][1]
    pts = [(x + np.cos(u * 6.283 * turns) * wide * u, y + np.sin(u * 6.283 * turns) * wide * u * 0.5) for u in np.linspace(0.12, 1, 90)]
    for i in range(len(pts) - 1, 0, -1):
        (ax, ay), (bx, by) = pts[i], pts[i - 1]; d = snap(np.degrees(np.arctan2(ay - by, bx - ax)));
        if i % 2 == 0 or i < 30: s.fx('path_%d_%d' % (d, min(5, i // 15)), ax, ay)
    hands = {'r': (x + t['r'][0], y + t['r'][1]), 'l': (x + t['l'][0], y + t['l'][1])}
    for h in 'rl': s.glow(hands[h][0], hands[h][1] + 24, 105, 1.25)
    for h in 'rl': cast(s, k, x, y, (-38 if hands[h][0] < x else 218), 0.95, 0.4)
    drawn = []
    for im, dx, dy, air, deg, ago, *hand in hits:
        X, Y = x + dx, y + dy; mid = (X, Y - air - 24); near = hands[hand[0]] if hand else min(hands.values(), key=lambda q: np.hypot(q[0] - mid[0], q[1] - mid[1])) if ago == 0 else (x + dx * 0.12, y - 34 + dy * 0.12)
        n, d = streak(near, mid, min(2, ago)); s.glow(X, Y, 46, 0.9); drawn.append((Y, im, X, air, deg, ago, n, d, near, mid))
    for q in sorted(drawn, key=lambda q: q[0]):
        if q[0] <= y: foe(s, q[1], q[2], q[0], q[3], q[4], 0.35 if q[5] == 0 else 0.12); s.fx('strike_%d_%d' % (round(q[7] / 30) * 30 % 360 if 'strike_%d_0' % (round(q[7] / 30) * 30 % 360) in FXAT else snap(q[7]), min(2, q[5] + 1)), *q[9])
    for q in drawn:
        if q[0] <= y: s.fx(q[6], *q[8])
    s.im.paste(told[k][0], (x - t['ax'], y - t['ay']), told[k][0])
    for q in sorted(drawn, key=lambda q: q[0]):
        if q[0] > y: foe(s, q[1], q[2], q[0], q[3], q[4], 0.35 if q[5] == 0 else 0.12); s.fx('strike_%d_%d' % (snap(q[7]), min(2, q[5] + 1)), *q[9])
    for q in drawn:
        if q[0] > y: s.fx(q[6], *q[8])
    now = [q for q in drawn if q[5] == 0]
    for q in now: s.fx('flash_%d_0' % snap(q[7]), *q[8])
def dust(s, x, y, n=9, r=22):
    rng = np.random.default_rng(int(x * 7 + y)); d = ImageDraw.Draw(s.im)
    for i in range(n):
        a = rng.uniform(0, 6.28); R = r * rng.uniform(0.6, 1.2); X, Y = x + np.cos(a) * R, y + np.sin(a) * R * 0.45 - rng.uniform(0, 5); w = rng.uniform(3, 7)
        d.polygon([(X - w, Y + 1), (X - w * 0.3, Y - w * 0.5), (X + w * 0.6, Y - w * 0.3), (X + w, Y + 1.5)], fill=['#5a5866', '#777486', '#45434f'][i % 3])
s1 = Scene('floor3_a_empty'); s1.glow(690, 262, 60, 0.7)
RING = [(SK[0], 92, -26, 0, 0, 0), (AR[0], -96, -10, 0, 0, 0), (SK[1], 66, 44, 0, 0, 0), (SK[2], -60, 46, 0, 0, 0), (AR[1], 8, -66, 0, 0, 0)]
for im, dx, dy, *_ in sorted(RING, key=lambda q: q[2]):
    if dy < 0: foe(s1, im, 690 + dx, 262 + dy)
s1.him(SHOTS['in'], 690, 262)
for im, dx, dy, *_ in RING:
    if dy > 0: foe(s1, im, 690 + dx, 262 + dy)
def middle():
    s = Scene('floor3_a_empty'); great(s, 690, 262, 9, [(SK[0], 104, -22, 26, -60, 0), (AR[0], -100, -14, 22, 70, 0), (SK[1], 78, 48, 6, -20, 1), (SK[2], -64, 50, 10, 30, 1), (AR[1], 14, -56, 4, 95, 1)], turns=1.1, wide=80); return s
def stop():
    s = Scene('floor3_a_empty'); s.glow(690, 262, 60, 0.7)
    L = [(SK[0], 88, -30, 0, -88), (AR[0], -98, -16, 0, 92), (SK[1], 82, 34, 3, -100), (SK[2], -72, 40, 0, 84), (AR[1], -22, -50, 5, 100), (SK[3], 40, -46, 0, -84)]
    for im, dx, dy, air, deg in sorted(L, key=lambda q: q[2]):
        if dy < 0: foe(s, im, 690 + dx, 262 + dy, air, deg); dust(s, 690 + dx, 262 + dy + 2)
    m = s.him(SHOTS['end'], 690, 262); s.fx('smoke_0_6', *m['r']); s.fx('smoke_1_3', *m['l'])
    for im, dx, dy, air, deg in L:
        if dy > 0: foe(s, im, 690 + dx, 262 + dy, air, deg); dust(s, 690 + dx, 262 + dy + 2)
    return s
BIGH = [(SK[0], 168, 0, 34, -75, 0, 'r'), (AR[0], -160, 6, 34, 80, 1), (SK[1], 132, -50, 40, -130, 1), (AR[1], 58, -70, 30, 160, 0, 'l'), (SK[2], -58, -64, 38, 110, 1), (SK[3], -142, -44, 30, 50, 2), (SK[4 % len(SK)], 122, 62, 30, -50, 1), (AR[2 % len(AR)], -108, 62, 22, 60, 1), (SK[0], 14, 84, 26, 95, 1)]
def big():
    s = Scene('floor3_a_empty'); great(s, 700, 262, 18, BIGH); return s
def ricochet():
    s = Scene('floor6_a_empty'); k = SHOTS['tap1']; F = [(SK[0], 688, 350, 8, -24), (SK[1], 752, 330, 14, -50), (AR[0], 782, 392, 10, -64)]; m = {'l': (596 + told[k][1]['l'][0], 366 + told[k][1]['l'][1])}; P0 = [m['l']] + [(x, y - a - 24) for _, x, y, a, _d in F]
    R = [streak(P0[i], P0[i + 1], [1, 0, 0][i]) for i in range(3)]
    for im, x, y, a, d in F: foe(s, im, x, y, a, d, 0.2)
    s.him(k, 596, 366)
    for i in range(3): s.fx(R[i][0], *P0[i]); s.fx('strike_%d_1' % snap(R[i][1]), *P0[i + 1]); s.glow(P0[i + 1][0], P0[i + 1][1] + 24, 40, 0.5)
    return s
def deadeye():
    s = Scene('floor3_a_empty'); k = SHOTS['tap2s']; x, y = 610, 262; m = (x + told[k][1]['r'][0], y + told[k][1]['r'][1]); F = [(SK[0], 712, 262, 12, -34), (AR[0], 766, 260, 24, -80), (SK[1], 818, 264, 26, -125)]
    n, d = streak(m, (850, m[1]), 0); s.glow(m[0] + 10, m[1] + 24, 150, 1.5); s.glow(780, m[1] + 24, 120, 1.0); cast(s, k, x, y, 180, 1.0)
    s.him(k, x, y)
    for dy in (-5, 5, -2, 3, 0): s.fx(n, m[0], m[1] + dy)
    for im, X, Y, a, dg in F: foe(s, im, X, Y, a, dg, 0.3)
    for X in (706, 760, 812): s.fx('strike_0_1', X, m[1])
    for a in (0, 15, 345): s.fx('flash_%d_0' % a, *m)
    return s
FIRE, ICE, BOLT = ['#7a1a06', '#a83008', '#d04810', '#ff8a2a', '#ffd27a', '#fff4d6'], ['#24487e', '#3a6eb0', '#64a4dc', '#a4d8f6', '#dcf4ff', '#ffffff'], ['#3e2f94', '#5a48c4', '#8a78ee', '#bcaeff', '#e6e0ff', '#ffffff']
def hexes():
    s = Scene('floor6_a_empty'); k = SHOTS['fan0']; x, y = 596, 356; m = (x + told[k][1]['r'][0], y + told[k][1]['r'][1]); F = [(SK[0], 728, 330, FIRE, (255, 120, 30)), (AR[0], 782, 356, ICE, (120, 190, 255)), (SK[1], 728, 400, BOLT, (170, 150, 255))]
    Q = [(streak(m, (X - 8, Y - 26), 0), X, Y, im, r, c) for im, X, Y, r, c in F]
    s.him(k, x, y)
    for (n, d), X, Y, im, r, c in Q:
        s.glow(X, Y, 46, 0.8, c); foe(s, im, X, Y, 4, -14, 0.38, c)
        for nm, px, py in ((n, *m), ('strike_%d_1' % snap(d), X - 8, Y - 26)):
            z = hue(nm, r) if os.path.exists('%s/%s.png' % (FX, nm)) else None
            if z is not None: ax, ay = FXAT[nm]; s.im.paste(z, (round(px) - ax, round(py) - ay), z)
    return s
# (once to know which streaks are wanted, then painted)
Scene.fx0 = Scene.fx
def quiet(s, n, x, y):
    if n in FXAT: Scene.fx0(s, n, x, y)
Scene.fx = quiet
for f in (middle, big, ricochet, deadeye, hexes): f()
FXAT = {**FXAT}
subprocess.run(['node', '--import', 'tsx', 'tools/heroes6_spellslinger_fxsheet.ts', FX] + list(NEED), check=True); FXAT = json.load(open(FX + '/fx.json'))
P.row([(s1.cut(558, 164, 264, 160, 3), 'He folds down over his crossed wands.'), (middle().cut(558, 164, 264, 160, 3), 'He turns through them, a shot on every step.'), (stop().cut(558, 164, 264, 160, 3), 'Let go: he stops dead, and they all come down.')])
P.row([(big().cut(460, 112, 477, 238, 5), 'In front, behind, under the arm, over the shoulder. Nobody near him keeps his feet.')])
P.head('LATER: THREE WAYS TO PLAY HIM', '')
P.row([(ricochet().cut(552, 262, 264, 146, 3), 'RICOCHET: a shot leaps from one to the next.'), (deadeye().cut(588, 150, 264, 146, 3), 'DEADEYE: one slow, terrible shot through them all.'), (hexes().cut(540, 262, 264, 146, 3), 'HEXES: fire, frost and lightning in the wands.')])
P.save('page_2.png')
