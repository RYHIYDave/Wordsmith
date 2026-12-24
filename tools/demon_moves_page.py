# THE DEMON'S PAGE: what he does. python3 tools/demon_moves_page.py <scratch: p/ his pictures (tools/demon_moves_page.sh), plate.png the Ossuary's empty hall, bg/, fire.png, fire.json of the kit>
import sys, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from demon_moves_kit import foe, heal, put, ROOT
from demon_moves_fx import gate, slab, thrown, rgba, Fire, lit, shade, dusk, noise
S = sys.argv[1]; OUT = f'{ROOT}/docs/audit/2026-12-24/heroes6/demon'; os.makedirs(OUT, exist_ok=True)
GROUND, INK, HEAD, SOFT = (236, 235, 240), (24, 20, 40), (14, 108, 124), (92, 86, 112)
F = lambda n, b=False: ImageFont.truetype(f"/usr/share/fonts/truetype/dejavu/DejaVuSans{'-Bold' if b else ''}.ttf", n)
him = lambda n: Image.open(f'{S}/p/{n}.png').convert('RGBA')
FIRE = Fire(f'{S}/fire.png', f'{S}/fire.json')
crypt = Image.open(f'{S}/plate_clean.png').convert('RGB'); square = Image.open(f'{S}/bg/floor11_hall.png').convert('RGB')
square.paste(square.crop((236, 290, 262, 344)), (204, 290))
RAIN = ['#9aa0b4', '#6c748c', '#474e68', '#262a40', '#1ea4b8']
class Scene:
    def __init__(s, img, box, slabs=None): s.o = box[:2]; s.img = img.crop(box); s.sl = slabs
    def at(s, x, y): return (x - s.o[0], y - s.o[1])
    def lit(s, x, y, r, k=1.0): s.img = lit(s.img, s.at(x, y), r, k); return s
    def dusk(s, k): s.img = dusk(s.img, k); return s
    def he(s, n, x, y, lift=0, sh=34, fx=False, faint=None):
        if sh: s.img = shade(s.img, s.at(x + 4, y + 1), sh, sh * .42)
        p = him(n)
        if faint is not None:
            a = np.asarray(p).copy(); m = a[..., 3] > 0; a[m, :3] = np.array([18, 130, 154]); yy, xx = np.nonzero(m); a[..., 3] = np.where(m, int(255 * faint), 0); p = Image.fromarray(a, 'RGBA')
        put(s.img, p, (220, 276), s.at(x, y - lift))
        if fx: put(s.img, him(n + '_fx'), (310, 366), s.at(x, y - lift))
        return s
    def foe(s, kind, face, l, f, x, y, up=0, turn=0, sh=True):
        if sh: s.img = shade(s.img, s.at(x + 2, y), 15 if up == 0 else 11, 6 if up == 0 else 4)
        p, ft = foe(kind, face, l, f)
        if turn: w = max(p.size) * 2; q = Image.new('RGBA', (w, w)); q.paste(p, (w // 2 - p.width // 2, w // 2 - p.height // 2)); p = q.rotate(turn, Image.NEAREST); ft = (w // 2, w // 2 + 20)
        put(s.img, p, ft, s.at(x, y - up)); return s
    def fire(s, n, i, x, y, k=1.0, flip=False): t, a = FIRE.pic(n, i, flip, k); put(s.img, rgba(t), a, s.at(x, y)); return s
    def lay(s, t, org, x, y): put(s.img, rgba(t, s.sl), org, s.at(x, y)); return s
    def gate(s, x, y, *a, **k): g, o = gate(*a, **k); return s.lay(g, o, x, y)
    def flying(s, t, org, x, y, n, hx, hy):
        """Pieces thrown, none of them before his face, his arms or his chest."""
        from scipy import ndimage
        a = np.zeros((s.img.height, s.img.width), np.uint8); p = him(n); q = Image.new('L', s.img.size); q.paste(p.getchannel('A'), tuple(int(v) for v in (s.at(hx, hy)[0] - 220, s.at(hx, hy)[1] - 276))); m = np.asarray(q) > 0
        o = Image.new('L', s.img.size); o.paste(Image.fromarray(t), tuple(int(v) for v in (s.at(x, y)[0] - org[0], s.at(x, y)[1] - org[1]))); a = np.asarray(o).copy(); lab, k = ndimage.label(a > 0, np.ones((3, 3)))
        for i in range(1, k + 1):
            if (m & (lab == i)).any(): a[lab == i] = 0
        p = rgba(a, s.sl); s.img.paste(p, (0, 0), p); return s
    def big(s, k=3): return s.img.resize((s.img.width * k, s.img.height * k), Image.NEAREST)
class Page:
    def __init__(s, h, title, sub): s.i = Image.new('RGB', (2400, h), GROUND); s.d = ImageDraw.Draw(s.i); s.d.text((24, 14), title, INK, F(44, True)); s.d.text((40 + s.d.textlength(title, F(44, True)), 32), sub, SOFT, F(27)); s.y = 84
    def head(s, a, b=''): s.d.text((24, s.y), a, HEAD, F(34, True)); s.d.text((44 + s.d.textlength(a, F(34, True)), s.y + 5), b, INK, F(29)); s.y += 48
    def row(s, pics, caps, gap=12):
        x = 24; h = max(p.height for p in pics)
        for p, c in zip(pics, caps): s.i.paste(p, (x, s.y)); s.d.text((x, s.y + h + 6), c, INK, F(27)); assert len(c.split()) <= 12, c; assert s.d.textlength(c, F(27)) <= p.width + 6, (c, p.width, s.d.textlength(c, F(27))); x += p.width + gap
        assert x - gap <= 2378, x; s.y += h + 54
    def save(s, n): s.i.crop((0, 0, 2400, s.y + 6)).save(f'{OUT}/{n}.png', optimize=True); print(n, s.y + 6)
P = Page(6000, 'THE DEMON: WHAT HE DOES', 'Claws first. Everything he touches burns.')
# ---- TAP
P.head('TAP: CLAW RAKE', 'three different ones; each begins where the last one ended')
def tap(n, x0, y, foes, blast, hx=150):
    s = Scene(crypt, (x0, y - 206, x0 + 386, y + 52)); s.lit(x0 + (262 if hx < 200 else 124), y + 6, 84, .8)
    for b in [f for f in foes if f[5] < y]: s.foe(*b)
    s.he(n, x0 + hx, y, fx=True); s.fire('blast0', *blast)
    for b in [f for f in foes if f[5] >= y]: s.foe(*b)
    return s.big(2)
a = tap('t1', 60, 402, [('skeleton', 2, 3, 5, 60 + 300, 384, 24, -34), ('cultist', 2, 1, 2, 60 + 356, 396)], (3, 60 + 282, 396, .8))
b = tap('t2', 190, 424, [('skeleton', 2, 3, 6, 190 + 322, 402, 92, -46), ('cultist', 2, 3, 3, 190 + 296, 436, 20, -24), ('archer', 2, 1, 2, 190 + 360, 412)], (4, 190 + 288, 398, .8, True))
c = tap('t3', 200, 424, [('skeleton', 2, 3, 6, 200 + 312, 404, 44, -60), ('archer', 2, 3, 5, 200 + 296, 440, 12, 40), ('skeleton', 2, 1, 3, 200 + 362, 408)], (3, 200 + 268, 434, .95))
P.row([a, b, c], ['One: his left, from high behind him, right across.', 'Two: out of that twist, up from the floor.', 'Three: he leaps, and both come down across each other.'])
# ---- HOLD
P.head('HOLD: DAMNING', 'he tears the fire out of the floor, and out of everyone who burns')
def three(n, foes, fires=0, before=None, after=None, x0=212, y=392):
    s = Scene(square, (x0, y - 226, x0 + 386, y + 46), RAIN); s.o = (300, y - 226); b = lambda f: s.fire('flame%d' % (f[4] % 5), fires + f[4] % 7, f[4], f[5] - (f[6] if len(f) > 6 else 0) + 1, .8) if fires else 0
    if before: before(s)
    for f in [f for f in foes if f[5] < y]: s.foe(*f); b(f)
    s.he(n, 470, y)
    if after: after(s)
    for f in [f for f in foes if f[5] >= y]: s.foe(*f); b(f)
    return s.big(2)
fs = [('skeleton', 0, 1, 2, 346, 336), ('archer', 0, 1, 3, 372, 420), ('skeleton', 2, 1, 5, 610, 336), ('cultist', 2, 1, 3, 646, 396)]
a = three('h1', fs, 2, lambda s: s.lit(480, 400, 70, .7))
def cracks(s): s.lit(480, 398, 130); s.gate(519, 406, 24, 2, 0, 5, 9, .6); s.gate(465, 412, 24, 2, 0, 8, 9, .6)
b = three('h2', fs, 5, cracks)
def torn(s):
    s.lit(480, 394, 170, 1.1); s.gate(519, 406, 34, 4, 0, 5, 9, .75); s.gate(465, 412, 34, 4, 0, 8, 9, .75)
    s.fire('column', 5, 346, 340, .62).fire('column', 4, 612, 340, .66, True)
def torn2(s):
    s.fire('column', 3, 523, 410, .62, True); s.fire('blast1', 4, 462, 416, .8); t, u, o = thrown(60, .3, 13, 8, 100, 5, .5, 30); s.lay(u, o, 490, 404).lay(t, o, 490, 404); s.fire('column', 3, 648, 408, .56).fire('blast0', 5, 372, 424, .8)
c = three('h3', [('skeleton', 0, 3, 6, 336, 330, 62, 50), ('skeleton', 2, 3, 6, 634, 330, 78, -50), ('cultist', 2, 3, 4, 650, 404, 60, -80), ('archer', 0, 3, 6, 354, 424, 40, 70)], 0, torn, torn2)
P.row([a, b, c], ['Claws in, with all his weight.', 'It will not come. His back is a bow.', 'It comes! Their own fire bursts out of them.'])
# ---- THE ROLL
P.head('SWIPE: THE DODGE', 'no man\'s roll: down on all fours, under everything, and up again')
s = Scene(square, (0, 0, 1176, 172), RAIN); k0 = square.crop((204, 220, 596, 390)); s.img = Image.new('RGB', (1176, 170))
for i in range(3): s.img.paste(k0.transpose(Image.FLIP_LEFT_RIGHT) if i == 1 else k0, (392 * i, 0))
y = 134; xs = [100, 282, 478, 672, 850, 1044]
s.foe('skeleton', 0, 2, 7, 384, 98).foe('skeleton', 2, 2, 7, 578, 96)
for q in (228, 420, 610): s.he('r2', q, y, sh=0, faint=.2)
for n, x in zip(('r0', 'r1', 'r2', 'r3', 'r4', 'r5'), xs): s.he(n, x, y, sh=36)
d = ImageDraw.Draw(s.img); rnd = np.random.default_rng(4)
for x, k in ((52, 1), (228, 1.2), (590, 1), (800, 1.4)):
    for i in range(9): a0, b0 = x + rnd.uniform(-24, 18), y + rnd.uniform(-7, 8) * k; w = rnd.integers(2, 6); d.polygon([(a0, b0), (a0 + w * 1.6, b0 - 1), (a0 + w, b0 + 2)], fill=[(122, 130, 150), (96, 102, 126), (150, 156, 172)][i % 3])
P.row([s.big(2)], ['Wings shut, flat to the floor. Nothing touches him on the way.'])
# ---- HELLGATE
P.head('SWIPE AND HOLD: HELLGATE', 'keep your thumb down and aim; he sinks, and never takes his eyes off the place')
def step(n, soft, far, hot, foes):
    x0, y = 70, 316; s = Scene(crypt, (x0, y - 150, x0 + 386, y + 108)); s.dusk(.12 + far / 260); hx, gx, gy = x0 + 120, x0 + 286, y + 56; s.lit(hx, y, 70 + soft * .6, .8)
    s.lit(gx, gy, far * 1.6, .8).gate(gx, gy, far, 2 if far < 40 else 4, hot, 4, 7, .28 + hot * .1, .7)
    for f in [f for f in [] if f]: pass
    s.gate(hx, y, soft, 3, 0, 5, 4, .35, 1); s.he(n, hx, y, sh=0)
    for k, fr, dx, dy in foes: s.foe(k, 2, 1, fr, gx + dx, gy + dy)
    return s.big(2)
a = step('b1', 42, 26, .2, [('skeleton', 2, 26, -20), ('cultist', 4, 62, 10), ('archer', 1, 20, 34)])
b = step('b2', 52, 44, .9, [('skeleton', 4, 20, -14), ('cultist', 6, 48, 10), ('archer', 3, 8, 30)])
c = step('b3', 54, 64, 1.5, [('skeleton', 6, 12, -10), ('cultist', 2, 40, 10), ('archer', 5, -2, 26)])
P.row([a, b, c], ['One: the floor goes soft. To the knee.', 'Two: to the chest. The gate grows.', 'Three: only his eyes. Let go!'])
s = Scene(crypt, (0, 160, 784, 508)); GX, GY = 432, 376; s.dusk(.42); s.lit(GX, GY, 330, 1.2).lit(GX, GY, 190, .9)
for k, f, x, y in (('skeleton', 0, 146, 286), ('archer', 0, 96, 350), ('cultist', 2, 686, 330)): s.foe(k, f, 1, 3, x, y)
s.gate(GX, GY, 136, 14, .3, 3, 11, .62)
s.fire('column', 7, GX - 84, GY - 22, .9).fire('column', 6, GX + 90, GY - 20, .94, True).fire('column', 8, GX + 4, GY - 40, .8)
for x, y, u, tt, k, f in ((262, 336, 92, 70, 'skeleton', 6), (628, 322, 96, -70, 'skeleton', 6), (322, 290, 68, 24, 'archer', 7), (560, 290, 62, -30, 'cultist', 4)): s.foe(k, 2 if x > GX else 0, 3, f, x, y, u, tt)
t, u, o = thrown(140, .33, 30, 15, 150, 12, .5, 74); s.lay(u, o, GX, GY)
s.he('g1', GX, GY + 4, sh=0)
s.fire('blast0', 4, GX - 104, GY + 34, .9).fire('blast0', 5, GX + 112, GY + 30, .95, True).fire('flame1', 3, GX - 58, GY + 60, .75).fire('flame3', 5, GX + 62, GY + 58, .8).fire('flame2', 6, GX - 134, GY + 12, .9).fire('flame0', 2, GX + 140, GY + 6, .9).fire('blast1', 4, GX + 2, GY + 66, .5)
s.flying(t, o, GX, GY, 'g1', GX, GY + 4)
for x, y, u, tt, k, f in ((214, 428, 74, 100, 'cultist', 4), (650, 432, 66, -100, 'skeleton', 7), (300, 470, 40, 150, 'archer', 7), (566, 478, 34, -140, 'skeleton', 7)): s.foe(k, 2 if x > GX else 0, 3, f, x, y, u, tt)
P.row([s.big()], ['There he rises, and everyone on the gate goes up.'])
# ---- HIS TREE, HIS FALL
P.head('LATER, IN HIS TREE: THE MAW', 'the gate drags them in before he comes')
s = Scene(crypt, (0, 214, 784, 416)); GX, GY = 470, 330; s.dusk(.3); s.lit(GX, GY, 230, 1).gate(GX, GY, 84, 8, .9, 6, 10, .55, .8)
s.gate(150, 316, 54, 3, 0, 5, 4, .35, 1).he('b3', 150, 316, sh=0); d = ImageDraw.Draw(s.img)
crowd = [('skeleton', 0, 3, 3, 338, 290, 0, -24), ('archer', 0, 3, 5, 356, 368, 0, -30), ('cultist', 2, 3, 3, 584, 284, 0, 24), ('skeleton', 2, 3, 5, 604, 362, 0, 34), ('skeleton', 0, 1, 4, 276, 338, 0, -10), ('archer', 2, 1, 2, 668, 322, 0, 12), ('cultist', 0, 3, 2, 446, 404, 0, 0)]
# (their heels plough the floor: two furrows behind each, away from the hole)
for k, f, l, n, x, y, u, tt in crowd:
    q = np.arctan2((y - GY) * 2, x - GX); 
    for side in (-6, 6):
        px, py = x - np.sin(q) * side, y + np.cos(q) * side * .5
        for i in range(16):
            r = i * 3.6; w = 4 if i < 8 else 3 if i < 12 else 2; p0 = s.at(px + np.cos(q) * r, py + np.sin(q) * r * .5); d.rectangle([p0[0], p0[1], p0[0] + 4, p0[1] + w - 2], fill=(50, 40, 56)); d.rectangle([p0[0], p0[1] + w - 1, p0[0] + 4, p0[1] + w - 1], fill=(192, 156, 108))
for f in (('skeleton', 0, 3, 6, 440, 326, 0, -64, False), ('cultist', 2, 3, 4, 506, 330, 0, 70, False)): s.foe(*f)
for f in crowd: s.foe(*f)
P.row([s.big()], ['Their heels plough the floor. In they go.'])
P.head('WHEN HE FALLS', 'the floor takes him back')
def fall(n, soft, hot, x=190, y=352, dark=.15): s = Scene(crypt, (x - 143, y - 166, x + 143, y + 52)); s.dusk(dark); s.lit(x, y, 80, .8); s.gate(x, y, soft, 3, hot, 5, 6, .4, 1); return s.he(n, x, y, sh=0)
P.row([fall('f1', 42, 0).big(2), fall('f2', 52, .4, dark=.2).big(2), fall('f3', 50, .8, dark=.26).big(2), fall('f4', 38, 1.2, dark=.34).big(2)], ['It has him by the feet.', 'He fights it, wings beating.', 'His claws plough the stone.', 'The last of him: a fist.'])
P.save('page_2')
