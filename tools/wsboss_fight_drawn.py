# THE WARPED WORDSMITH: HIS FIGHT, DRAWN, as two pages. Nothing of it is built.
#   godot ... --only=wsbossanew --what=hall --zoom=1 (and 1.5) --shots=<dir>/hall1 (hall1.5);  npx tsx tools/wsboss_fight_drawn.ts <dir>/act;  python3 tools/wsboss_fight_drawn.py <dir> <out dir>
import json, math, random, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
S, OUT = sys.argv[1:3]
A = json.load(open(f'{S}/act/actors.json'))
HERO = 'godot/assets/heroes/'
HJ = json.load(open(HERO + 'warrior.json')); HS = [Image.open(HERO + n).convert('RGBA') for n in HJ['sheets']]
FN = lambda n, b=True: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans' + ('-Bold' if b else '') + '.ttf', n)
W, H = 790, 330
HALL = {z: np.asarray(Image.open(f'{S}/hall{z}/hall.png').convert('RGB')).astype(np.float32) for z in ('1', '1.5')}
MID = {'1': (949, 462), '1.5': (949, 474)}
FIRE = [(76, 12, 26), (156, 34, 18), (230, 92, 20), (255, 168, 52), (255, 238, 180)]
FROST = [(20, 40, 96), (40, 84, 160), (84, 150, 220), (160, 214, 248), (236, 250, 255)]
BOLT = [(80, 40, 10), (166, 108, 20), (240, 180, 30), (255, 232, 80), (255, 255, 210)]
PINK = [(60, 8, 34), (120, 20, 60), (200, 40, 100), (255, 110, 160), (255, 214, 230)]
STONE = [(30, 26, 40), (52, 46, 64), (84, 76, 98), (126, 116, 140), (190, 180, 200)]
def nz(x, y, s):
    v = np.sin(np.floor(x) * 12.9898 + np.floor(y) * 78.233 + s * 37.7) * 43758.5453
    return v - np.floor(v)
def sn(x, y, s):
    i, j = np.floor(x), np.floor(y); a, e = x - i, y - j; a = a * a * (3 - 2 * a); e = e * e * (3 - 2 * e)
    return (nz(i, j, s) * (1 - a) + nz(i + 1, j, s) * a) * (1 - e) + (nz(i, j + 1, s) * (1 - a) + nz(i + 1, j + 1, s) * a) * e
class Panel:
    """One moment. `at`: the hall's middle, in the panel; `beam`: how much is left of the daylight; `amb`: how light the hall is without his fire."""
    def __init__(p, zoom='1.5', at=(395, 190), beam=0.32, amb=0.82, seed=1, tint=(1, 1, 1)):
        p.R = random.Random(seed); p.zoom = zoom; p.at = at; cx, cy = MID[zoom]; x0, y0 = cx - at[0], cy - at[1]
        g = HALL[zoom]; hh, ww, _ = g.shape
        yy, xx = np.mgrid[0:H, 0:W]; b = g[np.clip(yy + y0, 0, hh - 1), np.clip(xx + x0, 0, ww - 1)].copy()
        cy_ = np.clip(b[..., 2] - b[..., 0] - 26, 0, 90) / 90; lum = b.mean(-1, keepdims=True) * (1 - 0.42 * cy_[..., None]); b = b * (1 - (cy_ * (1 - beam))[..., None]) + lum * np.array([0.72, 0.66, 0.84]) * (cy_ * (1 - beam))[..., None]
        p.bg = b; p.lit = np.ones((H, W, 3), np.float32) * amb * np.array(tint, np.float32); p.xx, p.yy = xx, yy; p.lay = Image.new('RGBA', (W, H)); p.d = ImageDraw.Draw(p.lay); p.over = []; p.shad = Image.new('L', (W, H), 0); p.keep = []
    def light(p, x, y, r, k=1.0, col=FIRE, flat=0.5, wall=True):
        """His fire on the hall: torn steps, strongest under it; what stands above the floor's rim (the wall) has it rounder."""
        dx, dy = (p.xx - x) / r, (p.yy - y) / r; d = np.sqrt(dx * dx + (dy / flat) ** 2)
        if wall: d2 = np.sqrt(dx * dx + (dy / 1.05) ** 2) * 0.92; d = np.where(p.yy < y - 26, np.minimum(d, d2 + 0.25), d)
        d = d + 0.13 * (nz(p.xx / 7, p.yy / 3, 3) - 0.5) + 0.12 * (nz(p.xx / 19, p.yy / 8, 5) - 0.5)
        n = np.clip(np.floor((1.06 - d) * 5.4), 0, 5) / 5 * k
        c = np.array(col[3], np.float32) / 255 * 2.2 + 0.25; p.lit += n[..., None] * c; p.bg += (n * 16)[..., None] * np.array(col[2], np.float32) / 255
        return p
    def put(p, name, x, y, shade=1.0, sh=(0.75, -0.34), alpha=255, front=False, clip=None):
        """An actor on his floor point; `sh`: which way his shadow falls (across, down) for each dot he is high."""
        a = A[name]; im = Image.open(f'{S}/act/{name}.png').convert('RGBA')
        if name.startswith('sh'):
            q = np.asarray(im).copy(); yy, xx = np.mgrid[0:q.shape[0], 0:q.shape[1]]; out = ((yy % 7) < 1) & (nz(xx / 9, yy / 7, 9) < 0.7); q[out, 3] = 0; low = np.clip((yy - q.shape[0] * 0.72) / (q.shape[0] * 0.3), 0, 1); q[nz(xx / 3, yy / 4, 8) < 0.8 * low * low, 3] = 0; q[..., 3] = (q[..., 3] * 0.82).astype(np.uint8); im = Image.fromarray(q)
        elif sh: p._shadow(im, x - a['ax'], y - a['ay'], y, sh)
        if alpha < 255: im.putalpha(im.split()[3].point(lambda v: v * alpha // 255))
        if clip: m = Image.new('L', im.size, 0); ImageDraw.Draw(m).rectangle([clip[0] - x + a['ax'], clip[1] - y + a['ay'], clip[2] - x + a['ax'], clip[3] - y + a['ay']], fill=255); im.putalpha(Image.composite(im.split()[3], Image.new('L', im.size, 0), m))
        p.lay.alpha_composite(im, (0, 0)) if False else p._paste(im, x - a['ax'], y - a['ay'])
        return {k: (x + v[0], y + v[1]) for k, v in a['keys'].items()}
    def _paste(p, im, x, y):
        t = Image.new('RGBA', (W, H)); t.paste(im, (int(x), int(y))); p.lay.alpha_composite(t)
    def _shadow(p, im, x, y, foot, sh):
        m = im.split()[3].point(lambda v: 255 if v > 90 else 0); w, h = m.size; f = foot - y
        t = Image.new('L', (W, H)); t.paste(m, (int(x), int(y)))
        # (each dot `u` high lies at (sh0*u, sh1*u) from under it)
        a, b = sh; q = t.transform((W, H), Image.AFFINE, (1, -a / (b if abs(b) > 0.02 else 0.02) * -1 * -1, 0, 0, 1, 0)) if False else None
        s = np.asarray(t); yy, xx = np.mgrid[0:H, 0:W]; u = (foot - yy) / (-b if abs(b) > 0.02 else 0.02); sx = np.round(xx - a * u).astype(int); sy = np.round(foot - u).astype(int); ok = (u >= 0) & (sx >= 0) & (sx < W) & (sy >= 0) & (sy < H)
        r = np.zeros((H, W), np.uint8); r[ok] = s[sy[ok], sx[ok]]; p.shad = Image.fromarray(np.maximum(np.asarray(p.shad), r))
    def hero(p, i, x, y, flip=False, sh=(0.75, -0.34)):
        f = HJ['frames'][i]; q = HJ['parts'][f[5]]; im = HS[f[0]].crop((f[1], f[2], f[1] + f[3], f[2] + f[4])); ax, ay = round(q['ax'] * 2), round(q['ay'] * 2); k = 1.5 if p.zoom == '1.5' else 1.0
        if flip: im = im.transpose(Image.FLIP_LEFT_RIGHT); ax = im.width - ax
        if k != 1: im = im.resize((round(im.width * k), round(im.height * k)), 0); ax, ay = round(ax * k), round(ay * k)
        if sh: p._shadow(im, x - ax, y - ay, y, sh)
        p._paste(im, x - ax, y - ay); p.light(x, y, 46 * k, 0.35, [(10, 40, 60)] * 2 + [(20, 90, 110), (90, 220, 240), (200, 255, 255)], wall=False); return p
    # --- what flies and lies about ---
    def sparks(p, x, y, n, r, col=FIRE, up=1.0, way=None, spread=math.pi):
        for _ in range(n):
            a = (way if way is not None else -math.pi / 2) + (p.R.random() - 0.5) * 2 * spread; d = r * p.R.random() ** 0.7; q = (x + math.cos(a) * d, y + math.sin(a) * d * up); L = 2 + 9 * p.R.random() * (1 - d / r / 1.3); c = col[2 + int(p.R.random() * 3)]
            p.d.line([q, (q[0] + math.cos(a) * L, q[1] + math.sin(a) * L)], fill=c + (255,), width=p.R.choice([1, 2, 2]))
    def slag(p, x, y, r, hot, seed=0):
        """Slag on the floor: plain spilt metal, no letter; `hot` 1 white, 0 gone dark."""
        R = random.Random(seed * 7 + int(x)); n = 12; o = [R.uniform(0.62, 1.18) for _ in range(n)]
        P = lambda k: [(x + math.cos(i / n * math.tau) * r * o[i] * k, y + math.sin(i / n * math.tau) * r * 0.46 * o[i] * k) for i in range(n)]
        t = max(0, min(4, int(hot * 4.99))); cold = [(16, 12, 22), (30, 24, 38), (46, 38, 54)]
        p.d.polygon([(a, b + 3) for a, b in P(1.05)], fill=(8, 6, 12, 255)); p.d.polygon(P(1), fill=(FIRE[max(0, t - 2)] if hot > 0.12 else cold[0]) + (255,)); p.d.polygon(P(0.8), fill=(FIRE[max(0, t - 1)] if hot > 0.12 else cold[1]) + (255,))
        p.d.polygon([(a - r * 0.1, b - r * 0.05) for a, b in P(0.5)], fill=(FIRE[t] if hot > 0.12 else cold[2]) + (255,))
        if hot > 0.3: p.light(x, y, r * 2.3, 0.45 * hot, wall=False)
    def crack(p, x, y, way, L, col=FIRE, w=3, hot=0.9, seed=0):
        R = random.Random(seed + int(x)); q = [(x, y)]; a = way
        for _ in range(int(L / 13)): a = way + R.uniform(-0.75, 0.75); q.append((q[-1][0] + math.cos(a) * 13, q[-1][1] + math.sin(a) * 13 * 0.55))
        p.d.line(q, fill=(8, 5, 12, 255), width=w + 4); p.d.line(q, fill=col[2] + (255,), width=w); p.d.line(q[:max(2, int(len(q) * hot))], fill=col[4] + (255,), width=max(1, w - 2))
        for k in range(2, len(q) - 1, 3): b = way + R.choice([-1, 1]) * R.uniform(0.7, 1.2); p.d.line([q[k], (q[k][0] + math.cos(b) * 17, q[k][1] + math.sin(b) * 10)], fill=col[1] + (255,), width=2)
    def flags(p, x, y, r, n=22, h=16, arc=(0, math.tau)):
        """The flags thrown up in a ring where his shock runs."""
        for i in sorted(range(n), key=lambda i: math.sin(arc[0] + (arc[1] - arc[0]) * i / n)):
            a = arc[0] + (arc[1] - arc[0]) * i / n; da = (arc[1] - arc[0]) / n * 0.44; u = h * p.R.uniform(0.3, 1.1); t = p.R.uniform(-6, 6); e = lambda b, k, up: (x + math.cos(b) * r * k, y + math.sin(b) * r * 0.5 * k - up)
            base = [e(a - da, 0.88, 0), e(a - da, 1.1, 0), e(a + da, 1.1, 0), e(a + da, 0.88, 0)]; top = [e(a - da, 0.88, u + t), e(a - da, 1.1, u * 0.5 + t), e(a + da, 1.1, u * 0.5 - t), e(a + da, 0.88, u - t)]
            p.d.polygon(base, fill=(6, 3, 10, 255)); p.d.line([base[2], base[3]], fill=FIRE[2] + (255,), width=2)
            for j in range(4): q, w = top[j], top[(j + 1) % 4]; p.d.polygon([q, w, (w[0], w[1] + 6), (q[0], q[1] + 6)], fill=STONE[0] + (255,))
            p.d.polygon(top, fill=STONE[p.R.choice([1, 2, 2])] + (255,)); p.d.line([top[0], top[3]], fill=STONE[3] + (255,), width=1)
    def ice(p, x, y, way, L, n=34, fan=0.42, tall=52):
        for i in sorted(range(n), key=lambda i: math.sin(way + ((i * 0.618) % 1 - 0.5) * 2 * fan)):
            u = 0.12 + 0.88 * ((i * 0.377) % 1); a = way + ((i * 0.618) % 1 - 0.5) * 2 * fan; q = (x + math.cos(a) * L * u, y + math.sin(a) * L * 0.5 * u); h = tall * (0.45 + 0.6 * p.R.random()) * (1.15 - 0.4 * abs(u - 0.6)); w = 5 + 5 * p.R.random(); t = (q[0] + 7 * math.cos(a) + p.R.uniform(-5, 5), q[1] - h)
            p.d.polygon([(q[0] - w, q[1]), t, (q[0], q[1] + 4)], fill=FROST[3] + (255,)); p.d.polygon([(q[0], q[1] + 4), t, (q[0] + w, q[1])], fill=FROST[1] + (255,)); p.d.line([(q[0] - w * 0.4, q[1]), t], fill=FROST[4] + (255,), width=1)
        p.light(x + math.cos(way) * L * 0.55, y + math.sin(way) * L * 0.27, L * 0.8, 0.6, FROST, wall=False)
    def bolt(p, x, y, x2, y2, w=3, seed=0, col=BOLT):
        R = random.Random(seed); n = 9; q = [(x + (x2 - x) * i / n + (R.uniform(-15, 15) if 0 < i < n else 0), y + (y2 - y) * i / n + (R.uniform(-8, 8) if 0 < i < n else 0)) for i in range(n + 1)]
        p.d.line(q, fill=col[2] + (255,), width=w + 3); p.d.line(q, fill=col[4] + (255,), width=w); k = q[n // 2]; p.d.line([k, (k[0] + R.uniform(-34, 34), k[1] + R.uniform(8, 30))], fill=col[3] + (255,), width=2)
    def fire(p, x, y, h, w, seed=0, lean=0.0):
        R = random.Random(seed)
        for k, c in ((1, 1), (0.74, 2), (0.5, 3), (0.28, 4)):
            pts = []
            for s in (-1, 1):
                side = [(x + s * w * b * k + lean * h * u + 2.4 * math.sin(u * 7 + seed), y - h * u * (0.35 + 0.65 * k)) for u, b in ((0, 0.6), (0.25, 1), (0.55, 0.62), (0.8, 0.28), (1, 0))]; pts += side if s < 0 else side[::-1]
            p.d.polygon(pts, fill=FIRE[c] + (255,))
    def chain(p, a, b, sag=0, hot=0):
        n = max(4, int(math.hypot(b[0] - a[0], b[1] - a[1]) / 9)); an = math.degrees(math.atan2(b[1] - a[1], b[0] - a[0]))
        for i in range(n + 1):
            u = i / n; x, y = a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + sag * 4 * u * (1 - u); c = (100, 128, 168) if i % 2 else (212, 232, 250); r = 5.5 if i % 2 else 3; ca, sa = math.cos(math.radians(an)), math.sin(math.radians(an)); el = [(x + ca * 6.5 * math.cos(t) - sa * r * math.sin(t), y + sa * 6.5 * math.cos(t) + ca * r * math.sin(t)) for t in [j * math.tau / 10 for j in range(11)]]
            p.d.line([(q[0], q[1] + 1) for q in el], fill=(6, 6, 14, 255), width=5); p.d.line(el, fill=c + (255,), width=2)
    def smear(p, c, r0, r1, a0, a1, col=FIRE, sq=1.0, k=1.0):
        """The way his hammer (or a tusk) went: a torn crescent, brightest where it is now."""
        n = 46
        t = Image.new('RGBA', (W, H)); d = ImageDraw.Draw(t)
        for j, (f, cc, al) in enumerate(((1, 1, 120), (0.72, 2, 170), (0.42, 3, 215), (0.18, 4, 245))):
            o, i_ = [], []
            for i in range(n + 1):
                u = i / n; a = math.radians(a0 + (a1 - a0) * u); w = (r1 - r0) * u ** 1.3 * f * (0.86 + 0.28 * p.R.random()); m = (r0 + r1) / 2 + (r1 - r0) * 0.18 * (1 - f); o.append((c[0] + math.cos(a) * (m + w / 2), c[1] + math.sin(a) * (m + w / 2) * sq)); i_.append((c[0] + math.cos(a) * (m - w / 2), c[1] + math.sin(a) * (m - w / 2) * sq))
            d.polygon(o + i_[::-1], fill=col[cc] + (int(al * k),))
        p.lay.alpha_composite(t)
    def steam(p, x, y, rx, ry, thick=1.0, seed=0, col=((58, 58, 84), (96, 98, 128), (146, 150, 178), (204, 208, 224)), glow=None):
        """Steam in torn heaps, four tones and nothing smooth; `glow` = (x, y, r): what burns inside it."""
        d = np.sqrt(((p.xx - x) / rx) ** 2 + ((p.yy - y) / ry) ** 2); v = 0.6 * sn(p.xx / 46 + seed, p.yy / 26, seed) + 0.28 * sn(p.xx / 19, p.yy / 11 + seed, seed + 2) + 0.12 * sn(p.xx / 8, p.yy / 5, seed + 4)
        f = (1.12 - d) * 1.1 * thick + (v - 0.5) * 1.15; t = np.clip(np.floor(f * 4.2), 0, 4).astype(int); a = np.zeros((H, W, 4), np.uint8); cs = [np.array(c, np.float32) for c in col]
        g = 0
        if glow is not None: gd = np.sqrt((p.xx - glow[0]) ** 2 + ((p.yy - glow[1]) * 1.1) ** 2) / glow[2] + 1.0 * (v - 0.5); g = np.clip(np.floor((1.05 - gd) * 5), 0, 4).astype(int)
        for i in range(4):
            m = t == i + 1; c = np.repeat((cs[i])[None], m.sum(), 0)
            if glow is not None: gm = g[m]; fc = np.array([(0, 0, 0)] + list(FIRE[1:]), np.float32)[gm]; kk = np.array([0, 0.5, 0.62, 0.74, 0.86], np.float32)[gm][:, None]; c = c * (1 - kk) + fc * kk
            a[m, :3] = c; a[m, 3] = (190, 224, 242, 250)[i]
        p.lay.alpha_composite(Image.fromarray(a))
    def shaft(p, x, y, w0, w1, h, col, al=90):
        """Light thrown up out of a crack."""
        t = Image.new('RGBA', (W, H)); d = ImageDraw.Draw(t)
        for k, q in ((1, 0.4), (0.66, 0.7), (0.34, 1)): d.polygon([(x - w0 * k, y), (x - w1 * k, y - h), (x + w1 * k, y - h), (x + w0 * k, y)], fill=col + (int(al * q),))
        p.lay.alpha_composite(t)
    def word(p, w, x, y): p.put('w_' + w, x, y, sh=None); p.light(x, y, 40, 0.3, {'flame': FIRE, 'frost': FROST, 'lightning': BOLT, 'poison': [(20, 42, 8), (44, 84, 16), (110, 170, 30), (170, 226, 60), (240, 255, 190)]}[w], wall=False)
    def done(p, dim=1.0):
        s = np.asarray(p.shad).astype(np.float32)[..., None] / 255; b = p.bg * np.clip(p.lit, 0, 3.0) * (1 - 0.58 * s) * dim; b = np.where(b > 120, 120 + 118 * (1 - np.exp(-(b - 120) / 150)), b)
        o = Image.fromarray(np.clip(b, 0, 255).astype(np.uint8)).convert('RGBA'); o.alpha_composite(p.lay); return o.convert('RGB')

L = (0.8, -0.3)      # a shadow thrown to the right (the fire to his left), and to the left
LL = (-0.8, -0.3)
def act1():
    rows = []
    # 1
    a = Panel(at=(330, 178), seed=1); a.light(250, 236, 210, 0.8); k = a.put('tusk1', 330, 250, sh=L); a.hero(2343, 520, 262, sh=L)
    b = Panel(at=(330, 178), seed=2); b.light(240, 236, 220, 0.85); b.put('tusk2', 330, 250, sh=L); b.smear((395, 190), 78, 112, 88, -42, PINK, 0.95, 0.8); b.sparks(462, 236, 26, 46, FIRE, 0.7); b.hero(1111, 556, 236, True, sh=L)
    c = Panel(at=(440, 178), seed=3); c.light(520, 236, 210, 0.8); c.put('tusk3', 470, 246, sh=LL); c.hero(1210, 330, 272, True, sh=LL)
    rows.append(('1', 'THE TUSKS', 'The boar hooks with its head, left or right. His everyday blow.', 'One tusk is broken off short: stand on that side.', 'small: the beast can do it; a second hook, to the other side', [(a, 'The head goes down on the side it will strike.'), (b, 'Up, and the whole beast behind it.'), (c, 'To the side of the broken tusk it does not reach him.')]))
    # 2
    a = Panel(at=(440, 178), seed=4); a.light(220, 238, 200, 0.85)
    for y0 in (236, 284): a.crack(420, y0, 0.03, 330, w=4, seed=int(y0), hot=0.5)
    a.put('charge1', 270, 262, sh=L); a.hero(1386, 640, 268, True, sh=L)
    b = Panel('1', at=(395, 176), seed=5); b.light(480, 214, 190, 0.8)
    for i in range(13): x = 60 + i * 29; b.slag(x, 214 + (i * 37 % 44) - 14, 7 + (i * 5 % 6), 0.25 + 0.75 * i / 13, i)
    for i in range(6): b.fire(300 + i * 27, 222 + (i * 13 % 20), 15 + 3 * i, 5, i, -0.4)
    b.put('charge2', 520, 224, sh=LL); b.sparks(440, 140, 60, 130, FIRE, 0.8, math.pi, 0.5); b.hero(1100, 566, 268, sh=LL)
    c = Panel(at=(300, 178), seed=6, amb=0.62); c.light(310, 236, 130, 0.45)
    c.slag(170, 268, 20, 0.2, 1); c.slag(560, 282, 16, 0.1, 2)
    c.put('blow', 400, 250, sh=L); c.sparks(310, 130, 12, 34); c.hero(1166, 560, 268, True, sh=L); c.hero
    rows.append(('2', 'THE CHARGE', 'Right through the hall, coals and slag raining out of the fire basket.', 'Every charge shakes the fire down. No fire, no words: make him run.', 'middling: the charge stands; the basket, the slag trail, his stoking are new', [(a, 'Two furrows start to glow where it will run.'), (b, 'Where it went the floor burns for a while.'), (c, 'The basket is low: he has to turn round and stoke it.')]))
    # 3
    a = Panel(at=(420, 178), seed=7, amb=0.7); a.light(270, 210, 230, 0.95, FROST); a.put('draw1', 350, 250, sh=L); a.hero(2343, 610, 264, sh=L)
    b = Panel(at=(420, 178), seed=8, amb=0.7); b.light(330, 150, 230, 0.8, FROST); b.light(270, 236, 120, 0.5); b.put('draw2', 350, 250, sh=L); b.sparks(255, 92, 26, 50, FROST); b.hero(1914, 640, 268, sh=L)
    c = Panel(at=(300, 178), seed=9, amb=0.7); c.light(170, 236, 130, 0.5); c.ice(470, 240, 0.12, 270, 44, 0.42, 64); c.put('draw3', 270, 250, sh=L); c.sparks(452, 176, 20, 40, FROST); c.hero(1100, 400, 318, sh=L)
    rows.append(('3', 'HE DRAWS A WORD', 'Fire, frost, lightning or poison, out of the basket; what he strikes with it, it is.', 'Watch the fire, not him: its colour is what comes next.', 'middling: his four words stand; the coloured basket and four strikes from the saddle are new', [(a, 'The fire turns blue before he reaches for it.'), (b, 'Out with it, over his head.'), (c, 'Frost: a field of ice before him. The other three each their own.')]))
    # the fall
    a = Panel(at=(330, 178), seed=10); a.light(520, 230, 200, 0.7); a.put('fall1', 300, 254, sh=LL); a.sparks(180, 220, 40, 90); a.fire(150, 262, 40, 12, 3); a.fire(196, 274, 28, 9, 4)
    for i in range(5): a.slag(96 + i * 34, 282 - (i * 17 % 26), 10, 0.9 - i * 0.12, i)
    b = Panel(at=(330, 178), seed=11, amb=0.62); b.light(190, 262, 170, 0.6); b.put('fall2', 330, 254, sh=L)
    for i in range(5): b.slag(110 + i * 30, 286 - (i * 17 % 26), 10, 0.5 - i * 0.05, i)
    b.fire(140, 274, 30, 10, 5)
    c = Panel(at=(420, 178), seed=12, amb=0.62); c.light(410, 246, 230, 0.9); c.put('anvil', 170, 262, sh=LL); k = c.put('drag', 400, 262, sh=L); c.chain((236, 226), k['handR'], 14); c.sparks(214, 262, 26, 44, FIRE, 0.4, math.pi, 0.5); c.hero(1386, 660, 268, True, sh=L)
    rows.append(('', 'THE BOAR FALLS', 'He is flung from the saddle, and gets up a different man.', None, 'middling: the fall and the hand on its head stand; the anvil on its chain, and he half as tall again, are new', [(a, 'It drops in full run. The forge spills over the hall and stays there.'), (b, 'First his hand on its head.'), (c, 'He tears the anvil off its back by the chain. The heat makes him swell.')]))
    return rows
def act2():
    rows = []
    a = Panel(at=(420, 186), beam=0.3, amb=0.6, seed=13); a.light(250, 236, 230, 0.8); a.put('ham1', 330, 288, sh=L); a.hero(2343, 520, 284, sh=L)
    b = Panel(at=(420, 186), beam=0.3, amb=0.6, seed=14); b.light(520, 262, 230, 1.0); b.flags(520, 262, 74, 20, 20); b.smear((330, 210), 150, 196, -150, 18, FIRE, 0.9, 0.75); b.put('ham2', 330, 284, sh=L); b.sparks(520, 256, 60, 100, FIRE, 0.8)
    b.hero(1100, 640, 300, True, sh=L)
    c = Panel(at=(420, 186), beam=0.3, amb=0.6, seed=15); c.light(500, 236, 230, 0.9); c.smear((340, 196), 128, 178, 150, 8, FIRE, 0.34, 0.8); c.put('ham3', 330, 288, sh=LL); c.hero(1210, 246, 296, True, sh=LL)
    rows.append(('4', 'THE HAMMER', 'Over the head, or flat round him. His everyday blow on foot.', 'It swings from the iron arm: get in under the bare one.', 'middling: new body moves, his own; one hammer, two blows', [(a, 'Up on his toes, the whole back in it.'), (b, 'Down: the flags jump where it lands.'), (c, 'Or round him. Close on his bare side it goes over the hero.')]))
    a = Panel(at=(420, 186), beam=0.3, amb=0.6, seed=16); a.light(400, 250, 230, 0.8); a.put('meld1', 290, 288, sh=L); a.put('anvil2w', 436, 290, sh=L); a.hero(2343, 612, 272, sh=L)
    b = Panel(at=(420, 186), beam=0.3, amb=0.6, seed=17); b.light(470, 262, 270, 1.05); b.put('meld2', 318, 294, sh=LL); b.put('anvilsoft', 470, 290, sh=L); b.sparks(470, 232, 34, 66); b.hero(1210, 580, 296, True, sh=L)
    c = Panel(at=(420, 186), beam=0.3, amb=0.7, seed=18); c.light(450, 250, 330, 1.4); c.put('anvil', 450, 290, sh=None); c.put('hurt', 250, 284, sh=LL)
    for i in range(9): c.fire(450 + (i - 4) * 15, 246 + abs(i - 4) * 3, 108 - abs(i - 4) * 17, 15, i, (i - 4) * 0.12)
    c.sparks(450, 200, 110, 190, FIRE, 0.8); c.hero(1100, 606, 304, True, sh=L)
    d = Panel('1', at=(395, 170), beam=0.3, amb=0.6, seed=19); d.light(395, 190, 330, 0.7, FROST)
    for i, (x, y, w) in enumerate(((150, 176, 0.5), (640, 180, 2.7), (250, 240, 1.1), (560, 262, 2.2), (395, 108, 1.57))): d.ice(x, y, w, 92, 15, 0.55, 40)
    for i, (x, y) in enumerate(((210, 150), (330, 236), (478, 224), (598, 156))): d.bolt(x + 24, 0, x, y, 3, i); d.light(x, y, 60, 0.7, BOLT, wall=False)
    d.put('meld1', 395, 214, sh=L) if False else None
    d.hero(1056, 446, 262, sh=L)
    rows.append(('5', 'HE MELDS', 'Two words on the anvil and three strokes: clang, clang, CLANG. Then the whole hall is that meld.', 'Between the second and the third stroke it is soft: hit the ANVIL and it goes up in his face.', 'large: ten melds stand today; the anvil, the three strokes and the backfire are new', [(a, 'Two words. You see which.'), (b, 'Second stroke: white and soft. Now, on the anvil!'), (c, 'In time: it goes up in his face, and he reels.'), (d, 'Too late: frost and storm, everywhere, for a while.')]))
    a = Panel(at=(420, 186), beam=0.3, amb=0.6, seed=20); a.light(430, 256, 220, 0.8); a.put('quench1', 302, 270, sh=LL); a.put('trough', 437, 304, sh=L); a.steam(436, 208, 74, 74, 0.72, 3, glow=(430, 262, 60)); a.hero(2343, 660, 272, sh=L)
    b = Panel('1', at=(395, 170), beam=0.3, amb=0.55, seed=21); b.light(330, 160, 160, 0.5); b.hero(1056, 660, 216, sh=L); b.steam(330, 186, 310, 118, 1.25, 7, glow=(306, 116, 74)); b.sparks(306, 116, 8, 30)
    c = Panel(at=(420, 186), beam=0.3, amb=0.55, seed=22); c.light(300, 130, 190, 0.7); c.steam(200, 190, 280, 150, 1.0, 11, glow=(180, 70, 120)); k = c.put('ham1', 330, 288, sh=L); c.steam(300, 300, 190, 52, 1.0, 5); c.hero(1100, 560, 296, True, sh=L)
    rows.append(('6', 'HE QUENCHES', "The white hammer into the boar's trough: steam rolls over the whole floor.", 'All you see is the glow of the hammer. Where it goes up, there it comes down.', 'middling: the steam, the glow in it, the trough that lies where the boar fell', [(a, 'Hiss. He is in it to the elbows.'), (b, 'A wall of steam, and one red glow walking in it.'), (c, 'The glow goes up. Out of the way, and at him.')]))
    return rows
def act2b():
    a = Panel(at=(420, 186), beam=0.3, amb=0.62, seed=23); a.light(400, 250, 260, 0.7); k = a.put('whirl', 400, 292, sh=L); a.smear((k['handR'][0], k['handR'][1] - 4), 214, 236, 190, 382, STONE, 0.26, 0.6); q = (k['handR'][0] + 208, k['handR'][1] + 34); a.chain(k['handR'], (q[0] - 14, q[1]), 0); a.put('anvilfly', q[0] + 14, q[1] + 50, sh=None); a.hero(2343, 200, 288, True, sh=LL)
    b = Panel('1', at=(395, 170), beam=0.3, amb=0.62, seed=24); b.light(190, 210, 190, 0.8); k = b.put('throw', 130, 236, sh=L); b.crack(230, 244, 0.0, 400, w=3, seed=4); b.chain(k['handR'], (654, 214), -5); b.put('anvilmid', 676, 246, sh=L); b.flags(680, 244, 34, 12, 14); b.sparks(676, 240, 34, 60, FIRE, 0.6); b.hero(1056, 420, 288, sh=L)
    c = Panel('1', at=(395, 170), beam=0.3, amb=0.62, seed=25); c.light(190, 210, 190, 0.8); c.crack(230, 244, 0.0, 400, w=3, seed=4, hot=0.3); k = c.put('haul', 140, 236, sh=L); c.chain(k['handR'], (470, 222), 0); c.put('anvilmid', 494, 250, sh=L); c.sparks(516, 244, 40, 80, FIRE, 0.4, 0, 0.35); c.hero(1210, 226, 254, True, sh=L)
    return [('7', 'THE ANVIL ON ITS CHAIN', 'He swings it round his head, throws it the length of the hall, and hauls it back.', 'It comes back the way it went. While it is out his hands are full: go in beside the chain.', 'large: the chain and the anvil that flies, drags and tears the floor', [(a, 'Round and round: the circle is as wide as the chain is long.'), (b, 'Out. It ploughs a furrow through the flags.'), (c, 'He leans back and hauls. Off the furrow, and at him.')])]
def act3():
    rows = []; kw = dict(beam=0.0, amb=0.5, tint=(1.0, 0.86, 0.96))
    def floor(p, seed=0, k=1.0):
        R = random.Random(seed); z = 1.5 if p.zoom == '1.5' else 1
        for i in range(9): a = i * 0.7 + 0.2; p.crack(p.at[0] + math.cos(a) * 60 * z, p.at[1] + math.sin(a) * 30 * z, a, R.uniform(90, 200) * z, w=2, seed=i, hot=0.4 * k)
    a = Panel(at=(395, 186), seed=26, **kw); floor(a); a.light(395, 262, 250, 0.7, PINK); a.put('shUp', 420, 270); a.put('out3', 380, 300, sh=L); a.sparks(395, 160, 40, 110, PINK); a.hero(2343, 640, 288, sh=L)
    b = Panel(at=(395, 186), seed=27, **kw); floor(b); b.light(330, 200, 250, 0.7, PINK); k = A['held3']['keys']['hammer']; h = A['shHold']['keys']['handR']; fx, fy = 380, 292; b.put('shHold', fx + k[0] - h[0] + 24, 306); b.put('held3', fx, fy, sh=L); b.hero(1210, 500, 296, True, sh=L)
    c = Panel(at=(395, 186), seed=28, **kw); floor(c); c.light(390, 250, 290, 1.1); c.put('half1', 390, 300, sh=L); c.sparks(390, 90, 40, 90); c.hero(1914, 640, 288, sh=L)
    rows.append(('', 'HIS OLD SHADE', 'What he was before comes out of him, and it is against him.', None, 'middling: the shade stands today, but only copies him; its own three gestures are new', [(a, 'It tears itself out of his back.'), (b, 'Once it takes hold of the hammer and does not let go: strike him!'), (c, 'He throws it off, and drives his own arm into the anvil: half man, half forge.')]))
    a = Panel(at=(395, 186), seed=29, **kw); floor(a); a.light(200, 262, 240, 1.0)
    for i in range(11): t = i / 11; a.slag(260 - 230 * math.cos(-0.9 + 2.0 * t) * (0.55 + 0.45 * (i % 3) / 2), 268 + 52 * math.sin(-0.9 + 2.2 * t) * (0.6 + 0.4 * (i % 2)), 15 + 4 * (i % 3), 1.0, i)
    a.put('half2', 420, 290, sh=L); a.sparks(212, 262, 70, 130, FIRE, 0.7); a.hero(1111, 620, 292, sh=L)
    b = Panel('1', at=(395, 170), seed=30, **kw); floor(b)
    pts = [(120, 150), (190, 226), (262, 142), (300, 256), (352, 190), (446, 262), (500, 150), (560, 226), (640, 176), (420, 120), (236, 186), (610, 262)]
    for i, (x, y) in enumerate(pts): b.slag(x, y, 24, [0.04, 0.1, 0.3, 0.5, 0.95, 0.7, 0.05, 0.85, 1.0, 0.35, 0.06, 0.6][i], i)
    b.put('half1', 500, 204, sh=L) if False else None; b.hero(1386, 236, 190, sh=None)
    c = Panel(at=(395, 186), seed=31, **kw); floor(c); c.light(500, 240, 230, 0.8)
    for i, (x, y) in enumerate(((120, 250), (210, 290), (300, 256), (640, 296), (700, 250), (590, 262))): c.slag(x, y, 30, (0.04, 0.05, 0.08, 0.9, 0.7, 1.0)[i], i)
    c.put('half1', 470, 296, sh=LL); c.hero(1166, 326, 286, sh=LL)
    rows.append(('8', 'SLAG', 'Every blow now throws melted metal over the floor, and there it lies.', 'The oldest goes dark first, and dark is floor again: go where it is going out.', 'middling: the splashes and how they cool; the half forge is a new body', [(a, 'The blow lands, and the forge in him spits.'), (b, 'From white to red to black, one after the other.'), (c, 'So there is always a way to him, and it keeps changing.')]))
    a = Panel(at=(395, 186), seed=32, **kw); floor(a, 0, 1.6); a.light(330, 250, 280, 1.1); a.put('last1', 390, 318, sh=L); a.sparks(330, 190, 24, 60); a.hero(2343, 640, 292, sh=L)
    b = Panel(at=(395, 186), seed=33, **kw); floor(b, 0, 2); b.light(330, 240, 330, 1.5); b.flags(395, 250, 250, 40, 26); b.put('last2', 400, 318, sh=L); b.sparks(330, 190, 70, 130)
    for i in range(16): x, y = b.R.uniform(20, 770), b.R.uniform(10, 150); r = b.R.uniform(3, 8); b.d.polygon([(x - r, y), (x, y - r * 0.8), (x + r, y + 1), (x + 1, y + r)], fill=STONE[1 + i % 3] + (255,)); b.d.line([(x, y - r * 3), (x, y - r)], fill=STONE[1] + (255,))
    b.hero(1166, 236, 300, sh=L)
    c = Panel('1', at=(395, 170), seed=34, beam=0, amb=1.2); c.light(395, 190, 480, 3.0); c.flags(395, 190, 300, 46, 30); c.flags(395, 190, 190, 34, 34); c.flags(395, 190, 90, 20, 30)
    for i in range(18): t = i / 18 * math.tau; c.fire(395 + math.cos(t) * 235, 190 + math.sin(t) * 112, 62 + 20 * (i % 3), 13, i)
    c.shaft(395, 200, 40, 120, 210, (255, 246, 210), 200); c.sparks(395, 160, 140, 330, FIRE, 0.6)
    rows.append(('9', 'THE LAST MELD', 'All four words in one, on his own arm. The hall shakes and the shaft comes down in stones.', 'His arm is the anvil. Break it before the last stroke falls.', 'large: the shaking hall, the falling stones, an anvil arm with a life of its own', [(a, 'Four words on the anvil that is his arm.'), (b, 'Each stroke lifts the floor. Every blow of the hero cracks it further.'), (c, 'If the last stroke falls, hardly anyone is left standing.')]))
    a = Panel(at=(395, 186), seed=35, **kw); floor(a); a.light(470, 240, 300, 1.4); k = a.put('end1', 390, 300, sh=LL); a.shaft(k['anvil'][0], k['anvil'][1], 10, 52, 220, (255, 236, 170), 150); a.sparks(k['anvil'][0], k['anvil'][1], 70, 150); a.hero(1914, 660, 292, sh=None)
    b = Panel(at=(395, 186), seed=36, **kw); floor(b, 0, 0.4); b.light(390, 220, 300, 0.9); k = b.put('end2', 390, 300, sh=None); c0 = k['chest']; b.shaft(c0[0], c0[1], 9, 80, 230, (255, 220, 150), 120)
    for i in range(34): t = i * 2.4; r = 26 + 9.5 * i ** 0.98; b.word(['flame', 'frost', 'lightning', 'poison'][i % 4], c0[0] + math.cos(t) * r * 1.15, max(26, c0[1] + 14 + math.sin(t) * r * 0.42 - r * 0.42))
    c = Panel(at=(395, 186), seed=37, beam=0.0, amb=0.42, tint=(1, 0.9, 1.0)); c.light(520, 270, 150, 0.45); c.light(400, 262, 230, 0.35, PINK); c.put('hammer', 520, 306, sh=None); c.put('shLay', 380, 302); c.hero(0, 690, 270, True, sh=None)
    for i in range(7): c.sparks(520 + i * 6, 250 - i * 22, 2, 12)
    rows.append(('', 'THE END', 'No roar. The work is taken out of his hand.', None, 'large: a scene of its own, about five seconds', [(a, 'The anvil cracks, and the light comes out of it.'), (b, 'The words fly out of him, all of them, up the shaft.'), (c, 'The shade takes the hammer and lays it down. Then it is dark.')]))
    return rows
def shapes(o, y):
    d = ImageDraw.Draw(o); d.text((8, y + 6), 'ALL NINE AS BLACK SHAPES', font=FN(21), fill=(28, 24, 40)); d.text((372, y + 9), 'What he does must be plain without light, colour or words.', font=FN(17, False), fill=(70, 66, 86)); y += 40
    N = [('1 the tusks', 'tusk2', None), ('2 the charge', 'charge1', None), ('3 draws a word', 'draw2', None), ('4 the hammer', 'ham1', None), ('5 melds', 'meld1', 'anvilsoft'), ('6 quenches', 'quench1', 'trough'), ('7 the anvil', 'whirl', 'chain'), ('8 slag', 'half2', None), ('9 the last meld', 'last2', None)]
    w = 2384 // 9; hh = 300
    for i, (t, n, e) in enumerate(N):
        c = Image.new('RGBA', (560, 420)); a = A[n]; X, Y = 280, 370
        def st(nm, x, yy): q = A[nm]; im = Image.open(f'{S}/act/{nm}.png').convert('RGBA'); z = Image.new('RGBA', c.size); z.paste(im, (x - q['ax'], yy - q['ay'])); c.alpha_composite(z)
        st(n, X, Y)
        if e == 'chain':
            hx, hy = X + a['keys']['handR'][0], Y + a['keys']['handR'][1]; dd = ImageDraw.Draw(c); st('anvilfly', hx + 190, hy + 66)
            for k in range(17): u = k / 16; dd.ellipse([hx + 176 * u - 5, hy + 26 * u - 3, hx + 176 * u + 5, hy + 26 * u + 3], outline=(0, 0, 0, 255), width=2)
        elif e: st(e, X + (138 if n == 'meld1' else 132), Y + (2 if n == 'meld1' else 14))
        bb = c.getbbox(); m = c.crop(bb).split()[3].point(lambda v: 255 if v > 90 else 0); k = min((w - 14) / m.width, (hh - 40) / m.height, 1.0); m = m.resize((round(m.width * k), round(m.height * k)), 0); x = 8 + i * w
        d.rectangle([x, y, x + w - 8, y + hh], fill=(196, 192, 206)); o.paste((14, 11, 20), (x + (w - 8 - m.width) // 2, y + hh - 34 - m.height), m); d.text((x + 8, y + hh - 27), t, font=FN(17), fill=(120, 20, 60))
    return y + hh + 8
ACTS = {1: ('ACT 1   IN THE SADDLE', 'The boar carries the forge: a fire basket, the anvil, his words hung in a row.'), 2: ('ACT 2   ON FOOT', 'Half as tall again, the fire running in his arms. The coals and the trough lie where the boar fell; the daylight is going.'), 3: ('ACT 3   UNWARPED', 'No daylight any more. The floor is cracked through and glows; he is the lamp.')}
def page(parts, name, last=False, no=1):
    o = Image.new('RGB', (2400, 3400), (236, 235, 240)); d = ImageDraw.Draw(o); d.text((8, 8), 'THE WARPED WORDSMITH: HIS FIGHT, DRAWN', font=FN(28), fill=(28, 24, 40)); d.text((752, 17), f'His forge is his fight. Nothing of this is built.  {no} of 2.', font=FN(18, False), fill=(90, 86, 104)); y = 48
    for act, rows in parts:
        if act: t = ACTS[act]; d.rectangle([0, y, 2400, y + 31], fill=(28, 24, 40)); d.text((8, y + 4), t[0], font=FN(20), fill=(255, 208, 110)); d.text((8 + d.textlength(t[0], font=FN(20)) + 26, y + 6), t[1], font=FN(17, False), fill=(236, 232, 240)); y += 33
        for no_, nm, what, trick, cost, ps in rows:
            t = (no_ + '  ' if no_ else '') + nm; d.text((8, y + 2), t, font=FN(20), fill=(168, 28, 80)); x = 8 + d.textlength(t, font=FN(20)) + 18; d.text((x, y + 5), what, font=FN(17), fill=(28, 24, 40)); y += 27
            x = 8
            if trick: d.text((x, y), 'What you work out:', font=FN(15), fill=(20, 110, 124)); x += d.textlength('What you work out:', font=FN(15)) + 7; d.text((x, y), trick, font=FN(15, False), fill=(28, 24, 40)); x += d.textlength(trick, font=FN(15, False)) + 34
            d.text((x, y), 'To build:', font=FN(15), fill=(110, 100, 120)); d.text((x + d.textlength('To build:', font=FN(15)) + 7, y), cost, font=FN(15, False), fill=(90, 86, 104)); y += 21
            n = len(ps); w = (2384 - 7 * (n - 1)) // n
            for i, (p, cap) in enumerate(ps): im = p.done(); q = (W - w) // 2 if n > 3 else 0; im = im.crop((q, 0, q + w, H)); X = 8 + i * (w + 7); o.paste(im, (X, y)); d.text((X + 2, y + H + 2), cap, font=FN(16 if n < 4 else 15, False), fill=(28, 24, 40))
            y += H + 26
    if last: y = shapes(o, y + 4)
    o = o.crop((0, 0, 2400, y + 4)); o.save(f'{OUT}/{name}', optimize=True); print(name, o.size)
if __name__ == '__main__':
    page([(1, act1()), (2, act2())], 'fight_drawn.png', no=1); page([(None, act2b()), (3, act3())], 'fight_drawn_2.png', True, 2)
