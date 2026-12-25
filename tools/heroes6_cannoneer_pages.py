# THE CANNONEER'S TWO PAGES (tools/heroes6_cannoneer_pages.sh): who he is, and what he does; laid out on the game's own floors, every figure dot for dot.
import sys, json, math
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from heroes6_cannoneer_kit import *
from heroes6_cannoneer_fx import burst, muzzle, slab, rgba, warm, scorch, shade, noise
S = sys.argv[1]; OUT = os.path.join(ROOT, 'docs/audit/2026-12-24/heroes6/cannoneer'); os.makedirs(OUT, exist_ok=True)
INFO = json.load(open(f'{S}/p/pics.json')); GROUND, INK, RED, SOFT = (236, 235, 240), (24, 20, 40), (160, 20, 76), (92, 86, 112)
def F(n, bold=False): return ImageFont.truetype(f"/usr/share/fonts/truetype/dejavu/DejaVuSans{'-Bold' if bold else ''}.ttf", n)
him = lambda n: Image.open(f'{S}/p/{n}.png').convert('RGBA')
floor = lambda n: Image.open(f'{S}/floors/{n}.png').convert('RGB')
BL, BLO = burst(62, 5); BIG, BIGO = burst(178, 11, 12, 20, 13, 1.45, 1.3); KB, KBO = burst(72, 8, 14, 11, 7, 1.4, 1.2)
_z = {}
def mouth(dx, dy, t, seed=2, k=1.0):
    key = (dx, dy, seed, k)
    if key not in _z: _z[key] = muzzle(dx, dy, k, seed)
    return rgba(_z[key][0][t]), _z[key][1]
class Scene:
    """A piece of a floor, things put on it by where they stand."""
    def __init__(s, img, box): s.o = box[:2]; s.img = img.crop(box); s.d = []
    def at(s, x, y): return (x - s.o[0], y - s.o[1])
    def warm(s, x, y, r, k=1.0): s.img = warm(s.img, s.at(x, y), r, k); return s
    def scorch(s, x, y, r, k=.6): s.img = scorch(s.img, s.at(x, y), r, k); return s
    def he(s, n, x, y, lift=0, sh=26):
        if sh: s.img = shade(s.img, s.at(x + 4, y + 1), sh, sh * .42)
        i = INFO[n]; put(s.img, him(n), (i['ax'], i['ay']), s.at(x, y - lift)); s.m = (x - i['ax'] + i['mx'], y - lift - i['ay'] + i['my']); return s
    def foe(s, kind, face, l, f, x, y, up=0, turn=0, sh=True):
        if sh: s.img = shade(s.img, s.at(x + 2, y), 15 if up == 0 else 11, 6 if up == 0 else 4)
        p, ft = foe(kind, face, l, f)
        if turn: 
            w = max(p.size) * 2; q = Image.new('RGBA', (w, w)); q.paste(p, (w // 2 - p.width // 2, w // 2 - p.height // 2)); p = q.rotate(turn, Image.NEAREST); ft = (w // 2, w // 2 + 20)
        put(s.img, p, ft, s.at(x, y - up)); return s
    def fx(s, pics, org, t, x, y, layer=None):
        if isinstance(pics, Image.Image): put(s.img, pics, org, s.at(x, y)); return s
        for k in ((1, 0) if layer is None else (layer,)): put(s.img, rgba(pics[t][k]), org, s.at(x, y))
        return s
    def mouth(s, dx, dy, t, seed=2, k=1.0, off=(0, 0)): p, o = mouth(dx, dy, t, seed, k); put(s.img, p, o, s.at(s.m[0] + off[0], s.m[1] + off[1])); return s
    def ball(s, x, y, dx, dy, r=4):
        d = ImageDraw.Draw(s.img); a, b = s.at(x, y); n = math.hypot(dx, dy)
        for k, c in ((34, (90, 80, 104)), (24, (140, 122, 128)), (15, (238, 120, 40)), (8, (255, 226, 150))): 
            for w in range(-1, 2): d.line([(a - dx / n * k, b - dy / n * k + w), (a - dx / n * (k - 9), b - dy / n * (k - 9) + w)], fill=c)
        d.ellipse([a - r, b - r, a + r, b + r], fill=(22, 20, 44)); d.ellipse([a - r + 1, b - r + 1, a + 1, b + 1], fill=(88, 96, 126)); d.point([(a - 2, b - 2), (a - 1, b - 2)], fill=(226, 236, 236)); return s
    def ring(s, x, y, r, step=3, c=(60, 220, 232)):
        a = np.asarray(s.img).copy(); H, W, _ = a.shape; Y, X = np.mgrid[0:H, 0:W]; X = X - s.at(x, y)[0]; Y = Y - s.at(x, y)[1]; d = np.hypot(X, Y * 2)
        m = np.abs(d - r) < np.where(np.abs(Y * 2) > r * .8, 2.0, 1.2); a[m] = c; s.img = Image.fromarray(a); return s
    def big(s, k): return s.img.resize((s.img.width * k, s.img.height * k), Image.NEAREST)
def words(txt, big=2):
    fj = json.load(open(f'{A}/font/font.json'))['normal']['glyphs']; sh = Image.open(f'{A}/font/normal.png').convert('RGBA'); g = 2; x = 0; o = Image.new('RGBA', (400, 16))
    for c in txt:
        gx, w, _ = fj[str(ord(c))]; o.paste(sh.crop((gx * g, 0, (gx + w) * g, 16)), (x, 0)); x += (w + 1) * g
    return o.crop((0, 0, x, 16))
def buttons(img):
    """The two buttons at the foot of the phone say what his are."""
    d = ImageDraw.Draw(img)
    for x0, x1, t in ((568, 643, 'SHOT'), (700, 805, 'KEG')): d.rectangle([x0, 536, x1, 571], fill=img.getpixel((x0 - 1 + 4, 538))); w = words(t); img.paste(w, (x0 + 5, 545), w)
    for cx, n in ((543, 'ball'), (675, 'keg')):
        d.rectangle([cx - 16, 537, cx + 16, 569], fill=(14, 12, 34))
        if n == 'ball': d.ellipse([cx - 9, 544, cx + 9, 562], fill=(38, 40, 74)); d.ellipse([cx - 7, 545, cx + 2, 554], fill=(142, 152, 172)); d.ellipse([cx - 9, 544, cx + 9, 562], outline=(60, 220, 232))
        else: k = him('keg').crop((106, 126, 126, 154)); img.paste(k, (cx - 10, 540), k)
    return img
class Page:
    def __init__(s, h, title, sub): s.i = Image.new('RGB', (2400, h), GROUND); s.d = ImageDraw.Draw(s.i); s.d.text((24, 14), title, INK, F(44, True)); s.d.text((40 + s.d.textlength(title, F(44, True)), 32), sub, SOFT, F(27)); s.y = 84
    def head(s, a, b=''): s.d.text((24, s.y), a, RED, F(34, True)); s.d.text((44 + s.d.textlength(a, F(34, True)), s.y + 5), b, INK, F(29)); s.y += 48
    def row(s, pics, caps, gap=12):
        x = 24; h = max(p.height for p in pics)
        for p, c in zip(pics, caps): s.i.paste(p, (x, s.y)); s.d.text((x, s.y + h + 6), c, INK, F(27)); assert s.d.textlength(c, F(27)) <= p.width + 6, (c, p.width, s.d.textlength(c, F(27))); x += p.width + gap
        assert x - gap <= 2378, x; s.y += h + 54
    def save(s, n): s.i.crop((0, 0, 2400, s.y + 6)).save(f'{OUT}/{n}.png', optimize=True); print(n, s.y + 6)

pit, square, yard = floor('f3_clean'), floor('f11_clean'), floor('f2_fight')
def page1():
    P = Page(4000, 'THE CANNONEER', 'A dockhand the size of a door, and the ship\'s gun he carries.')
    P.head('WHO HE IS')
    a = Scene(pit, (800, 196, 946, 292)).he('front', 872, 278, sh=32).big(8); b = Scene(pit, (700, 180, 846, 276)).he('behind', 774, 262, sh=32).big(8)
    P.row([a, b], ['Thick neck, big belly, arms like hams. The gun weighs what it weighs.', 'From behind: three kegs of powder on his back.'])
    P.head('ON YOUR PHONE', 'at its true size, in the Headsman\'s Yard')
    no = [(0, 0, 1266, 196), (0, 0, 470, 584), (500, 510, 820, 584), (740, 280, 960, 440), (790, 180, 930, 300), (960, 200, 1266, 584), (0, 390, 1266, 584), (452, 226, 540, 330), (736, 268, 766, 296)]; y = yard; left = [(x, v) for v in range(202, 378, 44) for x in range(560, 692, 44)]
    while left:
        (x, v) = left.pop(0) if len(left) % 2 else left.pop(); y = heal(y, (x, v, x + 44, v + 44), avoid=no + [(a, b, a + 44, b + 44) for a, b in left], step=2, b=4)
    s = Scene(y, (0, 0, 1266, 584)); s.warm(690, 285, 92, .9).warm(815, 330, 90, .9).he('ph', 610, 300, sh=30).foe('skeleton', 0, 1, 2, 540, 395).fx(BL, BLO, 4, 796, 338, 1).fx(BL, BLO, 4, 796, 338, 0).foe('skeleton', 2, 3, 6, 868, 330, 52, 34).foe('skeleton', 0, 3, 7, 728, 344, 46, -40).mouth(1, 0, 2, 2, .95)
    ph = buttons(s.img)
    c = Image.new('RGB', (1074, 584), GROUND)
    for i, (k, x0) in enumerate((('3', 700), ('2', 740), ('1', 790), ('0', 830))):
        for j, w in enumerate('fk'): c.paste(Scene(pit, (x0, 190, x0 + 88, 286)).he(w + k, x0 + 44, 274, sh=28).big(3), (i * 270, j * 296))
    P.row([ph, c], ['His everyday shot. Every one throws him back a step.', 'What he counts, he wears: a keg he puts down is gone from his back.'])
    P.head('BESIDE THE OTHERS')
    P.row([lineup(3)[0]], ['Warrior, Mage, Ranger, Tinkerer, Brawler, Demon. And the widest man of them all.'])
    P.save('page_1')
def solid(p):
    a = np.asarray(p).copy(); from scipy import ndimage
    m = a[..., 3] > 200; lab, n = ndimage.label(m, np.ones((3, 3))); 
    if n: k = np.bincount(lab.ravel())[1:].argmax() + 1; a[lab != k] = 0
    q = Image.fromarray(a, 'RGBA'); return q.crop(q.getbbox())
def lineup(k):
    W = 2352 // k; H = 180; base = Scene(pit, (238, 180, 238 + W, 180 + H)); fl = Image.new('RGB', (W, H), (226, 222, 214)); x = 8; n = ['warrior', 'mage', 'ranger', 'tinkerer', 'brawler', 'demon', 'him']; ps = []
    for q in n: ps.append(solid(him('front') if q == 'him' else Image.open(f'{S}/heroes/{q}.png').convert('RGBA')))
    gap = (W - 16 - sum(p.width for p in ps)) / (len(ps) - 1)
    for p in ps:
        y = H - 8 - p.height; base.img = shade(base.img, (x + p.width / 2, H - 12), p.width * .36, 7); base.img.paste(p, (round(x), y), p)
        a = np.asarray(p).copy(); a[..., :3] = (30, 28, 44); f = Image.fromarray(a, 'RGBA'); fl.paste(f, (round(x), y), f); x += p.width + gap
    return base.big(k), fl.resize((W * k, H * k), Image.NEAREST), base.img, fl
def page2():
    P = Page(6000, 'THE CANNONEER: WHAT HE DOES', 'One gun, three kegs, and all of his weight.')
    P.head('TAP: THE SHOT', 'three different ones, one after the other')
    def tap(n, x0, y, foe_x, seed, k=.8):
        s = Scene(pit, (x0, y - 88, x0 + 193, y + 22)); s.warm(x0 + 118, y - 2, 62, .9).foe('skeleton', 2, 1, seed, x0 + foe_x, y + 6).he(n, x0 + 48, y); s.mouth(1, 0, 2, seed, k); return s.big(3)
    s = Scene(pit, (590, 212, 783, 322)); s.warm(716, 300, 70).fx(BL, BLO, 5, 716, 302).foe('skeleton', 2, 3, 6, 768, 300, 50, -34).he('t3k', 626, 300, lift=0); s.mouth(.9, -.3, 6, 3, .7)
    P.row([tap('t1', 400, 296, 182, 2), tap('t2', 700, 300, 182, 4), tap('t3', 350, 312, 184, 6), s.big(3)], ['One: from the right, hip behind it.', 'Two: right round on his heel.', 'Three: a leap, from the chest.', 'It bursts. The kick lifts him.'])
    P.head('HOLD: THE KEG', 'slapped down like a barrel of beer')
    a = Scene(square, (300, 384, 493, 486)).he('h1', 392, 470).big(3); b = Scene(square, (430, 238, 623, 340)).he('h2', 510, 322).big(3)
    s = Scene(square, (560, 236, 753, 338)); s.warm(640, 318, 36, .8).foe('skeleton', 0, 1, 2, 598, 312).foe('skeleton', 0, 1, 5, 626, 298).fx(him('keglit'), (116, 148), 0, 646, 322).he('h3', 716, 322); c = s.big(3)
    s = Scene(square, (300, 350, 493, 452)); s.warm(396, 430, 84).fx(KB, KBO, 5, 396, 430).foe('skeleton', 0, 3, 6, 326, 432, 44, 50).foe('skeleton', 2, 3, 7, 464, 430, 54, -40); d = s.big(3)
    P.row([a, b, c, d], ['One off his back, over the shoulder.', 'Down. Its fuse spits three seconds.', 'He leaves it to them.', 'Three seconds, or one shot. Up!'])
    P.head('SWIPE: THE ROLL', 'a massive man over one shoulder; the floor jumps')
    s = Scene(square, (226, 296, 226 + 784, 296 + 84)); xs = [286, 430, 580, 724, 880]
    for x in xs[2:3]: s.scorch(x, 372, 30, .35)
    for n, x in zip(('r1', 'r2', 'r3', 'r4', 'r5'), xs): s.he(n, x, 364, sh=26)
    lay = np.zeros((84, 784), np.uint8)
    for i, (x, y, z, q, tn) in enumerate(((524, 366, 14, 5, .4), (548, 374, 26, 6, 1.7), (622, 372, 24, 6, 2.6), (644, 362, 12, 5, .9), (604, 378, 9, 4, 3.3), (560, 380, 7, 4, 5.1))): slab(lay, None, (x - 226, y - 296), (0, 0, z), q, q * .24, tn, .5 + i * .8, i)
    p = rgba(lay); s.img.paste(p, (0, 0), p); P.row([s.big(3)], ['Over he goes, the gun hugged to his chest, and up on his feet again.'])
    P.head('SWIPE AND HOLD: THE BIG ONE', 'keep your thumb down and aim; three steps, then let go')
    def st(n, x0, y, glow, em): s = Scene(square, (x0, y - 84, x0 + 193, y + 18)); s.warm(x0 + 104, y - 2, glow, em) if glow else 0; return s.he(n, x0 + 84, y).big(3)
    P.row([st('b1', 300, 440, 0, 0), st('b3', 430, 322, 30, .6), st('b4', 560, 322, 40, .8), st('b6', 300, 440, 52, 1)], ['The butt stamped on the floor.', 'One: a ball rammed down.', 'Two, three: with his whole weight.', 'Full. He covers his ear.'])
    s = Scene(square, (330, 172, 1114, 470)); X, Y = 846, 376
    s.warm(X, Y, 250).warm(X, Y, 150, .8).scorch(X, Y, 90, .5).fx(BIG, BIGO, 5, X, Y, 1); s.fx(KB, KBO, 4, 676, 424, 1).fx(KB, KBO, 3, 1010, 420, 1)
    for x, y, u, tt, k, f in ((742, 330, 92, 60, 'skeleton', 6), (960, 330, 100, -70, 'archer', 6), (1016, 356, 58, -30, 'skeleton', 7), (700, 372, 60, 30, 'skeleton', 5)): s.foe(k, 2 if x > X else 0, 3, f, x, y, u, tt)
    s.fx(BIG, BIGO, 5, X, Y, 0)
    for x, y, u, tt, k, f in ((764, 436, 74, 100, 'cultist', 4), (930, 444, 64, -100, 'skeleton', 7), (850, 452, 40, 150, 'archer', 7)): s.foe(k, 2 if x > X else 0, 3, f, x, y, u, tt)
    s.fx(KB, KBO, 4, 676, 424, 0).fx(KB, KBO, 3, 1010, 420, 0).foe('skeleton', 0, 3, 6, 612, 424, 40, 60).foe('skeleton', 2, 3, 6, 1078, 424, 46, -50).foe('skeleton', 2, 1, 3, 1090, 316).foe('archer', 0, 1, 5, 604, 316)
    s.scorch(488, 418, 20, .5).he('g2', 408, 420, lift=14, sh=24); s.m = (486, 366); s.mouth(.7, -.72, 3, 7, 1.15)
    P.row([s.big(3)], ['Let go: it throws him backwards. A quarter of the screen goes up, and every keg in it.'])
    P.head('LATER, IN HIS TREE', 'three ways to be a Cannoneer')
    s1 = Scene(square, (300, 350, 558, 446)); s1.he('f1', 370, 430)
    for x, y in ((424, 412), (456, 432), (492, 408), (524, 430)): s1.fx(him('keglit'), (116, 148), 0, x, y)
    s2 = Scene(square, (420, 240, 678, 336)); s2.foe('skeleton', 2, 3, 6, 606, 318, 26, -50).foe('skeleton', 2, 1, 4, 648, 322).he('t2k', 510, 320)
    s3 = Scene(square, (560, 240, 818, 336)); s3.warm(690, 316, 64).he('t1', 610, 322).mouth(.95, .1, 2, 9, .8).mouth(.9, .5, 3, 11, .7).mouth(.9, -.45, 3, 12, .7)
    P.row([x.big(3) for x in (s1, s2, s3)], ['POWDER: more kegs, bigger ones.', 'IRON: up close the gun is a club.', 'SHOT: chain, grape and fire in the gun.'])
    P.save('page_2')
which = sys.argv[2] if len(sys.argv) > 2 else '12'
if '1' in which: page1()
if '2' in which: page2()
L3 = lineup(3); one = lineup(1)
def both(a, b, bg, n): o = Image.new('RGB', (2352, 748), bg); o.paste(a, (0, 0)); o.paste(b, (0, 560)); o.save(f'{OUT}/{n}.png')
both(L3[0], L3[2], GROUND, 'line_up'); both(L3[1], L3[3], (226, 222, 214), 'outline')
