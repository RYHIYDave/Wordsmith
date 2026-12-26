# THE CENSOR'S NEW FIGHT, DRAWN: two pages of pictures, nothing of it built.  python3 tools/censor_fight_drawn.py <plates> <poses> <faces.json> <out dir> [move,...]
#   <plates>: day, half, dark, clean .png, his hall stitched from check_censor_anew.gd --what=plates (that part of the check is gone since the fight is built: commit cdc7d338 has it);  <poses>: tools/censor_fight_poses.ts;  faces.json: that check's
#   "PLATE faces" line. Where a thing lies is told in the plates' own dots; the floor's tiles are to_screen's.
import json, math, os, random, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
PL, PO, FA, OUT = sys.argv[1:5]
ONLY = sys.argv[5].split(',') if len(sys.argv) > 5 else None
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'godot', 'assets')
X0, Y0 = -1685, -204
plate = {k: Image.open(f'{PL}/{k}.png').convert('RGB') for k in ('day', 'half', 'dark', 'clean')}
A = {k: np.asarray(v).astype(np.float32) for k, v in plate.items()}
SUN = (A['day'].mean(2) - A['dark'].mean(2)) > 22          # where the day lies
HALF = (A['half'].mean(2) - A['dark'].mean(2)) > 22
_l = A['dark'].mean(2, keepdims=True); A['dark'] *= np.where(_l > 84, (84 + (_l - 84) * 0.22) / np.maximum(_l, 1), 1)    # (the day of the other windows, that still lies on the rows)
poses = json.load(open(f'{PO}/poses.json'))
fig = {k: Image.open(f'{PO}/{k}.png').convert('RGBA') for k in poses}
INK = Image.open(f'{ROOT}/fx/censor_anew_ink.png').convert('RGBA')
hud = json.load(open(f'{ROOT}/hud/hud.json')); HUDP = Image.open(f'{ROOT}/hud/hud.png').convert('RGBA')
WC = {k: tuple(int(v[i:i + 2], 16) for i in (1, 3, 5)) for k, v in hud['word_color'].items()}
def pic(k):
    x, y, w, h = hud['pics'][k][:4]; return HUDP.crop((x, y, x + w, y + h))
hd = json.load(open(f'{ROOT}/heroes/warrior.json')); hk = hd['keys'][1]; HT = {tuple(hk['at'][i:i + 3]): hk['at'][i + 3] for i in range(0, len(hk['at']), 4)}
HS = [Image.open(f'{ROOT}/heroes/{s}').convert('RGBA') for s in hd['sheets']]
SIDE = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side']
LIST = {'stand': 0, 'run': 2, 'slash': 19, 'slam': 20, 'roll': 39, 'ready': 47}
FACES = [(int((x - y) * 32 - X0), int((x + y) * 16 - Y0 - z * 39.2)) for x, y, z in json.load(open(FA))]
def world(p):
    a, b = (p[0] + X0) / 32, (p[1] + Y0) / 16; return np.array([(a + b) / 2, (b - a) / 2])
def scr(w): return ((w[0] - w[1]) * 32 - X0, (w[0] + w[1]) * 16 - Y0)
NIGHT = (0.42, 0.46, 0.66)

class Pic:
    """One picture: a piece of the hall, `z` dots of the page to one of the game's."""
    def __init__(s, look, x, y, w=790, h=355, z=1, shape=False):
        s.z, s.shape, s.x, s.y, s.w, s.h = z, shape, int(x), int(y), math.ceil(w / z), math.ceil(h / z); s.out = (w, h); s.rnd = random.Random(int(x * 7 + y))
        box = (s.y, s.y + s.h, s.x, s.x + s.w)
        s.a = A[look][box[0]:box[1], box[2]:box[3]].copy(); s.sun = SUN[box[0]:box[1], box[2]:box[3]] if look in ('day', 'half') else np.zeros((s.h, s.w), bool)
        if look == 'half': s.sun = HALF[box[0]:box[1], box[2]:box[3]]
        s.gy, s.gx = np.mgrid[box[0]:box[1], box[2]:box[3]].astype(np.float32)
        if shape:
            s.a[:] = (214, 217, 224); s.a[((s.gx - 1733) / 528) ** 2 + ((s.gy - 1236) / 264) ** 2 < 1] = (196, 198, 208)
    def over(s, im, x, y, al=1.0):
        im = im.convert('RGBA'); lay = Image.new('RGBA', (s.w, s.h)); lay.paste(im, (round(x) - s.x, round(y) - s.y)); n = np.asarray(lay).astype(np.float32); k = n[..., 3:] / 255 * al
        s.a = s.a * (1 - k) + n[..., :3] * k; return s
    def glow(s, p, r, col, k=0.6, flat=1.0):
        if s.shape: return s
        d = np.clip(1 - np.hypot(s.gx - p[0], (s.gy - p[1]) / flat) / r, 0, 1); d = np.round(d * 6) / 6
        s.a += (d ** 1.4)[..., None] * np.array(col, np.float32) * k; return s
    def dim(s, col=NIGHT):
        if not s.shape: s.a *= np.array(col, np.float32)
        return s
    def grey(s, mask, k=1.0):
        if s.shape: return s
        g = s.a.mean(2, keepdims=True) * np.array([0.94, 0.95, 1.0]); m = mask[..., None] * k; s.a = s.a * (1 - m) + g * m; return s
    def draw(s, f, al=1.0):
        lay = Image.new('RGBA', (s.w, s.h)); f(ImageDraw.Draw(lay), lambda p: (p[0] - s.x, p[1] - s.y)); return s.over(lay, s.x, s.y, al)
    def shade(s, p, r=30, k=0.42):
        if s.shape: return s
        d = np.hypot(s.gx - p[0], (s.gy - p[1]) * 2) < r; s.a[d] *= 1 - k; return s
    def him(s, name, p, al=1.0, cut=None, col=None, shade=True, flip=False):
        im = fig[name].copy(); ax, ay = poses[name]['at']
        if shade: s.shade(p, 40)
        n = np.asarray(im).copy()
        if cut is not None: n[..., 3] = np.where(cut(*np.mgrid[0:im.height, 0:im.width][::-1]), n[..., 3], 0)
        if s.shape: n[..., :3] = (15, 14, 22); al = 1.0 if al > 0.7 else al * 0.6
        elif col is not None: n[..., :3] = np.clip(n[..., :3] * np.array(col), 0, 255)
        im = Image.fromarray(n)
        if flip: im = im.transpose(Image.FLIP_LEFT_RIGHT); ax = im.width - ax
        return s.over(im, p[0] - ax, p[1] - ay, al)
    def spot(s, name, what, p): q = poses[name][what]; a = poses[name]['at']; return (p[0] + q[0] - a[0], p[1] + q[1] - a[1])
    def hero(s, side, lst, k, p, grey=False, light=1.0):
        i, l = SIDE.index(side), LIST[lst]; n = hk['lens'][i][l]; f = hd['frames'][HT[(i, l, min(n - 1, int(k * n)))]]; q = hd['parts'][f[5]]
        im = HS[f[0]].crop((f[1], f[2], f[1] + f[3], f[2] + f[4])); s.shade(p, 20).glow((p[0], p[1] - 26), 58, (30, 190, 215), 0.34 * light)
        a = np.asarray(im).astype(np.float32).copy()
        if s.shape: a[..., :3] = (196, 44, 52)
        elif grey: a[..., :3] = a[..., :3].mean(2, keepdims=True)
        return s.over(Image.fromarray(a.astype(np.uint8)), p[0] - q['ax'] * q['density'], p[1] - q['ay'] * q['density'])
    def strip(s, o, p, half, row, al=1.0, mask=None, room=1.6, u=(0, 1), col=None):
        a, b = world(o), world(p); d = b - a; L = np.hypot(*d); w = np.array([d[1], -d[0]]) / L * half * room
        if w.sum() > 0: w = -w
        a, b = a + d * u[0], a + d * u[1]; P = [scr(a + w), scr(b + w), scr(a - w)]; tw, th = 768 * (u[1] - u[0]), 96
        M = np.array([[(P[1][0] - P[0][0]) / tw, (P[2][0] - P[0][0]) / th, P[0][0] - s.x], [(P[1][1] - P[0][1]) / tw, (P[2][1] - P[0][1]) / th, P[0][1] - s.y], [0, 0, 1]]); I = np.linalg.inv(M)
        t = INK.crop((int(768 * u[0]), row * 96, int(768 * u[1]), row * 96 + 96)); im = t.transform((s.w, s.h), Image.AFFINE, tuple(I[0]) + tuple(I[1]), Image.NEAREST); n = np.asarray(im).astype(np.float32).copy()
        if mask is not None: n[..., 3] *= mask
        if col is not None: n[..., :3] = col
        k = n[..., 3:] / 255 * al; s.a = s.a * (1 - k) + n[..., :3] * k; return n[..., 3] > 30
    def stroke(s, o, p, half=0.55, row=0, u1=1.0, dries=True):
        """A bar of ink; where the day lies on it, it has dried."""
        wet = ~s.sun if dries else np.ones_like(s.sun)
        if s.shape: s.strip(o, p, half, row, u=(0, u1), col=(15, 14, 22)); return s
        if dries: s.strip(o, p, half * 1.5, 10, 0.8, s.sun)
        s.strip(o, p, half, row, 1, wet, u=(0, u1)); s.strip(o, p, half, row + 4, 1, wet, u=(0, u1))
        if dries:
            for i in range(26):
                k = s.rnd.random(); x, y = o[0] + (p[0] - o[0]) * k + s.rnd.uniform(-14, 14), o[1] + (p[1] - o[1]) * k + s.rnd.uniform(-7, 7); i, j = int(y - s.y), int(x - s.x)
                if 0 <= i < s.h and 0 <= j < s.w and s.sun[i, j]: s.draw(lambda g, q: g.line([q((x, y)), q((x + 3, y - 9)), q((x + 1, y - 17))], fill=(240, 240, 232, 120), width=2))
        return s
    def beads(s, o, p, half=0.55, k=0.6, n=90):
        """WHERE IT WILL FALL: ink beads out of the stone and creeps together."""
        a, b = world(o), world(p); d = b - a; L = np.hypot(*d); w = np.array([d[1], -d[0]]) / L * half
        def f(g, q):
            for i in range(int(n * L / 6)):
                t, v = s.rnd.random(), s.rnd.uniform(-1, 1); c = scr(a + d * t + w * v); r = (1.5 + 6.5 * s.rnd.random() ** 2) * (0.5 + k); e = abs(v) > 0.72; m = q(c)
                g.ellipse((m[0] - r * 1.7, m[1] - r * 0.8, m[0] + r * 1.7, m[1] + r * 0.8), fill=(6, 7, 16, 255), outline=(255, 79, 138, 255) if e and s.rnd.random() < 0.6 and not s.shape else None)
                if r > 3 and not s.shape: g.line((m[0] - r * 0.8, m[1] - r * 0.35, m[0], m[1] - r * 0.45), fill=(190, 212, 232, 255))
                if s.rnd.random() < 0.4: h = scr(a + d * (t + 0.05 * s.rnd.random() + 0.02) + w * v); h = q(h); g.line((m[0], m[1], h[0], h[1]), fill=(6, 7, 16, 255), width=2)
        return s.draw(f)
    def ray(s, frm, to, r0, r1, col=(255, 226, 160), k=0.42, pool=0, fade=False):
        """A beam of light from a point to the floor."""
        dx, dy = to[0] - frm[0], to[1] - frm[1]; L = math.hypot(dx, dy); nx, ny = -dy / L, dx / L; im = Image.new('L', (s.w, s.h)); g = ImageDraw.Draw(im); q = lambda p: (p[0] - s.x, p[1] - s.y)
        g.polygon([q((frm[0] + nx * r0, frm[1] + ny * r0)), q((to[0] + nx * r1, to[1] + ny * r1)), q((to[0] - nx * r1, to[1] - ny * r1)), q((frm[0] - nx * r0, frm[1] - ny * r0))], fill=255)
        m = np.asarray(im).astype(np.float32) / 255
        if s.shape: s.a = s.a * (1 - m[..., None] * 0.8) + np.array((255, 214, 120)) * m[..., None] * 0.8; return s
        if fade: m = m * np.clip((to[1] - 10 - s.gy) / 150, 0, 1)
        s.a += m[..., None] * np.array(col, np.float32) * k
        if pool: s.glow(to, pool, col, 0.75, 0.5)
        return s
    def splash(s, p, n=40, r=60, up=50, seed=1, col=(6, 7, 16)):
        R = random.Random(seed)
        def f(g, q):
            for i in range(n):
                a = R.uniform(-math.pi, 0); d = r * R.random() ** 0.6; x, y = p[0] + math.cos(a) * d, p[1] + math.sin(a) * up * R.random(); z = R.uniform(1, 4.4); m = q((x, y)); g.ellipse((m[0] - z, m[1] - z * 1.5, m[0] + z, m[1] + z * 1.5), fill=col + (255,))
        return s.draw(f)
    def eyes(s, heads, col=(255, 214, 120), k=0.9, r=26):
        for x, y in heads:
            s.glow((x, y), r, col, k)
            s.draw(lambda g, q: [g.rectangle((q((x + d, y))[0], q((x + d, y))[1], q((x + d, y))[0] + 2, q((x + d, y))[1] + 1), fill=(255, 250, 220, 255)) for d in (-5, 2)])
        return s
    def sign(s, w, p, z=2, trail=None):
        c = WC[w]
        if trail:
            for i, t in enumerate(trail): s.glow(t, 13 - i * 0.6, c, 0.75)
        s.glow(p, 34, c, 0.9); im = pic('word:' + w); im = im.resize((im.width * z, im.height * z), 0); return s.over(im, p[0] - im.width / 2, p[1] - im.height / 2)
    def button(s, word, state='on', x=None, y=5):
        """The hero's own button, as it stands on the screen: his move, and the word in it."""
        z = 1 if s.z == 2 else 2; W, H = 66 * z, 32 * z; x = s.w - W - 12 * z if x is None else x; bx, by = s.x + x, s.y + y
        if s.shape: return s
        def f(g, q):
            a = q((bx, by)); g.rectangle((a[0], a[1], a[0] + W, a[1] + H), fill=(42, 36, 102, 255), outline=(122, 116, 200, 255), width=z); g.rectangle((a[0] + 36 * z, a[1] + 4 * z, a[0] + 62 * z, a[1] + 28 * z), fill=(14, 12, 36, 255))
        s.draw(f); im = pic('ability:strike'); im = im.resize((int(28 * z), int(28 * z)), 0); s.over(im, bx + 3 * z, by + 2 * z)
        if state != 'gone':
            im = pic('word:' + word); im = im.resize((im.width * z, im.height * z), 0); s.over(im, bx + 37 * z, by + 4 * z)
        if state in ('struck', 'gone'):
            t = INK.crop((0, 0, 768, 96)).resize((46 * z, 20 * z), 0).rotate(12, expand=True); s.over(t, bx + 26 * z, by + 2 * z)
        return s
    def done(s):
        im = Image.fromarray(np.clip(s.a, 0, 255).astype(np.uint8)); return (im.resize((s.w * s.z, s.h * s.z), 0) if s.z >= 1 else im.resize((round(s.w * s.z), round(s.h * s.z)), Image.LANCZOS)).crop((0, 0) + s.out)
def lerp(a, b, k): return (a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k)
def fire(P, o, p, half, n=70, seed=3, cols=((168, 40, 16), (224, 80, 24), (255, 138, 42), (255, 194, 74), (255, 240, 160))):
    R = random.Random(seed); a, b = world(o), world(p); d = b - a; w = np.array([d[1], -d[0]]) / np.hypot(*d) * half
    pts = sorted([scr(a + d * R.uniform(0.02, 0.94) + w * R.uniform(-0.9, 0.9)) for _ in range(n)], key=lambda q: q[1])
    for i in range(7): P.glow(lerp(o, p, (i + 0.5) / 7), 60, (255, 120, 40), 0.3, 0.6)
    def f(g, q):
        for x, y in pts:
            h = R.uniform(10, 34); m = q((x, y)); r = R.uniform(3, 6)
            for c, k in zip(cols[1:], (1, 0.78, 0.55, 0.3)): g.polygon([(m[0] - r * k, m[1]), (m[0] + r * k, m[1]), (m[0] + R.uniform(-3, 3), m[1] - h * k)], fill=c + (255,))
    return P.draw(f)
def clean(P, heads):
    """These busts with the ink run off them: their heads and shoulders."""
    if P.shape: return P
    C = A['clean'][P.y:P.y + P.h, P.x:P.x + P.w]
    for x, y in heads: m = ((P.gx - x) / 13) ** 2 + ((P.gy - y - 6) / 20) ** 2 < 1; P.a[m] = C[m]
    return P
def runoff(P, heads, seed=4):
    R = random.Random(seed)
    def f(g, q):
        for x, y in heads:
            for i in range(3): u = x + R.uniform(-7, 7); m = q((u, y + 4)); g.line((m[0], m[1], m[0] + R.uniform(-1, 1), m[1] + R.uniform(18, 48)), fill=(6, 7, 16, 255), width=2)
    return P.draw(f)
def wave(P, c, r, h=46, seed=2, only=None, thick=0.16):
    """Ink standing up in a ring round `c` (floor, `r` dots wide), torn along its top."""
    R = random.Random(seed); N = 150; H = [h * (0.5 + 0.35 * math.sin(i * 0.5) + 0.5 * R.random()) for i in range(N)]
    def arc(i0, i1):
        def f(g, q):
            for i in range(i0, i1):
                a0, a1 = i / N * math.tau, (i + 1.3) / N * math.tau
                if only and not only(a0): continue
                A0, A1 = (c[0] + math.cos(a0) * r, c[1] + math.sin(a0) * r / 2), (c[0] + math.cos(a1) * r, c[1] + math.sin(a1) * r / 2); hh = H[i % N]; lean = 0.16 * hh
                T = (A0[0] + math.cos(a0) * lean, A0[1] - hh + math.sin(a0) * lean / 2); B0 = lerp(c, A0, 1 - thick); B1 = lerp(c, A1, 1 - thick)
                g.polygon([q(B0), q(A0), q(T), q((A1[0], A1[1] - hh * 0.7)), q(A1), q(B1)], fill=(84, 86, 100, 255) if P.shape else (6, 7, 16, 255))
                if not P.shape and i % 3: g.line([q((T[0], T[1] + 2)), q((A1[0], A1[1] - hh * 0.7 + 2))], fill=(150, 176, 204, 255), width=2)
                if not P.shape and i % 5 == 0: g.line([q(lerp(A0, T, 0.75)), q(lerp(A0, T, 0.2))], fill=(64, 88, 122, 255), width=2)
        return f
    P.draw(arc(N // 2, N)); return lambda: P.draw(arc(0, N // 2))
def flakes(P, name, p, k, seed=5):
    """Old paint: he cracks in plates, and they go."""
    im = np.asarray(fig[name]).copy(); ax, ay = poses[name]['at']; yy, xx = np.nonzero(im[..., 3] > 40); R = random.Random(seed); cell = {}
    for y, x in zip(yy, xx): cell.setdefault((x // 7 + (y // 9) % 2, y // 9), []).append((y, x))
    gone = np.zeros(im.shape[:2], bool); fly = []; top, low = yy.min(), yy.max()
    for c, pts in cell.items():
        h = (pts[0][0] - top) / (low - top)
        if R.random() < k * (1.5 - 1.1 * h):
            col = tuple(int(v) for v in np.mean([im[a][:3] for a in pts], 0))
            for a in pts: gone[a] = True
            fly.append((pts[0][1] - ax + p[0], pts[0][0] - ay + p[1], col))
    im[gone, 3] = 0; keep = fig[name]; fig[name] = Image.fromarray(im); P.him(name, p); fig[name] = keep
    def f(g, q):
        for x, y, col in fly:
            d = R.random() ** 0.8 * 170 * k; m = q((x + d * 1.1 + R.uniform(-8, 8), y - d * 0.45 + R.uniform(-14, 14))); z = R.uniform(1.5, 5); g.polygon([(m[0] - z, m[1]), (m[0], m[1] - z * 0.8), (m[0] + z, m[1] + 1), (m[0] + 1, m[1] + z * 0.7)], fill=(15, 14, 22, 255) if P.shape else col + (255,))
    return P.draw(f)

# --- THE PICTURES ----------------------------------------------------------------------------------------------------------------------------------------
G4, G1, GL = [(1831, 906), (1858, 898)], [(1448, 972), (1478, 963), (1494, 958), (1508, 982)], [(2118, 1330), (2146, 1322), (2166, 1300), (2184, 1316)]
def m1a(P):
    h = (1720, 1290); 
    for n, p, a in (('glideR', (1410, 1130), 0.22), ('glideR', (1500, 1106), 0.34), ('glideF', (1610, 1100), 0.5)): P.him(n, p, a, shade=False)
    P.hero('back', 'ready', 0.3, h); return P.him('glideF', (1745, 1130))
def m1b(P): 
    P.beads((1560, 1190), (1800, 1330), 0.62, 0.6); P.hero('sideL', 'ready', 0.3, (1735, 1296)); return P.him('windF', (1530, 1170))
def m1c(P):
    P.stroke((1560, 1190), (1800, 1330), 0.62, 0); P.hero('sideL', 'slash', 0.45, (1650, 1160)); return P.him('cutF', (1530, 1170)).splash((1640, 1230), 26, 90, 60)
def m1d(P):
    P.stroke((1850, 1210), (1590, 1070), 0.62, 0); P.hero('side', 'slash', 0.5, (1800, 1090)); return P.him('cutL', (1880, 1190))
def m2a(P): 
    P.stroke((1500, 1220), (1745, 1360), 0.55, 1); P.beads((1880, 1230), (1640, 1370), 0.55, 0.5); P.hero('side', 'run', 0.4, (1800, 1332)); return P.him('cutF2', (1476, 1210))
def m2b(P):
    P.stroke((1500, 1220), (1745, 1360), 0.55, 1)
    for p, a in (((1540, 1190), 0.25), ((1660, 1170), 0.4)): P.him('glideR', p, a, shade=False)
    P.beads((1905, 1240), (1650, 1390), 0.6, 1.0, 130); P.hero('frontL', 'roll', 0.3, (1850, 1360)); return P.him('highF', (1880, 1190))
def m2c(P):
    P.stroke((1500, 1220), (1745, 1360), 0.55, 1); P.stroke((1905, 1235), (1590, 1400), 0.62, 2); P.splash((1740, 1320), 40, 130, 60, 7)
    P.hero('back', 'slash', 0.45, (1880, 1310)); return P.him('slamF', (1905, 1230), flip=True)
def m3a(P):
    P.hero('sideL', 'ready', 0.3, (1772, 1410)); p = (1610, 1412); P.him('pointF', p); t = P.spot('pointF', 'tip', p)
    P.draw(lambda g, q: [g.line([q((t[0] + 6 + i * 3, t[1] + 2 + i * 1.1 + math.sin(i * 0.5) * 2)), q((t[0] + 10 + i * 3, t[1] + 3 + i * 1.1 + math.sin(i * 0.5 + .5) * 2))], fill=(6, 7, 16, 255), width=5 if i < 18 else 3) for i in range(19)]); return P.button('fire', 'struck')
def m3b(P):
    P.hero('sideL', 'stand', 0.3, (1772, 1410), light=0.4); p = (1610, 1412); P.him('drinkF', p); w = (1706, 1318); T = [(1714 + i * 6, 1326 + i * i * 0.7 + i * 2) for i in range(10)]
    P.sign('fire', w, 2, T); return P.button('fire', 'gone')
def m3c(P):
    o, e = (1610, 1404), (1800, 1500); P.stroke(o, e, 0.62, 0, dries=False); fire(P, o, e, 0.6); p = (1590, 1406); P.hero('front', 'roll', 0.35, (1760, 1392)); P.him('cutF', p, col=(1.25, 1.02, 0.86)); t = P.spot('cutF', 'tip', p)
    P.sign('fire', (p[0] + 118, p[1] - 128), 1); return P.button('fire', 'gone')
def m3d(P):
    p = (1610, 1412); P.him('hurtF', p, col=(1.3, 1.15, 1.05)); P.hero('sideL', 'slash', 0.4, (1700, 1414)); T = [(1690 + i * 6, 1318 + (i - 6) ** 2 * 0.6) for i in range(9)]
    P.sign('fire', (1752, 1330), 2, T); return P.button('fire', 'on')
def shafts(P, ks):
    # (the day as it falls: from high over the rows of faces on the left down to its strips on the floor)
    F = [(1330, 1082), (1460, 1096), (1600, 1108), (1760, 1118), (1920, 1112), (2060, 1096)]
    for f, k in zip(F, ks):
        if k > 0: P.ray((f[0] - 566, f[1] - 509), f, 40, 50, (255, 240, 200), 0.24 * k, fade=True)
    return P
def m4a(P):
    shafts(P, (1, 1, 1, 1, 1, 1))
    for p, a in (((1400, 940), 0.25), ((1330, 880), 0.4)): P.him('climb', p, a, shade=False)
    P.hero('backL', 'run', 0.4, (1510, 1078)); P.him('climb', (1256, 812), shade=False); return P.splash((1330, 880), 30, 70, 40, 3)
def strikeout(P, xs, seed=9):
    R = random.Random(seed)
    for x in xs: P.strip((x - 70, 1010 + R.uniform(-8, 8)), (x + 120, 1150 + R.uniform(-8, 8)), 0.9, R.randrange(4), 0.9)
    return P
def m4b(P):
    shafts(P, (0, 0, 0.5, 1, 1, 1)); p = (1240, 770); P.him('topcut', p, shade=False)
    t = INK.crop((0, 0, 768, 96)).resize((520, 74), 0).rotate(-9, expand=True); P.over(t, 1310, 640); P.splash((1560, 740), 60, 220, 60, 4); return P.hero('backL', 'run', 0.7, (1440, 1084))
def dark(P): return P.dim((0.5, 0.54, 0.74))
def m4c(P): dark(P); P.glow((1700, 1230), 190, (40, 150, 170), 0.32, 0.6); P.hero('backL', 'ready', 0.3, (1700, 1250), light=1.8); p = (1470, 1150); return P.him('stand', p, col=(0.6, 0.64, 0.8)).glow(P.spot('stand', 'mask', p), 20, (255, 60, 110), 0.22)
def m5a(P):
    dark(P); p = (1640, 1412); m = P.spot('selfF', 'mask', p); C = (0.85, 0.88, 1.0); P.him('selfF', p, 0.28, col=C); P.him('selfF', p, 1, lambda x, y: x < 266 + 5 * np.sin(y * 0.5) + 4 * np.sin(y * 1.7), C, False); P.splash((p[0] + 12, p[1] - 70), 30, 46, 70, 6)
    im = INK.crop((0, 0, 768, 96)).resize((96, 26), 0).rotate(-10, expand=True); P.over(im, m[0] - 62, m[1] - 18); return P.hero('sideL', 'ready', 0.3, (1782, 1410), light=1.4)
TR = [(1560, 1130), (1592, 1150), (1628, 1163), (1668, 1170), (1708, 1182), (1742, 1202), (1764, 1228)]
def trail(P, pts):
    for i in range(len(pts) - 1): P.strip(pts[i], pts[i + 1], 0.36, i % 4, 0.35 + 0.65 * i / len(pts)); P.strip(pts[i], pts[i + 1], 0.36, 4 + i % 4, 0.2 + 0.8 * i / len(pts)); P.splash(pts[i], 7, 16, 6, i + 11)
    return P
def m5b(P):
    dark(P); P.glow((1880, 1270), 210, (40, 150, 170), 0.34, 0.6); trail(P, TR); P.hero('sideL', 'ready', 0.3, (1880, 1286), light=1.8)
    e = np.asarray(fig['windF'])[..., 3] > 40; rim = e & ~(np.roll(e, 3, 1) & np.roll(e, -3, 1) & np.roll(e, 2, 0)); n = np.zeros(e.shape + (4,), np.uint8); n[rim & (np.mgrid[0:e.shape[0], 0:e.shape[1]][1] > 246)] = (120, 230, 240, 205) if not P.shape else (15, 14, 22, 255); a = poses['windF']['at']; return P.over(Image.fromarray(n), 1766 - a[0], 1226 - a[1])
def m5c(P):
    dark(P); trail(P, TR); P.glow((1880, 1240), 200, (40, 150, 170), 0.3, 0.6); P.stroke((1790, 1230), (1980, 1345), 0.62, 0); P.hero('front', 'roll', 0.35, (1960, 1255), light=1.6); return P.him('cutF', (1764, 1222), col=(0.9, 0.93, 1.05)).splash((1764, 1160), 46, 80, 90, 8)
HU = (1980, 1130)
def hushed(P, r): return ((P.gx - HU[0]) ** 2 + ((P.gy - HU[1]) * 2) ** 2) < r * r
def m6a(P): p = (1640, 1406); P.beads((1590, 1392), (1690, 1424), 0.8, 0.6, 260); P.him('hush0', p); return P.hero('sideL', 'stand', 0.3, (1782, 1408))
def lee(P): d = np.arctan2((P.gy - HU[1]) * 2, P.gx - HU[0]); b = math.atan2((1350 - HU[1]) * 2, 2150 - HU[0]); return (np.abs(d - b) < 0.24) & (np.hypot(P.gx - HU[0], (P.gy - HU[1]) * 2) > 440)
def m6b(P):
    P.grey(hushed(P, 330)); w = wave(P, HU, 330, 34, 2, lambda a: abs(math.cos(a) * 330 + HU[0] - 1733) / 830 + abs(math.sin(a) * 165 + HU[1] - 1236) / 415 < 0.86); P.him('hush1', HU, col=(0.85, 0.85, 0.9)); w(); P.hero('front', 'run', 0.4, (2190, 1384)); return P
def m6c(P):
    P.grey(~lee(P)); v = wave(P, HU, 520, 40, 3, lambda a: abs(a - 1.2) > 0.27 and abs(math.cos(a) * 520 + HU[0] - 1733) / 830 + abs(math.sin(a) * 260 + HU[1] - 1236) / 415 < 0.8); v(); P.him('hush1', HU, col=(0.85, 0.85, 0.9)); P.hero('backL', 'stand', 0.3, (2196, 1388)); P.sign('fire', (2230, 1330), 1); return P
def m7a(P):
    dark(P); P.glow((1845, 930), 150, (255, 214, 130), 0.3); clean(P, G4); runoff(P, G4); P.eyes(G4[:1], k=0.5); P.hero('back', 'slash', 0.45, (1800, 985), light=1.5); P.him('glideR', (1590, 1060), col=(0.85, 0.88, 1)); return P
BM = (1560, 1250)
def m7b(P):
    dark(P); P.stroke((1460, 1290), (1800, 1120), 0.62, 1); P.stroke((1850, 1290), (1640, 1180), 0.6, 2)
    clean(P, G4); P.ray((1845, 900), BM, 12, 70, pool=130); m = np.hypot(P.gx - BM[0], (P.gy - BM[1]) * 2) < 150
    if not P.shape: P.a[m] = P.a[m] * 0.25 + A['clean'][P.y:P.y + P.h, P.x:P.x + P.w][m] * np.array([1.0, 0.9, 0.7]) * 0.95
    P.eyes(G4); P.hero('sideL', 'slam', 0.45, (1650, 1268), light=1); return P.him('coverF', (1545, 1250), col=(1.35, 1.2, 1.0))
def m7c(P):
    dark(P); P.glow((1845, 930), 170, (255, 214, 130), 0.5); clean(P, G4[1:]); P.eyes(G4[1:]); P.him('paintR', (1786, 1000), col=(1, 0.98, 1)); return P.hero('back', 'slash', 0.45, (1716, 1004), light=1.2)
def m8a(P):
    dark(P); p = (1733, 1190); R = random.Random(3)
    def f(g, q):
        for i in range(9):
            a, tw = i / 9 * math.tau, 1.1 + 0.4 * R.random(); far0 = 300 + 90 * R.random()
            for lay in (0, 1):
                for j in range(90):
                    k = j / 89; r = far0 * (1 - k) ** 1.15 + 24; b = a + tw * k; m = q((p[0] + math.cos(b) * r, p[1] + math.sin(b) * r / 2)); w = 3 + 13 * k ** 0.7 + 3 * math.sin(j * 0.33 + i) * k
                    if lay == 0: g.ellipse((m[0] - w * 1.3, m[1] - w * 0.65, m[0] + w * 1.3, m[1] + w * 0.65), fill=(6, 7, 16, 255))
                    elif not P.shape and (j // 6 + i) % 3 == 0: g.ellipse((m[0] - w * 0.6, m[1] - w * 0.5 - 1, m[0] + w * 0.4, m[1] - w * 0.5), fill=(150, 176, 204, 255))
    P.draw(f)
    P.him('spin0', p, 0.3, shade=False); P.him('spin1', p, 1, col=(0.9, 0.93, 1.05)); P.splash(p, 40, 90, 60, 5); return P.hero('away', 'run', 0.5, (1890, 1310), light=1.5)
def flood(P, r):
    m = (np.hypot(P.gx - 1733, (P.gy - 1190) * 2) < r) & (np.abs(P.gx - 1733) / 830 + np.abs(P.gy - 1236) / 415 < 0.86) & (P.gy > 880); w = np.sin(P.gx * 0.05 + np.sin(P.gy * 0.09) * 2) + np.sin(P.gy * 0.23 + P.gx * 0.02)
    return m, w
def m8b(P):
    dark(P); P.glow((1845, 930), 120, (255, 214, 130), 0.4); m, w = flood(P, 330); P.a[m] = (112, 114, 128) if P.shape else (6, 7, 16)
    if not P.shape: P.a[m & (np.abs(w) < 0.05)] = (40, 58, 88)
    v = wave(P, (1733, 1190), 330, 74, 6); P.him('spin2', (1733, 1190), col=(0.9, 0.93, 1.05)); clean(P, G4); P.eyes(G4); v(); return P.hero('back', 'run', 0.4, (2010, 1330), light=1.5)
BF = (2000, 1280)
def m8c(P):
    dark(P); m, w = flood(P, 2000); P.a[m] = (6, 7, 16)
    if not P.shape: P.a[m & (np.abs(w) < 0.045)] = (40, 58, 88); P.a[m & (np.abs(w - 0.9) < 0.02)] = (110, 134, 164)
    d = np.hypot(P.gx - BF[0], (P.gy - BF[1]) * 2); i = d < 118 + 9 * np.sin(np.arctan2(P.gy - BF[1], P.gx - BF[0]) * 9); C = A['clean'][P.y:P.y + P.h, P.x:P.x + P.w]
    P.a[i] = (C[i] * np.array([1.15, 1.02, 0.8])) if not P.shape else (255, 214, 120)
    clean(P, G4); P.ray((1845, 900), BF, 12, 62, k=0.34); P.eyes(G4); P.him('hush1', (1690, 1180), col=(0.85, 0.88, 1)); return P.hero('backL', 'ready', 0.3, (2000, 1290))
EN = (1733, 1180)
def m9a(P):
    dark(P)
    if not P.shape: C = A['clean'][P.y:P.y + P.h, P.x:P.x + P.w]; P.a = P.a * 0.55 + C * 0.4
    R = random.Random(1); H = [f for f in FACES if P.x < f[0] < P.x + P.w and P.y < f[1] < P.y + P.h]
    P.eyes([(x, y) for x, y in H], k=0.4, r=16)
    for f in R.sample(H, min(22, len(H))): P.ray(f, (EN[0], EN[1] - 70), 3, 12, k=0.17)
    P.glow((EN[0], EN[1] - 60), 190, (255, 226, 160), 0.7); P.him('end0', EN, col=(1.25, 1.15, 1.0)); return P.hero('backL', 'stand', 0.3, (1870, 1240))
def m9b(P): P.glow((1520, 1090), 150, (255, 226, 160), 0.35); flakes(P, 'end1', (1500, 1150), 0.4); return P.hero('sideL', 'stand', 0.3, (1650, 1148))
def m9c(P):
    h = (1650, 1148); R = random.Random(8)
    for i, w in enumerate(('fire', 'frost', 'power', 'swift', 'lightning', 'poison', 'volatile')):
        k = (i + 0.6) / 7; q = (1470 + 180 * k + 0, 1134 - math.sin(k * math.pi) * (46 + 54 * (i % 2)) - 20); P.sign(w, q, 1, [(q[0] - 7 * j, q[1] + (4 * j if k < 0.5 else -4 * j)) for j in range(1, 7)])
    def f(g, q):
        for _ in range(150):
            m = q((1470 + R.gauss(0, 36), 1148 + R.gauss(0, 10))); z = R.uniform(1.5, 4.5); g.polygon([(m[0] - z, m[1]), (m[0], m[1] - z * 0.7), (m[0] + z, m[1] + 0.5), (m[0], m[1] + z * 0.6)], fill=R.choice([(16, 24, 40, 255), (184, 186, 194, 255), (9, 12, 24, 255), (246, 241, 230, 255), (208, 190, 156, 255)]))
    P.draw(f); return P.hero('sideL', 'stand', 0.6, h, light=2)

W3, W4 = 790, 590
Z2 = lambda x, y, w=W3: dict(x=x - math.ceil(w / 2) // 2, y=y - 170, z=2, w=w)       # (close: `y` his feet)
far = lambda x, y, w=W3: dict(x=x - int(w * 0.75), y=y - 266, z=2 / 3, w=w)              # (the hall)
wide = lambda x, y, w=W3: dict(x=x - w // 2, y=y - 178, w=w)
MOVES = {
 '1': ('1  THE STROKE', 'His everyday blow, half of all he does: one great stroke out of his whole body.', [
   (m1a, 'day', wide(1650, 1140, W4), 'He glides, leaning, in a curve. Never straight at him.'), (m1b, 'day', wide(1660, 1185, W4), 'He winds right round. Ink beads where it will fall.'),
   (m1c, 'day', wide(1660, 1185, W4), 'From the ground up. The bar lies there, wet.'), (m1d, 'day', wide(1740, 1180, W4), 'Where the day lies on it, it has dried already.')], 'His ink dries at once where the day lies. Fight him in the light.', 'Small. The cut is made; new are the curve he glides in and ink that dries in the light.', 2),
 '2': ('2  THE CROSS', 'Two strokes without a stop: the second falls where the hero runs to.', [
   (m2a, 'day', wide(1690, 1185), 'The first. The hero runs, and ink beads ahead of him.'), (m2b, 'day', wide(1740, 1190), 'He is across the floor already, the brush over his head.'), (m2c, 'day', wide(1740, 1220), 'Down. Where the two cross the ink stands deep.')],
   'He aims at where you run. Turn on your heel, and he strikes the empty floor beside you.', 'Small. Both blows are made; new is the quick glide between them.', 1),
 '3': ('3  HE TAKES YOUR WORD', 'No other boss does this. A black bar lies over the word on the hero\'s own button, and from now on HE strikes with it.', [
   (m3a, 'dark', Z2(1690, 1412, W4), 'One line through the air. The word is struck out.'), (m3b, 'dark', Z2(1690, 1412, W4), 'It tears loose and flies into his brush.'), (m3c, 'dark', Z2(1690, 1412, W4), 'It was Fire: now his strokes burn.'), (m3d, 'dark', Z2(1690, 1412, W4), 'Three blows while it glows, and it flies home.')],
   'He takes the word you used last. Feed him your weakest.', 'Large. A word locked on the button, and his ink in the colours of the words. The first to build.', 1),
 '5': ('5  THE LIGHT STRUCK OUT', 'He runs up over the rows of faces and strikes out the day itself, shaft after shaft.', [
   (m4a, 'day', far(1560, 852), 'Up the wall, over the heads, ink running down behind him.'), (m4b, 'half', far(1560, 852), 'One stroke through each shaft: it goes out, and its strip on the floor with it.'), (m4c, 'dark', wide(1610, 1165), 'Dark. Now the hero is the brightest thing in the hall.')],
   'He needs a stroke for each shaft. Every blow that reaches him up there saves one, to dry ink by later.', 'Middling. The window can go black already; new are the climb and single shafts.', 1),
 '6': ('6  HE STRIKES HIMSELF OUT', 'A bar across his own mask, and he is not there.', [
   (m5a, 'dark', Z2(1700, 1412), 'The brush goes over his own eyes.'), (m5b, 'dark', wide(1760, 1180), 'Gone. Only his wet hem on the floor, and the hero\'s own glow on an edge.'), (m5c, 'dark', wide(1810, 1190), 'The stroke comes from where the trail ends.')],
   'Do not look for him. Watch the floor, and strike where the wet is newest.', 'Small to middling. The trail is there today; new are his going and his coming back.', 0),
 '4': ('4  THE HUSH', 'A finger on his mask, and a wave goes out that wipes the colour and the words out of the hall.', [
   (m6a, 'day', Z2(1700, 1412), 'Finger to the mask. Ink gathers under his hem.'), (m6b, 'day', far(1990, 1200), 'One turn, and it rolls out. Behind it everything is grey.'), (m6c, 'day', far(1990, 1200), 'Behind a bust the wave does not reach: there the colour stays, and the words.')],
   'Put a bust between him and you.', 'Middling. The turn is made; new are the grey and the lee behind each group of busts.', 1),
 '7': ('7  THE FACES OPEN THEIR EYES', 'Every face in the hall he once painted over. Strike one, and it looks at him.', [
   (m7a, 'dark', wide(1740, 990), 'The ink runs off its eyes.'), (m7b, 'dark', far(1690, 1100), 'It opens them: a beam across the hall. His strokes dry in it, and he covers his mask.'), (m7c, 'dark', Z2(1780, 1004), 'He hurries to paint them shut again, his back to the hero.')],
   'Lead him into the beam: blinded, he is struck double. Then wait for him at that bust.', 'Large. Ten groups of busts, each with eyes that open; a beam that dries; he blind.', 1),
 '8': ('8  THE FLOOD', 'Once round himself, and all the ink in the hall stands up.', [
   (m8a, 'dark', wide(1750, 1160), 'It runs back to him over the floor, from everywhere.'), (m8b, 'dark', far(1760, 1130), 'From wall to wall.'), (m8c, 'dark', far(1800, 1130), 'In a beam it dries round the hero\'s feet. Nowhere else.')],
   'Keep one face open for this. He knows it too, and paints them shut first.', 'Middling, once the beams of 7 are there.', 1),
 'E': ('THE END', 'Every face he ever painted over looks at him.', [
   (m9a, 'dark', far(1733, 1010), 'All the eyes, all the beams, and he in the middle.'), (m9b, 'clean', Z2(1560, 1150), 'He dries, and cracks, and comes off in flakes like old paint.'), (m9c, 'clean', Z2(1560, 1150), 'The words he took fly home, each in its colour. It is day.')],
   None, 'Middling. Five seconds.', 0),
}
F = lambda n, b=False: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if b else ''), n)
BG, DARK, RED, GOLD, TXT = (238, 236, 242), (26, 24, 38), (176, 30, 84), (255, 208, 112), (28, 26, 40)
def make(c, w=None, shape=False):
    f, look, at, _ = c; at = dict(at); return f(Pic(look, shape=shape, **at)).done()
def page(title, sub, parts):
    im = Image.new('RGB', (2400, 4000), BG); g = ImageDraw.Draw(im); g.text((8, 8), title, font=F(28, True), fill=TXT); g.text((20 + g.textlength(title, font=F(28, True)) + 14, 16), sub, font=F(19), fill=(90, 88, 104)); y = 50
    for p in parts:
        if p[0] == 'act':
            g.rectangle((0, y, 2400, y + 32), fill=DARK); g.text((8, y + 4), p[1], font=F(21, True), fill=GOLD); g.text((8 + g.textlength(p[1], font=F(21, True)) + 24, y + 6), p[2], font=F(18), fill=(228, 226, 236)); y += 34
        elif p[0] == 'move':
            t, line, cells, works, cost, _ = MOVES[p[1]]; g.text((8, y + 2), t, font=F(20, True), fill=RED); g.text((8 + g.textlength(t, font=F(20, True)) + 18, y + 4), line, font=F(17, True), fill=TXT); y += 28; w = W4 if len(cells) == 4 else W3
            for i, c in enumerate(cells): im.paste(make(c), (8 + i * (w + 8), y)); g.text((10 + i * (w + 8), y + 357), c[3], font=F(17), fill=TXT)
            y += 381; x = 10
            for k, v in (('What the player works out:', works), ('To build:', cost)):
                if v: g.text((x, y), k, font=F(17, True), fill=(20, 104, 124)); x += g.textlength(k, font=F(17, True)) + 8; g.text((x, y), v, font=F(17), fill=TXT); x += g.textlength(v, font=F(17)) + 40
            y += 28
        elif p[0] == 'shapes':
            for i, k in enumerate(p[1]):
                m = MOVES[k]; s = make(m[2][m[5]], shape=True); s = s.resize((round(s.width * 266 / 355), 266), 1); x, yy = 8 + i % 4 * 598, y + 4 + i // 4 * 300; g.rectangle((x, yy, x + 589, yy + 265), fill=(196, 198, 208)); im.paste(s.crop((0, 0, 590, 266)) if s.width > 590 else s, (x + max(0, 590 - s.width) // 2, yy)); g.text((x + 2, yy + 269), m[0], font=F(17, True), fill=TXT)
            y += 4 + (len(p[1]) + 3) // 4 * 300
    return im.crop((0, 0, 2400, y + 4))
if ONLY:
    rows = [[make(c) for c in MOVES[k][2]] for k in ONLY]; im = Image.new('RGB', (2400, 360 * len(rows)), BG)
    for j, r in enumerate(rows):
        x = 0
        for c in r: im.paste(c, (x, j * 360)); x += c.width + 6
    im.save(f'{OUT}/some.png'); sys.exit()
T = "THE CENSOR: HIS NEW FIGHT, DRAWN"
page(T, 'Nothing of this is built. 1 of 2.', [('act', 'ACT 1   HE STRIKES OUT', 'Day falls through his great window. He is a censor: he strikes out, covers up, takes words away. Light is his enemy: ink dries in it.'), ('move', '1'), ('move', '2'), ('move', '3'), ('move', '4'), ('act', 'ACT 2   HE STRIKES OUT THE LIGHT', 'From two thirds of his life. The day does not come back till he is dead.'), ('move', '5'), ('move', '6')]).save(f'{OUT}/fight_drawn.png')
page(T, 'Nothing of this is built. 2 of 2.', [('act', 'ACT 3   THE FACES', 'From one third. The hall itself takes the hero\'s side.'), ('move', '7'), ('move', '8'), ('move', 'E'), ('act', 'ALL EIGHT, AS BLACK SHAPES', 'Can one tell them apart, and say what he is doing?  (the hero red, light yellow)'), ('shapes', list('12345678'))]).save(f'{OUT}/fight_drawn_2.png')
