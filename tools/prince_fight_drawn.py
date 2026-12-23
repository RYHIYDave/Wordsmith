# THE PRINCE: HIS FIGHT, DRAWN, as two pages, and his moves as black shapes. Nothing of it is built.
#   (the empty hall as the game draws it, art/floor17-anew b4dc22be with --placesanew=17, at one times and one and a half, in its colours and at the
#   clock's stroke: docs/audit/2026-12-23/prince-fight/hall)
#   npx tsx tools/prince_fight_drawn.ts <dir>/act;  python3 tools/prince_fight_drawn.py <dir> <out dir>
import json, math, random, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
S, OUT = sys.argv[1:3]
A = json.load(open(f'{S}/act/actors.json')); PIC = {n: Image.open(f'{S}/act/{n}.png').convert('RGBA') for n in A}
R0 = 'godot/assets/'
HJ = json.load(open(R0 + 'heroes/warrior.json')); HS = [Image.open(R0 + 'heroes/' + n).convert('RGBA') for n in HJ['sheets']]
DJ, DS = {}, {}
for i in range(12):
    n = 'dancer' + (f'_{i}' if i else ''); DJ[i] = json.load(open(f'{R0}monsters/{n}.json')); DS[i] = [Image.open(R0 + 'monsters/' + x).convert('RGBA') for x in DJ[i]['sheets']]
FN = lambda n, b=True: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans' + ('-Bold' if b else '') + '.ttf', n)
HALL = {k: np.asarray(Image.open(f'docs/audit/2026-12-23/prince-fight/hall/{k}.png').convert('RGB')).astype(np.float32) for k in ('1', '1.5', '1_grey', '1.5_grey')}
EMBER = [(66, 10, 32), (118, 15, 32), (216, 50, 30), (255, 140, 60), (255, 214, 150)]
CYAN = [(10, 40, 60)] * 2 + [(20, 90, 110), (90, 220, 240), (200, 255, 255)]
GOLD = [(92, 42, 48), (152, 86, 24), (208, 143, 34), (244, 200, 68), (255, 244, 190)]
FOG = [(50, 46, 76), (80, 74, 104), (113, 107, 136), (150, 144, 168), (226, 224, 232)]

def nz(x, y, s):
    v = np.sin(np.floor(x) * 12.9898 + np.floor(y) * 78.233 + s * 37.7) * 43758.5453
    return v - np.floor(v)
def sn(x, y, s):
    i, j = np.floor(x), np.floor(y); a, e = x - i, y - j; a = a * a * (3 - 2 * a); e = e * e * (3 - 2 * e)
    return (nz(i, j, s) * (1 - a) + nz(i + 1, j, s) * a) * (1 - e) + (nz(i, j + 1, s) * (1 - a) + nz(i + 1, j + 1, s) * a) * e
# --- his hall, as the plate at one times has it: the five windows of its long wall and what each throws on the floor (0 is the one by the clock), and the hall's own bounds ---
SLABS = {1: (885, 262, 962, 426), 2: (1014, 262, 1092, 426), 3: (1148, 330, 1225, 494), 4: (1282, 398, 1360, 560), 5: (1416, 466, 1494, 606)}
STRIP = [990, 1116, 1240, 1365, 1495]
ROOM = [(396, 415), (640, 285), (720, 262), (845, 205), (845, 135), (972, 72), (1645, 405), (1645, 470), (1515, 530), (1515, 612), (1420, 575), (1068, 748)]
FLOOR = [(410, 420), (640, 372), (730, 262), (972, 186), (1520, 462), (1515, 612), (1420, 575), (1068, 748)]
Z = {'1': 1.0, '1.5': 1.5}
to = lambda z, x, y: ((x - 950) * Z[z] + 950, (y - 462) * Z[z] + 462)
def bounds(z, poly): h, w, _ = HALL[z].shape; m = Image.new('L', (w, h)); ImageDraw.Draw(m).polygon([to(z, *q) for q in poly], fill=1); return np.asarray(m) > 0
IN = {z: bounds(z, ROOM) for z in Z}; ON = {z: bounds(z, FLOOR) for z in Z}
def flare(z, i, sx=1.75, sy=2.15):
    """WINDOW `i` BLAZES: what it throws on the floor grows right across the hall, its own bars and points in it."""
    h, w, _ = HALL[z].shape; x0, y0, x1, y1 = SLABS[i]; g = HALL['1'][y0:y1, x0:x1]; m = Image.fromarray((((g[..., 0] > 188) & (g[..., 1] > 88)) * 255).astype(np.uint8)); k = Z[z]; m = m.resize((round(m.width * sx * k), round(m.height * sy * k)), 0)
    ax, ay = to(z, x0 + 2, y0); o = Image.new('L', (w, h)); o.paste(m, (round(ax), round(ay))); return (np.asarray(o) > 0) & ON[z]

class Panel:
    """One moment. `at`: the point of the plate that stands in the panel's left upper corner. `amb` how light the hall is; `out` the windows that are dark for good; `fl` the windows that blaze, and how hard; `grey` how far the clock has drained it."""
    def __init__(p, W, H, zoom, at, amb=0.86, out=(), fl=None, grey=0.0, seed=1):
        p.W, p.H, p.z, p.R = W, H, zoom, random.Random(seed); x0, y0 = (round(v) for v in at); hh, ww, _ = HALL[zoom].shape
        yy, xx = np.mgrid[0:H, 0:W]; Y, X = np.clip(yy + y0, 0, hh - 1), np.clip(xx + x0, 0, ww - 1); b = HALL[zoom][Y, X].copy(); g = HALL[zoom + '_grey'][Y, X]
        if grey: b = b * (1 - grey) + g * grey * 1.25
        p.lit = np.ones((H, W, 3), np.float32) * amb; on = IN[zoom][Y, X]
        if out:
            u = (X - 950) / Z[zoom] + 950 - 0.14 * ((Y - 462) / Z[zoom] + 462 - 330) + 46 * (sn(X / 17, Y / 9, 21) - 0.5) + 22 * (nz(X / 4, Y / 2, 22) - 0.5); n = np.where(u < 760, 0, 1 + sum((u > s).astype(int) for s in STRIP)); m = np.isin(n, list(out)) & on; low = np.min(g, -1, keepdims=True); d = low * np.array([1.02, 0.84, 1.3]) + np.array([4, 0, 8]); b[m] = (d * 0.92)[m]
        for i, k in (fl or {}).items():
            m = flare(zoom, i)[Y, X]; f = 1 - 0.45 * np.clip((yy - yy[m].min()) / (H * 0.9), 0, 1) if m.any() else 1; b[m] = (b * 0.35 + (np.array([232, 84, 34]) * k * 0.66 * (np.asarray(f)[..., None] if m.any() else 1) + 10 * nz(X / 3, Y / 2, 4)[..., None]))[m]; p.lit[on] += 0.05 * k
        p.bg, p.xx, p.yy = b, xx, yy; p.lay = Image.new('RGBA', (W, H)); p.d = ImageDraw.Draw(p.lay); p.shad = Image.new('L', (W, H), 0); p.gr = grey; p.top = []
    def light(p, x, y, r, k=1.0, col=EMBER, flat=0.5):
        """Light on the floor: torn steps, strongest under it."""
        d = np.sqrt(((p.xx - x) / r) ** 2 + ((p.yy - y) / r / flat) ** 2) + 0.13 * (nz(p.xx / 7, p.yy / 3, 3) - 0.5) + 0.12 * (nz(p.xx / 19, p.yy / 8, 5) - 0.5)
        n = np.clip(np.floor((1.06 - d) * 5.4), 0, 5) / 5 * k; p.lit += n[..., None] * (np.array(col[3], np.float32) / 255 * 1.5 + 0.15); p.bg += (n * 15)[..., None] * np.array(col[2], np.float32) / 255; return p
    def _paste(p, im, x, y):
        t = Image.new('RGBA', (p.W, p.H)); t.paste(im, (int(x), int(y))); p.lay.alpha_composite(t)
    def _shadow(p, im, x, y, foot, sh):
        t = Image.new('L', (p.W, p.H)); t.paste(im.split()[3].point(lambda v: 255 if v > 90 else 0), (int(x), int(y))); a, b = sh; s = np.asarray(t)
        u = (foot - p.yy) / -b; sx = np.round(p.xx - a * u).astype(int); sy = np.round(foot - u).astype(int); ok = (u >= 0) & (sx >= 0) & (sx < p.W) & (sy >= 0) & (sy < p.H)
        r = np.zeros((p.H, p.W), np.uint8); r[ok] = s[sy[ok], sx[ok]]; p.shad = Image.fromarray(np.maximum(np.asarray(p.shad), r))
    def _tone(p, im, grey=None, k=1.0):
        g = p.gr if grey is None else grey
        if g <= 0 and k == 1: return im
        q = np.asarray(im).astype(np.float32).copy(); l = q[..., :3].mean(-1, keepdims=True); q[..., :3] = (q[..., :3] * (1 - g) + l * np.array([0.98, 0.98, 1.04]) * g) * k; return Image.fromarray(np.clip(q, 0, 255).astype(np.uint8))
    def put(p, name, x, y, sh=(-0.5, -0.24), alpha=255, grey=None, k=1.0, light=0.0):
        a = A[name]; im = p._tone(PIC[name], grey, k)
        if sh: p._shadow(im, x - a['ax'], y - a['ay'], y, sh)
        if alpha < 255: im = im.copy(); im.putalpha(im.split()[3].point(lambda v: v * alpha // 255))
        if light: p.light(x, y, 190 * light * (1.4 if p.z == '1.5' else 1), min(1, 0.7 * light))
        p._paste(im, x - a['ax'], y - a['ay']); return {k_: (x + v[0], y + v[1]) for k_, v in a['keys'].items()}
    def _spr(p, J, SH, i, x, y, flip, sh, grey, rot=0, up=0, k=1.0):
        f = J['frames'][i]; q = J['parts'][f[5]]; im = SH[f[0]].crop((f[1], f[2], f[1] + f[3], f[2] + f[4])); ax, ay = round(q['ax'] * 2), round(q['ay'] * 2); z = 1.5 if p.z == '1.5' else 1.0
        if flip: im = im.transpose(Image.FLIP_LEFT_RIGHT); ax = im.width - ax
        if rot: c = im.size; im = im.rotate(rot, Image.NEAREST, expand=True); ax += (im.width - c[0]) // 2; ay += (im.height - c[1]) // 2
        if z != 1: im = im.resize((round(im.width * z), round(im.height * z)), 0); ax, ay = round(ax * z), round(ay * z)
        im = p._tone(im, grey, k)
        if sh: p._shadow(im, x - ax, y - ay, y, sh)
        p._paste(im, x - ax, y - ay - up); return (x - ax, y - ay - up, im.width, im.height)
    def hero(p, i, x, y, flip=False, sh=(-0.5, -0.24), rot=0, up=0):
        p.light(x, y, 58 * (1.5 if p.z == '1.5' else 1), 0.42, CYAN); return p._spr(HJ, HS, i, x, y, flip, sh, 0, rot, up)
    def dancer(p, c, i, x, y, flip=False, sh=(-0.5, -0.24), grey=None, k=1.0): return p._spr(DJ[c], DS[c], i, x, y, flip, sh, grey, 0, 0, k)
    def guest(p, c, i, x, y, flip=False, L=30):
        """A dancer with his blade out: from the hand that reaches furthest, on the way it points."""
        bx = p.dancer(c, i, x, y, flip); f = DJ[c]['frames'][i]; im = DS[c][f[0]].crop((f[1], f[2], f[1] + f[3], f[2] + f[4])); im = im.transpose(Image.FLIP_LEFT_RIGHT) if flip else im; a = np.asarray(im.split()[3]) > 128; z = bx[3] / a.shape[0]; h = a[int(a.shape[0] * 0.18):int(a.shape[0] * 0.55)]; s = -1 if flip else 1; q = np.argwhere(h); q = q[q[:, 1] == (q[:, 1].min() if flip else q[:, 1].max())][0]; hx, hy = bx[0] + q[1] * z, bx[1] + (q[0] + int(a.shape[0] * 0.18)) * z; L *= z
        p.d.line([(hx, hy), (hx + s * L, hy + L * 0.12)], fill=(30, 18, 40, 255), width=6); p.d.line([(hx, hy), (hx + s * L, hy + L * 0.12)], fill=(255, 244, 214, 255), width=3); p.d.line([(hx + s * 3, hy - 5), (hx + s * 3, hy + 6)], fill=(244, 200, 68, 255), width=3); return hx + s * L, hy + L * 0.12
    def aim(p, name, x, y, off=0, **k):
        """A thrust whose point stands at (x, y)."""
        q = A[name]['keys']['tip']; return p.put(name, x - q[0] + off, y - q[1], **k)
    def sweep(p, name, x, y, col=((118, 15, 32), (232, 80, 34), (255, 200, 96), (255, 250, 232)), u0=0.0, k=1.0):
        """THE SHEET HIS OWN BLADE SWEPT: from its root and its point, picture by picture; torn at its old end, white where the blade is now."""
        s = [((a[0] + x, a[1] + y), (b[0] + x, b[1] + y)) for a, b in A[name]['sweep']]; n = len(s) - 1; t = Image.new('RGBA', (p.W, p.H)); d = ImageDraw.Draw(t)
        for i in range(int(n * u0), n):
            u = (i + 1) / n; c = col[min(3, int(u ** 2 * 3.99))]; al = int((60 + 180 * u ** 1.5) * k)
            for j in range(9):
                v0 = j / 9
                if p.R.random() > 0.35 + 0.75 * u + 0.25 * v0: continue
                L = lambda q, v: (q[0][0] + (q[1][0] - q[0][0]) * v, q[0][1] + (q[1][1] - q[0][1]) * v); lo = 0.34 + 0.66 * v0; hi = 0.34 + 0.66 * (v0 + 1 / 9)
                d.polygon([L(s[i], lo), L(s[i], hi), L(s[i + 1], hi), L(s[i + 1], lo)], fill=c + (al,))
        p.lay.alpha_composite(t)
    def sparks(p, x, y, n, r, col=GOLD, way=None, spread=math.pi, flat=0.7):
        for _ in range(n):
            a = (way if way is not None else 0) + (p.R.random() - 0.5) * 2 * spread; d = r * p.R.random() ** 0.7; q = (x + math.cos(a) * d, y + math.sin(a) * d * flat); L = 3 + 10 * p.R.random() * (1 - d / r / 1.3)
            p.d.line([q, (q[0] + math.cos(a) * L, q[1] + math.sin(a) * L * flat)], fill=col[2 + int(p.R.random() * 3)] + (255,), width=p.R.choice([1, 2, 2]))
    def fog(p, x, y, rx, ry, thick=1.0, seed=0, al=235, col=FOG):
        """The grey, in torn rolling heaps, lighter at the top."""
        d = np.sqrt(((p.xx - x) / rx) ** 2 + ((p.yy - y) / ry) ** 2); v = 0.6 * sn(p.xx / 26 + seed, p.yy / 18, seed) + 0.28 * sn(p.xx / 11, p.yy / 8 + seed, seed + 2) + 0.12 * sn(p.xx / 5, p.yy / 4, seed + 4)
        t = np.clip(np.floor(((1.1 - d) * 1.1 * thick + (v - 0.5) * 1.3 - 0.2 * (p.yy - y) / ry) * 4.4), 0, 5).astype(int); a = np.zeros((p.H, p.W, 4), np.uint8)
        for i in range(5): m = t == i + 1; a[m, :3] = col[i]; a[m, 3] = int(al * (0.62 + 0.095 * i))
        p.lay.alpha_composite(Image.fromarray(a))
    def dark(p, poly, k=0.62, soft=0):
        """A shadow of its own shape on the floor (under everybody)."""
        m = Image.new('L', (p.W, p.H)); ImageDraw.Draw(m).polygon(poly, fill=int(255 * k)); p.shad = Image.fromarray(np.maximum(np.asarray(p.shad), np.asarray(m)))
    def edge(p, a, b, col, w=3):
        """A thin torn line of light on the floor."""
        n = int(math.hypot(b[0] - a[0], b[1] - a[1]) / 6)
        for i in range(n):
            if p.R.random() < 0.82: u, v = i / n, (i + 0.95) / n; p.under.line([(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u), (a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v)], fill=col + (255,), width=w)
    @property
    def under(p):
        if not hasattr(p, '_u'): p._ul = Image.new('RGBA', (p.W, p.H)); p._u = ImageDraw.Draw(p._ul)
        return p._u
    def big(p, s, x, y, n=54, col=(255, 226, 150)):
        """A count or a word, over everything."""
        f = FN(n); 
        for dx, dy in ((-3, 0), (3, 0), (0, -3), (0, 3), (2, 2), (-2, 2), (2, -2), (-2, -2), (0, 5)): p.top.append(((x + dx, y + dy), s, f, (26, 8, 24)))
        p.top.append(((x, y), s, f, col))
    def say(p, s, x, y):
        f = FN(20); w = f.getlength(s); p.top.append(('box', (x - w / 2 - 12, y - 17, x + w / 2 + 12, y + 17))); p.top.append(((x, y), s, f, (255, 222, 140)))
    def done(p, dim=1.0):
        s = np.asarray(p.shad).astype(np.float32)[..., None] / 255; b = p.bg * np.clip(p.lit, 0, 3.0) * (1 - 0.58 * s) * dim; top = b.max(-1, keepdims=True); b = b * np.where(top > 190, (190 + 60 * (1 - np.exp(-(top - 190) / 90))) / np.maximum(top, 1), 1)
        o = Image.fromarray(np.clip(b, 0, 255).astype(np.uint8)).convert('RGBA')
        if hasattr(p, '_u'): o.alpha_composite(p._ul)
        o.alpha_composite(p.lay); d = ImageDraw.Draw(o)
        for t in p.top:
            if t[0] == 'box': d.rectangle(t[1], fill=(22, 14, 34), outline=(196, 142, 52), width=2)
            else: d.text(t[0], t[1], font=t[2], fill=t[3], anchor='mm')
        return o.convert('RGB')

OUTALL = (0, 1, 2, 3, 4, 5, 6)
# (where they stand: panel by panel)
PT = {'one': (1005, 385), 'two': (750, 372), 'three': (505, 345), 'three_hero': (2343, 236, 345), 'ring': (800, 270), 'clock': (706, 372), 'clockat': (600, 140), 'c_leap': (290, 285), 'c_toe': (310, 300), 'c_hero0': (520, 300), 'c_hero': (486, 356),
      'c_dan': ((4, 0, 214, 196), (1, 0, 552, 236)), 'c_dan2': ((4, 0, 214, 196), (1, 0, 552, 236)), 'five': (370, 350), 'five1': (640, 250), 'end1': (800, 270), 'mask1.5': (24, 4), 'mask1': (14, 2)}
def P1(at, **k): return Panel(k.pop('W', 590), 400, '1', (at[0], at[1]), **k)
def P2(at, **k): return Panel(k.pop('W', 590), 400, '1.5', (530 + at[0], -130 + at[1]), **k)
def look():
    a = P2((470, 330), seed=1); a.lit *= 1.0; t = PIC['today'].resize((PIC['today'].width * 3 // 2, PIC['today'].height * 3 // 2), 0); q = A['today']; a._shadow(t, 210 - q['ax'] * 1.5, 330 - q['ay'] * 1.5, 330, (-0.5, -0.24)); a._paste(t, 210 - q['ax'] * 1.5, 330 - q['ay'] * 1.5); a.hero(2343, 400, 330); a.say('TODAY', 295, 372)
    b = P2((470, 330), seed=2); b.put('stand', 250, 330, light=0.3); b.hero(2343, 460, 330); b.say('NEW, STANDING', 295, 372)
    c = P2((470, 330), seed=3, amb=0.8); c.put('wheelbig', 285, 322, light=1); c.hero(2343, 540, 340); c.say('NEW, AS HE TURNS', 295, 372)
    d = Image.new('RGB', (590, 400), (204, 198, 188)); dr = ImageDraw.Draw(d)
    for n, x, y, z, s in (('today', 90, 165, 1, 'today'), ('g1', 240, 165, 1, 'new'), ('g5', 420, 165, 1, 'new, from the front'), ('w1', 165, 350, 1, 'turning'), ('three', 500, 345, 1, 'the third step')):
        im = PIC[n]; f = Image.new('RGBA', im.size, (24, 14, 34, 255)); f.putalpha(im.split()[3].point(lambda v: 255 if v > 90 else 0)); d.paste(f, (x - A[n]['ax'], y - A[n]['ay']), f); dr.text((x if n != 'three' else 470, y + 22), s, font=FN(15, False), fill=(60, 50, 70), anchor='mm')
    return ('', 'WHO HE IS', 'The same man, a fifth larger, and one great thing that is his alone: a cloak of embers.', 'Still, it is dark as wine. Turning, it burns, and lights the hall.', 'middling: his new figure stands; the cloak is new in all his moves', [(a, 'Small, dark, thin. Lost between the windows.'), (b, 'Gold mask, black velvet, the cloak behind him.'), (c, 'Every turn fans it: he is the light in the room.'), (d, 'In black, at the size of a phone.')], 'What is new:')
def page1():
    rows = [look()]
    # 1
    a = P1((440, 175), W=1190, seed=4, fl={5: 0.7, 3: 0.95, 1: 1.35})
    a.sweep('one', *PT['one']); a.put('one', *PT['one'], light=0.35, alpha=205); a.sweep('two', *PT['two']); a.put('two', *PT['two'], light=0.6, alpha=235); a.hero(*PT['three_hero'], True); a.sweep('three', *PT['three']); a.put('three', *PT['three'], light=0.9)
    for s, k in (('1', 'one'), ('2', 'two'), ('3', 'three')): a.big(s, PT[k][0] + 66, PT[k][1] - 158, 46)
    b = P2((470, 330), seed=5); b.put('bow2', 330, 340); b.hero(2343, 110, 340, True); b.say('He bows', 90, 40)
    c = P2((470, 330), seed=6); c.put('bow2', 330, 340); c.hero(1300, 176, 330, True); c.sparks(254, 232, 34, 60, CYAN); c.sparks(254, 232, 16, 40); c.say('Now', 90, 40)
    rows.append(('1', 'ONE, TWO, THREE', 'He fights in waltz time. Two steps to come to you, and on the third the whole length of him. His everyday blow.', 'The windows count for you: where the third one blazes, there he lands. Then he must bow.', 'middling: the lunge stands; two cutting steps, the bow and the windows that count are new', [(a, 'One, two, three: a window flares for every step he takes.'), (b, 'After the third he bows. He was brought up that way.'), (c, 'Bend his neck for him.')]))
    # 2
    a = P2((470, 330), seed=7); 
    for c_, i, x, y, f in ((4, 110, 60, 168, 0), (1, 120, 330, 118, 0), (8, 140, 430, 132, 0), (3, 180, 530, 172, 0)): a.dancer(c_, i, x, y, f)
    a.put('offer', 215, 330, light=0.3); a.hero(2343, 455, 335); a.say('“May I have this dance?”', 170, 40)
    b = P2((470, 330), seed=8, fl={3: 0.8})
    for c_, i, x, y, f in ((4, 150, 70, 160, 0), (1, 170, 230, 118, 0), (8, 110, 420, 122, 0), (7, 190, 545, 190, 0)): b.dancer(c_, i, x, y, f)
    b.put('hold', 235, 338, light=1); b.hero(1560, 314, 330, sh=None, up=14); b.put('holdarm', 235, 338, sh=None)
    for c_, i, x, y, f in ((3, 130, 480, 392, 0), (6, 160, 72, 396, 0)): b.dancer(c_, i, x, y, f)
    c = P2((470, 330), seed=9); 
    for c_, i, x, y, f in ((4, 160, 420, 130, 0), (7, 120, 540, 200, 0)): c.dancer(c_, i, x, y, f)
    c.guest(1, 560, 84, 226); c.guest(5, 570, 136, 160); c.put('holdback', 290, 338, light=0.4); c.hero(1378, 394, 334, sh=None, up=12); c.put('holdbackarm', 290, 338, sh=None); e = c.guest(3, 580, 100, 318); c.guest(9, 560, 150, 394); c.sparks(e[0] + 26, 244, 44, 70); c.sparks(e[0] + 30, 260, 26, 60, EMBER)
    d = P2((470, 330), seed=10)
    d.guest(5, 570, 540, 196, True)
    d.put('fling', 190, 336, light=0.7); d.hero(1111, 410, 316, up=26); d.guest(1, 560, 530, 300, True); d.guest(3, 580, 520, 384, True); d.sparks(452, 240, 34, 60, EMBER)
    rows.append(('2', 'MAY I HAVE THIS DANCE?', 'He takes you in his arm and waltzes you round the hall. The dancers close in, blades out. The one you tell a friend about.', 'You push, he turns. Have his back to them when they strike, not yours.', 'large: two figures in one hold, a ring of dancers, and you steer the pair', [(a, 'A hand held out. The dancers leave the walls.'), (b, 'He has you. Round, and round, and they come closer.'), (c, 'You turned him: his own guests run him through.'), (d, 'Let him lead, and it is your back.')]))
    # 3
    a = P1(PT['ring'], seed=11, fl={1: 0.6, 2: 0.6, 3: 0.6}); 
    for n, x, y in (('w4', 300, 150), ('w3', 150, 200), ('w1', 455, 215)): a.put(n, x, y, light=0.7)
    a.hero(26, 300, 246); a.put('w2', 290, 344, light=0.8)
    b = P1(PT['ring'], seed=12); 
    for n, x, y in (('g3', 300, 158), ('torn', 505, 190), ('g1', 112, 200)): b.put(n, x, y)
    b.hero(1885, 300, 252); 
    for n, x, y in (('g4', 130, 340), ('g5', 300, 372), ('g2', 470, 336)): b.put(n, x, y)
    c = P2((470, 330), seed=13); c.put('empty2', 70, 300); c.fog(70, 190, 34, 70, 0.9, 3); c.put('torn2', 420, 330, light=0.6); c.hero(1144, 262, 336); c.sparks(378, 236, 40, 74, CYAN); c.sparks(378, 236, 18, 50); c.put('empty', 120, 400, sh=None); c.fog(170, 330, 26, 50, 0.8, 5)
    d = P1(PT['ring'], seed=14, amb=0.75); d.aim('stabF', 312, 196, light=0.5); d.aim('stabL', 324, 216, light=0.5); d.aim('stab', 276, 226, light=0.5); d.hero(1755, 300, 262); d.aim('stabB', 292, 236, light=0.4); d.fog(330, 300, 60, 44, 1.0, 7); d.sparks(300, 220, 44, 66, EMBER)
    rows.append(('3', 'WHICH ONE IS HE?', 'They whirl round you in one ring of fire and stop. Now there are six of him.', 'His cloak is torn where you struck it. Theirs are whole.', 'middling: his own pictures five times over; the rents in his cloak are new', [(a, 'All of them turn at once.'), (b, 'Six masks, six cloaks. One of them has rents in it.'), (c, 'The right one: the others were only clothes.'), (d, 'The wrong one: grey in your hands, and they all thrust.')]))
    return rows
def hand(p, deg, live=0.0, L=560):
    """THE SHADOW OF THE CLOCK'S HAND over the floor: a long blade with a spade at its end, `deg` round from the clock's foot; `live` how red it burns."""
    x, y = PT['clock'][0] - PT['clockat'][0], PT['clock'][1] - PT['clockat'][1]; a = math.radians(deg); f = lambda u, w: (x + math.cos(a) * u - math.sin(a) * w, y + (math.sin(a) * u + math.cos(a) * w) * 0.5)
    # (a clock's own hand: a long haft, a ring, a point)
    ring = lambda k: [f(L * 0.66 + 62 * k * math.cos(q / 24 * math.tau), 62 * k * math.sin(q / 24 * math.tau)) for q in range(24)]
    im = Image.new('L', (p.W, p.H)); q = ImageDraw.Draw(im); q.polygon([f(-40, -15), f(L * 0.58, -9), f(L * 0.58, 9), f(-40, 15)], fill=255); q.polygon(ring(1), fill=255); q.polygon(ring(0.56), fill=0); q.polygon([f(L * 0.76, -30), f(L, 0), f(L * 0.76, 30)], fill=255); q.polygon([f(-40, 0), f(-66, 17), f(-66, -17)], fill=255)
    m = np.asarray(im) > 0
    if live:
        n = 0.5 * sn(p.xx / 15, p.yy / 8, 5) + 0.5 * nz(p.xx / 3, p.yy / 2, 6); c = np.array([(168, 24, 30), (216, 44, 30), (248, 92, 36), (255, 168, 72)], np.float32)[np.clip((n * 4.6 - 0.4).astype(int), 0, 3)]; p.bg[m] = c[m]; p.lit[m] = 1.0
    else: p.shad = Image.fromarray(np.maximum(np.asarray(p.shad), np.where(m, 236, 0).astype(np.uint8)))
    e = np.asarray(im.filter(ImageFilter.MaxFilter(5 if live else 3))) > 0; e = e & ~m & (nz(p.xx / 5, p.yy / 3, 8) < (0.95 if live else 0.8)); p.under; u = np.asarray(p._ul).copy(); u[e] = (255, 196, 104, 255) if live else (206, 58, 40, 255); p._ul = Image.fromarray(u); p._u = ImageDraw.Draw(p._ul)
    return f
def page2():
    rows = []
    c0 = PT['clockat']
    a = P1(c0, seed=15); a.put('leap', *PT['c_leap'], light=0.8); a.hero(2343, *PT['c_hero0']); 
    for c_, i, x, y in PT['c_dan']: a.dancer(c_, i, x, y)
    b = P1(c0, seed=16, grey=1.0, amb=0.95); hand(b, 34)
    for c_, i, x, y in PT['c_dan']: b.dancer(c_, i, x, y)
    b.put('toe', *PT['c_toe'], grey=0.85); b.hero(1885, *PT['c_hero'])
    c = P1(c0, seed=17, grey=1.0, amb=0.95); hand(c, 12, 0.9)
    for c_, i, x, y in PT['c_dan']: c.dancer(c_, i, x, y)
    c.put('tip', PT['c_toe'][0] + 6, PT['c_toe'][1] + 4, grey=0.35); c.hero(1885, *PT['c_hero'])
    d = P1(c0, seed=18, out=(1,), fl={2: 0.9}); 
    for c_, i, x, y in PT['c_dan2']: d.dancer(c_, i, x, y)
    d.put('hurt', PT['c_toe'][0] - 20, PT['c_toe'][1], light=1); d.sparks(PT['c_toe'][0] + 10, PT['c_toe'][1] - 60, 60, 100, EMBER); d.hero(1144, PT['c_toe'][0] - 104, PT['c_toe'][1] + 22)
    rows.append(('4', 'THE CLOCK STRIKES', 'All colour runs out of the hall and everything stands still. The shadow of its hand sweeps the floor, and cuts whatever moves.', 'He too! Make him lunge just before the stroke: he cannot stay up on one toe.', 'middling: the grey hall stands; the hand’s shadow, his wobble and his fall are new', [(a, 'The hand is nearly up. Give him something to leap at.'), (b, 'It strikes. Stand still: the shadow passes over you.'), (c, 'He never stood still in his life. He tips.'), (d, 'And the clock has him. One window stays dark.')]))
    W3 = 790; dk = (1, 3)
    a = P2(PT['five'], W=W3, seed=19, amb=0.66, out=dk); a.put('give', 270, 338, light=0.6); a.hero(2343, 580, 340); a.fog(318, 150, 26, 34, 0.7, 9, 190); a.say('“No mask? Then wear mine.”', 180, 40)
    for c_, i, x, y in ((4, 0, 700, 170), (1, 0, 610, 140)): a.dancer(c_, i, x, y)
    b = P2(PT['five'], W=W3, seed=20, amb=0.66, out=dk); h = None
    for c_, i, x, y, f in ((4, 60, 560, 176, 1), (1, 640, 680, 226, 0), (8, 230, 400, 150, 0)): b.dancer(c_, i, x, y, f)
    b.put('bare', 130, 336, light=0.4); b.fog(196, 132, 24, 30, 0.7, 9, 190)
    h = b.hero(26, 440, 330); b.light(440, 330, 130, 0.5, GOLD); wear(b, h)
    for c_, i, x, y, f in ((3, 640, 556, 386, 0), (6, 230, 330, 392, 0)): b.dancer(c_, i, x, y, f)
    c = P1(PT['five1'], W=W3, seed=21, amb=0.66, out=dk); c.put('trod', 250, 262, light=0.6); c.fog(276, 130, 60, 40, 0.8, 11, 200)
    c.guest(1, 560, 356, 300, True); c.dancer(4, 160, 330, 206); c.dancer(3, 150, 420, 250); c.dancer(8, 110, 494, 214); c.dancer(7, 170, 512, 286); c.dancer(6, 130, 590, 250); c.dancer(9, 190, 664, 216); c.dancer(2, 120, 690, 284)
    h = c.hero(2392, 128, 292); wear(c, h); c.sparks(268, 206, 50, 80, EMBER)
    rows.append(('5', 'WEAR MINE', 'He takes off his mask, there is nothing behind it, and claps it on your face. It burns for as long as you have it on.', 'With his face on you the dancers follow YOU. Lead them straight through him, then roll it off.', 'middling: the mask on you, the dancers behind you, him without a face', [(a, 'Behind the gold there is only grey.'), (b, 'It burns. But look whom they are dancing with now.'), (c, 'Run past him, and the whole ball runs over its host.')]))
    a = P1(PT['end1'], seed=22, amb=0.42, out=OUTALL); a.put('last', 290, 270, light=1.6); a.hero(1885, 470, 300)
    for c_, i, x, y in ((4, 130, 70, 200), (1, 170, 160, 130), (8, 150, 430, 128)): a.dancer(c_, i, x, y, k=0.6)
    a.say('The last stroke', 110, 40)
    b = P2((470, 330), seed=23, amb=0.42, out=OUTALL); b.light(270, 330, 230, 1.0, GOLD); b.put('crack', 270, 334); b.hero(1885, 470, 340)
    c = P2((470, 330), seed=24, amb=0.4, out=OUTALL); c.light(280, 330, 210, 0.35, FOG); c.put('goes', 270, 340, k=0.9); c.fog(286, 96, 74, 110, 1.15, 12); c.fog(250, 30, 130, 60, 0.9, 14); c.dancer(4, 1160, 74, 210, k=0.6); c.dancer(1, 1160, 500, 190, k=0.6); c.hero(1885, 480, 344)
    d = P2((470, 330), seed=25, amb=0.3, out=OUTALL); d.light(300, 318, 150, 0.5, GOLD); d.put('heap', 300, 318, sh=None, k=0.75); d.put('lies', 300, 318, sh=None, k=0.95); d.dancer(4, 1270, 80, 200, k=0.45); d.dancer(1, 1190, 500, 180, k=0.45); d.dancer(8, 1330, 90, 360, k=0.5); d.hero(1755, 470, 350); d.light(470, 350, 150, 0.5, CYAN)
    rows.append(('', 'MIDNIGHT', 'Twelve. The mask cracks, and there is nobody in it. The grey goes up out of his collar and the hall goes dark.', None, 'middling: his fall stands (the mask, the grey, the empty coat); the dark hall and the guests who drop are new', [(a, 'Every window is out. His cloak is the last light.'), (b, 'The smile splits to the brow.'), (c, 'Nobody. And as he goes, his guests drop too.'), (d, 'The clock has stopped. The only light left is yours.')]))
    return rows
def wear(p, h):
    """His mask on the hero's face."""
    im = PIC['mask']; k = (0.98 if p.z == '1.5' else 0.66); im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS if k < 1 else 0); bb = im.getbbox(); im = im.crop(bb); al = im.split()[3].point(lambda v: 255 if v > 110 else 0); im.putalpha(al)
    x, y, w, hh = h; o = PT['mask1.5' if p.z == '1.5' else 'mask1']; p._paste(im, x + o[0], y + o[1])
INK, RED, TEAL, GR, BG = (28, 22, 40), (168, 24, 66), (18, 104, 120), (92, 88, 104), (236, 235, 240)
def sheet(title, sub, items, name):
    rh = lambda r: 78 + 400 + 34; H = 52 + sum(32 if r[0] == 'bar' else rh(r) for r in items) + 8; o = Image.new('RGB', (2400, H), BG); d = ImageDraw.Draw(o); d.text((8, 26), title, font=FN(28), fill=INK, anchor='lm'); d.text((24 + FN(28).getlength(title), 27), sub, font=FN(18, False), fill=GR, anchor='lm'); y = 52
    for r in items:
        if r[0] == 'bar': d.rectangle([0, y, 2400, y + 31], fill=(27, 24, 40)); d.text((8, y + 16), r[1], font=FN(20), fill=(248, 212, 104), anchor='lm'); d.text((28 + FN(20).getlength(r[1]), y + 16), r[2], font=FN(17, False), fill=(226, 224, 236), anchor='lm'); y += 32; continue
        n, t, line, work, build, pics = r[:6]; t = (n + '  ' if n else '') + t; d.text((8, y + 20), t, font=FN(23), fill=RED, anchor='lm'); d.text((26 + FN(23).getlength(t), y + 20), line, font=FN(19), fill=INK, anchor='lm'); x = 8
        assert 26 + FN(23).getlength(t) + FN(19).getlength(line) < 2392, t
        if work: l = r[6] if len(r) > 6 else 'What you work out:'; d.text((x, y + 54), l, font=FN(18), fill=TEAL, anchor='lm'); x += FN(18).getlength(l) + 8; d.text((x, y + 54), work, font=FN(18, False), fill=INK, anchor='lm'); x += FN(18, False).getlength(work) + 44
        d.text((x, y + 54), 'To build:', font=FN(18), fill=GR, anchor='lm'); d.text((x + FN(18).getlength('To build:') + 8, y + 54), build, font=FN(18, False), fill=GR, anchor='lm'); assert x + 100 + FN(18, False).getlength(build) < 2396, t
        x = 8
        for p, c in pics: im = p if isinstance(p, Image.Image) else p.done(); o.paste(im, (x, y + 74)); assert len(c.split()) <= 12, c; assert FN(17, False).getlength(c) < im.width, c; d.text((x + 2, y + 74 + 400 + 14), c, font=FN(17, False), fill=INK, anchor='lm'); x += im.width + 8
        y += rh(r)
    o.save(f'{OUT}/{name}', optimize=True); print(name, o.size)
def shapes():
    """His moves in one flat black, the hero grey beside him."""
    R = [('1  one, two, three; he bows', ['one', 'two', 'three', 'bow']), ('2  he asks; he has you; he throws you', ['offer', 'hold', 'holdback', 'fling']), ('3  which one', ['w1', 'g1', 'torn', 'stabL']), ('4  the clock: he leaps, he stands on one toe, he tips, it has him', ['leap', 'toe', 'tip', 'hurt']), ('5  he takes it off; he is run over', ['give', 'bare', 'trod']), ('his end', ['last', 'crack', 'goes', 'heap'])]
    o = Image.new('RGB', (1500, 262 * len(R)), (204, 198, 188)); d = ImageDraw.Draw(o)
    for j, (t, ns) in enumerate(R):
        d.text((10, j * 262 + 16), t, font=FN(17), fill=(60, 40, 70), anchor='lm')
        for i, n in enumerate(ns):
            im = PIC[n]; big = n in BIG; 
            if big: im = im.resize((round(im.width / 1.5), round(im.height / 1.5)), 0)
            f = Image.new('RGBA', im.size, (22, 12, 32, 255)); f.putalpha(im.split()[3].point(lambda v: 255 if v > 90 else 0)); k = 1.5 if big else 1; o.paste(f, (int((200 if n != 'stabL' else 130) + i * 370 - A[n]['ax'] / k), int(j * 262 + 224 - A[n]['ay'] / k)), f)
    o.save(f'{OUT}/shapes.png', optimize=True); print('shapes', o.size)
BIG = {'bare', 'heap', 'offer', 'hold', 'holdback', 'fling', 'give', 'crack', 'goes', 'lies'}
if __name__ == '__main__':
    what = sys.argv[3] if len(sys.argv) > 3 else 'all'
    if what in ('all', '1'): sheet('THE PRINCE: HIS FIGHT, DRAWN', 'The masked ball is his fight, and you are asked to dance. Nothing of this is built.  1 of 2.', page1(), 'fight_drawn.png')
    if what in ('all', '2'): r = page2(); sheet('THE PRINCE: HIS FIGHT, DRAWN', '2 of 2.', [('bar', 'THE WINDOWS GO OUT', 'Every time the clock strikes, one window stays dark for good. The hall gets blacker, the beat gets quicker.')] + r[:2] + [('bar', 'THE TWELFTH STROKE', 'The last window goes.')] + r[2:], 'fight_drawn_2.png')
    if what in ('all', 's'): shapes()
