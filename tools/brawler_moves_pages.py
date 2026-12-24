# THE BRAWLER'S TWO PAGES (tools/brawler_moves_pages.sh): who he is, and what he does; laid out on the game's own floor, every figure dot for dot.
import sys, json, math, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from brawler_moves_kit import *
from brawler_moves_fx import muzzle, swept, crack, rgba, warm, scorch, shade
S = sys.argv[1]; OUT = os.path.join(ROOT, 'docs/audit/2026-12-24/heroes6/brawler'); os.makedirs(OUT, exist_ok=True)
INFO = {}; DIR = {}
for d in 'abc':
    for n, v in json.load(open(f'{S}/p/{d}/pics.json')).items(): INFO[n] = v; DIR[n] = d
GROUND, INK, RED, SOFT = (236, 235, 240), (24, 20, 40), (160, 20, 76), (92, 86, 112)
def F(n, bold=False): return ImageFont.truetype(f"/usr/share/fonts/truetype/dejavu/DejaVuSans{'-Bold' if bold else ''}.ttf", n)
def him(n): return Image.open(f'{S}/p/today/today_{n[1:]}.png' if n[0] == '0' else f'{S}/p/{DIR[n]}/{n}.png').convert('RGBA')
SQ = Image.open(f'{S}/fl/sq.png').convert('RGB'); SQ = heal(SQ, (876, 258, 898, 284), look=((-200, 60), (-60, 60)), step=2, b=4)
_z = {}
class Scene:
    """A piece of a floor, things put on it by where they stand."""
    def __init__(s, box, img=None): s.o = box[:2]; s.img = (img or SQ).crop(box)
    def at(s, x, y): return (x - s.o[0], y - s.o[1])
    def warm(s, x, y, r, k=1.0): s.img = warm(s.img, s.at(x, y), r, k); return s
    def scorch(s, x, y, r, k=.6): s.img = scorch(s.img, s.at(x, y), r, k); return s
    def he(s, n, x, y, lift=0, sh=26, sheet=None, tear=1.0, over=False):
        """Him, and the sheet his own limb has swept: behind him, or before him."""
        i = INFO.get(n, {'ax': 110, 'ay': 160})
        if sh: s.img = shade(s.img, s.at(x + 4, y + 1), sh, sh * .42)
        def lay():
            a, (ox, oy) = swept(i['path'], sheet, tear); put(s.img, rgba(a), (i['ax'] - ox, i['ay'] - oy), s.at(x, y - lift))
        if sheet and not over: lay()
        put(s.img, him(n), (i['ax'], i['ay']), s.at(x, y - lift))
        if sheet and over: lay()
        s.j = lambda k: (x - i['ax'] + i[k][0], y - lift - i['ay'] + i[k][1]); return s
    def foe(s, kind, face, l, f, x, y, up=0, turn=0, sh=True):
        if sh: s.img = shade(s.img, s.at(x + 2, y), 15 if up == 0 else 11, 6 if up == 0 else 4)
        p, ft = foe(kind, face, l, f)
        if turn: w = max(p.size) * 2; q = Image.new('RGBA', (w, w)); q.paste(p, (w // 2 - p.width // 2, w // 2 - p.height // 2)); p = q.rotate(turn, Image.NEAREST); ft = (w // 2, w // 2 + 20)
        put(s.img, p, ft, s.at(x, y - up)); return s
    def push(s, at, dx, dy, t=2, k=.6, seed=2, off=(0, 0)):
        """The torn tongue that a straight blow drives on ahead of the fist."""
        key = (dx, dy, k, seed)
        if key not in _z: _z[key] = muzzle(dx, dy, k, seed, 6)
        put(s.img, rgba(_z[key][0][t]), _z[key][1], s.at(at[0] + off[0], at[1] + off[1])); return s
    def crack(s, x, y, R, t, layer=None, seed=4):
        C, o = crack(R, seed)
        for k in ((1, 0) if layer is None else (layer,)): put(s.img, rgba(C[t][k]), o, s.at(x, y))
        return s
    def bits(s, x, y, n, r, seed=1):
        """Splinters off whoever is struck."""
        q = np.random.default_rng(seed); d = ImageDraw.Draw(s.img); X, Y = s.at(x, y)
        for _ in range(n):
            a, l, w = q.uniform(-1.3, 1.1), r * q.uniform(.3, 1), q.uniform(1.5, 4); px, py = X + math.cos(a) * l, Y + math.sin(a) * l * .9
            d.polygon([(px, py), (px + w * 1.6, py - w * .5), (px + w, py + w * .8)], fill=[(238, 236, 244), (176, 170, 200), (112, 104, 146)][q.integers(3)])
        return s
    def big(s, k): return s.img.resize((s.img.width * k, s.img.height * k), Image.NEAREST)
def words(txt):
    fj = json.load(open(f'{A}/font/font.json'))['normal']['glyphs']; sh = Image.open(f'{A}/font/normal.png').convert('RGBA'); g = 2; x = 0; o = Image.new('RGBA', (400, 16))
    for c in txt: gx, w, _ = fj[str(ord(c))]; o.paste(sh.crop((gx * g, 0, (gx + w) * g, 16)), (x, 0)); x += (w + 1) * g
    return o.crop((0, 0, x, 16))
class Page:
    def __init__(s, h, title, sub): s.i = Image.new('RGB', (2400, h), GROUND); s.d = ImageDraw.Draw(s.i); s.d.text((24, 14), title, INK, F(44, True)); s.d.text((40 + s.d.textlength(title, F(44, True)), 32), sub, SOFT, F(27)); s.y = 84
    def head(s, a, b=''): s.d.text((24, s.y), a, RED, F(34, True)); s.d.text((44 + s.d.textlength(a, F(34, True)), s.y + 5), b, INK, F(29)); s.y += 48
    def row(s, pics, caps, gap=12):
        x = 24; h = max(p.height for p in pics)
        for p, c in zip(pics, caps): s.i.paste(p, (x, s.y)); s.d.text((x, s.y + h + 6), c, INK, F(27)); assert s.d.textlength(c, F(27)) <= p.width + 6, (c, p.width, s.d.textlength(c, F(27))); x += p.width + gap
        assert x - gap <= 2378, x; s.y += h + 54
    def save(s, n): s.i.crop((0, 0, 2400, s.y + 6)).save(f'{OUT}/{n}.png', optimize=True); print(n, s.y + 6)
def solid(p): return p.crop(p.getbbox())
def flat(p): a = np.asarray(p).copy(); a[..., :3] = (30, 28, 44); a[..., 3] = np.where(a[..., 3] > 200, 255, 0); return Image.fromarray(a, 'RGBA')
def lineup():
    """The heroes painted anew, he in the place he has among them; and all as flat outlines."""
    r = Image.open(f'{S}/fl/row.png').convert('RGB'); o = Image.open(f'{S}/ol.png').convert('RGB'); o = o.crop((0, 560, 784, 740)) if o.height > 700 else o; me = solid(him('front'))
    r = heal(r, (408, 100, 462, 176), look=((-40, 60), (-90, 4)), avoid=[(326, 90, 374, 180), (498, 0, 670, 180)], step=1, b=2)
    for im, p in ((r, me), (o, flat(me))):
        if im is o: d = ImageDraw.Draw(o); d.rectangle([700, 60, 783, 179], fill=(226, 222, 214)); d.rectangle([402, 60, 462, 179], fill=(226, 222, 214))
        else: r2 = shade(im, (436, 168), 20, 7); im.paste(r2)
        im.paste(p, (436 - p.width // 2, 172 - p.height), p)
    return r.crop((0, 0, 690, 180)), o.crop((0, 0, 690, 180))
def page1():
    P = Page(4000, 'THE BRAWLER', 'An old fighter with one great arm.')
    P.head('TODAY AND NEW')
    box = (560, 282, 656, 362); c = lambda n: Scene(box).he(n, 606, 350, sh=27).big(6)
    P.row([c('000'), c('front'), c('001'), c('behind')], ['Today', 'New', 'Today, from behind', 'New, from behind'])
    t = Image.new('RGB', (2352, 200), (226, 222, 214)); x = 30
    for n in ('000', 'front', '001', 'behind'): p = flat(solid(him(n))); p = p.resize((p.width * 2, p.height * 2), 0); t.paste(p, (x + 200, 190 - p.height), p); x += 588
    P.row([t], ['The shape alone: one great arm, a fist as big as his head, a wide back.'])
    P.head('ON YOUR PHONE', 'at its true size, in the Crier\'s Square')
    s = Scene((0, 0, 1266, 584)); s.warm(690, 316, 60, .7).foe('skeleton', 2, 1, 3, 832, 300).foe('skeleton', 0, 1, 5, 520, 260)
    s.he('ph', 600, 330, sheet=3); f = s.j('handR'); s.push(f, 1, -.05, 2, .62, 2, (10, 0)).foe('skeleton', 2, 3, 5, 722, 332, 20, -28).bits(700, 300, 9, 40).foe('archer', 2, 1, 2, 800, 400)
    d = ImageDraw.Draw(s.img)
    for x0, x1, tx in ((568, 643, 'PUNCH'), (700, 805, 'KICK')): d.rectangle([x0, 536, x1, 571], fill=s.img.getpixel((x0 + 3, 538))); w = words(tx); s.img.paste(w, (x0 + 5, 545), w)
    a = Scene((560, 280, 738, 376)).he('armf', 618, 356, sh=30).big(6)
    P.row([s.img, a], ['The ram: his second punch, all of him behind the great arm.', 'Studded leather over the knuckles, old sailcloth to the wrist.'])
    P.head('BESIDE THE OTHERS')
    r, o = lineup(); P.row([r.resize((2070, 540), 0)], ['Warrior, Mage, Ranger, Tinkerer, Brawler, Demon.']); P.save('page_1')
    L = Image.new('RGB', (2070, 900), GROUND); L.paste(r.resize((2070, 540), 0), (0, 0)); L.paste(r, (0, 560)); L.save(f'{OUT}/line_up.png')
    L = Image.new('RGB', (2070, 900), (226, 222, 214)); L.paste(o.resize((2070, 540), 0), (0, 0)); L.paste(o, (0, 560)); L.save(f'{OUT}/outline.png')
W, H = 193, 112
def cell(x0, y): return Scene((x0, y - 88, x0 + W, y + 24))
def page2():
    P = Page(7000, 'THE BRAWLER: WHAT HE DOES', 'No weapon. All of him goes into every blow.')
    P.head('TAP: PUNCH', 'three different ones, each out of the last')
    up = lambda x0, y: Scene((x0, y - 100, x0 + W, y + 18))
    a = up(560, 330); a.he('t1', 620, 330); f = a.j('handL'); a.push(f, 1, -.25, 1, .42, 5, (6, -2)).foe('skeleton', 2, 3, 3, 710, 330, 0, -14).bits(700, 288, 6, 26)
    b = up(300, 300); b.warm(420, 300, 40, .6).he('t2', 358, 300); f = b.j('handR'); b.push(f, 1, -.1, 2, .5, 2, (9, -2)).foe('skeleton', 2, 3, 5, 452, 302, 18, -30).bits(432, 262, 8, 34, 2)
    c = up(660, 420); c.foe('skeleton', 2, 3, 3, 806, 408, 0, -8).foe('skeleton', 2, 3, 4, 786, 424, 6, -24).he('t3', 720, 420, sheet=6, over=True).bits(776, 372, 7, 30, 3)
    d = Scene((180, 440 - 112, 373, 446)); d.warm(262, 440, 36, .5).foe('skeleton', 2, 3, 6, 306, 440, 66, -60).he('t4', 246, 440, sheet=9, sh=20, lift=-6).bits(296, 372, 7, 28, 4)
    P.row([x.big(3) for x in (a, b, c, d)], ['One: long and low, heel to fist.', 'Two: the ram. The great arm.', 'Three: the hook that turns him.', 'In his tree: up off the floor.'])
    P.head('HOLD: KICK', 'low, high, and over the top')
    a = cell(560, 330); a.foe('skeleton', 2, 3, 5, 690, 334, 14, 62).he('k1', 626, 330, sheet=4).bits(672, 326, 6, 24, 2)
    b = cell(300, 300); b.foe('skeleton', 2, 3, 4, 416, 302, 12, -30).he('k2', 360, 300, sheet=5).bits(410, 244, 8, 34, 6)
    c = Scene((660, 424 - 100, 853, 436)); c.foe('skeleton', 2, 1, 3, 812, 424).he('k3', 734, 424, sheet=8)
    d = Scene((180, 440 - 88, 373, 464)); d.crack(292, 446, 40, 2, 1).foe('skeleton', 2, 3, 6, 344, 446, 44, -60).foe('skeleton', 0, 3, 6, 208, 452, 34, 50).he('k4', 240, 440, sheet=7).crack(292, 446, 40, 2, 0)
    P.row([x.big(3) for x in (a, b, c, d)], ['One: down on his fist, legs away.', 'Two: round, at the head.', 'Three: head over heels...', '...and the heel comes down.'])
    P.head('SWIPE: THE ROLL', 'a tumbler\'s, off his palms')
    s = Scene((190, 262, 974, 352))
    for n, x in zip(('r1', 'r2', 'r3', 'r4', 'r5', 'r6', 'r7'), (240, 350, 464, 576, 690, 804, 920)): s.he(n, x, 340, sh=25)
    P.row([s.big(3)], ['Hands down, over he goes, and up with his fists ready.'])
    P.head('SWIPE AND HOLD: A HUNDRED FISTS', 'keep your thumb down and aim; he walks into them')
    a = cell(560, 330); a.he('b1', 626, 330).foe('skeleton', 2, 1, 2, 716, 332)
    b = cell(300, 300); b.warm(400, 300, 40, .5).foe('skeleton', 2, 3, 3, 426, 298, 14, -14).he('b2', 350, 300).bits(414, 250, 8, 32, 3)
    c = cell(660, 420); c.warm(770, 420, 44, .6).foe('skeleton', 2, 3, 4, 798, 410, 20, 16).foe('skeleton', 2, 3, 3, 786, 424, 22, -20).he('b3', 712, 420).bits(778, 366, 10, 38, 5)
    d = cell(180, 440); d.warm(300, 440, 40, .5).foe('skeleton', 2, 3, 4, 318, 440, 26, -24).foe('skeleton', 2, 3, 3, 346, 430, 16, 14).he('b4', 250, 440)
    P.row([x.big(3) for x in (a, b, c, d)], ['He sets himself.', 'His own two arms, that fast.', 'Struck in the air, they cannot fall.', 'Thumb off: right down to the floor...'])
    s = Scene((420, 176, 1008, 452)); X, Y = 700, 410
    s.warm(X, Y, 120, .7).warm(X, Y, 62, .6).crack(X - 6, Y + 2, 66, 3, 1)
    for x, y, u, tt, k, f, fc in ((816, 352, 62, -50, 'archer', 5, 2), (586, 350, 64, 40, 'skeleton', 6, 0), (520, 384, 30, 24, 'skeleton', 4, 0), (892, 404, 44, -36, 'skeleton', 5, 2)): s.foe(k, fc, 3, f, x, y, u, tt)
    s.foe('skeleton', 2, 3, 6, 750, 410, 130, -76).he('g', X, Y, lift=22, sh=24, sheet=11, tear=.7).crack(X - 6, Y + 2, 66, 3, 0).bits(746, 256, 16, 60, 8)
    for x, y, u, tt, k, f, fc in ((622, 436, 36, 70, 'archer', 6, 0), (806, 440, 52, -80, 'skeleton', 7, 2)): s.foe(k, fc, 3, f, x, y, u, tt)
    s.foe('skeleton', 2, 1, 3, 960, 330).foe('archer', 0, 1, 5, 462, 306)
    P.row([s.big(4)], ['...and the last one takes them both off the floor.'])
    P.head('LATER, IN HIS TREE', 'and how he takes a blow')
    a = Scene((300, 212, 558, 312)); a.warm(436, 300, 44, .6).foe('skeleton', 2, 3, 3, 446, 298, 16, -14).foe('skeleton', 2, 3, 4, 466, 304, 20, 22).he('q', 372, 300).bits(436, 256, 8, 34, 4)
    b = Scene((560, 242, 818, 342)); b.foe('skeleton', 2, 2, 5, 716, 330).he('s1', 670, 330)
    c = Scene((620, 332, 878, 432)); c.foe('skeleton', 0, 2, 5, 702, 416).he('s2', 748, 420)
    P.row([a.big(3), b.big(3), c.big(3)], ['A HUNDRED KICKS, on one leg.', 'Struck: chest first, then the head.', 'Struck from behind: one long step.'])
    P.head('HIS FALL', 'he stays on his feet too long')
    s = Scene((190, 262, 974, 356))
    for n, x in zip(('f1', 'f2', 'f3', 'f4', 'f5', 'f6'), (240, 366, 492, 618, 744, 896)): s.he(n, x, 338, sh=25 if n != 'f6' else 0)
    P.row([s.big(3)], ['He sways, lifts the great fist at nobody, stands, and goes over like a tree.'])
    P.save('page_2')
which = sys.argv[2] if len(sys.argv) > 2 else '12'
if '1' in which: page1()
if '2' in which: page2()
