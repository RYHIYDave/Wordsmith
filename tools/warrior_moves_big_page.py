# THE WARRIOR'S PAGE for the owner: what he does with sword, axe and hammer (docs/audit/2026-12-24/heroes6/warrior/page_2.png).
#   python3 tools/warrior_moves_big_page.py <scratch>       <scratch>/fl: phone pictures of the new floors 3, 7, 16 and 19 (art/floor<n>-anew, docs/audit/2026-12-23)
import os, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from warrior_moves_big_fx import *
S = sys.argv[1]; OUT = os.path.join(ROOT, 'docs/audit/2026-12-24/heroes6/warrior'); os.makedirs(OUT, exist_ok=True)
GROUND, INK, RED, SOFT = (236, 235, 240), (24, 20, 40), (160, 20, 76), (92, 86, 112)
def F(n, b=False): return ImageFont.truetype(f"/usr/share/fonts/truetype/dejavu/DejaVuSans{'-Bold' if b else ''}.ttf", n)
want = {}
def P(k): n = k.replace('.', '_').replace(':', '_'); want[n] = k; return n
class Scene:
    todo = []
    def __init__(s, plate, box): s.pl, s.o, s.sz, s.a, s.img = plate, box[:2], (box[2] - box[0], box[3] - box[1]), [], None; s.img = PLATE[plate].crop(box) if PLATE else None
    def at(s, x, y): return (x - s.o[0], y - s.o[1])
    def he(s, k, x, y, sw=True, turn=1.0, sh=24, last=26, ramp=CYAN, seed=3, inner=.28, gh=None):
        n = P(k)
        if s.img is None: return s
        t = INFO[n]; pic = Image.open(f'{S}/p/{n}.png').convert('RGBA'); c = s.at(x, y); up = t['lift']
        if sh: q = sh * (1 - min(.4, up / 260)); s.img = shade(s.img, (c[0] + 2, c[1] + 1), q, q * .42)
        b = sweep(s.sz, t['path'], c, last=last, ramp=ramp, seed=seed, inner=inner) if sw else None
        if b: s.img.paste(b[0], (0, 0), b[0])
        put(s.img, ghost(pic, gh) if gh else pic, (t['ax'], t['ay'] + up), c)
        if b: s.img.paste(b[1], (0, 0), b[1])
        s.tip = (c[0] + t['path'][0][2], c[1] + t['path'][0][3]); return s
    def foe(s, kind, face, l, f, x, y, up=0, turn=0, lit=0.0):
        if s.img is None: return s
        s.img = shade(s.img, s.at(x + 2, y), 15 if not up else 11, 6 if not up else 4); p, ft = foe(kind, face, l, f)
        if turn: w = max(p.size) * 2; q = Image.new('RGBA', (w, w)); q.paste(p, (w // 2 - p.width // 2, w // 2 - p.height // 2)); p = q.rotate(turn, Image.NEAREST); ft = (w // 2, w // 2 + 20)
        if lit: a = np.asarray(p).astype(float); a[..., :3] += (np.array([200, 255, 250]) - a[..., :3]) * lit; p = Image.fromarray(a.astype('uint8'), 'RGBA')
        put(s.img, p, ft, s.at(x, y - up)); return s
    def do(s, f, x, y, *a, **k):
        if s.img is not None: s.img = f(s.img, s.at(x, y), *a, **k)
        return s
    def lay(s, im, x=0, y=0):
        if s.img is not None: s.img.paste(im, (int(x), int(y)), im)
        return s
    def up(s, x, y, r, n, high, big, seed, **k):
        if s.img is not None: u, o = stones(s.img, s.at(x, y), r, n, high, big, seed, **k); s.img.paste(u, (0, 0), u); s.img.paste(o, (0, 0), o)
        return s
    def big(s, k=None):
        k = k or (3 if s.sz[0] > 300 else round(579 / s.sz[0])) if s.sz[0] < 400 else k or (3 if s.sz[0] > 700 else 4); return s._big(k)
    def _big(s, k): return s.img.resize((s.img.width * k, s.img.height * k), 0) if s.img is not None else Image.new('RGB', (s.sz[0] * k, s.sz[1] * k))
class Page:
    def __init__(s, title, line): s.im = Image.new('RGB', (2400, 9000), GROUND); s.d = ImageDraw.Draw(s.im); s.d.text((24, 12), title, INK, F(46, 1)); s.d.text((24 + s.d.textlength(title, F(46, 1)) + 26, 26), line, SOFT, F(28)); s.y = 82
    def head(s, a, b): s.d.text((24, s.y + 6), a, RED, F(34, 1)); s.d.text((24 + s.d.textlength(a, F(34, 1)) + 20, s.y + 11), b, INK, F(28)); s.y += 58
    def row(s, pics, says):
        x = 24
        for im, t in zip(pics, says): s.im.paste(im, (x, s.y)); s.d.text((x, s.y + im.height + 5), t, INK, F(27)); x += im.width + 12
        s.y += max(i.height for i in pics) + 50
    def save(s, n): s.im.crop((0, 0, 2400, s.y + 4)).save(f'{OUT}/{n}', optimize=True)
def plates():
    o = {}
    a = Image.open(f'{S}/fl/f3a.png').convert('RGB'); a = heal(a, (588, 222, 684, 332), step=4); o['pit'] = a
    a = Image.open(f'{S}/fl/f7.png').convert('RGB'); a = heal(a, (604, 236, 704, 336), step=2); a = heal(a, (596, 256, 620, 292), step=2); a = heal(a, (858, 304, 922, 362), step=2); a = heal(a, (340, 236, 430, 300), step=2, avoid=((0, 0, 430, 584),)); o['eyrie'] = a
    a = Image.open(f'{S}/fl/f16.png').convert('RGB'); a = heal(a, (598, 206, 668, 336), step=4, avoid=((300, 260, 680, 480),)); o['lawn'] = a
    a = Image.open(f'{S}/fl/f19.png').convert('RGB'); a = heal(a, (590, 206, 676, 350), step=4, avoid=((780, 60, 900, 320),)); a = heal(a, (786, 60, 896, 330), step=4, avoid=((590, 206, 676, 350),)); o['throne'] = a
    return o
SK, AR = 'skeleton', 'archer'
def cell(pl, x, y, w=193, up=88, down=22): return Scene(pl, (x, y - up, x + w, y + down))
def tap(pl, k, x, y, hx, fx, foe, seed=3, way=0, **o):
    s = cell(pl, x, y); s.do(dust, x + hx, y, 26, seed, .3); kind, l, f, up, tn = foe
    if o.pop('front', False): s.he(k, x + hx, y, seed=seed, **o).foe(kind, 2, l, f, x + fx, y + 7, up, tn, .3)
    else: s.foe(kind, 2, l, f, x + fx, y + 5, up, tn, .3).he(k, x + hx, y, seed=seed, **o)
    if s.img is not None: bite(s.img, s.at(x + fx - 6, y - 28 - up), way, 12, seed)
    return s.big()
def page():
    p = Page('THE WARRIOR: WHAT HE DOES', 'Three weapons, three men: the sword cuts, the axe tears, the hammer falls.')
    p.head('SWORD', 'TAP: Strike, three cuts. HOLD: Whirl')
    p.row([tap('pit', 'cut1:side:10', 400, 372, 62, 142, (SK, 3, 5, 4, -14), 2, -20), tap('pit', 'cut2:side:10', 640, 352, 66, 142, (SK, 3, 6, 16, -30), 4, 40), tap('pit', 'cut3:side:10', 620, 250, 62, 142, (AR, 3, 5, 0, -10), 5, -60),
        whirl()], ['One: down across him.', 'Two: back up, both arms high.', 'Three: everything he weighs.', 'Whirl: leaning back from the blade.'])
    p.head('AXE', 'TAP: Cleave, three ways: it hooks and tears loose. HOLD: the axe thrown, and back')
    p.row([tap('lawn', 'axe.tap1:side:10', 690, 372, 56, 146, (SK, 3, 5, 2, -12), 2, -40), tap('lawn', 'axe.tap2:side:10', 740, 420, 58, 148, (SK, 3, 6, 14, 62), 4, 10, front=True), tap('lawn', 'axe.tap3:side:10', 690, 440, 56, 150, (AR, 3, 5, 6, -26), 5, 20), thrown()],
        ['One: over the shoulder, and it hooks.', 'Two: torn loose, low at the knees.', 'Three: right round him, a whole step.', 'He throws himself after it.'])
    p.head('HAMMER', 'TAP: Smash, three ways: it lifts him. HOLD: Earthquake')
    p.row([tap('eyrie', 'hammer.tap1:side:15', 440, 330, 52, 146, (SK, 3, 6, 40, -40), 2, 75), tap('eyrie', 'hammer.tap2:side:13', 620, 330, 54, 150, (SK, 3, 6, 18, -64), 4, 5), smash3(), quake()],
        ['One: up from low, onto his toes.', 'Two: across the chest; he turns after it.', 'Three: on round, and down.', 'Earthquake: a spin, a leap, down.'])
    p.head('SWIPE: THE ROLL', 'over the shoulder, away from the blade; the weapon goes round with him')
    s = Scene('pit', (352, 214, 1136, 304))
    for i, x in ((0, 400), (2.4, 505), (4.2, 618), (6, 740), (8, 866), (10.6, 1010)): s.do(dust, x, 292, 24, int(i), .26).he(f'sword.roll:side:{i}', x, 288, sw=False)
    p.row([s.big()], ['Three steps far. Nothing touches him on the way.'])
    a, b = Scene('lawn', (672, 330, 1060, 420)), Scene('eyrie', (430, 262, 818, 352))
    for sc, arm, y in ((a, 'axe', 398), (b, 'hammer', 330)):
        for i, dx in ((0.6, 42), (3, 140), (5, 242), (8.4, 340)): sc.do(dust, sc.o[0] + dx, y + 3, 24, int(i), .26).he(f'{arm}.roll:side:{i}', sc.o[0] + dx, y, sw=False)
    p.row([a.big(), b.big()], ['With the axe.', 'With the hammer: heavier, and as quick.'])
    lunge(p); chop(p); rush(p)
    p.save('page_2.png')
def whirl():
    s = cell('pit', 700, 240); s.do(dust, 796, 242, 52, 4, .4).foe(SK, 0, 3, 5, 736, 232, 10, 30, .3).foe(AR, 2, 3, 5, 862, 228, 12, -30, .3).he('whirl:front:8', 796, 238, last=30)
    s.foe(SK, 2, 3, 6, 866, 256, 14, -50, .3); return s.big()
def thrown():
    s = cell('lawn', 706, 396); s.do(dust, 752, 398, 24, 3, .3).foe(SK, 2, 3, 6, 888, 398, 12, -36, .3).he('axe.hold:side:13', 750, 394, sw=False)
    if s.img is not None:
        # (the axe in the air: laid flat, spinning, its own short arcs)
        a = axe_flying(3, 1); c = s.at(842, 364); d = ImageDraw.Draw(s.img)
        for q0, r, t in ((200, 22, 1), (170, 20, 2), (20, 22, 2), (350, 20, 3)): d.arc([c[0] - r, c[1] - r * .55, c[0] + r, c[1] + r * .55], q0, q0 + 62, fill=CYAN[t], width=2)
        s.img.paste(a, (int(c[0] - a.width / 2), int(c[1] - a.height / 2)), a); bite(s.img, s.at(880, 368), 0, 16, 7)
    return s.big()
def axe_flying(turn, kind):
    n = f'fly{turn}'; return Image.open(f'{S}/p/{n}.png').convert('RGBA').crop(Image.open(f'{S}/p/{n}.png').convert('RGBA').getbbox())
def smash3():
    s = cell('eyrie', 440, 392); x, y = 440 + 128, 396; s.do(shatter, x, y, 40, 3, rings=(5, 8)).foe(SK, 2, 3, 6, 602, 380, 22, -50, .3).he('hammer.tap3:side:13', 492, 390, seed=6).do(dust, x, y, 34, 5, .5).up(x, y, 26, 7, 34, 6, 5); return s.big()
def quake():
    s = cell('eyrie', 640, 400); x, y = 640 + 116, 406; s.do(shatter, x, y, 86, 8).foe(SK, 0, 3, 6, 664, 366, 34, 50, .2).foe(AR, 2, 3, 6, 812, 378, 40, -50, .2).he('hammer.hold:side:19', 640 + 66, 392, seed=6).do(dust, x, y, 66, 5, .5).up(x, y, 58, 11, 52, 7, 9).foe(SK, 2, 3, 7, 806, 416, 26, -80, .2); return s.big()
def step(pl, k, x, y, seed, r, **o):
    s = cell(pl, x, y); s.do(glow, x + 84, y, r, .34 + r / 200); return s.he(k, x + 84, y, sw=False, **o)
def lunge(p):
    p.head('SWIPE AND HOLD, SWORD: LUNGE', 'keep your thumb down and aim; he sinks with each of three steps')
    a = step('pit', 'sword.big_1:side:2', 400, 372, 1, 24).big(); b = step('pit', 'sword.big_2:side:2', 640, 352, 2, 36).big(); c = step('pit', 'sword.big_3:side:2', 620, 250, 3, 52).do(dust, 676, 252, 34, 3, .4).big()
    s = Scene('pit', (420, 200, 710, 365)); s.do(dust, 560, 340, 34, 3, .3).he('sword.big_slam:side:9', 548, 336, sw=False).foe(SK, 2, 3, 6, 578, 336, 52, 40, .15); d = s.big()
    p.row([a, b, c, d], ['One: the point forward.', 'Two: lower, further back.', 'Three: a wind that is only his.', 'In his tree, SKEWER: lifted, then slammed.'])
    X, Y = 700, 352; s = Scene('pit', (330, 216, 918, 420))
    for i in range(8): s.do(dust, 400 + i * 36, Y + 5, 20 + i, i, .22 + i * .03)
    s.do(glow, X + 10, Y, 120, .7)
    for kind, x, y, up, tn, f in ((SK, 412, 318, 28, 40, 6), (AR, 508, 310, 40, 70, 7), (SK, 606, 306, 44, -40, 6), (AR, 690, 300, 36, -80, 6)): s.foe(kind, 0 if x < 600 else 2, 3, f, x, y, up, tn, .2)
    if s.img is not None: w = wake(s.sz, s.at(X - 60, Y - 30), 250, 12, 5); s.img.paste(w, (0, 0), w)
    for x, g in ((X - 176, .5), (X - 92, .72)): s.he('sword.big_go:side:4', x, Y, sw=False, gh=g, sh=0)
    if s.img is not None:
        for x, y, w, sd in ((X + 92, Y - 31, 4, 1), (616, 258, 52, 3), (520, 270, 100, 4), (560, 372, -60, 5), (648, 376, -40, 6)): bite(s.img, s.at(x, y), w, 14, sd)
    s.foe(SK, 2, 3, 5, X + 98, Y + 2, 6, -12, .2).he('sword.big_go:side:5', X, Y, sw=False, sh=30)
    for kind, x, y, up, tn, f in ((SK, 452, 396, 18, 80, 7), (AR, 556, 402, 28, -60, 6), (SK, 652, 404, 24, 40, 6)): s.foe(kind, 0 if x < 600 else 2, 3, f, x, y, up, tn, .2)
    s.foe(SK, 2, 1, 2, 858, 316).foe(SK, 2, 1, 5, 884, 362).foe(AR, 2, 1, 3, 846, 398)
    p.row([s.big()], ['Let go: one line, heel to point, through everyone in the way.'])
def chop(p):
    p.head('SWIPE AND HOLD, AXE: LEAPING CHOP', 'keep your thumb down: a ring shows where he will land')
    a = step('throne', 'axe.big_1:side:2', 560, 440, 1, 24).big(); b = step('throne', 'axe.big_2:side:2', 740, 420, 2, 36).big(); c = step('throne', 'axe.big_3:side:2', 640, 380, 3, 52).do(dust, 696, 382, 34, 3, .4).big()
    s = Scene('throne', (600, 240, 890, 418)); s.he('axe.big_go:side:8', 752, 412, last=30, seed=4); d = s.big()
    p.row([a, b, c, d], ['One: crouched, the axe drawn back.', 'Two: lower, further back.', 'Three: the blade right behind him.', 'He hangs, the blade behind his heels.'])
    s = Scene('throne', (470, 284, 1058, 488)); x, y = 780, 420; HX = 718
    s.do(glow, x, y, 170, .3).do(shatter, x, y, 168, 11, ry=66, rings=(5, 8, 12)).do(dust, x, y, 130, 3, .4)
    for kind, X, Y, up, tn, f in ((SK, 640, 382, 46, 60, 6), (AR, 716, 366, 56, 100, 6), (SK, 838, 362, 58, -50, 6), (AR, 914, 384, 48, -90, 7)): s.foe(kind, 0 if X < x else 2, 3, f, X, Y, up, tn, .15)
    s.up(x + 10, y - 26, 104, 13, 70, 12, 7)
    s.he('axe.big_end:side:0', HX, 412, sw=False)
    if s.img is not None: t = INFO[P('axe.big_go:side:12')]; bb = sweep(s.sz, [[a0, b0, c0, d0, 1] for a0, b0, c0, d0, _ in t['path']], s.at(HX, 412), last=22, seed=8, inner=.2); s.img.paste(bb[1], (0, 0), bb[1])
    else: P('axe.big_go:side:12')
    s.up(x + 26, y + 16, 66, 7, 30, 10, 12)
    for kind, X, Y, up, tn, f in ((SK, 622, 454, 30, 84, 7), (AR, 868, 470, 30, -70, 6), (SK, 940, 436, 40, -110, 6)): s.foe(kind, 0 if X < x else 2, 3, f, X, Y, up, tn, .15)
    s.foe(SK, 2, 1, 3, 1020, 424).foe(SK, 0, 1, 5, 510, 440)
    p.row([s.big()], ['Down it comes. The floor splits, and everyone on it goes up.'])
def rush(p):
    p.head('SWIPE AND HOLD, HAMMER: BULL RUSH', 'he runs as long as your thumb is down; you steer')
    a = cell('eyrie', 440, 330).do(dust, 500, 332, 26, 2, .4).he('hammer.big_in:side:6', 520, 328, sw=False).big()
    s = cell('eyrie', 600, 390); s.do(dust, 640, 392, 40, 3, .6).foe(SK, 2, 3, 5, 742, 388, 4, -16).he('hammer.big_on:side:6', 692, 388, sw=False).foe(AR, 2, 3, 5, 738, 396, 2, 10); b = s.big()
    s = cell('eyrie', 660, 330); s.do(dust, 710, 334, 40, 5, .6).he('hammer.big_on_r:side:6', 752, 326, sw=False).foe(SK, 2, 3, 5, 802, 330, 4, -14); c = s.big()
    s = cell('eyrie', 440, 392); s.img = furrow(s.img, s.at(462, 394), s.at(524, 393), 11, 5) if s.img is not None else None; s.do(dust, 530, 394, 40, 7, .6).he('hammer.big_end:side:5', 506, 388, sw=False).foe(SK, 2, 3, 6, 590, 380, 36, -50, .2).foe(AR, 2, 3, 6, 612, 396, 22, -80, .2); d = s.big()
    p.row([a, b, c, d], ['The head goes down.', 'Whoever is in the way comes along.', 'He leans into every turn.', 'Let go: he stops, they fly on.'])
    s = Scene('eyrie', (410, 214, 998, 418)); X, Y = 706, 344
    for i in range(8): s.do(dust, 440 + i * 34, Y + 2 + 8 * math.sin(i * .9), 24 + i * 1.6, i, .4 + i * .03)
    if s.img is not None: furrow(s.img, s.at(X - 278, Y + 6), s.at(X - 12, Y + 4))
    for i in range(5): s.do(dust, 480 + i * 48, Y + 8, 26 + i * 3, i + 20, .3)
    s.up(X - 110, Y - 2, 100, 7, 26, 7, 3)
    for x, g in ((X - 140, .5), (X - 70, .7)): s.he('hammer.big_on:side:4', x, Y, sw=False, gh=g, sh=0)
    if s.img is not None: bite(s.img, s.at(X + 44, Y - 34), 24, 22, 2)
    for kind, x, y, up, tn, f in ((SK, X + 46, Y - 24, 24, -34, 6), (AR, X + 86, Y - 30, 44, -70, 6)): s.foe(kind, 2, 3, f, x, y, up, tn, .1)
    s.foe(SK, 2, 3, 5, X + 50, Y - 8, 6, -20, .1).he('hammer.big_on:side:6', X, Y, sw=False, sh=30).foe(AR, 2, 3, 5, X + 56, Y + 9, 6, -10, .1).foe(SK, 2, 3, 6, X + 92, Y + 2, 20, -46, .1).foe(SK, 2, 3, 6, X + 38, Y + 24, 10, 30, .1).foe(AR, 2, 3, 7, X + 126, Y - 10, 40, -96, .1)
    s.foe(SK, 0, 3, 7, 560, 288, 26, 80).foe(AR, 0, 3, 7, 520, 404, 22, 100).foe(SK, 2, 1, 2, 930, 330).foe(AR, 2, 1, 4, 960, 376).foe(SK, 2, 1, 6, 900, 392)
    p.row([s.big()], ['A crowd ploughed down the whole hall. Into a wall, and they are crushed.'])
PLATE, INFO = {}, {}
class _Dry(Page):
    def save(s, n): pass
_P = Page; Page = _Dry; page(); Page = _P
if '--again' not in sys.argv or not os.path.exists(f'{S}/p/pics.json'):
    keys = [f'{n}={k}' for n, k in want.items()]; jobs = [subprocess.Popen(['npx', 'tsx', 'tools/warrior_moves_big_pics.ts', f'{S}/p{i}'] + keys[i::4], cwd=ROOT) for i in range(4)]
    assert not any(j.wait() for j in jobs); os.makedirs(f'{S}/p', exist_ok=True); allp = {}
    for i in range(4):
        allp.update(json.load(open(f'{S}/p{i}/pics.json')))
        for f in os.listdir(f'{S}/p{i}'):
            if f.endswith('.png'): os.replace(f'{S}/p{i}/{f}', f'{S}/p/{f}')
    json.dump(allp, open(f'{S}/p/pics.json', 'w'))
INFO = json.load(open(f'{S}/p/pics.json'))
if not os.path.exists(f'{S}/fl/plates_pit.png'):
    for n, i in plates().items(): i.save(f'{S}/fl/plates_{n}.png')
PLATE = {n: Image.open(f'{S}/fl/plates_{n}.png').convert('RGB') for n in ('pit', 'eyrie', 'lawn', 'throne')}
page(); print(Image.open(f'{OUT}/page_2.png').size)
