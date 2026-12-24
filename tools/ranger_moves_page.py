# THE RANGER'S PAGE for the owner: what he does; every figure dot for dot on pictures of the game's own new floors.
#   python3 tools/ranger_moves_page.py <scratch with floors/ (f4, f9_hall, f9_great, f11_hall: the `_hall` and `_great` pictures of art/floor4, 9, 11-anew) and mon/ (monsters of art/floor4-anew)>
import json, math, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
S = sys.argv[1]; ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); OUT = os.path.join(ROOT, 'docs/audit/2026-12-24/heroes6/ranger'); os.makedirs(OUT, exist_ok=True)
GROUND, WORD, HEAD, SAID = '#edebf0', '#16142a', '#0e7f94', '#57536b'
F = lambda n, b=False: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if b else ''), n)
want, told = [], {}
def paint():
    parts = [want[i::4] for i in range(4)]
    ps = [subprocess.Popen(['node', '--import', 'tsx', 'tools/ranger_moves_pics.ts', f'{S}/pg{i}'] + w, cwd=ROOT) for i, w in enumerate(parts) if w]
    assert all(p.wait() == 0 for p in ps)
    for i, w in enumerate(parts):
        if w:
            for n, t in enumerate(json.load(open(f'{S}/pg{i}/told.json'))): told[t['w']] = (Image.open(f'{S}/pg{i}/{n:03d}.png').convert('RGBA'), t)
def pic(k):
    if k not in told:
        if k not in want: want.append(k)
        return Image.new('RGBA', (2, 2)), {'ax': 0, 'ay': 0, 'bow': [40, -40], 'tip': [40, -40], 'string': [0, -40]}
    return told[k]
_m = {}
def foe(kind, face, lst, f):
    if kind not in _m:
        d = json.load(open(f'{S}/mon/{kind}.json')); _m[kind] = (d, {tuple(d['at'][i:i + 3]): d['at'][i + 3] for i in range(0, len(d['at']), 4)}, Image.open(f"{S}/mon/{d['sheets'][0]}").convert('RGBA'))
    d, at, sh = _m[kind]; s, x, y, w, h, p = d['frames'][at[(face, lst, f)]]; P = d['parts'][p]; k = P.get('density', 2)
    return sh.crop((x, y, x + w, y + h)), (round(P['ax'] * k), round(P['ay'] * k))
class Scene:
    """A place as the phone shows it; what is put on it stands at a point of the floor; laid down from the back to the front."""
    def __init__(s, bg): s.im = Image.open(f'{S}/floors/{bg}.png').convert('RGB'); s.put = []; s.top = []
    def shade(s, x, y, rx=17, ry=7, k=.45):
        a = np.asarray(s.im).astype(float); H, W = a.shape[:2]; Y, X = np.mgrid[0:H, 0:W]; d = ((X - x) / rx) ** 2 + ((Y - y) / ry) ** 2
        s.im = Image.fromarray((a * np.where(d < 1, 1 - k, 1)[..., None]).astype('uint8')); return s
    def glow(s, x, y, r, k=.5, c=(50, 200, 220)):
        a = np.asarray(s.im).astype(float); H, W = a.shape[:2]; Y, X = np.mgrid[0:H, 0:W]; d = np.hypot(X - x, (Y - y) / .5) / r
        m = (np.ceil(np.clip(1 - d, 0, 1) * 3) / 3 * k * .4)[..., None]; s.im = Image.fromarray(np.clip(a + (np.array(c) * .45 + a * np.array(c) / 230) * m, 0, 255).astype('uint8')); return s
    def lay(s, p, x, y, z): s.put.append((z, len(s.put), p, round(x), round(y)))
    def he(s, k, x, y, up=0, shadow=20):
        p, t = pic(k)
        if shadow: s.shade(x + 2, y + 1, shadow, shadow * .4)
        s.lay(p, x - t['ax'], y - up - t['ay'], y); s.m = [(x + t[n][0], y - up + t[n][1]) for n in ('bow', 'tip', 'string')]; return s
    def foe(s, kind, face, l, f, x, y, up=0, turn=0, lit=0.0, flip=False):
        s.shade(x, y, 15 if not up else 12, 6 if not up else 5); p, ft = foe(kind, face, l, f)
        if turn:
            w = max(p.size) * 2; q = Image.new('RGBA', (w, w)); q.paste(p, (w // 2 - p.width // 2, w // 2 - p.height // 2)); p = q.rotate(turn, Image.NEAREST); b = p.getbbox(); p = p.crop(b); ft = (p.width // 2, p.height)
        if lit: a = np.asarray(p).astype(float); a[..., :3] += (np.array((190, 255, 250)) - a[..., :3]) * lit; p = Image.fromarray(a.astype('uint8'), 'RGBA')
        s.lay(p, x - ft[0], y - up - ft[1], y); return s
    def fx(s, k, x, y, z=9999): p, t = pic('fx:' + k); s.lay(p, x - t['ax'], y - t['ay'], z); return s
    def stones(s, x, y, n, r, seed, big=1.0, up=1.0, cols=('#8d7f86', '#6a5f70', '#4c4458')):
        g = np.random.default_rng(seed); W = 260; im = Image.new('RGBA', (W, W)); d = ImageDraw.Draw(im)
        for i in range(n):
            a = g.uniform(0, 6.283); R = r * g.uniform(.3, 1); X, Y = W / 2 + math.cos(a) * R, W / 2 + math.sin(a) * R * .45 - g.uniform(2, 20) * up; w = g.uniform(2, 5) * big; q = g.uniform(0, 3)
            P = [(X + math.cos(q + j * 1.57 + g.uniform(-.3, .3)) * w * (1.3 if j % 2 else .8), Y + math.sin(q + j * 1.57) * w * .7) for j in range(4)]; d.polygon(P, fill=cols[1]); d.polygon([P[0], P[1], (X, Y)], fill=cols[0]); d.polygon([P[2], P[3], (X, Y)], fill=cols[2])
        s.lay(im, x - W / 2, y - W / 2, y + 1); return s
    def furrow(s, x0, y0, x1, y1, seed=3):
        """The floor broken open along the arrow's way: slabs tipped up on both sides of one ragged crack that widens toward the end, each its own size, their lit side up."""
        g = np.random.default_rng(seed); d = ImageDraw.Draw(s.im); L = x1 - x0; top, low = [], []; u = 0
        while u < L: w = (1.5 + 6.5 * u / L) * g.uniform(.45, 1.25); q = g.uniform(-2, 2); top.append((x0 + u, y0 + q - w * .7)); low.append((x0 + u + g.uniform(-3, 3), y0 + q + w)); u += g.uniform(6, 19)
        d.polygon([(x0 - 14, y0)] + top + [(x1 + 16, y1)] + low[::-1], fill='#1b1730')
        for i, (X, Y) in enumerate(top + low):
            if g.uniform() < .35: continue
            back = i < len(top); k = (.5 + .9 * (X - x0) / L) * g.uniform(.55, 1.2); v = -1 if back else 1; q = g.uniform(-.5, .5); Y += v * g.uniform(0, 4 * k)
            P = [(X + math.cos(q + a) * 7.5 * k * g.uniform(.7, 1.25), Y + math.sin(q + a) * 5 * k * g.uniform(.7, 1.2)) for a in (3.3, 4.5, 5.6, .5, 1.9)]
            d.polygon([(x_, y_ + 2.6 * k) for x_, y_ in P], fill='#4c3e52'); d.polygon(P, fill='#a88a68' if back else '#cdb184')
            if i % 2: d.polygon([P[1], P[2], (X, Y)], fill='#8a7058' if back else '#b3966f')
        return s
    def along(s, x0, x1, y, r, k):
        """The light of what flew by, on the floor under its way, in two flat steps."""
        a = np.asarray(s.im).astype(float); H, W = a.shape[:2]; Y, X = np.mgrid[0:H, 0:W]; d = np.hypot(np.maximum(0, np.maximum(x0 - X, X - x1)), (Y - y) / .5) / (r * (.45 + .55 * np.clip((X - x0) / (x1 - x0), 0, 1)))
        c = np.array((50, 200, 220)); m = ((d < 1) * .5 + (d < .55) * .5)[..., None] * k * .4; s.im = Image.fromarray(np.clip(a + (c * .45 + a * c / 230) * m, 0, 255).astype('uint8')); return s
    def cut(s, x0, y0, w, h, z):
        for _, _, p, x, y in sorted(s.put, key=lambda q: (q[0], q[1])): s.im.paste(p, (x, y), p)
        return s.im.crop((x0, y0, x0 + w, y0 + h)).resize((w * z, h * z), 0)
class Page:
    def __init__(s, title, line): s.im = Image.new('RGB', (2400, 6000), GROUND); s.d = ImageDraw.Draw(s.im); s.d.text((24, 16), title, WORD, F(56, 1)); s.d.text((24 + s.d.textlength(title, F(56, 1)) + 30, 42), line, SAID, F(30)); s.y = 100
    def head(s, a, b): s.d.text((24, s.y + 6), a, HEAD, F(40, 1)); s.d.text((24 + s.d.textlength(a, F(40, 1)) + 26, s.y + 13), b, WORD, F(31)); s.y += 66
    def row(s, pics, gap=12, last=False):
        x, low = 12, 0
        for im, say in pics:
            s.im.paste(im, (x, s.y))
            if say: assert len(say.split()) <= 12, say; s.d.text((x + 6, s.y + im.height + 5), say, WORD, F(29))
            low = max(low, im.height); x += im.width + gap
        s.y += low + (50 if any(p[1] for p in pics) else 12)
    def save(s, n): s.im.crop((0, 0, 2400, s.y + 8)).save(f'{OUT}/{n}', optimize=True)
STONE = ('#c9b48c', '#8a7566', '#4f4356')
def tap(bg, box, move, side, deg, at, target, kind, i, foe2=None):
    a = Scene(bg); a.he(f'{move}:{side}:9', *at); t = target
    a.foe(kind, 2, 0, 3 * i, *t)
    b = Scene(bg); b.glow(at[0] + 40 * math.cos(math.radians(deg)), at[1], 60, .35); b.he(f'{move}:{side}:10', *at); m = b.m[0]
    hit = (t[0] - 4, t[1] - 30); d = math.degrees(math.atan2(m[1] - hit[1], hit[0] - m[0])); d5 = round(d)
    b.foe(kind, 2, 3, 3, t[0] + 6, t[1], up=3, turn=-13, lit=.25); b.fx(f'snap:{d5}:0', *m); b.fx(f'strike:{d5}:1', *hit); b.fx(f'shot:{d5}:{i}', m[0] + (hit[0] - m[0]) * .62, m[1] + (hit[1] - m[1]) * .62)
    return a.cut(*box, 3), b.cut(*box, 3)
def page():
    P = Page('THE RANGER: WHAT HE DOES', 'A light man, and all of him goes into the string.')
    P.head('TAP: THE SHOT', 'three different ones, one after the other')
    A = [tap('f9_hall', (128, 196, 262, 118), 'tap1', 'side', 0, (190, 292), (334, 294), 'skeleton', 0), tap('f9_hall', (250, 216, 262, 118), 'tap2', 'side', 0, (322, 318), (456, 320), 'archer', 1), tap('f9_hall', (150, 280, 262, 118), 'tap3', 'side', 0, (214, 380), (356, 382), 'skeleton', 2)]
    P.row([(A[0][0], 'One: side on, leaning away from it.'), (A[1][0], 'Two: a leap back, the bow laid flat.'), (A[2][0], 'Three: down on one knee.')])
    P.row([(A[0][1], 'It leaves, and he goes after it.'), (A[1][1], 'It throws him back on his heel.'), (A[2][1], 'It lifts him onto his toes.')])
    P.head('HOLD: THE VOLLEY', 'three arrows at the sky, and then the rain')
    G = 'f4'
    a = Scene(G); a.he('hold:side:5', 150, 440)
    b = Scene(G); b.he('hold:side:11', 150, 440)
    c = Scene(G); x, y = 300, 430; c.glow(x, y, 96, .3)
    for i, (k, dx, dy, u, r) in enumerate((('skeleton', -56, -12, 6, 24), ('archer', 6, -30, 10, -30), ('skeleton', 58, -6, 0, 0), ('skeleton', -20, 18, 0, 0), ('archer', 44, 26, 8, 40))): c.foe(k, 2, 3 if not u else 0, 3 if not u else i, x + dx, y + dy, up=u, turn=r, lit=.2 if u else 0)
    g = np.random.default_rng(8)
    for i in range(15):
        X, Y = x + g.uniform(-88, 88), y + g.uniform(-34, 34)
        if i < 8: c.fx(f'shot:{int(g.uniform(-104, -96))}:{i % 3}', X, Y - g.uniform(16, 84), Y)
        else: c.fx(f'shot:{int(g.uniform(-112, -92))}:{i % 3}', X, Y, Y); c.stones(X, Y, 4, 9, i, .6, .5, STONE)
        if i % 3 == 0: c.fx(f'strike:{75 + i}:2', X, Y - 6, Y + 1)
    P.row([(a.cut(66, 344, 262, 132, 3), 'Three out of the quiver.'), (b.cut(66, 344, 262, 132, 3), 'His whole back is drawn like the bow.'), (c.cut(170, 344, 262, 132, 3), 'They come down on everybody there.')])
    P.head('SWIPE: THE ROLL', 'over the shoulder, the bow held clear, and up with an arrow ready')
    r = Scene('f11_hall')
    for f, X in ((0, 76), (1, 186), (3, 306), (5, 424), (8, 550), (12, 690)): r.he(f'roll:side:{f}', X, 405, shadow=19)
    P.row([(r.cut(0, 318, 792, 104, 3), 'Off, over, and up on his feet, already aiming.')])
    P.head('SWIPE AND HOLD: THE POWER DRAW', 'keep your thumb down and aim; three steps, then let go')
    L = []
    for k, say, gl in (('big_in:side:5', 'The bow stamped on the floor.', 0), ('big_1:side:0', 'One: he leans back into the string.', .35), ('big_2:side:0', 'Two: deeper. The arrow fills with light.', .6), ('big_3:side:1', 'Three: a full moon. His arms shake.', 1)):
        s = Scene(G)
        if gl: s.glow(172, 444, 34 + 34 * gl, .35 + gl * .5)
        else: s.stones(166, 446, 5, 12, 4, .5, .4, STONE)
        s.he(k, 150, 444); L.append((s.cut(66, 356, 195, 110, 3), say))
    P.row(L)
    s = Scene(G); x, y = 104, 426; s.along(x + 40, 470, y + 2, 74, .62); s.furrow(x + 74, y + 3, 448, y + 3)
    s.he('big_go:side:1', x, y, shadow=22); bx, by = x + 40, y - 37
    for i, (k, X, Y, u, t, l) in enumerate((('skeleton', 188, y - 30, 24, 62, .1), ('archer', 226, y + 36, 14, -70, .1), ('skeleton', 262, y - 32, 46, -110, .15), ('skeleton', 300, y + 44, 30, 100, .15), ('archer', 338, y - 26, 44, 150, .2), ('skeleton', 384, y + 38, 26, -40, .2), ('archer', 410, y - 24, 22, -34, .3))): s.foe(k, 2, 0, i, X, Y, up=u, turn=t, lit=l); s.fx(f'strike:{[150, -120, 95, -75, 60, -50, 20][i]}:{[3, 3, 3, 2, 2, 2, 1][i]}', X, Y - u - 22, Y + 1)
    s.foe('skeleton', 2, 3, 3, 440, y - 1, up=5, turn=-18, lit=.3); s.foe('archer', 2, 0, 5, 476, y - 58); s.foe('skeleton', 2, 0, 2, 166, y + 74)
    for i, X in enumerate((214, 262, 306, 352, 396, 432)): s.stones(X, y + 3, 6 + i, 22 + i * 3, 20 + i, .8 + i * .16, .8 + i * .2, STONE)
    s.fx(f'lane:0:{446 - bx}:0:1', bx, by, y + 2); s.fx('snap:0:0', bx - 4, by); s.fx('snap:0:1', bx, by - 4)
    P.row([(s.cut(20, 300, 475, 222, 5), 'Let go: through everybody in its way. It throws him back.')])
    P.head('LATER, IN HIS TREE: THE BARRAGE', 'no draw at all: a fan of arrows in his fist')
    s = Scene('f11_hall'); x, y = 120, 420; s.glow(x + 50, y, 90, .5)
    s.he('bar_on:side:3', x, y); m = s.m[0]
    for i, (k, X, Y, u, t) in enumerate((('skeleton', 330, y - 14, 5, -16), ('archer', 392, y + 18, 9, -34), ('skeleton', 452, y - 26, 4, -12), ('skeleton', 520, y + 6, 12, -50), ('archer', 566, y - 30, 0, 0))): s.foe(k, 2, 3 if t else 0, 3, X, Y, up=u, turn=t, lit=.2 if t else 0)
    s.fx('snap:0:0', *m)
    for i, (u, d) in enumerate(((64, 3), (104, -4), (140, 5), (182, -1), (226, -6), (262, 6), (310, 2), (352, -3), (400, 4))):
        a = math.radians(d); s.fx(f'shot:{d}:{i % 3}', m[0] + u * math.cos(a), m[1] - u * math.sin(a), 9000)
    for X, Y, i in ((322, y - 46, 1), (384, y - 14, 2), (444, y - 52, 1), (512, y - 32, 1)): s.fx(f'strike:0:{i}', X, Y)
    P.row([(s.cut(30, 334, 594, 116, 4), 'One arrow after another, faster than you can count.')])
    P.save('page_2.png')
while True:  # (what is wanted is known only once he is painted: the arrows' way from his bow)
    want.clear(); page()
    if not want: break
    paint()
