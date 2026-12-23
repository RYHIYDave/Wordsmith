# THE CHAINED ONE: HIS FIGHT, DRAWN, as two pages and his black shapes. Nothing of it is built.
#   the empty pit: tools/chained_fight_hall.gd, then python3 tools/chained_fight_hall.py <dir>
#   npx tsx tools/chained_fight_drawn.ts <dir>/act [names];  python3 tools/chained_fight_drawn.py <dir> <out dir>
import json, math, random, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
S, OUT = sys.argv[1:3]
HERO = 'godot/assets/heroes/'
HJ = json.load(open(HERO + 'warrior.json')); HS = [Image.open(HERO + n).convert('RGBA') for n in HJ['sheets']]
FN = lambda n, b=True: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans' + ('-Bold' if b else '') + '.ttf', n)
W, H = 790, 370
HALL = {(i, z): np.asarray(Image.open(f'{S}/pit/pit{i}_{z}.png').convert('RGB')).astype(np.float32) for z in ('1.0', '1.5') for i in range(3)}
# (where the floor is no paving: its grates, the rubble of his entrance; not<i>_<z>.png)
NOT = {q: np.asarray(Image.open(f'{S}/pit/not{q[0]}_{q[1]}.png')) > 0 for q in HALL}
GATE = [(60, 26, 40), (120, 62, 50), (200, 128, 70), (255, 206, 128), (255, 244, 206)]
SPOT = [0]
MID = (W // 2, H // 2)
FIRE = [(76, 12, 26), (156, 34, 18), (230, 92, 20), (255, 168, 52), (255, 238, 180)]
PALE = [(40, 34, 70), (90, 80, 130), (160, 150, 190), (214, 206, 230), (246, 242, 255)]
CYAN = [(10, 40, 60), (12, 70, 90), (30, 150, 175), (90, 220, 240), (200, 255, 255)]
STONE = [(24, 18, 44), (44, 36, 70), (74, 62, 102), (118, 102, 138), (186, 172, 190)]
def nz(x, y, s):
    v = np.sin(np.floor(x) * 12.9898 + np.floor(y) * 78.233 + s * 37.7) * 43758.5453
    return v - np.floor(v)
def sn(x, y, s):
    i, j = np.floor(x), np.floor(y); a, e = x - i, y - j; a = a * a * (3 - 2 * a); e = e * e * (3 - 2 * e)
    return (nz(i, j, s) * (1 - a) + nz(i + 1, j, s) * a) * (1 - e) + (nz(i, j + 1, s) * (1 - a) + nz(i + 1, j + 1, s) * a) * e
def act(name):
    return json.load(open(f'{S}/act/{name}.json')), Image.open(f'{S}/act/{name}.png').convert('RGBA')
class Panel:
    """One moment. `off`: where the panel looks, from the hall's middle; `amb`: how much of the hall's own light there is, `tint` its colour."""
    def __init__(p, zoom='1.5', off=(0, 0), amb=1.0, seed=1, tint=(1, 1, 1), dark=False):
        p.R = random.Random(seed); p.zoom = zoom; p.z = 1.5 if zoom == '1.5' else 1.0; p.dark = dark
        g = HALL[(SPOT[0], '1.5' if zoom == '1.5' else '1.0')]; hh, ww, _ = g.shape; x0, y0 = MID[0] + off[0] - W // 2, MID[1] + off[1] - H // 2
        yy, xx = np.mgrid[0:H, 0:W]; p.bg = g[np.clip(yy + y0, 0, hh - 1), np.clip(xx + x0, 0, ww - 1)].copy()
        p.no = NOT[(SPOT[0], '1.5' if zoom == '1.5' else '1.0')]
        if dark: l = p.bg.mean(-1, keepdims=True); p.bg = np.minimum(l, 90) * np.array([0.8, 0.8, 1.35])
        p.lit = np.ones((H, W, 3), np.float32) * amb * np.array(tint, np.float32); p.xx, p.yy = xx, yy; p.lay = Image.new('RGBA', (W, H)); p.d = ImageDraw.Draw(p.lay); p.shad = np.zeros((H, W), np.uint8); p.lamps = []
    def light(p, x, y, r, k=1.0, col=FIRE, flat=0.5, body=True, add=18):
        dx, dy = (p.xx - x) / r, (p.yy - y) / r; d = np.sqrt(dx * dx + (dy / flat) ** 2) + 0.13 * (nz(p.xx / 6, p.yy / 3, 3) - 0.5) + 0.14 * (sn(p.xx / 24, p.yy / 10, 5) - 0.5)
        n = np.clip(np.floor((1.06 - d) * 6), 0, 6) / 6 * k
        if col is GATE: b = np.clip(n, 0, 1)[..., None] * 0.62; p.bg = p.bg * (1 - b) + (p.bg.mean(-1, keepdims=True) * 1.5 + 16) * np.array([1.25, 0.94, 0.56]) * b
        p.lit += n[..., None] * (np.array(col[3], np.float32) / 255 * 2.0 + 0.15); p.bg += (n * add)[..., None] * np.array(col[2], np.float32) / 255
        if body: p.lamps.append((x, y, r, k, np.array(col[3], np.float32) / 255))
        return p
    def track(p, x, y, r, k=1.0):
        """HIS CIRCLE: the floor worn pale by his feet as far as his chain goes; `r` in tiles. Outside it the stones are as they were."""
        a = r * 45.25 * p.z; z = p.z; X, Y = p.xx - x, (p.yy - y) * 2; d = np.sqrt(X * X + Y * Y) / a; th = np.arctan2(Y, X) + math.pi; w = 1.5 / r
        # (slab by slab, as a floor wears: each paler the oftener he has trodden it)
        U, V = (X + Y) / (32 * z), (Y - X) / (32 * z); cu = np.floor(U); cv = np.floor(V / 2 + 0.5 * (cu % 2)); mu, mv = cu + 0.5, (cv - 0.5 * (cu % 2)) * 2 + 1; dc = np.sqrt(((mu - mv) * 16 * z) ** 2 + ((mu + mv) * 16 * z) ** 2) / a
        band = np.clip(1.2 - np.abs(dc - 1 + w * 0.45) / (w * 0.5) + (nz(cu, cv, 13) - 0.5) * 0.9, 0, 1) * (d < 1.03); band = np.ceil(band * 3) / 3 * (0.86 + 0.14 * nz(p.xx / 2, p.yy / 2, 14))
        joint = (U - cu < 0.07 / z * 1.5) | (((V / 2 + 0.5 * (cu % 2)) - cv) < 0.035 / z * 1.5); band = np.where(joint, band * 0.35, band)
        band = band * ~p.no; p.bg = p.bg * (1 + (band * k)[..., None] * np.array([0.74, 0.8, 0.66])) + (band * 9 * k)[..., None]
        # (what his links have scored in it: short, broken, none as long as another)
        lane = d * r * 7 + 0.7 * sn(th * 5, th * 0, 2); q = np.floor(lane); scr = (lane - q < 0.2) & (sn(th * 11 + q * 3.7, q * 5, 6) > 0.62) & (d < 1) & (d > 1 - 1.15 * w)
        p.lit *= 1 - 0.27 * k * (scr & ~p.no)[..., None]
        return p
    def _shadow(p, im, x, y, foot, sh=(0.75, -0.34)):
        t = Image.new('L', (W, H)); t.paste(im.split()[3].point(lambda v: 255 if v > 90 else 0), (int(x), int(y))); s = np.asarray(t); b = -sh[1]
        u = (foot - p.yy) / b; sx = np.round(p.xx - sh[0] * u).astype(int); sy = np.round(foot - u).astype(int); ok = (u >= 0) & (sx >= 0) & (sx < W) & (sy >= 0) & (sy < H)
        r = np.zeros((H, W), np.uint8); r[ok] = s[sy[ok], sx[ok]]; p.shad = np.maximum(p.shad, r)
    def _paste(p, im, x, y, body=1.0):
        if body != 1.0 or p.dark:
            a = np.asarray(im).astype(np.float32).copy(); h, w = a.shape[:2]; yy, xx = np.mgrid[0:h, 0:w]; xx = xx + x; yy = yy + y; rgb = a[..., :3]
            hot = ((rgb[..., 0] > 215) & (rgb[..., 2] < 200)) | ((rgb[..., 2] > 200) & (rgb[..., 0] < 170) & (rgb[..., 1] > 170)); L = np.ones((h, w, 3), np.float32) * np.array([0.92, 0.92, 1.15]) * body
            for lx, ly, r, k, c in p.lamps: d = np.sqrt((xx - lx) ** 2 + (yy - ly) ** 2) / (r * 0.95); L += (np.clip(np.floor((1.05 - d) * 5), 0, 5) / 5 * k * 1.1)[..., None] * c
            L[hot] = 1.0; a[..., :3] = np.clip(rgb * L, 0, 255); im = Image.fromarray(a.astype(np.uint8))
        t = Image.new('RGBA', (W, H)); t.paste(im, (int(x), int(y))); p.lay.alpha_composite(t)
    def put(p, name, x, y, sh=(0.75, -0.34), body=1.0, dy=0):
        a, im = act(name)
        if sh: p._shadow(im, x - a['ax'], y - a['ay'] + dy, y, sh)
        p._paste(im, x - a['ax'], y - a['ay'] + dy, body); return {k: (x + v[0], y + v[1] + dy) for k, v in a['keys'].items()}
    def spot(p, name, x, y, key='post'):
        v = act(name)[0]['keys'][key]; return x + v[0], y + v[1]
    def circle(p, name, x, y, r=5.9, k=1.0): return p.track(*p.spot(name, x, y), r, k)
    def hole(p, x, y, r):
        """Where the post stood: broken edges, the bed under the paving seen on the far side."""
        R = random.Random(5); o = [R.uniform(0.8, 1.2) for _ in range(14)]; P = lambda k, up: [(x + math.cos(i / 14 * math.tau) * r * o[i] * k, y + math.sin(i / 14 * math.tau) * r * 0.5 * o[i] * k + up) for i in range(14)]
        p.d.polygon(P(1.1, -2), fill=STONE[3] + (255,)); p.d.polygon(P(1.0, 0), fill=STONE[1] + (255,)); p.d.polygon(P(0.9, r * 0.13), fill=(6, 4, 14, 255)); p.rubble(x, y, 9, r * 1.7, r * 0.85, 6 * p.z)
    def hero(p, i, x, y, flip=False, sh=(0.75, -0.34), body=1.0):
        f = HJ['frames'][i]; q = HJ['parts'][f[5]]; im = HS[f[0]].crop((f[1], f[2], f[1] + f[3], f[2] + f[4])); ax, ay = round(q['ax'] * 2), round(q['ay'] * 2)
        if flip: im = im.transpose(Image.FLIP_LEFT_RIGHT); ax = im.width - ax
        if p.z != 1: im = im.resize((round(im.width * p.z), round(im.height * p.z)), 0); ax, ay = round(ax * p.z), round(ay * p.z)
        if sh: p._shadow(im, x - ax, y - ay, y, sh)
        p.light(x, y, 54 * p.z, 0.4, CYAN, body=False); p._paste(im, x - ax, y - ay, max(body, 0.95)); return p
    # --- what flies and lies about ---
    def sparks(p, x, y, n, r, col=FIRE, way=None, spread=math.pi, up=1.0):
        for _ in range(n):
            a = (way if way is not None else -math.pi / 2) + (p.R.random() - 0.5) * 2 * spread; d = r * p.R.random() ** 0.7; q = (x + math.cos(a) * d, y + math.sin(a) * d * up); L = 2 + 10 * p.R.random() * (1 - d / r / 1.3); c = col[2 + int(p.R.random() * 3)]
            p.d.line([q, (q[0] + math.cos(a) * L, q[1] + math.sin(a) * L)], fill=c + (255,), width=p.R.choice([1, 2, 2]))
    def crack(p, x, y, way, L, w=4, hot=0.0, seed=0):
        R = random.Random(seed + int(x)); q = [(x, y)]
        for _ in range(int(L / 13)): a = way + R.uniform(-0.75, 0.75); q.append((q[-1][0] + math.cos(a) * 13, q[-1][1] + math.sin(a) * 13 * 0.55))
        n = len(q)
        for i in range(n - 1):
            ww = max(1, round(w * (1 - i / n))); a, b = q[i], q[i + 1]
            p.d.line([a, b], fill=(9, 6, 20, 255), width=ww + 2); p.d.line([(a[0], a[1] + ww // 2 + 1), (b[0], b[1] + ww // 2 + 1)], fill=STONE[3] + (255,), width=1)
            if hot > i / n: p.d.line([a, b], fill=FIRE[2] + (255,), width=max(1, ww - 1))
        for k in range(1, n - 2, 2): b = way + R.choice([-1, 1]) * R.uniform(0.7, 1.2); p.d.line([q[k], (q[k][0] + math.cos(b) * 20, q[k][1] + math.sin(b) * 11)], fill=(9, 6, 20, 255), width=2)
    def slabs(p, x, y, r, n=16, h=16, arc=(0, math.tau), sq=0.5):
        """Flags of the floor heaved up in a ring, each its own tilt."""
        for i in sorted(range(n), key=lambda i: math.sin(arc[0] + (arc[1] - arc[0]) * i / n)):
            a = arc[0] + (arc[1] - arc[0]) * (i + p.R.uniform(-0.25, 0.25)) / n; da = (arc[1] - arc[0]) / n * p.R.uniform(0.3, 0.52); u = h * p.R.uniform(0.3, 1.2); t = p.R.uniform(-6, 6); g = p.R.uniform(0.9, 1.14); e = lambda b, k, up: (x + math.cos(b) * r * k * g, y + math.sin(b) * r * sq * k * g - up)
            base = [e(a - da, 0.84, 0), e(a - da, 1.12, 0), e(a + da, 1.12, 0), e(a + da, 0.84, 0)]; top = [e(a - da, 0.84, u + t), e(a - da, 1.12, u * 0.4 + t), e(a + da, 1.12, u * 0.4 - t), e(a + da, 0.84, u - t)]
            p.d.polygon(base, fill=(8, 5, 18, 255))
            for j in range(4): q, w = top[j], top[(j + 1) % 4]; p.d.polygon([q, w, (w[0], w[1] + 6), (q[0], q[1] + 6)], fill=STONE[0] + (255,))
            p.d.polygon(top, fill=STONE[p.R.choice([2, 2, 3])] + (255,)); p.d.line([top[0], top[3]], fill=STONE[4] + (255,), width=1)
    def rubble(p, x, y, n, rx, ry, big=9, fly=0):
        for _ in range(n):
            a = p.R.random() * math.tau; d = p.R.random() ** 0.6; X, Y = x + math.cos(a) * rx * d, y + math.sin(a) * ry * d - fly * p.R.random(); r = big * p.R.uniform(0.35, 1.1); k = p.R.choice([5, 6]); o = p.R.random() * 6; P = [(X + math.cos(o + i / k * math.tau) * r * p.R.uniform(0.7, 1.15), Y + math.sin(o + i / k * math.tau) * r * 0.72 * p.R.uniform(0.7, 1.1)) for i in range(k)]
            p.d.polygon([(u, v + r * 0.35) for u, v in P], fill=STONE[0] + (255,)); p.d.polygon(P, fill=STONE[2] + (255,)); m = sorted(P, key=lambda q: q[0] + q[1])[:3]; p.d.polygon(m, fill=STONE[4] + (255,))
    def dust(p, x, y, rx, ry, k=1.0, seed=0, col=((70, 58, 92), (112, 96, 122), (164, 146, 158))):
        d = np.sqrt(((p.xx - x) / rx) ** 2 + ((p.yy - y) / ry) ** 2); v = 0.6 * sn(p.xx / 34 + seed, p.yy / 17, seed) + 0.4 * sn(p.xx / 11, p.yy / 7 + seed, seed + 2)
        t = np.clip(np.floor(((1.0 - d) * 1.1 + (v - 0.55) * 1.5) * 4 * k), 0, 3).astype(int); a = np.zeros((H, W, 4), np.uint8)
        for i in range(3): m = t == i + 1; a[m, :3] = col[i]; a[m, 3] = (110, 160, 200)[i]
        p.lay.alpha_composite(Image.fromarray(a))
    def swept(p, x, y, r0, r1, a0, a1, sq=0.5, col=PALE, k=1.0):
        """What a chain has just swept: torn sheets, brightest where it is now."""
        d = np.sqrt((p.xx - x) ** 2 + ((p.yy - y) / sq) ** 2); th = np.degrees(np.arctan2((p.yy - y) / sq, p.xx - x)); lo, hi = min(a0, a1), max(a0, a1); th = (th - lo) % 360 + lo; u = (th - lo) / (hi - lo); u = u if a1 > a0 else 1 - u; u = np.clip(u, 0, 1); end = np.clip((1 - u) * 9, 0, 1); ok = (th <= hi) & (d > r0) & (d < r1)
        f = (d - r0) / (r1 - r0); st = sn(d / 5, u * 5, 21) * 0.6 + 0.4 * nz(d / 3, u * 16, 22); q = np.clip(u ** 1.8 * (0.5 + 0.5 * f) * 1.5 - st * 0.75, 0, 1) * end * ok; t = np.floor(q * 4).astype(int); a = np.zeros((H, W, 4), np.uint8)
        for i in range(1, 5): m = t == i; a[m, :3] = col[min(4, i)]; a[m, 3] = int((70, 120, 170, 220)[i - 1] * k)
        p.lay.alpha_composite(Image.fromarray(a))
    def flame(p, x, y, h, w, seed=0, lean=0.0, col=FIRE):
        for k, c in ((1, 1), (0.74, 2), (0.5, 3), (0.28, 4)):
            pts = []
            for s in (-1, 1): side = [(x + s * w * b * k + lean * h * u + 2.4 * math.sin(u * 7 + seed), y - h * u * (0.35 + 0.65 * k)) for u, b in ((0, 0.6), (0.25, 1), (0.55, 0.62), (0.8, 0.28), (1, 0))]; pts += side if s < 0 else side[::-1]
            p.d.polygon(pts, fill=col[c] + (255,))
    def basket(p, x, y, lay=None, out=False):
        """One of the hall's fire baskets; `lay`: its flames blown flat that way."""
        z = p.z; k = (26, 20, 40, 255); hi = STONE[3] + (255,)
        for q in (-9, 0, 9): p.d.line([(x + q * z, y), (x - q * 0.2 * z, y - 30 * z)], fill=k, width=round(3 * z))
        if not out:
            for i in range(6):
                if lay is None: p.flame(x + (i - 2.5) * 4 * z, y - 42 * z, (20 + 7 * (i % 3)) * z, 5 * z, i)
                else: L = (34 + 13 * (i % 3)) * z; yy = y - 42 * z - (i % 3) * 4 * z; c = FIRE[2 + i % 3]; p.d.polygon([(x - 8 * z, yy - 3 * z), (x + lay * L * 0.5, yy - 5 * z), (x + lay * L, yy + (i - 2) * z), (x + lay * L * 0.45, yy + 3 * z), (x - 6 * z, yy + 4 * z)], fill=c + (255,))
        p.d.polygon([(x - 14 * z, y - 44 * z), (x + 14 * z, y - 44 * z), (x + 8 * z, y - 29 * z), (x - 8 * z, y - 29 * z)], fill=k); p.d.line([(x - 14 * z, y - 44 * z), (x + 14 * z, y - 44 * z)], fill=hi, width=round(2 * z))
        if out: p.dust(x, y - 66 * z, 13 * z, 30 * z, 1.1, 3)
    def steps(p, pts, fresh=1.0):
        """Where the hero ran: his prints, a glimmer of his own light left in each."""
        n = len(pts)
        for i, (x, y) in enumerate(pts):
            u = (i + 1) / n * fresh; c = tuple(int(CYAN[1][j] + (CYAN[3][j] - CYAN[1][j]) * u) for j in range(3)); s = 3 if i % 2 else -3
            p.d.ellipse([x - 8, y - 4 + s, x + 6, y + 3 + s], fill=c + (int(110 + 140 * u),)); p.light(x, y, 30, 0.35 * u, CYAN, body=False)
    def voice(p, x, y, r0, r1, n=9, seed=0):
        """His roar as it goes over the floor: dust thrown up in torn ridges, bare ground between."""
        a = np.zeros((H, W, 4), np.uint8); d = np.sqrt((p.xx - x) ** 2 + ((p.yy - y) * 2) ** 2); th = np.arctan2((p.yy - y) * 2, p.xx - x) + math.pi
        for i in range(n):
            u = i / max(1, n - 1); r = r0 + (r1 - r0) * u; wob = 16 * (sn(th * 4 + i * 7, th * 0, 31) - 0.5); w = (11 - 4 * u) * p.z * (0.4 + 0.9 * sn(th * 9 + i * 5, th * 0, 33)); gone = sn(th * 5 + i * 11, th * 0 + i, 32) < 0.36 + 0.14 * u
            e = (d - r - wob) / w + 0.7 * (nz(p.xx / 3, p.yy / 2, 34) - 0.5)
            for lo, hi, c, al in ((-1.6, 1.0, (92, 78, 112), 120), (-0.9, 0.8, (150, 132, 150), 180), (0.1, 0.8, (180, 162, 172), 200)): m = (e > lo) & (e < hi) & ~gone; a[m, :3] = c; a[m, 3] = int(al * (1 - 0.45 * u))
        p.lay.alpha_composite(Image.fromarray(a))
    def done(p):
        s = p.shad.astype(np.float32)[..., None] / 255; b = p.bg * np.clip(p.lit, 0, 3.2) * (1 - 0.5 * s); b = np.where(b > 130, 130 + 110 * (1 - np.exp(-(b - 130) / 140)), b)
        o = Image.fromarray(np.clip(b, 0, 255).astype(np.uint8)).convert('RGBA'); o.alpha_composite(p.lay); return o.convert('RGB')

LL = (-0.75, -0.34)
def chain_act():
    rows = []
    SPOT[0] = 0; a = Panel(seed=1); a.circle('lash1', 330, 306); a.put('lash1', 330, 306); a.hero(2343, 560, 306)
    b = Panel(seed=2); b.circle('lash2', 300, 306); b.swept(330, 236, 150, 312, 100, 24, 0.52, k=0.62); b.put('lash2', 300, 306); b.sparks(560, 316, 22, 50, FIRE, 0.4, 0.8); b.hero(1111, 620, 262, True)
    c = Panel(seed=3); c.circle('lash3', 290, 300); k = c.put('lash3', 290, 300); c.sparks(k['col'][0], k['col'][1] - 70, 14, 30); c.hero(1056, 208, 330)
    rows.append(('1', 'THE LOOSE CHAIN', 'The chain on his wrist, across and back. His everyday blow.', 'Stand behind a column. The chain winds round it and holds him by the arm.', 'middling: the two blows stand; the chain caught on a column is new', [(a, 'The arm goes back, and his whole back with it.'), (b, 'Across, low, the hook foremost.'), (c, 'Round the column, and he hangs on it. Now you hit him.')]))
    SPOT[0] = 1; a = Panel(seed=4); a.circle('run', 262, 296); a.put('run', 262, 296); a.dust(130, 306, 70, 20, 0.9, 2); a.hero(2343, 690, 318)
    b = Panel(seed=5); b.circle('yank', 340, 326); b.light(330, 240, 150, 0.5); s = b.spot('yank', 340, 326); b.crack(s[0] - 20, s[1] + 14, 2.6, 80, 4, 0.5, 1); b.crack(s[0] + 20, s[1] + 16, 0.4, 90, 4, 0.5, 2); b.put('yank', 340, 326, dy=-14); b.sparks(296, 196, 24, 50); b.dust(420, 332, 90, 14, 0.9, 5); b.hero(2343, 700, 326)
    c = Panel(seed=6); c.circle('flat', 340, 300); c.dust(330, 300, 170, 34, 1.0, 7); c.crack(200, 300, 2.4, 70, 3, 0, 3); c.put('flat', 340, 300); c.hero(1111, 560, 290)
    rows.append(('2', 'THE END OF THE CHAIN', 'He runs at you, faster than you are. The chain at his neck ends before he does.', 'His feet have worn the floor pale as far as he can go. Stand one step outside.', 'middling: a run, the fall and the worn floor are new; the great chain is one more thing drawn', [(a, 'All of him at once. The chain pays out behind him.'), (b, 'It ends. His neck stops and the rest goes on.'), (c, 'Flat on his back at your feet, for a good long breath.')]))
    SPOT[0] = 2; a = Panel(seed=7); a.circle('wound1', 330, 296); a.put('wound1', 330, 296); a.hero(1386, 640, 262, True)
    b = Panel(seed=8); b.circle('wound2', 420, 290); b.put('wound2', 420, 290); b.hero(1111, 590, 300)
    c = Panel('1', seed=9); s = c.spot('round@1', 356, 236); c.track(*s, 5.9); c.swept(s[0], s[1], 70, 240, -190, 112, 0.5, k=0.6); k = c.put('round@1', 356, 236); c.rubble(s[0], s[1] + 10, 16, 230, 100, 5, 14); c.hero(1056, 742, 200)
    rows.append(('3', 'ROUND THE POST', 'He comes after you round his post, and each turn makes him shorter.', 'Run rings round it until he is fast. Then hit, and be gone before he unwinds.', 'middling: a chain that winds, and he on the end of it; the great whirl is today\'s, larger', [(a, 'Twice round, and he hardly reaches you.'), (b, 'Tied to his own post. He can only claw.'), (c, 'He runs it off again. The great chain sweeps the whole circle.')]))
    return rows
def roar_act():
    rows = []
    SPOT[0] = 0; a = Panel(seed=10); a.circle('clutch', 400, 300); a.light(470, 170, 150, 0.5); k = a.put('clutch', 400, 300); a.sparks(k['head'][0] + 16, k['head'][1], 16, 40); a.hero(1111, 590, 306)
    b = Panel(seed=11); b.circle('roar', 400, 306); k = b.put('roar', 400, 306); m = k['mouth']; b.sparks(m[0], m[1], 26, 90)
    for i, (dx, dy, an) in enumerate(((-74, -26, 0.5), (66, -40, 2.2), (92, 26, 0.2), (-100, 34, 1.4), (30, -64, 1.0))): c0, s0 = math.cos(an) * 17, math.sin(an) * 17; q = (m[0] + dx, m[1] + dy); P = [(q[0] - c0, q[1] - s0), (q[0] + s0 * 0.3, q[1] - c0 * 0.3), (q[0] + c0, q[1] + s0)]; b.d.line(P, fill=(12, 10, 26, 255), width=8); b.d.line(P, fill=(90, 108, 144, 255), width=5); b.d.line(P[:2], fill=(255, 160, 80, 255), width=3)
    b.hero(1914, 640, 316)
    c = Panel('1', seed=12, amb=0.62, tint=(0.86, 0.86, 1.1)); c.circle('roar@1', 395, 224, 5.9, 0.7); c.voice(395, 210, 150, 620, 5)
    for x, y, s in ((170, 124, -1), (262, 92, -1), (540, 92, 1), (626, 130, 1), (190, 330, -1), (610, 334, 1)): c.light(x + s * 30, y, 70, 0.5, body=False); c.basket(x, y, s)
    c.put('roar@1', 395, 224); c.hero(1914, 560, 262)
    d = Panel('1', seed=13, dark=True, amb=0.5)
    for x, y in ((170, 124), (262, 92), (540, 92), (626, 130), (190, 330), (610, 334)): d.basket(x, y, None, True)
    d.light(405, 130, 60, 0.35, [(60, 8, 34), (120, 20, 60), (200, 40, 100), (255, 110, 160), (255, 214, 230)]); d.put('roar@1', 395, 224, body=0.52); d.hero(2343, 560, 262)
    rows.append(('', 'THE CAGE BREAKS', 'Your blows have cracked it. Then the first open roar he has had in years.', None, 'large: a broken cage and his bare face on every picture from here on; the fires that lie flat and go out', [(a, 'It glows at the cracks. He tears at it himself.'), (b, 'It bursts, and there is a face.'), (c, 'Every fire in the hall lies flat.'), (d, 'And goes out.')]))
    SPOT[0] = 1; a = Panel(seed=14, dark=True, amb=0.62)
    B = lambda u, a, b, c, d: a * (1 - u) ** 3 + 3 * b * u * (1 - u) ** 2 + 3 * c * u * u * (1 - u) + d * u ** 3; tr = [(B(i / 12, 470, 580, 760, 700), B(i / 12, 312, 356, 344, 270)) for i in range(13)]
    s = a.spot('sniff', 270, 300, 'handL'); a.light(s[0] - 16, s[1], 210, 1.0); a.steps(tr, 1.0); a.put('sniff', 270, 300, body=0.62); a.hero(1386, 712, 262, True)
    b = Panel(seed=15, dark=True, amb=0.62); tr = [(420 + 30 * i, 322 - 1.0 * i) for i in range(12)]; s = b.spot('pass', 300, 304, 'handL'); b.light(s[0] - 10, s[1], 210, 1.0); b.steps(tr); b.hero(0, 470, 206); b.put('pass', 300, 304, body=0.62)
    c = Panel(seed=16, dark=True, amb=0.62); s = c.spot('pounce', 330, 300, 'handL'); c.light(s[0], s[1], 220, 1.0); c.steps([(330 + 32 * i, 312) for i in range(10)]); c.put('pounce', 330, 310, body=0.62, dy=-10); c.dust(560, 322, 90, 18, 0.9, 3); c.sparks(590, 300, 16, 40); c.hero(1056, 214, 262)
    rows.append(('4', 'BY HIS NOSE', 'In the dark he has only his nose. He hunts the way you ran, not you.', 'Run a bend, step off it, stand still. A blow on a fire basket lights it again.', 'large: the trail, his hunt along it and the dark hall are new', [(a, 'Nose to the floor. His torn chain is all the light he has.'), (b, 'Stand still. He goes by so close you could touch him.'), (c, 'He leaps where your trail ends. His back is yours.')]))
    return rows
def loose_act():
    rows = []; kw = dict(amb=0.86)
    SPOT[0] = 2; a = Panel(seed=17, **kw); a.light(330, 250, 150, 0.5); k = a.put('tear', 440, 306); s = k['stone']; a.slabs(s[0], s[1], 74, 13, 24, (0, math.pi * 1.1)); a.rubble(s[0], s[1] + 10, 14, 100, 30, 8, 40); a.dust(s[0], s[1] + 26, 110, 26, 0.9, 1); a.hero(1914, 680, 300)
    b = Panel('1', seed=18, **kw); b.crack(190, 270, 2.8, 60, 4); b.crack(200, 272, 0.4, 60, 4); b.hole(190, 270, 40); k = b.put('high@1', 400, 318); b.rubble(k['stone'][0] - 6, k['stone'][1] + 56, 9, 40, 40, 6); b.hero(2343, 560, 322)
    c = Panel(seed=19, **kw); k = act('slam')[0]['keys']['stone']; x, y = 214 + k[0], 276 + k[1]
    for i in range(7): c.crack(x + math.cos(i * 0.9) * 60, y + 8 + math.sin(i * 0.9) * 30, i * 0.9, 110, 5, 0, i)
    c.slabs(x, y + 8, 92, 18, 26, (math.pi, math.tau)); c.put('slam', 214, 276); c.slabs(x, y + 8, 92, 14, 22, (0.1, math.pi - 0.1)); c.rubble(x, y - 20, 22, 150, 40, 8, 110); c.dust(x, y + 20, 170, 24, 0.8, 9); c.hero(1056, 716, 268)
    rows.append(('5', 'THE POST ITSELF', 'He tears it out, floor and all, and it is the heaviest flail in the prison.', 'Every column it strikes breaks stone off it. Let him, till only the ring is left.', 'large: the torn post, four sizes of it, the hole it leaves, columns that break', [(a, 'Out it comes. A hole stays in the middle of the hall.'), (b, 'Up behind him, and he on his toes under it.'), (c, 'Down. The floor stands up round it.')]))
    a = Panel('1', seed=20, **kw); a.hole(110, 300, 40); a.rubble(200, 250, 12, 130, 26, 5, 30); k = a.put('towed@1', 280, 262, dy=-10); a.dust(250, 270, 90, 12, 0.8, 2); a.put('column@1', 616, 232); a.hero(1386, 676, 206)
    b = Panel('1', seed=21, **kw); b.hole(90, 300, 40); b.put('stump@1', 520, 262); b.put('towed@1', 260, 262, dy=-10); b.rubble(520, 220, 40, 120, 60, 11, 70); b.dust(520, 262, 130, 30, 0.9, 6); b.sparks(500, 214, 40, 90); b.hero(1056, 640, 196)
    c = Panel(seed=22, **kw); c.rubble(500, 262, 24, 180, 46, 11); c.put('sat', 330, 312); c.hero(1111, 470, 324)
    rows.append((None, None, None, None, None, [(a, 'He is light and the stone is not: it takes him along.'), (b, 'A column goes, and half his stone with it.'), (c, 'Only the ring left. He sits and looks at it.')]))
    SPOT[0] = 0; a = Panel(seed=23, amb=0.8); a.light(790, 250, 420, 0.8, GATE, flat=0.7, add=30); a.put('free', 350, 350, sh=LL); a.hero(0, 150, 300, sh=LL)
    b = Panel(seed=24, amb=0.72); b.light(790, 250, 420, 0.85, GATE, flat=0.7, add=30); k = act('held')[0]
    for x, y in ((180, 306), (150, 262), (200, 338), (240, 250), (140, 320)): b.crack(x, y, 3.0, 40, 5); b.rubble(x, y, 5, 18, 8, 7)
    b.put('held', 400, 308, sh=LL); b.hero(0, 90, 236, sh=LL)
    c = Panel(seed=25, amb=0.46); c.light(790, 250, 420, 0.8, GATE, flat=0.7, add=30); c.put('down', 300, 268, sh=LL); c.hero(0, 110, 262, sh=LL)
    rows.append(('', 'THE END', 'Nothing holds him any more. He does not look at you. He goes to the gate.', None, 'middling: his chains drag him down as today; the walk to the gate and the light in it are new', [(a, 'Upright, for the first time.'), (b, 'Out of the floor they come, every chain there ever was.'), (c, 'A few steps short of it. The light in his eyes goes out.')]))
    return rows
BARS = {1: ('ON THE CHAIN', 'His neck is fast to a post in the middle of the pit. The hall is lit, and you see how far he can go.'), 2: ('THE CAGE OPEN, THE FIRES OUT', 'One wrist is torn loose, and he has gained some chain: his circle has grown.'), 3: ('LOOSE', 'Some fires creep back. There is no circle any more, and no post.')}
def today():
    """Him as the game shows him now (the first picture of his stand)."""
    M = 'godot/assets/monsters/'; q = json.load(open(M + 'chained.json')); f = q['frames'][0]; p = q['parts'][f[5]]; im = Image.open(M + q['sheets'][f[0]]).convert('RGBA').crop((f[1], f[2], f[1] + f[3], f[2] + f[4])); return im, round(p['ax'] * 2), round(p['ay'] * 2)
def look():
    g = Image.new('RGB', (2384, H), (236, 235, 240)); SPOT[0] = 0; a = Panel(seed=30); im, ax, ay = today(); im = im.resize((round(im.width * 1.5), round(im.height * 1.5)), 0); ax, ay = ax * 1.5, ay * 1.5
    a._shadow(im, 330 - ax, 306 - ay, 306); a._paste(im, 330 - ax, 306 - ay); a.hero(2343, 520, 306); g.paste(a.done().crop((96, 0, 693, H)), (0, 0)); x = 604
    for i, n in enumerate(('stand', 'roar', 'free')):
        b = Panel(seed=31 + i); y = 350 if n == 'free' else 306; b.circle(n, 400, 306) if i < 2 else None; b.put(n, 400, y); b.hero(2343, 590, y); g.paste(b.done().crop((104, 0, 692, H)), (x, 0)); x += 595
    return g
def shapes():
    N = [('today', None), ('new', 'stand'), ('1 the loose chain', 'lash2'), ('1 round a column', 'lash3'), ('2 he runs', 'run'), ('2 the end of the chain', 'yank'), ('3 round the post', 'wound1'), ('3 he runs it off', 'round'), ('the cage breaks', 'roar'), ('4 by his nose', 'sniff'), ('4 the leap', 'pounce'), ('5 out it comes', 'tear'), ('5 up', 'high'), ('5 it takes him along', 'towed'), ('the end', 'held')]
    o = Image.new('RGB', (2400, 1290), (236, 235, 240)); d = ImageDraw.Draw(o); d.text((8, 8), 'THE CHAINED ONE AS BLACK SHAPES', font=FN(24), fill=(28, 24, 40)); w = 476
    for i, (t, n) in enumerate(N):
        X, Y = 8 + (i % 5) * w, 46 + (i // 5) * 414; im = today()[0].resize([round(v * 1.5) for v in today()[0].size], 0) if n is None else act(n)[1]; m = im.crop(im.getbbox()).split()[3].point(lambda v: 255 if v > 90 else 0); k = min((w - 26) / m.width, 354 / m.height, 1.0); m = m.resize((round(m.width * k), round(m.height * k)), 0)
        d.rectangle([X, Y, X + w - 8, Y + 406], fill=(198, 194, 208)); o.paste((14, 11, 20), (X + (w - 8 - m.width) // 2, Y + 368 - m.height), m); d.text((X + 8, Y + 377), t, font=FN(19), fill=(120, 20, 60))
        z = m.resize((max(1, round(m.width / 1.5 / k)), max(1, round(m.height / 1.5 / k))), 0) if n in ('stand', None) else None
    o.save(f'{OUT}/shapes.png', optimize=True)
def page(parts, name, no, strip=False):
    o = Image.new('RGB', (2400, 3600), (236, 235, 240)); d = ImageDraw.Draw(o); d.text((8, 8), 'THE CHAINED ONE: HIS FIGHT, DRAWN', font=FN(28), fill=(28, 24, 40)); d.text((640, 17), f'A chain has a length. That is his whole fight. Nothing of this is built.  {no} of 2.', font=FN(18, False), fill=(90, 86, 104)); y = 48
    if strip:
        o.paste(look(), (8, y + 26)); x = 10
        for t, X in (('TODAY', 10), ('NEW: the great chain and its post, everywhere he goes', 614), ('NEW: his cage broken open', 1209), ('NEW: loose, and upright', 1804)): d.text((X, y + 1), t, font=FN(18), fill=(168, 28, 80))
        y += H + 32
    for bar, rows in parts:
        t = BARS[bar]; d.rectangle([0, y, 2400, y + 31], fill=(28, 24, 40)); d.text((8, y + 4), t[0], font=FN(20), fill=(255, 208, 110)); d.text((8 + d.textlength(t[0], font=FN(20)) + 26, y + 6), t[1], font=FN(17, False), fill=(236, 232, 240)); y += 33
        for no_, nm, what, trick, cost, ps in rows:
            if nm:
                t = (no_ + '  ' if no_ else '') + nm; d.text((8, y + 2), t, font=FN(20), fill=(168, 28, 80)); x = 8 + d.textlength(t, font=FN(20)) + 18; d.text((x, y + 5), what, font=FN(17), fill=(28, 24, 40)); y += 27; x = 8
                if trick: d.text((x, y), 'What you work out:', font=FN(15), fill=(20, 110, 124)); x += d.textlength('What you work out:', font=FN(15)) + 7; d.text((x, y), trick, font=FN(15, False), fill=(28, 24, 40)); x += d.textlength(trick, font=FN(15, False)) + 34
                d.text((x, y), 'To build:', font=FN(15), fill=(110, 100, 120)); d.text((x + d.textlength('To build:', font=FN(15)) + 7, y), cost, font=FN(15, False), fill=(90, 86, 104)); assert x + 80 + d.textlength(cost, font=FN(15, False)) < 2395, nm; y += 21
            n = len(ps); w = (2384 - 7 * (n - 1)) // n
            for i, (p, cap) in enumerate(ps): im = p.done(); q = (W - w) // 2 if n > 3 else 0; im = im.crop((q, 0, q + w, H)); X = 8 + i * (w + 7); o.paste(im, (X, y)); d.text((X + 2, y + H + 2), cap, font=FN(16, False), fill=(28, 24, 40))
            y += H + 26
    o = o.crop((0, 0, 2400, y + 4)); o.save(f'{OUT}/{name}', optimize=True); print(name, o.size)
if __name__ == '__main__':
    which = sys.argv[3] if len(sys.argv) > 3 else '12s'
    if '1' in which: page([(1, chain_act())], 'fight_drawn.png', 1, True)
    if '2' in which: page([(2, roar_act()), (3, loose_act())], 'fight_drawn_2.png', 2)
    if 's' in which: shapes()
