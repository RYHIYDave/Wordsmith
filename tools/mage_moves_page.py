# THE MAGE'S PAGE FOR THE OWNER: WHAT SHE DOES. Every figure is out of her live painter (tools/mage_moves_actors.ts), over the new floors 1 and 4 as the phone shows
# them, at the phone's own dots; the scenes are laid as tools/heroes6_necromancer_pages.py lays them.
#   python3 tools/mage_moves_page.py <scratch: act/, mon2/, bg/floor1_first.png, plate.png> <out dir>
import glob, json, math, random, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
S, OUT = sys.argv[1:3]
A = {}
for f in glob.glob(f'{S}/act/actors-*.json'): A.update(json.load(open(f)))
PLATES = {4: Image.open(f'{S}/plate.png').convert('RGB'), 1: Image.open(f'{S}/bg/floor1_first.png').convert('RGB')}
FN = lambda n, b=True: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans' + ('-Bold' if b else '') + '.ttf', n)
INK, RED, SOFT, PAPER = (28, 24, 40), (12, 110, 130), (84, 80, 98), (236, 234, 240)
# the enemies: the prison's dead and cult as painted anew (feat/prison-whole godot/assets/dead, cult: sheets of numbers, a list of colours beside them); each: its lists standing, walking, striking, struck, dying
FOES = {'skeleton': ('dead_skeleton_0', 'pal', 0, 1, 3, 2, 5, 40), 'archer': ('dead_archer_0', 'pal', 0, 1, 3, 2, 5, 40), 'guardian': ('dead_champion_0', 'pal', 0, 1, 2, 5, 4, 40), 'cultist': ('cult_cultist0', 'cult_cultist0-pal', 0, 1, 2, 4, 3, 24), 'dagger': ('cult_dagger0', 'cult_dagger0-pal', 0, 1, 2, 4, 3, 30), 'priest': ('cult_priest0', 'cult_priest0-pal', 0, 1, 2, 5, 3, 34)}
MON = {}
def sheets(k):
    if k not in MON:
        n, pal = FOES[k][:2]; j = json.load(open(f'{S}/mon2/{n}.json')); c = np.asarray(Image.open(f'{S}/mon2/{pal}.png').convert('RGBA')).reshape(-1, 4); at = j['at']
        MON[k] = (j, [Image.fromarray(c[np.minimum(np.asarray(Image.open(f'{S}/mon2/{f}')), len(c) - 1)]) for f in j['sheets']], {(at[i], at[i + 1], at[i + 2]): at[i + 3] for i in range(0, len(at), 4)})
    return MON[k]
def mon(k, side, li, fr):
    """`li`: 0 standing, 1 walking, 2 at the height of its blow, 3 struck (its first four pictures), then dying (to the sixteenth)."""
    j, sh, at = sheets(k); _, _, st, wa, bl, hu, di, dn = FOES[k]; L = {0: st, 1: wa, 2: bl}.get(li, hu if fr < 5 else di); n = j['lens'][side][L]
    i = fr % n if li < 2 else int(n * 0.45) if li == 2 else min(n - 1, 2 + fr) if fr < 5 else min(n - 1, int((fr - 4) / 12 * dn)); f = j['frames'][at[(side, L, i)]]; p = j['parts'][f[5]]
    return sh[f[0]].crop((f[1], f[2], f[1] + f[3], f[2] + f[4])), round(p['ax'] * p['density']), round(p['ay'] * p['density'])
def act(n): a = A[n]; return Image.open(f'{S}/act/{n}.png').convert('RGBA'), a['ax'], a['ay']
def head(n, x, y): h = A[n]['head']; return x + h[0], y + h[1]
def palm(n, x, y): h = A[n]['palm']; return x + h[0], y + h[1]
def nz(x, y, s=0): v = np.sin(np.floor(x) * 12.9898 + np.floor(y) * 78.233 + s * 37.7) * 43758.5453; return v - np.floor(v)
def white(im, k=0.26): q = np.asarray(im).astype(np.float32).copy(); q[..., :3] = q[..., :3] * (1 - k) + np.array([225, 250, 255]) * k; return Image.fromarray(q.astype(np.uint8))
class Scene:
    """One moment in the phone's own dots, shown `k` times as large; `at`: its upper left corner in the hall."""
    def __init__(p, w, h, k, at, floor=1): p.W, p.H, p.k = math.ceil(w / k), math.ceil(h / k), k; p.size = (w, h); p.at = at; p.bg = np.asarray(PLATES[floor].crop((at[0], at[1], at[0] + p.W, at[1] + p.H))).astype(np.float32).copy(); p.things = []; p.lights = []; p.over = Image.new('RGBA', (p.W, p.H)); p.yy, p.xx = np.mgrid[0:p.H, 0:p.W]
    def put(p, fig, x, y, lift=0, shade=True, alpha=1.0, z=0): p.things.append((y + z, fig, x, y, lift, shade, alpha))
    def her(p, n, x, y, glow=1.0, **o): p.put(act(n), x, y, **o); p.lights.append((x, y - 4, 74, 0.30 * glow))
    def foe(p, k, side, li, fr, x, y, hit=False, turn=0, **o):
        im, ax, ay = mon(k, side, li, fr)
        if turn: c = Image.new('RGBA', (170, 170)); c.paste(im, (85 - ax, 110 - ay)); c = c.rotate(turn, Image.NEAREST, center=(85, 85)); im, ax, ay = c, 85, 110
        p.put((white(im) if hit else im, ax, ay), x, y, **o)
    def light(p, x, y, r, k): p.lights.append((x, y, r, k))
    def ring(p, x, y, r, seed=1, wide=5.0):
        """The floor rings: a torn ring of light in it, and dust thrown up along it."""
        d = np.hypot(p.xx - x, (p.yy - y) * 2); a = np.arctan2((p.yy - y) * 2, p.xx - x); t = nz(a * 14, 0, seed)
        for rr, c, kk in ((r, (130, 240, 244), 0.85), (r * 0.72, (40, 170, 196), 0.6), (r * 0.42, (26, 120, 150), 0.5)):
            m = (np.abs(d - rr - 5 * (t - 0.5)) < wide * (0.3 + 0.5 * nz(a * 23, 1, seed))) & (nz(a * 9, rr, seed) > 0.22); p.bg[m] = p.bg[m] * (1 - kk) + np.array(c) * kk
    def furrow(p, x0, y0, x1, y1, w=9, seed=2, hot=170, left=None):
        """What the wheel leaves in the floor: a thin ragged gash, the slabs along it tipped up on both sides; `left(s)`: how much of it is still there so many dots along (1 to 0)."""
        im = Image.fromarray(np.clip(p.bg, 0, 255).astype(np.uint8)); d = ImageDraw.Draw(im); R = random.Random(seed); L = math.hypot(x1 - x0, y1 - y0); ux, uy = (x1 - x0) / L, (y1 - y0) / L; s = 0.0; jag = 0.0; pts = []
        while s < L:
            k = 1.0 if left is None else left(s); jag = max(-4, min(4, jag + R.uniform(-3, 3))); pts.append((s, jag, k)); step = R.uniform(5, 13)
            for side in (-1, 1):
                a, b, z, y = R.uniform(4, 11), R.uniform(3, 7), R.uniform(2, 6), R.random()
                if k < 0.12 or y < 0.22: continue
                z *= k; cx, cy = x0 + ux * s - uy * (jag + side * 2.2), y0 + uy * s + ux * (jag + side * 2.2) * 0.6; ox, oy = -uy * side * b, ux * side * b * 0.55
                g = np.asarray(im.getpixel((int(max(0, min(p.W - 1, cx + ox * 1.6))), int(max(0, min(p.H - 1, cy + oy * 1.6))))), np.float32); lo, hi = tuple((g * 0.42 + np.array([10, 4, 26])).astype(int)), tuple(np.minimum(255, g * 1.22 + 14).astype(int))
                Q = [(cx - ux * a / 2, cy - uy * a / 2 - z), (cx + ux * a / 2, cy + uy * a / 2 - z * 0.8), (cx + ux * a * 0.4 + ox, cy + uy * a * 0.4 + oy), (cx - ux * a * 0.55 + ox, cy - uy * a * 0.55 + oy)]
                d.polygon([Q[0], Q[1], (Q[1][0], Q[1][1] + z + 1), (Q[0][0], Q[0][1] + z + 1)], fill=lo); d.polygon(Q, fill=hi)
            s += step
        for (s0, j0, k0), (s1, j1, k1) in zip(pts, pts[1:]):
            if k0 < 0.06: continue
            A, B = (x0 + ux * s0 - uy * j0, y0 + uy * s0 + ux * j0 * 0.6), (x0 + ux * s1 - uy * j1, y0 + uy * s1 + ux * j1 * 0.6); d.line((A, B), fill=(24, 14, 38), width=3 if k0 > 0.6 and R.random() < 0.6 else 2 if k0 > 0.3 else 1)
            h = 1 - (L - s0) / hot
            if h > 0.1 and k0 > 0.5: d.line((A, B), fill=(58, 206, 222) if h > 0.6 else (28, 120, 150), width=1)
        p.bg = np.asarray(im).astype(np.float32)
    def dust(p, x, y, n, rx, ry, seed=1):
        R = random.Random(seed); d = ImageDraw.Draw(p.over)
        for i in range(n): a, b = x + R.gauss(0, rx), y - abs(R.gauss(0, ry)); s = R.choice((1, 1, 2, 3)); d.line((a, b, a + s * R.choice((-1, 1)), b - s // 2), fill=R.choice(((150, 128, 104, 255), (108, 92, 92, 255), (72, 60, 78, 255))))
    def done(p):
        sh = np.zeros((p.H, p.W), np.float32)
        for y0, (im, ax, ay), x, y, lift, shade, alpha in p.things:
            if not shade: continue
            t = Image.new('L', (p.W, p.H)); t.paste(im.split()[3].point(lambda v: 255 if v > 200 else 0), (round(x - ax), round(y - ay))); s = np.asarray(t) > 0; u = (y - p.yy) / 0.22; sx = np.round(p.xx - u * 0.62).astype(int); sy = np.round(y - u).astype(int); ok = (u >= -14) & (sx >= 0) & (sx < p.W) & (sy >= 0) & (sy < p.H); q = np.zeros_like(s); q[ok] = s[sy[ok], sx[ok]]; sh = np.maximum(sh, q)
        g = p.bg * (1 - 0.5 * sh[..., None]) + np.array([26, 18, 58]) * 0.22 * sh[..., None]
        for x, y, r, k in p.lights: d = np.hypot((p.xx - x) / r, (p.yy - y) / r * 2) + 0.14 * (nz(p.xx / 4, p.yy / 2, 3) - 0.5); n = np.clip(np.floor((1.05 - d) * 5), 0, 5) / 5 * k; g = g * (1 - 0.35 * n[..., None]) + np.array([50, 200, 220]) * n[..., None] * 0.7
        out = Image.fromarray(np.clip(g, 0, 255).astype(np.uint8)).convert('RGBA')
        for y0, (im, ax, ay), x, y, lift, shade, alpha in sorted(p.things, key=lambda t: t[0]):
            if alpha < 1: im = im.copy(); im.putalpha(im.split()[3].point(lambda v: int(v * alpha)))
            t = Image.new('RGBA', (p.W, p.H)); t.paste(im, (round(x - ax), round(y - ay - lift))); out.alpha_composite(t)
        out.alpha_composite(p.over); return out.convert('RGB').resize((p.W * p.k, p.H * p.k), Image.NEAREST).crop((0, 0) + p.size)
class Page:
    def __init__(p, h): p.im = Image.new('RGB', (2400, h), PAPER); p.d = ImageDraw.Draw(p.im); p.y = 20
    def text(p, x, y, t, n=30, c=INK, b=True): p.d.text((x, y), t, font=FN(n, b), fill=c); return x + p.d.textlength(t, font=FN(n, b))
    def head(p, a, b): x = p.text(20, p.y, a, 50); p.text(x + 26, p.y + 17, b, 30, SOFT, False); p.y += 78
    def bar(p, a, b): x = p.text(20, p.y, a, 40, RED); p.text(x + 22, p.y + 8, b, 31); p.y += 56
    def row(p, pics, words, n=29):
        x = 20; h = max(i.size[1] for i in pics)
        for i, w in zip(pics, words): p.im.paste(i, (x, p.y)); p.text(x + 2, p.y + h + 8, w, n, INK, False); x += i.size[0] + 14
        p.y += h + 56
    def save(p, n): p.im.crop((0, 0, 2400, p.y)).save(f'{OUT}/{n}', optimize=True); print(n, p.y)

C = ((14, 74, 104), (20, 122, 156), (34, 188, 214), (104, 234, 240), (208, 255, 250), (255, 255, 255))
R3 = math.sqrt(0.5)
class Fx:
    """What she sends out, in flat torn pieces: drawn into a picture as large as its scene, behind or before the figures."""
    def __init__(p, s, seed=1, tones=C): p.s, p.im, p.r, p.c = s, Image.new('RGBA', (s.W, s.H)), random.Random(seed), tones; p.d = ImageDraw.Draw(p.im)
    def splinter(p, x, y, a, long, wide, c, fat=0.34):
        """From (x, y) along `a` (radians, the picture's own, down is plus): thickest a third of the way."""
        u, v = math.cos(a), math.sin(a); q = lambda l, w: (x + u * l - v * w, y + v * l + u * w)
        p.d.polygon([q(0, 0), q(long * fat, wide / 2), q(long, 0), q(long * fat * 1.2, -wide / 2)], fill=p.c[c] + (255,)); p.d.line([q(0, 0), q(long, 0)], fill=p.c[c] + (255,))
    def lay(p, y): p.s.things.append((y, (p.im, 0, 0), 0, 0, 0, False, 1.0)); return p
    def over(p): p.s.over.alpha_composite(p.im); return p
    def wave(p, x, y, way, half=44, high=22, tail=60):
        """A front of force that runs over the floor: a torn crest leaning the way it goes, highest in the middle, gaps in it, shreds drawn out behind it on the floor."""
        r = p.r; dx, dy = math.cos(way), math.sin(way) ; px, py = -dy * 2, dx * 0.5; n = math.hypot(px, py); px, py = px / n * half, py / n * half
        # (along the floor: what is torn off behind)
        for i in range(34):
            v = r.uniform(-1, 1); l = tail * (1 - 0.55 * v * v) * r.uniform(0.35, 1); o = r.uniform(4, 16); bx, by = x + px * v - dx * (v * v * half * 0.55 + o), y + py * v - dy * (v * v * half * 0.55 + o)
            p.splinter(bx, by, math.atan2(-dy, -dx) + r.uniform(-0.07, 0.07), l, r.uniform(1.5, 4), r.choice((0, 0, 1, 1, 2)), 0.2)
        N = 25
        for layer, (tone, hh, back) in enumerate(((0, 1.15, 7), (1, 1.05, 4), (2, 0.9, 2), (3, 0.68, 0), (5, 0.36, -1))):
            for i in range(N):
                v = (i + 0.5) / N * 2 - 1 + r.uniform(-0.03, 0.03); g = nz(np.float64(i), np.float64(p.r.random() * 0 + 7), 5)
                if g < 0.16 or (layer > 2 and g < 0.34): continue
                bx, by = x + px * v - dx * (v * v * half * 0.55 + back), y + py * v - dy * (v * v * half * 0.55 + back)
                h = high * hh * (1 - 0.62 * abs(v) ** 1.7) * (0.55 + 0.75 * g); a = math.atan2(dy * 0.8 - 0.95, dx * 0.95 + (px / half) * v * 0.5) + r.uniform(-0.16, 0.16)
                p.splinter(bx, by + 1, a, h, 6.4 - layer * 0.7, tone, 0.3)
        for i in range(12): v = r.uniform(-1, 1); p.splinter(x + px * v + dx * r.uniform(4, 16), y + py * v + dy * r.uniform(4, 16) - r.uniform(2, high), way + r.uniform(-0.7, 0.4), r.uniform(3, 7), 2, r.choice((2, 3, 4)))
    def beam(p, x0, y0, x1, y1, wide=1.0, burst=True):
        """The beam: long blades one behind another with dark between them, a white core broken here and there; narrow where it leaves the stone, broad where it lands."""
        r = p.r; L = math.hypot(x1 - x0, y1 - y0); a = math.atan2(y1 - y0, x1 - x0); u, v = math.cos(a), math.sin(a); q = lambda l, w: (x0 + u * l - v * w, y0 + v * l + u * w)
        w_at = lambda l: wide * (4.5 + 7.5 * min(1, l / 60) + 5 * l / 400) * (1 - 0.55 * max(0, 1 - (L - l) / 46) ** 2)
        for tone, n, k, long, thick in ((0, 0.42, 1.25, (26, 70), 4.5), (1, 0.4, 1.0, (24, 60), 4.2), (2, 0.36, 0.78, (20, 56), 3.8), (3, 0.26, 0.55, (18, 48), 3.6)):
            for i in range(int(L * n * wide ** 0.5)):
                l = r.uniform(2, L); o = r.uniform(-1, 1) * w_at(l) * k; ln = min(r.uniform(*long), max(6, L - l + r.uniform(-34, 26))); p.splinter(*q(l, o), a + r.uniform(-0.035, 0.035) + o * 0.002, ln, thick * r.uniform(0.6, 1.1), tone, r.uniform(0.2, 0.7))
        l = 0
        while l < L:
            ln = r.uniform(26, 74); p.splinter(*q(l, r.uniform(-1.2, 1.2) * wide), a, min(ln, L - l + r.uniform(-12, 18)), wide * (4 + 4.5 * min(1, l / 70)), 4, 0.5); p.splinter(*q(l + 4, r.uniform(-1, 1) * wide), a, min(ln * 0.8, L - l + 4), wide * (2.2 + 2.6 * min(1, l / 70)), 5, 0.5); l += ln * r.uniform(0.62, 0.95)
        # (threads that spring off it and fall away)
        for i in range(int(L / 26)):
            l = r.uniform(12, L); sg = r.choice((-1, 1)); o = w_at(l) * 0.9 * sg; b = a + sg * r.uniform(0.25, 0.7); x, y = q(l, o)
            for k in range(3): ln = r.uniform(5, 10); p.splinter(x, y, b, ln, 2.2, (3, 2, 1)[k]); x += math.cos(b) * ln * 0.9; y += math.sin(b) * ln * 0.9; b += sg * r.uniform(-0.9, 0.2)
        if burst:
            # (thrown back where it leaves the stone)
            for i in range(9): b = a + math.pi + r.uniform(-1.1, 1.1); p.splinter(x0, y0, b, r.uniform(5, 13), 2.4, r.choice((2, 3, 4)))
    def strike(p, x, y, way, big=1.0, spread=0.9):
        """Where it goes through somebody: splinters thrown on along its way."""
        r = p.r
        for k in range(3):
            for i in range(int(9 * big)):
                b = way + r.gauss(0, spread * 0.5); o = r.uniform(0, 7) * big; p.splinter(x + math.cos(b) * o, y + math.sin(b) * o, b, r.uniform(9, 24) * big * (1, 0.8, 0.5)[k], (5, 4, 2.6)[k] * big ** 0.5, (1, 3, 5)[k] if i % 3 else (2, 3, 4)[k])
        for i in range(int(6 * big)): b = r.uniform(0, 6.28); o = r.uniform(9, 20) * big; p.splinter(x + math.cos(b) * o, y + math.sin(b) * o * 0.8, b, r.uniform(3, 6), 2, r.choice((2, 3)))
    def chips(p, x, y, n, rx, ry, up, tones=((62, 70, 118), (92, 104, 152), (40, 44, 84))):
        r = p.r
        for i in range(n):
            a, b, w = x + r.uniform(-rx, rx), y + r.uniform(-ry, ry) - r.random() ** 1.5 * up, r.uniform(1.5, 5); c, dn, li = tones; t = r.uniform(0, 6.28)
            q = [(a + math.cos(t + k * 1.57) * w * (1, 0.7, 1.1, 0.8)[k], b + math.sin(t + k * 1.57) * w * 0.7) for k in range(4)]; p.d.polygon([(u, v + 1.6) for u, v in q], fill=li + (255,)); p.d.polygon(q, fill=(c if i % 2 else dn) + (255,))
    def orb(p, x, y, r0):
        r = p.r; N = 8; ring = lambda f, t: [(x + math.cos(k / N * 6.283 + t) * r0 * f * (1 + 0.1 * math.sin(k * 2.9)), y + math.sin(k / N * 6.283 + t) * r0 * f * (1 + 0.1 * math.sin(k * 2.9))) for k in range(N)]
        a, b = ring(1, 0.2), ring(0.52, 0.55); lit = lambda k, t: math.cos(k / N * 6.283 + t + 2.3)
        for k in range(N):
            e = lit(k, 0.4); p.d.polygon([a[k], a[(k + 1) % N], b[k]], fill=p.c[1 if e < -0.45 else 2 if e < 0.1 else 3 if e < 0.7 else 4] + (255,)); e = lit(k, 0.75); p.d.polygon([b[k], b[(k + 1) % N], a[(k + 1) % N]], fill=p.c[0 if e < -0.6 else 2 if e < 0.25 else 4] + (255,))
        p.d.polygon(b, fill=p.c[3] + (255,)); p.d.polygon([b[4], b[5], b[6], (x, y)], fill=p.c[5] + (255,)); p.d.polygon([b[0], b[1], b[2], (x, y)], fill=p.c[2] + (255,))
        for i in range(15): t = r.uniform(0, 6.283); o = r0 * r.uniform(1.25, 1.75); p.splinter(x + math.cos(t) * o, y + math.sin(t) * o * 0.86, t + 1.5 + r.uniform(-0.3, 0.3), r.uniform(4, 9), 2.6, r.choice((2, 3, 4)))
def trench(s, x0, y0, x1, y1, seed=3, wide=1.0):
    """The floor under the beam: the stones along it lit from above in blocks, cracked, and their edges burning."""
    im = Image.fromarray(np.clip(s.bg, 0, 255).astype(np.uint8)); d = ImageDraw.Draw(im); R = random.Random(seed); L = math.hypot(x1 - x0, y1 - y0); u, v = (x1 - x0) / L, (y1 - y0) / L; l = 0.0
    while l < L:
        n = R.uniform(6, 15); o = R.uniform(-3, 3) * wide; a, b = (x0 + u * l - v * o, y0 + v * l + u * o), (x0 + u * (l + n) - v * o * 0.3, y0 + v * (l + n) + u * o * 0.3)
        d.line((a, b), fill=(12, 12, 40), width=3 if R.random() < 0.6 else 2); d.line((a, b), fill=C[2 if R.random() < 0.7 else 4], width=1)
        if R.random() < 0.55: t = R.choice((-1, 1)) * R.uniform(0.5, 1.2); m = R.uniform(6, 18); d.line((b, (b[0] + math.cos(math.atan2(v, u) + t) * m, b[1] + math.sin(math.atan2(v, u) + t) * m * 0.6)), fill=(14, 14, 44), width=2)
        l += n
    s.bg = np.asarray(im).astype(np.float32)
def beamlight(s, x0, y0, x1, y1, r=46, k=0.55):
    n = max(2, int(math.hypot(x1 - x0, y1 - y0) / 60))
    for i in range(n + 1): s.lights.append((x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, r, k * 0.6))

W3, W4 = 777, 579
def tap(n, foes, at, floor, x, y, way, wx, wy, high, half, seed, w=W3, h=470):
    s = Scene(w, h, 3, at, floor); s.her(n, x, y, glow=1.3); f = Fx(s, seed); f.wave(wx, wy, way, half, high); f.lay(wy + 4); s.light(wx, wy, 70, 0.55)
    for k, sd, li, fr, fx, fy, o in foes: s.foe(k, sd, li, fr, fx, fy, **o)
    return s.done()
def page():
    p = Page(6400); p.head('THE MAGE: WHAT SHE DOES', 'More power than she can hold.')
    p.bar('TAP: THE WAVE', 'Three different ones, one after the other.')
    a = tap('w1', [('skeleton', 2, 3, 3, 204, 108, dict(hit=True)), ('dagger', 2, 3, 8, 226, 80, dict(hit=True, lift=8)), ('skeleton', 2, 1, 4, 246, 126, {})], (860, 250), 1, 78, 112, 0, 168, 106, 26, 40, 1)
    b = tap('w2', [('cultist', 2, 3, 3, 218, 104, dict(hit=True, z=-3)), ('dagger', 2, 1, 6, 246, 136, {})], (60, 210), 4, 66, 116, 0, 188, 112, 30, 36, 2)
    c = tap('w3', [('guardian', 0, 3, 3, 196, 142, dict(hit=True)), ('skeleton', 0, 3, 8, 160, 150, dict(hit=True, lift=5)), ('dagger', 0, 1, 2, 234, 152, {})], (890, 240), 1, 70, 78, math.atan2(0.447, 0.894), 156, 120, 27, 40, 3)
    p.row([a, b, c], ['One: swept from low, a whole stride into it.', 'Two: stepped through, and thrust.', 'Three: turned over her head and cut down.'])
    p.bar('HOLD: THE ORB', 'She drags it out of her staff like something heavy.')
    P = []
    s = Scene(W4, 440, 3, (100, 220), 4); s.her('o1', 92, 112, glow=1.6); P.append(s.done())
    s = Scene(W4, 440, 3, (100, 220), 4); s.her('o2', 98, 112, glow=2.0); s.light(*palm('o2', 98, 142), 50, 0.6); P.append(s.done())
    s = Scene(W4, 440, 3, (100, 220), 4); s.her('o3', 62, 112, glow=2.0); s.light(*palm('o3', 62, 142), 60, 0.8); P.append(s.done())
    s = Scene(W4, 440, 3, (130, 214), 4); s.ring(98, 94, 82, 3, 6); s.light(98, 92, 100, 1.0); f = Fx(s, 9); f.orb(98, 62, 14); f.lay(94)
    for k, sd, li, fr, x, y, o in (('skeleton', 2, 3, 8, 158, 84, dict(hit=True, lift=8, turn=-24)), ('dagger', 1, 3, 8, 34, 100, dict(hit=True, lift=8, turn=26)), ('cultist', 2, 3, 3, 128, 132, dict(hit=True))): s.foe(k, sd, li, fr, x, y, **o)
    P.append(s.done())
    p.row(P, ['She takes hold of the light.', 'Out it comes, all her weight on it.', 'Shoved off with everything she has.', 'It hangs there and beats like a drum.'])
    p.bar('SWIPE: THE ROLL', 'One hand on her hat.')
    s = Scene(2360, 540, 4, (20, 236), 4)
    for i, n in enumerate(('r1', 'r2', 'r3', 'r4', 'r5', 'r6')): x, y = (52, 166, 270, 366, 462, 548)[i], 70 + i * 10; s.put(act(n), x, y); s.lights.append((x, y - 2, 44, 0.2))
    f = Fx(s, 4); f.chips(300, 96, 16, 180, 5, 12, ((150, 128, 104), (108, 92, 92), (72, 60, 78))); f.lay(60)
    p.row([s.done()], ['Over she goes and up again. The hat sits crooked for a moment.'])
    p.bar('SWIPE AND HOLD: THE BEAM', 'It pours as long as your thumb is down, up to three seconds. She walks with it.')
    P = []
    for n, x, wd, sd in (('b1', 58, 0, 5), ('b2', 58, 0.8, 6), ('b3', 58, 1.15, 7)):
        s = Scene(W3, 470, 3, (880, 250), 1); hx, hy = head(n, x, 104)
        if wd: trench(s, hx + 6, 106, 262, 106, sd); beamlight(s, hx, 104, 262, 104, 50, 0.6)
        s.her(n, x, 104, glow=1.8); f = Fx(s, sd)
        if wd: f.beam(hx + 5, hy, 266, hy, wd); f.lay(108)
        else:
            for i in range(26): t = f.r.uniform(0, 6.28); o = f.r.uniform(12, 34); f.splinter(hx + math.cos(t) * o, hy + math.sin(t) * o, t + math.pi + 0.35, f.r.uniform(5, 13), 2.2, f.r.choice((1, 2, 3, 4)))
            f.over()
        P.append(s.done())
    p.row(P, ['One: she sinks behind it. The air goes in.', 'Two: she leans into it as into a storm.', 'Three: it drives her back on her heels.'])
    # THE GREAT MOMENT
    s = Scene(2360, 1020, 4, (676, 252), 1); X, Y = 76, 150; hx, hy = head('big', X, Y); E = 590; trench(s, hx + 4, Y + 1, E, Y + 1, 21, 1.5); beamlight(s, hx, Y, E, Y, 74, 0.95); s.light(X, Y, 90, 0.5)
    s.her('big', X, Y, glow=2)
    for k, sd, li, fr, x, y, o in (('skeleton', 2, 3, 3, 214, 153, dict(hit=True, lift=5, turn=-16)), ('dagger', 2, 3, 8, 286, 152, dict(hit=True, lift=16, turn=-50)), ('cultist', 2, 3, 3, 352, 154, dict(hit=True, lift=10, turn=-22)), ('skeleton', 2, 3, 8, 424, 152, dict(hit=True, lift=26, turn=-74)), ('guardian', 2, 3, 3, 500, 156, dict(hit=True, lift=4, turn=-12)),
        ('dagger', 2, 1, 3, 330, 78, {}), ('skeleton', 2, 1, 6, 452, 70, {}), ('archer', 2, 2, 5, 548, 92, {}), ('cultist', 1, 0, 0, 250, 222, {}), ('skeleton', 1, 1, 2, 392, 232, {}), ('dagger', 1, 1, 7, 512, 226, {})): s.foe(k, sd, li, fr, x, y, **o)
    f = Fx(s, 31); f.beam(hx + 6, hy, E + 14, hy, 1.75); f.lay(151)
    f = Fx(s, 32)
    for x, b in ((222, 1.2), (298, 1.1), (366, 1.2), (440, 1.1), (520, 1.4)): f.strike(x, hy + f.r.uniform(-4, 4), 0, b)
    f.chips(360, 156, 46, 220, 8, 34); f.lay(158)
    p.row([s.done()], ['Through everyone on the line. Sweep it across the rest.'])
    P = []
    s = Scene(1173, 480, 3, (840, 236), 1); hx, hy = head('walk', 66, 118); trench(s, hx, 119, 391, 119, 8); beamlight(s, hx, 118, 391, 118, 54, 0.6); s.her('walk', 66, 118, glow=1.8); s.foe('skeleton', 2, 3, 3, 250, 120, hit=True, lift=5, turn=-14); s.foe('dagger', 2, 3, 8, 330, 119, hit=True, lift=16, turn=-46); f = Fx(s, 12); f.beam(hx + 5, hy, 398, hy, 1.1); f.lay(119); f = Fx(s, 13); f.strike(258, hy, 0, 1.1); f.strike(338, hy, 0, 1.0); f.lay(124); P.append(s.done())
    s = Scene(1173, 480, 3, (60, 214), 4); hx, hy = head('big', 74, 108); T = (190, 108)
    way = [(391, 26), (398, 108), (391, 152)]
    trench(s, hx, 109, T[0], 109, 9)
    for q in way: trench(s, T[0], 109, q[0], q[1], 10, 0.7); beamlight(s, T[0], 108, q[0], q[1], 40, 0.45)
    beamlight(s, hx, 108, T[0], 108, 54, 0.6); s.her('big', 74, 108, glow=1.8); s.foe('guardian', 2, 3, 3, *T, hit=True); s.foe('skeleton', 2, 3, 8, 300, 74, hit=True, lift=14, turn=-40); s.foe('dagger', 2, 3, 8, 322, 110, hit=True, lift=14, turn=-50); s.foe('cultist', 2, 3, 3, 290, 134, hit=True, lift=4)
    f = Fx(s, 14); f.beam(hx + 5, hy, T[0], hy, 1.2); [f.beam(T[0] + 8, hy, q[0], hy + (q[1] - 108), 0.62, False) for q in way]; f.strike(T[0] + 4, hy, 0, 1.5, 1.6); f.lay(112); P.append(s.done())
    p.row(P, ['She walks behind it, wherever you lead her.', 'PRISM, in her tree: past the first one, it breaks in three.'])
    p.bar('AND WHEN IT GOES WRONG', '')
    P = []
    for n, x in (('h1', 100), ('h2', 96), ('f1', 98), ('f2', 100)): s = Scene(W4, 400, 3, (100, 226), 4); s.her(n, x, 106, glow=0.9 if n[0] == 'h' else 0.25); P.append(s.done())
    p.row(P, ['Struck: her hat half off.', 'Struck from behind.', 'She falls: the staff goes out first.', 'She sits down with it.'])
    p.save('page_2.png')
if __name__ == '__main__': page()
