# THE FLESHMANCER: HIS FIGHT, DRAWN, as two pages and his black shapes. Nothing of it is built.
#   godot ... -- --only=fleshanew --prisonanew=1 --what=hall --shots=<dir>/hall (on the floor to scale);  npx tsx tools/flesh_fight_drawn.ts <dir>/act;  python3 tools/flesh_fight_drawn.py <dir> <out dir>
import json, math, random, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
S, OUT = sys.argv[1:3]
A = json.load(open(f'{S}/act/actors.json'))
HERO = 'godot/assets/heroes/'
HJ = json.load(open(HERO + 'warrior.json')); HS = [Image.open(HERO + n).convert('RGBA') for n in HJ['sheets']]
FN = lambda n, b=True: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans' + ('-Bold' if b else '') + '.ttf', n)
W3, H = 790, 334
FIRE = [(76, 12, 60), (150, 24, 84), (255, 79, 138), (255, 176, 112), (255, 244, 200)]
LAMP = [(60, 30, 10), (120, 70, 20), (230, 150, 60), (255, 200, 110), (255, 240, 200)]
HEART = [(60, 6, 40), (130, 14, 60), (240, 60, 90), (255, 120, 110), (255, 220, 180)]
WAX = [(44, 26, 68), (85, 48, 88), (135, 80, 110), (184, 122, 132), (219, 162, 146), (241, 204, 174)]
STONE = [(24, 20, 40), (44, 38, 62), (74, 66, 92), (112, 104, 126), (170, 164, 180)]
HALL = {k: np.asarray(Image.open(f'{S}/hall/hall{k}.png').convert('RGB')).astype(np.float32) for k in range(5)}
# (the hidden hero's own reflection lies in the wet floor at the middle of each picture: that spot is taken from the picture shot ten half tiles further up, 160 dots off)
_a, _b = HALL[0], HALL[1]; HALL[0] = _a.copy(); HALL[0][290:392, 575:680] = _b[450:552, 575:680]
print('hall patched; round the patch the two pictures differ by', float(np.abs(_a[290:392, 560:575] - _b[450:552, 560:575]).mean()))
SH = (0.7, -0.32); SL = (-0.7, -0.32)
# (the hero: his ways, by the picture)
GL, GR, DL, DR, CL, CR, RUNR, BACK = 1924, 2176, 1100, 1140, 1210, 1166, 1386, 1756
def nz(x, y, s):
    v = np.sin(np.floor(x) * 12.9898 + np.floor(y) * 78.233 + s * 37.7) * 43758.5453
    return v - np.floor(v)
class Panel:
    """One moment, in the game's own dots; `z`: how many of the page's to one. `mid`: where on the hall's picture its middle is; `amb`: how light the hall is of itself."""
    def __init__(p, z=1.5, k=0, mid=(633, 330), amb=1.85, seed=1, w=W3, tint=(1, 1, 1), out=0.0):
        p.z = z; p.ow = w; p.W = math.ceil(w / z); p.H = math.ceil(H / z); p.R = random.Random(seed)
        g = HALL[k]; hh, ww, _ = g.shape; p.yy, p.xx = np.mgrid[0:p.H, 0:p.W]
        x0, y0 = mid[0] - p.W // 2, mid[1] - p.H // 2
        p.bg = g[np.clip(p.yy + y0, 0, hh - 1), np.clip(p.xx + x0, 0, ww - 1)].copy()
        # (`out`: the hall's own lamps are out)
        if out: f = (np.clip((p.bg[..., 0] - p.bg[..., 2]) / 50, 0, 1) * out)[..., None]; p.bg = p.bg * (1 - f) + p.bg.mean(-1, keepdims=True) * np.array([0.44, 0.38, 0.62]) * f
        p.lit = np.ones((p.H, p.W, 3), np.float32) * amb * np.array(tint, np.float32); p.shad = Image.new('L', (p.W, p.H), 0); p.lay = Image.new('RGBA', (p.W, p.H)); p.d = ImageDraw.Draw(p.lay)
    def light(p, x, y, r, k=1.0, col=FIRE, flat=0.5):
        dx, dy = (p.xx - x) / r, (p.yy - y) / r; d = np.minimum(np.sqrt(dx * dx + (dy / flat) ** 2), np.where(p.yy < y - 16, np.sqrt(dx * dx + dy * dy) * 0.95 + 0.25, 9))
        d = d + 0.10 * (nz(p.xx / 5, p.yy / 2, 3) - 0.5) + 0.10 * (nz(p.xx / 13, p.yy / 6, 5) - 0.5)
        n = np.clip(np.floor((1.06 - d) * 6), 0, 6) / 6 * k; c = np.array(col[3], np.float32) / 255 * 1.9 + 0.25
        p.lit += n[..., None] * c; p.bg += (n * 13)[..., None] * np.array(col[2], np.float32) / 255; return p
    def dark(p, x, y, rx, ry, k=0.5):
        """A shade on the floor: what will come down there."""
        d = np.sqrt(((p.xx - x) / rx) ** 2 + ((p.yy - y) / ry) ** 2) + 0.12 * (nz(p.xx / 5, p.yy / 2, 6) - 0.5); p.lit *= np.where(d < 1, 1 - k, 1)[..., None]; return p
    def _shadow(p, im, x, y, foot, sh):
        t = Image.new('L', (p.W, p.H * 2)); t.paste(im.split()[3].point(lambda v: 255 if v > 90 else 0), (int(x), int(y) + p.H)); s = np.asarray(t); a, b = sh
        u = (foot - p.yy) / -b; sx = np.round(p.xx - a * u).astype(int); sy = np.round(foot - u).astype(int) + p.H; ok = (u >= 0) & (sx >= 0) & (sx < p.W) & (sy >= 0) & (sy < p.H * 2); r = np.zeros((p.H, p.W), np.uint8); r[ok] = s[sy[ok], sx[ok]]; p.shad = Image.fromarray(np.maximum(np.asarray(p.shad), r))
    def _paste(p, im, x, y): t = Image.new('RGBA', (p.W, p.H)); t.paste(im, (int(x), int(y))); p.lay.alpha_composite(t)
    def put(p, name, x, y, sh=SH, alpha=255, turn=0, tone=None, flip=False, size=None, foot=0):
        a = A[name]; im = Image.open(f'{S}/act/{name}.png').convert('RGBA'); ax, ay = a['ax'], a['ay']
        if flip: im = im.transpose(Image.FLIP_LEFT_RIGHT); ax = im.width - ax
        if turn: c = Image.new('RGBA', (max(im.size) * 2,) * 2); c.paste(im, (c.width // 2 - ax, c.height // 2 - ay)); im = c.rotate(turn, Image.NEAREST); ax = ay = c.width // 2
        if tone: q = np.asarray(im).astype(np.float32).copy(); q[..., :3] *= np.array(tone); im = Image.fromarray(np.clip(q, 0, 255).astype(np.uint8))
        if sh: p._shadow(im, x - ax, y - ay, y + foot, sh)
        if alpha < 255: im.putalpha(im.split()[3].point(lambda v: v * alpha // 255))
        p._paste(im, x - ax, y - ay); return {k: (x + v[0], y + v[1]) for k, v in a['keys'].items()}
    def hero(p, i, x, y, flip=False, sh=SH, turn=0, up=0):
        f = HJ['frames'][i]; q = HJ['parts'][f[5]]; im = HS[f[0]].crop((f[1], f[2], f[1] + f[3], f[2] + f[4])); ax, ay = round(q['ax'] * 2), round(q['ay'] * 2)
        if flip: im = im.transpose(Image.FLIP_LEFT_RIGHT); ax = im.width - ax
        if turn: c = Image.new('RGBA', (240, 240)); c.paste(im, (120 - ax, 90 - ay)); im = c.rotate(turn, Image.NEAREST, center=(120, 60)); ax, ay = 120, 90
        if sh: p._shadow(im, x - ax, y - ay, y, sh)
        p._paste(im, x - ax, y - ay - up); p.light(x, y, 46, 0.3, [(10, 40, 60)] * 2 + [(20, 90, 110), (90, 220, 240), (200, 255, 255)]); return p
    # --- what flies and lies about
    def sparks(p, x, y, n, r, col=FIRE, way=None, spread=math.pi, up=1.0):
        for _ in range(n):
            a = (way if way is not None else -math.pi / 2) + (p.R.random() - 0.5) * 2 * spread; d = r * p.R.random() ** 0.7; q = (x + math.cos(a) * d, y + math.sin(a) * d * up); L = 1 + 6 * p.R.random() * (1 - d / r / 1.3)
            p.d.line([q, (q[0] + math.cos(a) * L, q[1] + math.sin(a) * L)], fill=col[2 + int(p.R.random() * 3)] + (255,), width=p.R.choice([1, 1, 2]))
    def flags(p, x, y, r, n=14, h=11):
        """The floor broken in where something heavy lands: a torn hollow, cracks out of it, slabs of all sizes on end, none in a row."""
        R = p.R; m = 13; rad = [R.uniform(0.72, 1.12) for _ in range(m)]; e = lambda k, dy=0: [(x + math.cos(i / m * math.tau) * r * rad[i] * k, y + math.sin(i / m * math.tau) * r * 0.5 * rad[i] * k + dy) for i in range(m)]
        for i in range(0, m, 2): a = i / m * math.tau; q = e(1)[i]; p.crack(q[0], q[1], a, r * R.uniform(0.3, 0.9), 1)
        p.d.polygon(e(1), fill=(20, 14, 34, 255)); p.d.polygon(e(0.82, 2), fill=(34, 26, 50, 255)); L = []
        for i in range(n): a = R.uniform(0, math.tau); k = R.uniform(0.55, 1.15); L.append((x + math.cos(a) * r * k, y + math.sin(a) * r * 0.5 * k, R.uniform(0.35, 1.0) * (0.5 + r / 70), a))
        for X, Y, q, a in sorted(L, key=lambda v: v[1]):
            w, t, u = 11 * q, R.uniform(-0.5, 0.5), h * q * R.uniform(0.3, 1.2); P = [(X - w, Y - u * (0.4 + t)), (X - w * 0.2, Y - w * 0.42 - u), (X + w * R.uniform(0.7, 1), Y - u * (0.6 - t)), (X + w * 0.1, Y + w * 0.42 - u * 0.2)]
            p.d.polygon([(P[0][0], P[0][1] + 3), P[0], P[3], P[2], (P[2][0], P[2][1] + 3), (P[3][0], P[3][1] + 4)], fill=STONE[0] + (255,)); p.d.polygon(P, fill=STONE[R.choice([1, 2, 2, 3])] + (255,)); p.d.line([P[0], P[1]], fill=STONE[4] + (255,)); p.d.line([P[1], P[2]], fill=STONE[3] + (255,))
    def crack(p, x, y, way, L, w=2, col=None):
        q = [(x, y)]
        for _ in range(int(L / 9)): a = way + p.R.uniform(-0.8, 0.8); q.append((q[-1][0] + math.cos(a) * 9, q[-1][1] + math.sin(a) * 9 * 0.55))
        p.d.line(q, fill=(10, 6, 20, 255), width=w + 2)
        if col: p.d.line(q, fill=col + (255,), width=w)
        p.d.line([(a, b + w) for a, b in q], fill=STONE[2] + (255,), width=1)
    def cord(p, a, b, r0=4, r1=2.4, sag=10, wob=5, cut=None, seed=0, lit=None):
        """Flesh drawn out like wool on a wheel, from `a` to `b`: strands half grown together, thick where a lump of it runs along, spreading like roots at the body; `cut`: torn there (0 to 1)."""
        R = random.Random(seed); n = 90; ph = R.uniform(0, 6); L = math.hypot(b[0] - a[0], b[1] - a[1]) or 1; nx, ny = -(b[1] - a[1]) / L, (b[0] - a[0]) / L; lump = R.uniform(0.3, 0.6)
        def at(u): return (a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + sag * 4 * u * (1 - u) + wob * math.sin(u * 7 + ph) * math.sin(math.pi * u) + (0 if cut is None else max(0, 1 - abs(u - cut) * 4) ** 2 * 18))
        q = []; n = max(90, int(L)); k2 = R.uniform(0.1, 0.9)
        for i in range(n + 1):
            u = i / n
            if cut is not None and abs(u - cut) < 0.05: continue
            x, y = at(u); r = (r0 + (r1 - r0) * u) * (1 + 1.1 * math.exp(-((u - lump) / 0.06) ** 2) + 0.35 * math.exp(-((u - k2) / 0.05) ** 2) + 0.12 * math.sin(u * 23 + ph)) * (1 if cut is None else min(1, 0.2 + abs(u - cut) * 6))
            q.append((0.35, x, y, r * 0.8, u))
            for j, (f, o, rr) in enumerate(((1.0, 0, 0.42), (1.7, 2.1, 0.32), (0.6, 4.0, 0.36))): t = u * L / 60 * math.tau * f + o + ph; sp = r * 0.75 * (1 + 1.6 * max(0, 0.12 - u) / 0.12); q.append((0.5 + 0.5 * math.cos(t), x + nx * math.sin(t) * sp, y + ny * math.sin(t) * sp - 0.3, r * rr, u))
        for z, x, y, r, u in q: p.d.ellipse([x - r - 1, y - r, x + r + 1, y + r + 1.4], fill=WAX[0] + (255,))
        for z, x, y, r, u in sorted(q, key=lambda e: (round(e[0] * 4), e[4])): c = WAX[max(1, min(5, int(2.2 + 2.7 * z)))]; c = tuple(int(c[k] + (lit[k] - c[k]) * 0.6) for k in range(3)) if lit and abs(u - lump) < 0.09 else c; p.d.ellipse([x - r, y - r, x + r, y + r - 0.4], fill=c + (255,))
    def sweep(p, pts, col=FIRE, k=1.0):
        """The sheet a hand or a skull swept: `pts` its inner and outer end, oldest first."""
        t = Image.new('RGBA', (p.W, p.H)); d = ImageDraw.Draw(t); n = len(pts) - 1
        for i in range(n):
            u = (i + 1) / n; (a, b), (a2, b2) = pts[i], pts[i + 1]
            for f, c, al in ((0.0, 1, 90), (0.45, 2, 150), (0.8, 3, 200)):
                if u < f * 0.8: continue
                L = lambda p0, q0, v: (p0[0] + (q0[0] - p0[0]) * v, p0[1] + (q0[1] - p0[1]) * v); f2 = min(0.98, f + (1 - u) * 0.5 + 0.10 * p.R.random()); d.polygon([L(a, b, f2), b, b2, L(a2, b2, f2)], fill=col[c] + (int(al * u * k),))
        p.lay.alpha_composite(t)
    def fire(p, x, y, h, w, seed=0, lean=0.0):
        for k, c in ((1, 1), (0.76, 2), (0.5, 3), (0.26, 4)):
            pts = []
            for s in (-1, 1): side = [(x + s * w * b * k + lean * h * u + 1.8 * math.sin(u * 7 + seed), y - h * u * (0.35 + 0.65 * k)) for u, b in ((0, 0.6), (0.25, 1), (0.55, 0.62), (0.8, 0.28), (1, 0))]; pts += side if s < 0 else side[::-1]
            p.d.polygon(pts, fill=FIRE[c] + (255,))
    def curtain(p, x, y, r, a0, a1, h, back):
        """His fire where the skull has just gone round: one torn sheet on the floor, highest where the skull is now (`a1`)."""
        n = int(abs(a1 - a0) * r / 40)
        for i in range(n):
            u = i / n; an = math.radians(a0 + (a1 - a0) * u)
            if (math.sin(an) < 0) != back: continue
            f = 0.5 + 0.28 * math.sin(i * 0.31) + 0.22 * math.sin(i * 0.83 + 1) + 0.25 * nz(i, 3, 7); H_ = h * (0.12 + 0.88 * u ** 0.8) * f; w = math.sin(i * 0.17) * 3
            X, Y = x + math.cos(an) * (r + w), y + math.sin(an) * (r + w) * 0.5; ln = -5 * math.cos(an + 1.57)
            for k, c in ((1, 1), (0.8, 2), (0.52, 3), (0.24, 4 if u > 0.45 else 3)): p.d.line([(X, Y + 1), (X + ln * k * f, Y - H_ * k)], fill=FIRE[c] + (255,), width=2)
        if not back: p.light(x + r * 0.6, y, r * 1.2, 0.6)
    def dust(p, x, y, rx, ry, seed=0, n=16):
        """Dust in the floor's own colour, low, torn, seen through."""
        d = np.sqrt(((p.xx - x) / (rx * 1.35)) ** 2 + ((p.yy - y) / (ry * 1.5)) ** 2); v = 0.6 * nz(p.xx / 9, p.yy / 4, seed) + 0.4 * nz(p.xx / 4, p.yy / 2, seed + 1); f = (1 - np.abs(d - 0.72) * 1.7) * 0.8 + (v - 0.62) * 0.9
        a = np.zeros((p.H, p.W, 4), np.uint8); a[f > 0.12] = (104, 88, 112, 70); a[f > 0.36] = (140, 122, 140, 110); p.lay.alpha_composite(Image.fromarray(a))
    def bodies(p, L):
        for n, x, y, *f in L: p.put(f'robed{n}', x, y, sh=None, tone=(0.95, 0.85, 0.95), flip=bool(f))
    def done(p, dim=1.0):
        s = np.asarray(p.shad).astype(np.float32)[..., None] / 255; b = p.bg * np.clip(p.lit, 0, 4.5) * (1 - 0.55 * s) * dim; b = np.where(b > 130, 130 + 110 * (1 - np.exp(-(b - 130) / 140)), b)
        o = Image.fromarray(np.clip(b, 0, 255).astype(np.uint8)).convert('RGBA'); o.alpha_composite(p.lay); o = o.convert('RGB')
        if p.z == 1.5: o = o.resize((o.width * 3, o.height * 3), 0).resize((o.width * 3 // 2, o.height * 3 // 2), Image.BOX)
        elif p.z != 1: o = o.resize((o.width * int(p.z), o.height * int(p.z)), 0)
        return o.crop((0, 0, p.ow, H))

# --- ACT 1 ------------------------------------------------------------------------------------------------------------------------------------
def act1():
    rows = []
    # 1 the arm
    a = Panel(seed=1); a.light(150, 190, 190, 1.0); a.dark(330, 186, 62, 26, 0.42); a.bodies([(1, 452, 120)]); a.put('arm1', 185, 198); a.hero(GL, 345, 194)
    b = Panel(seed=2); b.light(150, 190, 200, 1.0); b.flags(282, 198, 50, 17, 13); b.put('arm2', 185, 170); b.dust(300, 194, 52, 15, 3, 9); b.sparks(300, 190, 26, 60, STONE, up=0.8); b.hero(DL, 405, 176, sh=SH)
    c = Panel(seed=3); c.light(160, 190, 170, 0.7); c.flags(262, 200, 26, 7, 6); c.put('arm3', 175, 188); c.put('lumps', 300, 176, sh=None); c.hero(CL, 318, 206); c.sparks(268, 172, 16, 26, [(20, 90, 110), (60, 180, 210), (90, 220, 240), (170, 246, 255), (255, 255, 255)])
    rows.append(('1', 'THE ARM', 'One great arm of borrowed flesh, flung out flat and hard. His everyday blow.', 'It lies there a moment. Every cut takes flesh off it, and his reach is shorter.', 'middling: a new arm that grows and shrinks; its blow', [(a, 'Its shade lies on the floor before it comes down.'), (b, 'Down: the floor jumps where the hand lands.'), (c, 'Cut it while it lies: it withers, and so does his reach.')]))
    # 2 body to body
    a = Panel(seed=4, mid=(420, 235), amb=1.6); a.light(170, 190, 180, 1.0); a.bodies([(0, 400, 190), (1, 455, 110)]); a.put('sinks', 170, 190); a.hero(GL, 305, 200)
    b = Panel(seed=5, mid=(420, 235), amb=1.6); b.light(330, 180, 110, 0.75, HEART); b.bodies([(1, 90, 120), (2, 120, 205)]); b.put('forearm', 345, 172, sh=None); b.put('hung0_16', 330, 190); b.sparks(338, 120, 14, 40); b.crack(300, 190, 2.8, 60); b.crack(360, 192, 0.4, 60); b.hero(RUNR, 225, 196)
    c = Panel(seed=6, mid=(420, 235), amb=1.6); c.light(300, 185, 170, 0.7); c.bodies([(1, 90, 120)]); c.dust(300, 196, 46, 14, 5, 10); c.put('onback', 300, 196, sh=SL); c.hero(CR, 205, 204); c.sparks(262, 160, 18, 30, [(20, 90, 110), (60, 180, 210), (90, 220, 240), (170, 246, 255), (255, 255, 255)])
    rows.append(('2', 'BODY TO BODY', 'His dead lie about the hall. He sinks into one, and tears his way out of another.', 'One gets up by itself and swells: be there first, and he comes out on his back. Each body you smash is a door less.', 'middling: his sinking and rising stand; the bodies as doors, and the fall, are new', [(a, 'Down into one of his dead.'), (b, 'Another gets up, and a hand comes out of its back. Run there.'), (c, 'You are there: he comes out on his back.')]))
    # 3 the rib
    a = Panel(seed=7); a.light(150, 190, 190, 1.0); a.bodies([(2, 440, 125)]); a.put('rib1', 180, 196); a.hero(GL, 380, 196)
    b = Panel(1, seed=8, mid=(560, 230), amb=1.6); b.light(170, 235, 220, 1.0); b.bodies([(1, 560, 170), (0, 660, 300)])
    for i in range(5): b.crack(320 + i * 78, 236 + (i % 2) * 6, 0.1, 60)
    b.put('rib2', 150, 262); q = [((250 + i * 28, 188 + i * 1.6), (250 + i * 28, 200 + i * 1.6)) for i in range(9)]; b.sweep(q, FIRE, 0.9); b.put('spear', 500, 214, sh=None, turn=-4); b.hero(DL, 560, 300, sh=SH)
    c = Panel(seed=9); c.light(110, 190, 170, 0.9); c.put('rib3', 120, 190); c.flags(360, 196, 18, 6, 5); c.put('planted', 362, 196); c.hero(CR, 296, 204); c.sparks(336, 160, 18, 28, [(20, 90, 110), (60, 180, 210), (90, 220, 240), (170, 246, 255), (255, 255, 255)])
    rows.append(('3', 'THE RIB', 'He breaks a rib off the cage round his own hood and throws it the length of the hall.', 'It stands in the floor till he calls it home. Break it, and that side of his hood stays bare.', 'middling: the throw and the call; the ribs over his hood that can be lost', [(a, 'The great hand closes on one of his ribs.'), (b, 'Right through the hall. The floor splits under it.'), (c, 'He holds out his hand for it. Break it before it goes.')]))
    # 4 he takes the flesh
    a = Panel(seed=10, mid=(840, 200), amb=1.6); a.light(150, 190, 170, 1.0); a.put('takes1', 150, 190); k = (214, 150)
    a.put('robed0', 400, 196, sh=None); a.cord((372, 188), k, 5, 3, 16, 5, seed=2, lit=(255, 176, 150)); a.cord((385, 182), (212, 144), 3.4, 2, 6, 7, seed=5); a.cord((362, 192), (216, 156), 3, 2, 26, 4, seed=8); a.hero(GR, 330, 100)
    b = Panel(seed=11, mid=(840, 200), amb=1.6); b.light(150, 190, 200, 1.15); b.put('takes2', 160, 200); b.put('up1', 330, 190); b.put('link1', 408, 186); b.dust(330, 194, 26, 8, 4, 7); b.hero(GL, 470, 206)
    c = Panel(seed=12, mid=(840, 200), amb=1.6); c.light(120, 190, 150, 0.55); c.put('takes3', 140, 190); c.put('robed0', 410, 196, sh=None); c.cord((386, 188), (180, 176), 4.6, 2.6, 12, 5, cut=0.46, seed=2); c.cord((380, 192), (184, 184), 3, 2, 14, 4, cut=0.5, seed=8); c.hero(CL, 300, 200); c.sparks(282, 180, 22, 34, [(20, 90, 110), (60, 180, 210), (90, 220, 240), (170, 246, 255), (255, 255, 255)])
    rows.append(('4', 'HE TAKES THE FLESH', 'His arm drinks a body empty and swells again. The bones that are left get up and fight.', 'Cut the cord. Better still: leave him no body to drink from.', 'middling: the cords; his raising of the dead stands', [(a, 'Three cords, from the dead to his hand.'), (b, 'The arm is greater than before. “Fall, and rise for me.”'), (c, 'Cut in time: it withers, and he doubles over.')]))
    # the change
    a = Panel(1, seed=13, w=1192, mid=(633, 250)); a.light(596, 225, 330, 1.0)
    for i, (n, x, y) in enumerate([(0, 230, 130), (1, 180, 250), (2, 860, 130), (0, 950, 230), (1, 480, 306)]): a.put(f'robed{n}', x, y, sh=None, flip=x > 596, tone=(0.95, 0.85, 0.95)); s = 1 if x > 596 else -1; a.cord((x - s * 20, y - 6), (596 + s * 26, 176), 5, 3.4, 20, 7, seed=i, lit=(255, 176, 150)); a.cord((x - s * 8, y - 2), (596 + s * 22, 196), 3, 2.4, 34, 6, seed=i + 20)
    a.put('change1', 596, 272); a.hero(GL, 700, 318)
    b = Panel(1.5, seed=14, w=1191); b.light(397, 190, 290, 1.15); b.flags(306, 194, 34, 9, 9); b.flags(488, 194, 34, 9, 9); b.put('tall', 397, 186); b.hero(GL, 610, 196)
    rows.append(('', 'HE PUTS THE DEAD ON', 'Every body still in the hall is dragged to him at once. “Your bones will serve.”', None, 'large: his second body, how it walks and how it falls', [(a, 'All of them, from all sides.'), (b, 'Two arms of his dead carry him now, and he is more than twice your height.')]))
    return rows
# --- ACT 2 ------------------------------------------------------------------------------------------------------------------------------------
def act2a():
    rows = []
    a = Panel(seed=15); a.light(170, 185, 200, 1.0); a.dark(350, 190, 66, 27, 0.45); a.put('two1', 175, 172); a.hero(RUNR, 356, 200, flip=True)
    b = Panel(seed=16); b.light(190, 185, 210, 1.05); b.flags(306, 198, 58, 18, 16); b.put('two2', 175, 158); b.dust(336, 200, 60, 15, 8, 10); b.sparks(330, 180, 34, 70, STONE, up=0.8); b.hero(DR, 172, 222, sh=SH)
    c = Panel(seed=17); c.light(200, 185, 180, 0.6); c.put('two3', 240, 160); c.dust(250, 196, 90, 18, 9, 12); c.hero(CR, 118, 214); c.sparks(168, 206, 18, 28, [(20, 90, 110), (60, 180, 210), (90, 220, 240), (170, 246, 255), (255, 255, 255)])
    rows.append(('5', 'THE TWO HANDS', 'One hand up, one hand down, and he comes on over you. His everyday blow now.', 'While one hand is up he stands on the other. Strike that one, and he falls on his face.', 'middling: goes with his second body', [(a, 'One goes up. Look at the other.'), (b, 'Down it comes, and the floor stays broken there.'), (c, 'The hand he stood on is struck away.')]))
    return rows
def act2b():
    rows = []
    def ring(p, cx, cy, rx, ry, front, skip=(), n=12):
        P = [(cx + math.sin(i / n * math.tau) * rx, cy - math.cos(i / n * math.tau) * ry) for i in range(n)]
        for i in sorted(range(n), key=lambda i: P[i][1]):
            if (P[i][1] > cy) != front or i in skip: continue
            # (each looks to the middle: frame link<k> looks k*30 degrees round from down and to the right)
            x, y = P[i]; dx, dy = (cx - x) / 1.0, (cy - y) * 2; an = math.degrees(math.atan2(dy, dx)); k = round(((45 - an) % 360) / 30) % 12; p.put(f'link{k}', x, y)
        for i in range(n):
            j = (i + 1) % n
            if i in skip or j in skip or ((P[i][1] + P[j][1]) / 2 > cy) != front: continue
            (x, y), (x2, y2) = P[i], P[j]; L = math.hypot(x2 - x, y2 - y) or 1; g = min(0.36, 15 / L); p.cord((x + (x2 - x) * g, y + (y2 - y) * g - 23), (x2 - (x2 - x) * g, y2 - (y2 - y) * g - 23), 2.6, 2.6, 5, 1, seed=i)
    a = Panel(1, seed=18, mid=(585, 262)); a.light(395, 200, 300, 0.95); ring(a, 395, 210, 330, 92, False); a.put('tall', 395, 176); a.hero(GR, 480, 260); ring(a, 395, 210, 330, 92, True)
    b = Panel(1.5, seed=19); b.light(262, 130, 230, 0.95); ring(b, 262, 146, 150, 52, False, n=10); b.hero(GL, 262, 158); ring(b, 262, 146, 150, 52, True, n=10)
    c = Panel(1.5, seed=20); c.light(262, 130, 230, 0.8); ring(c, 262, 146, 180, 56, False, (3, 4, 5), n=11); c.put('fallen', 420, 190); c.hero(CR, 350, 178); ring(c, 262, 146, 180, 56, True, (3, 4, 5), n=11); c.sparks(396, 146, 26, 40, [(20, 90, 110), (60, 180, 210), (90, 220, 240), (170, 246, 255), (255, 255, 255)])
    rows.append(('6', 'THE RING CLOSES', 'His dead, tied to one another with cords of flesh, tread inward from the walls. “The cult thanks you for the flesh.”', 'Do not fight the dead: cut the cord between two of them, and the whole ring whips open and lies down.', 'middling: the dead stand; the ring, its tread and its breaking are new', [(a, 'Tied together, from wall to wall.'), (b, 'Nearer with every step.'), (c, 'One cord cut: the whole ring flies open.')]))
    a = Panel(seed=21, mid=(500, 260), amb=1.7); a.light(170, 185, 190, 1.0); a.put('limps', 175, 172); a.put('walkhandF', 330, 196); a.dust(330, 200, 40, 11, 4, 9); a.sparks(262, 110, 20, 34, WAX); a.cord((236, 104), (300, 142), 4, 2.4, 14, 5, cut=0.5, seed=3); a.hero(GL, 455, 204)
    b = Panel(seed=22, mid=(500, 260), amb=1.7); b.light(90, 185, 180, 0.9); b.put('limps', 92, 150)
    for i in range(4): b.crack(196 + i * 26, 206 - i * 3, 0.2, 16)
    b.dust(232, 206, 26, 8, 6, 8); b.put('walkhandR', 300, 196); b.hero(RUNR, 420, 196)
    c = Panel(seed=23, mid=(500, 260), amb=1.7); c.light(170, 185, 210, 1.0); c.flags(300, 190, 50, 15, 13); c.put('walkhandL', 312, 208, sh=None, tone=(0.8, 0.75, 0.85)); c.put('crushes', 175, 156); c.dust(300, 200, 58, 15, 7, 12); c.sparks(306, 190, 30, 70, WAX, up=0.7); c.hero(DR, 430, 216, sh=SH)
    rows.append(('7', 'THE HAND THAT WALKS', 'He shakes one of his hands off, and it runs after you on its fingers.', 'It goes wherever you go. Lead it under the hand he strikes with: he has only the one from then on.', 'large: a creature of its own, on five legs; he on one arm', [(a, 'Off it comes, and it is up at once.'), (b, 'You run. It runs faster.'), (c, 'Stand under his blow, and step out: he crushes his own hand.')]))
    # the second change
    a = Panel(seed=24, mid=(560, 280), out=0.6, amb=1.2, w=1127); a.light(375, 140, 230, 0.9, HEART); a.put('gives', 335, 212); a.light(395, 70, 70, 0.9, HEART); a.put('heartS', 408, 104, sh=None); a.sparks(408, 70, 16, 50, HEART); a.hero(GL, 520, 210)
    b = Panel(1, seed=25, mid=(633, 262), out=1.0, amb=1.15, w=1250); b.light(625, 220, 420, 1.15, HEART); b.put('cords', 625, 236, sh=None); b.put('ribsHalf', 625, 236, sh=None); b.put('heartS', 625, 120, sh=None); b.put('doubled', 560, 280, sh=SH); b.hero(GL, 720, 300)
    rows.append(('', 'HE GIVES THE HALL HIS HEART', 'His last arm falls to pieces. So he takes out the last thing he has, and it goes up over the hall.', None, 'large: the ribs, the cords and the heart, once for the whole act', [(a, 'Out from under his robe, burning.'), (b, 'Ribs and cords break out of the floor. Only the heart gives light.')]))
    return rows
# --- ACT 3 ------------------------------------------------------------------------------------------------------------------------------------
CY = 252
def hung(p, x, y, name='heartS', skip=()):
    """The heart on its cords, from the tips of the ribs."""
    for i, (k, v) in enumerate(A['ribs']['keys'].items()):
        if k in skip: continue
        p.cord((395 + v[0], CY + v[1]), (x + (9 if v[0] > 0 else -9), y - 78), 1.6, 2.6, 7, 2, seed=i)
    p.put(name, x, y, sh=None)
def act3():
    rows = []
    a = Panel(1.5, seed=26, out=1.0, amb=1.0); a.light(262, 90, 260, 0.75, HEART); a.put('cordsL', 262, 120, sh=None); a.light(200, 172, 60, 0.9); a.hero(GL, 330, 190)
    b = Panel(1.5, seed=27, out=1.0, amb=1.0); b.light(262, 90, 260, 0.65, HEART); b.put('cords', 262, 120, sh=None); b.light(230, 180, 170, 1.0); m = b.put('rises', 200, 190)['skull']
    b.curtain(200, 178, 92, -215, 20, 30, True); b.put('rises', 200, 190, sh=None); b.curtain(200, 178, 92, -215, 20, 30, False)
    b.hero(DL, 400, 190, sh=SH)
    c = Panel(1.5, seed=28, out=1.0, amb=1.0); c.light(262, 90, 260, 0.75, HEART); c.put('cords', 262, 120, sh=None); c.light(330, 190, 90, 0.35); c.put('stuck', 330, 196, sh=SL); c.hero(CR, 200, 208); c.sparks(268, 176, 20, 30, [(20, 90, 110), (60, 180, 210), (90, 220, 240), (170, 246, 255), (255, 255, 255)])
    rows.append(('8', 'OUT OF THE FLOOR', 'He swims in the cords, comes up to the waist and pours his skull’s fire round him. His everyday blow.', 'He can only come where a cord runs. Stand on bare stone: he falls short, and hangs there.', 'middling: his sweeping fire stands; coming up out of a cord is new', [(a, 'A lump runs along the cord toward you.'), (b, 'Up, and the fire goes round.'), (c, 'Too short: his staff is stuck, and he with it.')]))
    a = Panel(1, seed=29, mid=(585, 262), out=1.0, amb=0.62); a.light(395, 130, 170, 0.9, HEART); a.put('cords0', 395, CY, sh=None); a.put('ribs', 395, CY, sh=None); hung(a, 395, 168, 'heartC'); a.hero(GL, 560, 292)
    b = Panel(1, seed=30, mid=(585, 262), out=1.0, amb=0.8); b.light(395, 130, 300, 0.7, HEART)
    b.put('cords1', 395, CY, sh=None)
    for x, y in ((300, 212), (500, 236), (340, 278), (430, 196)): b.light(x, y, 74, 0.8, HEART); b.flags(x, y, 24, 7, 8)
    b.put('ribs', 395, CY, sh=None); hung(b, 395, 168); b.hero(DR, 560, 300, up=10)
    c = Panel(1, seed=31, mid=(585, 262), out=1.0, amb=0.72); c.light(395, 130, 200, 0.5, HEART); c.put('cords2', 395, CY, sh=None)
    for x, y in ((200, 230), (590, 250), (250, 292)): c.light(x, y, 70, 0.7, HEART)
    c.put('ribs', 395, CY, sh=None); hung(c, 395, 168); c.hero(RUNR, 450, 292, flip=True); c.put('link6', 610, 296, sh=None, tone=(0.5, 0.42, 0.55), alpha=0)
    rows.append(('9', 'THE BEAT', 'The heart clenches, and the beat runs out through the floor along every cord.', 'Between two beats the cords lie flat. Count, and cross then.', 'middling: the wave that runs along the cords; it needs no figure', [(a, 'It clenches: the hall goes dark.'), (b, 'Out it runs. Where it passes, the floor leaps.'), (c, 'It has gone by. Now go.')]))
    a = Panel(1, seed=32, mid=(585, 262), out=1.0, amb=0.8); a.light(395, 130, 300, 0.85, HEART); a.put('cords', 395, CY, sh=None); t = A['biteUp']['keys']['to']; a.dark(395 + t[0], CY + t[1], 64, 25, 0.6); a.put('ribsLess', 395, CY, sh=None); hung(a, 395, 168); a.hero(RUNR, 395 + t[0] + 6, CY + 4 + t[1], flip=True); a.put('biteUp', 395, CY, sh=None)
    b = Panel(1, seed=33, mid=(585, 262), out=1.0, amb=0.8); b.light(395, 170, 300, 0.85, HEART); b.put('cords', 395, CY, sh=None); b.put('ribsLess', 395, CY, sh=None); hung(b, 372, 226, skip=('t52',)); b.put('biteDown', 395, CY, sh=None); b.sparks(395 + t[0], CY - 6 + t[1], 30, 60, STONE); b.dust(395 + t[0], CY + 2 + t[1], 44, 12, 4, 10); b.hero(DL, 640, 306, sh=SH)
    c = Panel(1, seed=34, mid=(585, 262), out=1.0, amb=0.95); c.light(372, 190, 340, 1.1, HEART); c.put('cords', 395, CY, sh=None); c.put('ribsLess', 395, CY, sh=None); hung(c, 372, 236, skip=('t52',)); c.put('biteDown', 395, CY, sh=None); c.put('doubled', 190, 296); c.hero(CR, 312, 252); c.sparks(362, 186, 60, 90, HEART); c.sparks(350, 198, 22, 34, [(20, 90, 110), (60, 180, 210), (90, 220, 240), (170, 246, 255), (255, 255, 255)])
    rows.append(('10', 'THE HALL BITES', 'One of the great ribs bends down and drives its point into the floor where you stand.', 'The heart hangs from its tip. Let it bite, and it pulls the heart down to you: strike it, and he doubles over wherever he is.', 'large: ribs that bend; the heart that comes down', [(a, 'Its shade first, where the point will land.'), (b, 'It bites, and is stuck. Look what it has dragged down.'), (c, 'Strike the heart. He feels it across the hall.')]))
    # his end
    a = Panel(1, seed=35, mid=(585, 262), out=1.0, amb=0.5); a.light(395, 200, 170, 0.4, HEART); a.put('cords', 395, CY, sh=None, tone=(0.6, 0.6, 0.75)); a.put('ribs', 395, CY, sh=None, tone=(0.62, 0.58, 0.75)); hung(a, 395, 186, 'heartC'); a.light(230, 280, 90, 0.8); a.put('doubled', 220, 296); a.hero(GL, 330, 306)
    b = Panel(1.5, seed=36, out=1.0, amb=0.75, w=590); b.light(196, 185, 170, 1.0); b.put('die1', 190, 192); b.hero(GL, 330, 206)
    c = Panel(1.5, seed=37, out=1.0, amb=0.6, w=590); c.light(196, 185, 160, 0.95); c.put('die2', 190, 192); c.hero(GL, 330, 206)
    d = Panel(1.5, seed=38, out=1.0, amb=0.42, w=590); d.light(180, 185, 80, 0.55); d.put('die3', 190, 192); d.hero(GL, 330, 206)
    a.ow = 590; a.W = 590
    rows.append(('', 'HIS END', 'The heart stops, and his dead come for what is theirs. ', None, 'small: his own dead dragging him down stands as it is; the heart that stops and the ribs that fall are new', [(a, 'One beat that does not come.'), (b, 'Hands, out of his own floor.'), (c, 'He holds on to his staff.'), (d, 'It is still standing when its fire goes out.')]))
    return rows
# --- the strip at the top, and the page --------------------------------------------------------------------------------------------------------
def look(o, y):
    d = ImageDraw.Draw(o); T = [('TODAY', 'old_toward', 600), ('NEW, AS HE BEGINS', 'look', 700), ('NEW, WHEN HE HAS PUT HIS DEAD ON', 'tall', 1070)]; x = 8; h = 404
    for t, n, w in T:
        p = Panel(2, seed=40, amb=1.9); p.W = w // 2; p.H = h // 2; g = HALL[0]; p.yy, p.xx = np.mgrid[0:p.H, 0:p.W]; p.bg = g[p.yy + 226, p.xx + 633 - p.W // 2].copy(); p.lit = np.ones((p.H, p.W, 3), np.float32) * 1.9; p.shad = Image.new('L', (p.W, p.H), 0); p.lay = Image.new('RGBA', (p.W, p.H)); p.d = ImageDraw.Draw(p.lay); p.ow = w
        X = {'old_toward': 125, 'look': 125, 'tall': 210}[n]; Y = {'tall': 168}.get(n, 180); p.light(X, Y - 10, 170, 1.0); p.put(n, X, Y); p.hero(GL, {'tall': 440}.get(n, X + 125), Y + 8)
        im = p.done(); im = Image.new('RGB', (w, h)); s = np.asarray(p.shad).astype(np.float32)[..., None] / 255; b = p.bg * np.clip(p.lit, 0, 4.5) * (1 - 0.55 * s); b = np.where(b > 130, 130 + 110 * (1 - np.exp(-(b - 130) / 140)), b); q = Image.fromarray(np.clip(b, 0, 255).astype(np.uint8)).convert('RGBA'); q.alpha_composite(p.lay); im = q.convert('RGB').resize((w, h), 0)
        o.paste(im, (x, y + 24)); d.text((x + 2, y), t, font=FN(18), fill=(28, 24, 40)); x += w + 7
    return y + 24 + h + 6
ACTS = {1: ('ACT 1   THE BORROWED ARM', 'A priest among his dead, with one great arm of their flesh. Bodies lie all over the hall: his doors, his food, his soldiers.'), 2: ('ACT 2   HE WEARS THE DEAD', 'The floor is bare: no more doors, no more food. He walks on two hands, and the floor breaks under them for good.'), 3: ('ACT 3   THE HALL IS HIS BODY', 'He is a thin man again, with nothing left to pay with. The hall has ribs, a heart, and cords in its floor.')}
def page(parts, name, no, top=False):
    o = Image.new('RGB', (2400, 4000), (236, 235, 240)); d = ImageDraw.Draw(o); d.text((8, 8), 'THE FLESHMANCER: HIS FIGHT, DRAWN', font=FN(28), fill=(28, 24, 40)); d.text((640, 17), f'He shapes flesh as a potter shapes clay, and he has only what he can borrow. Nothing of this is built.  {no} of 2.', font=FN(18, False), fill=(90, 86, 104)); y = 48
    if top: y = look(o, y)
    for act, rows in parts:
        if act: t = ACTS[act]; d.rectangle([0, y, 2400, y + 31], fill=(28, 24, 40)); d.text((8, y + 4), t[0], font=FN(20), fill=(255, 208, 110)); d.text((8 + d.textlength(t[0], font=FN(20)) + 26, y + 6), t[1], font=FN(17, False), fill=(236, 232, 240)); y += 33
        for no_, nm, what, trick, cost, ps in rows:
            t = (no_ + '  ' if no_ else '') + nm; d.text((8, y + 2), t, font=FN(20), fill=(168, 28, 80)); x = 8 + d.textlength(t, font=FN(20)) + 18; d.text((x, y + 5), what, font=FN(17), fill=(28, 24, 40)); y += 27; x = 8
            if trick: d.text((x, y), 'What you work out:', font=FN(15), fill=(20, 110, 124)); x += d.textlength('What you work out:', font=FN(15)) + 7; d.text((x, y), trick, font=FN(15, False), fill=(28, 24, 40)); x += d.textlength(trick, font=FN(15, False)) + 34
            d.text((x, y), 'To build:', font=FN(15), fill=(110, 100, 120)); d.text((x + d.textlength('To build:', font=FN(15)) + 7, y), cost, font=FN(15, False), fill=(90, 86, 104)); y += 21; X = 8
            for p, cap in ps: im = p.done(); o.paste(im, (X, y)); d.text((X + 2, y + H + 2), cap, font=FN(16 if len(ps) < 4 else 15, False), fill=(28, 24, 40)); X += p.ow + 7
            assert X <= 2410, (nm, X)
            y += H + 26
    o = o.crop((0, 0, 2400, y + 2)); o.save(f'{OUT}/{name}', optimize=True); print(name, o.size)
# --- his black shapes --------------------------------------------------------------------------------------------------------------------------
def shapes():
    N = [('today', ['old_toward']), ('1 the arm', ['arm1']), ('2 body to body', ['burst']), ('3 the rib', ['rib2', ('spear', 160, -62)]), ('4 takes the flesh', ['takes1', ('robed0', 150, 4)]), ('5 the two hands', ['two1']), ('6 the ring', [('link9', 0, 0), ('link0', 52, 8), ('link1', 104, 12)]), ('7 the hand that walks', ['walkhandR']), ('his second body', ['tall']), ('8 out of the floor', ['rises']), ('9, 10 the heart', ['heart0']), ('10 the hall bites', ['ribsLess', 'biteDown']), ('his end', ['die2'])]
    o = Image.new('RGB', (2400, 900), (236, 235, 240)); d = ImageDraw.Draw(o); d.text((8, 6), 'THE FLESHMANCER, AS BLACK SHAPES', font=FN(24), fill=(28, 24, 40)); x = 8; y = 44; w = 2392 // 7
    for i, (t, L) in enumerate(N):
        c = Image.new('RGBA', (1000, 700))
        for q in L: n, dx, dy = (q, 0, 0) if isinstance(q, str) else q; a = A[n]; im = Image.open(f'{S}/act/{n}.png').convert('RGBA'); z = Image.new('RGBA', c.size); z.paste(im, (420 - a['ax'] + dx, 500 - a['ay'] + dy)); c.alpha_composite(z)
        m = c.crop(c.getbbox()).split()[3].point(lambda v: 255 if v > 90 else 0); k = min((w - 24) / m.width, 350 / m.height, 2.0); m = m.resize((round(m.width * k), round(m.height * k)), 0)
        X, Y = 8 + (i % 7) * w, 44 + (i // 7) * 424; d.rectangle([X, Y, X + w - 8, Y + 414], fill=(196, 192, 206)); o.paste((14, 11, 20), (X + (w - 8 - m.width) // 2, Y + 378 - m.height), m); d.text((X + 8, Y + 386), t, font=FN(17), fill=(120, 20, 60))
        one = c.crop(c.getbbox()).split()[3].point(lambda v: 255 if v > 90 else 0); one = one.resize((max(1, one.width // 2), max(1, one.height // 2)), 0) if one.width > 300 else one
    o.save(f'{OUT}/shapes.png', optimize=True); print('shapes.png', o.size)
if __name__ == '__main__':
    page([(1, act1()), (2, act2a())], 'fight_drawn.png', 1, True); page([(None, act2b()), (3, act3())], 'fight_drawn_2.png', 2); shapes()
