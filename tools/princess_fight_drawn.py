# THE PRINCESS: HER FIGHT, DRAWN, as two pages, and shapes.png. Nothing of it is built. (Laid out as tools/wsboss_fight_drawn.py of art/wsboss-anew lays out his.)
#   godot ... --only=princessanew --princessanew=1 --what=hall --zoom=1 --shots=<dir>/hall --phone=1266x585;  npx tsx tools/princess_fight_drawn.ts <dir>/act;  python3 tools/princess_fight_drawn.py <dir> <out dir>
import json, math, random, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
S, OUT = sys.argv[1:3]
HERO = 'godot/assets/heroes/'
HJ = json.load(open(HERO + 'warrior.json')); HS = [Image.open(HERO + n).convert('RGBA') for n in HJ['sheets']]
FN = lambda n, b=True: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans' + ('-Bold' if b else '') + '.ttf', n)
W, H = 790, 330
_h = Image.open(f'{S}/hall/hall1.png').convert('RGB')
HALL = {'1': np.asarray(_h).astype(np.float32), '1.5': np.asarray(_h.resize((round(_h.width * 1.5), round(_h.height * 1.5)), 0)).astype(np.float32)}
LAMP, LAKE, WALL = (-554, -200), (285, -120), (-440, -170)   # where on her lawn a row is drawn
MID = {z: (g.shape[1] // 2, g.shape[0] // 2) for z, g in HALL.items()}
MOON = [(18, 26, 62), (50, 66, 120), (110, 134, 190), (186, 206, 236), (244, 250, 255)]
CYAN = [(10, 40, 60), (10, 40, 60), (20, 90, 110), (90, 220, 240), (200, 255, 255)]
DAWN = [(60, 30, 50), (140, 80, 90), (220, 150, 120), (250, 208, 168), (255, 244, 220)]
GREEN = [(14, 24, 48), (20, 62, 50), (40, 122, 56), (124, 190, 72), (226, 246, 156)]
PINK = [(60, 8, 34), (120, 20, 60), (200, 40, 100), (255, 110, 160), (255, 214, 230)]
A = {}
def act(n):
    if n not in A: A[n] = (json.load(open(f'{S}/act/{n}.json')), Image.open(f'{S}/act/{n}.png').convert('RGBA'))
    return A[n]
def nz(x, y, s): v = np.sin(np.floor(x) * 12.9898 + np.floor(y) * 78.233 + s * 37.7) * 43758.5453; return v - np.floor(v)
class Panel:
    """One moment. `at`: how far the hall is moved under it; `lamps`: how much is left of the lamps' light (1 as the game shows it); `amb`: how light it is besides."""
    def __init__(p, at=(0, 0), zoom='1.5', lamps=1.0, amb=1.0, seed=1, tint=(1, 1, 1)):
        p.R = random.Random(seed); p.zoom = zoom; g = HALL[zoom]; hh, ww, _ = g.shape; cx, cy = MID[zoom]; x0, y0 = cx + at[0] - W // 2, cy + at[1] - H // 2
        yy, xx = np.mgrid[0:H, 0:W]; b = g[np.clip(yy + y0, 0, hh - 1), np.clip(xx + x0, 0, ww - 1)].copy()
        warm = np.clip((b[..., 0] - b[..., 2] - 14) / 70, 0, 1)[..., None] * (1 - lamps); lum = b.mean(-1, keepdims=True); b = b * (1 - warm) + lum * np.array([0.42, 0.5, 0.78]) * warm
        p.bg = b; p.lit = np.ones((H, W, 3), np.float32) * amb * np.array(tint, np.float32); p.xx, p.yy = xx, yy; p.lay = Image.new('RGBA', (W, H)); p.d = ImageDraw.Draw(p.lay); p.shad = Image.new('L', (W, H), 0)
    def light(p, x, y, r, k=1.0, col=MOON, flat=0.5):
        dx, dy = (p.xx - x) / r, (p.yy - y) / r / flat; d = np.sqrt(dx * dx + dy * dy) + 0.13 * (nz(p.xx / 7, p.yy / 3, 3) - 0.5) + 0.12 * (nz(p.xx / 19, p.yy / 8, 5) - 0.5)
        n = np.clip(np.floor((1.06 - d) * 5.4), 0, 5) / 5 * k; p.lit += n[..., None] * (np.array(col[3], np.float32) / 255 * 1.5); p.bg += (n * 9)[..., None] * np.array(col[2], np.float32) / 255; return p
    def _paste(p, im, x, y): t = Image.new('RGBA', (W, H)); t.paste(im, (int(x), int(y))); p.lay.alpha_composite(t); p.d = ImageDraw.Draw(p.lay)
    def put(p, name, x, y, sh=(0.7, -0.26), alpha=255, up=0, k=1.0, shade=None, clip=None):
        """An actor on his floor point; `up`: so high in the air; `shade`: (tone, how much), what is out of the light; `clip`: nothing of him below this line."""
        a, im = act(name); ax, ay = a['ax'], a['ay']
        if k != 1: im = im.resize((round(im.width * k), round(im.height * k)), 0); ax *= k; ay *= k
        if sh: p._shadow(im, x - ax, y - ay, y, sh)
        if shade: q = np.asarray(im).astype(np.float32).copy(); q[..., :3] = q[..., :3] * (1 - shade[1]) + q[..., :3].mean(-1, keepdims=True) * np.array(shade[0], np.float32) / 255 * shade[1]; im = Image.fromarray(np.clip(q, 0, 255).astype(np.uint8))
        if alpha < 255: im = im.copy(); im.putalpha(im.split()[3].point(lambda v: v * alpha // 255))
        if clip is not None: im = im.crop((0, 0, im.width, max(1, int(clip - (y - ay - up)))))
        p._paste(im, x - ax, y - ay - up); return {n: (x + v[0] * k, y + v[1] * k - up) for n, v in a['keys'].items()}
    def _shadow(p, im, x, y, foot, sh):
        m = im.split()[3].point(lambda v: 255 if v > 90 else 0); t = Image.new('L', (W, H + 200)); t.paste(m, (int(x), int(y))); s = np.asarray(t); a, b = sh; yy, xx = np.mgrid[0:H, 0:W]; u = (foot - yy) / -b; sx = np.round(xx - a * u).astype(int); sy = np.round(foot - u).astype(int); ok = (u >= 0) & (sx >= 0) & (sx < W) & (sy >= 0) & (sy < H)
        r = np.zeros((H, W), np.uint8); r[ok] = s[sy[ok], sx[ok]]; p.shad = Image.fromarray(np.maximum(np.asarray(p.shad), r))
    def blob(p, x, y, r): ImageDraw.Draw(p.shad).ellipse([x - r, y - r * 0.45, x + r, y + r * 0.45], fill=230)
    def hero(p, i, x, y, flip=False, sh=(0.7, -0.26), turn=0, up=0):
        f = HJ['frames'][i]; q = HJ['parts'][f[5]]; im = HS[f[0]].crop((f[1], f[2], f[1] + f[3], f[2] + f[4])); ax, ay = round(q['ax'] * 2), round(q['ay'] * 2); k = 1.5 if p.zoom == '1.5' else 1.0
        if flip: im = im.transpose(Image.FLIP_LEFT_RIGHT); ax = im.width - ax
        if k != 1: im = im.resize((round(im.width * k), round(im.height * k)), 0); ax, ay = round(ax * k), round(ay * k)
        if turn: w0, h0 = im.size; im = im.rotate(turn, 0, expand=True); ax += (im.width - w0) // 2; ay += (im.height - h0) // 2
        if sh and not up: p._shadow(im, x - ax, y - ay, y, sh)
        p._paste(im, x - ax, y - ay - up); p.light(x, y, 46 * k, 0.35, CYAN); return p
    def feathers(p, x, y, n, rx, ry, way=(0, 0), big=1.0):
        """Loose feathers: each a quill with a bent vane, no two one size."""
        for _ in range(n):
            a = p.R.random() * math.tau; d = p.R.random() ** 0.6; q = (x + math.cos(a) * rx * d, y + math.sin(a) * ry * d); t = p.R.random() * math.tau; L = (5 + 9 * p.R.random()) * big; w = L * 0.24; u = (math.cos(t), math.sin(t) * 0.7); v = (-u[1], u[0]); P = lambda e, s: (q[0] + u[0] * L * e + v[0] * w * s, q[1] + u[1] * L * e + v[1] * w * s)
            p.d.polygon([P(-1, 0), P(-0.3, 1), P(0.7, 0.8), P(1, 0.1), P(0.5, -0.7), P(-0.3, -0.8)], fill=p.R.choice([(250, 252, 255), (222, 230, 242), (178, 186, 214)]) + (255,)); p.d.line([P(-1.3, 0), P(0.6, 0)], fill=(124, 132, 180, 255), width=1)
    def leaves(p, x, y, n, rx, ry):
        for _ in range(n): a = p.R.random() * math.tau; d = p.R.random() ** 0.6; q = (x + math.cos(a) * rx * d, y + math.sin(a) * ry * d); t = p.R.random() * math.tau; L = 4 + 6 * p.R.random(); u = (math.cos(t) * L, math.sin(t) * L * 0.7); p.d.polygon([(q[0] - u[0], q[1] - u[1]), (q[0] - u[1] * 0.4, q[1] + u[0] * 0.4), (q[0] + u[0], q[1] + u[1]), (q[0] + u[1] * 0.4, q[1] - u[0] * 0.4)], fill=GREEN[p.R.choice([2, 2, 3, 4])] + (255,))
    def turf(p, x, y, n, r, way=None):
        for _ in range(n): a = p.R.uniform(math.pi, math.tau) if way is None else way + p.R.uniform(-0.5, 0.5); d = r * (0.2 + 0.8 * p.R.random()); q = (x + math.cos(a) * d, y + math.sin(a) * d * 0.7); s = p.R.uniform(2, 6); p.d.polygon([(q[0] - s, q[1]), (q[0], q[1] - s), (q[0] + s * 1.2, q[1] + 1), (q[0], q[1] + s * 0.7)], fill=p.R.choice([(38, 30, 34), (66, 50, 42), (40, 74, 46), (64, 110, 54)]) + (255,))
    def scar(p, pts, w=5):
        """Turf torn open along a line: dark earth, a lit lip, sods to either side."""
        p.d.line([(a, b - 2) for a, b in pts], fill=(92, 126, 66, 255), width=w + 2); p.d.line(pts, fill=(22, 18, 28, 255), width=w)
        for a, b in pts: p.turf(a, b + 3, 3, 12)
    def swath(p, a, b, n=9):
        """A blow of his sword: the cyan sheet of it (the game's own is meant)."""
        for k, (c, al) in enumerate((((30, 168, 192), 120), ((152, 242, 240), 200))): w = 14 - 9 * k; m = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 26); q = [(a[0] * (1 - t) ** 2 + 2 * m[0] * t * (1 - t) + b[0] * t * t, a[1] * (1 - t) ** 2 + 2 * m[1] * t * (1 - t) + b[1] * t * t, w * math.sin(math.pi * t) ** 0.7) for t in [i / 20 for i in range(21)]]; t = Image.new('RGBA', (W, H)); ImageDraw.Draw(t).polygon([(x, y - s / 2) for x, y, s in q] + [(x, y + s / 2) for x, y, s in q[::-1]], fill=c + (al,)); p.lay.alpha_composite(t); p.d = ImageDraw.Draw(p.lay)
    def hit(p, x, y, r=16):
        for k in range(9): a = k * 0.7 + p.R.random() * 0.5; d = r * p.R.uniform(0.6, 1.5); p.d.polygon([(x + math.cos(a + 0.25) * 4, y + math.sin(a + 0.25) * 4), (x + math.cos(a) * d, y + math.sin(a) * d), (x + math.cos(a - 0.25) * 4, y + math.sin(a - 0.25) * 4)], fill=p.R.choice([(255, 255, 255), (152, 242, 240), (255, 224, 236)]) + (255,))
    def dark(p, tone, k): q = np.asarray(p.lay).astype(np.float32).copy(); q[..., :3] = q[..., :3] * (np.array(tone, np.float32) / 255 * k + (1 - k)); p.lay = Image.fromarray(q.astype(np.uint8)); p.d = ImageDraw.Draw(p.lay)
    def done(p):
        s = np.asarray(p.shad).astype(np.float32)[..., None] / 255; b = p.bg * np.clip(p.lit, 0, 3.0) * (1 - 0.5 * s); b = np.where(b > 130, 130 + 100 * (1 - np.exp(-(b - 130) / 130)), b); o = Image.fromarray(np.clip(b, 0, 255).astype(np.uint8)).convert('RGBA'); o.alpha_composite(p.lay); return o.convert('RGB')

SKY = dict(lamps=0.0, amb=0.62, tint=(0.8, 0.95, 1.5))
FAR = (0, -62)   # the lawn as the phone shows it
def birds(p, name, x, y, sh=True):
    """A flock painted as one, and each bird's own shade under it."""
    a, _ = act(name)
    for k, v in a['keys'].items(): p.blob(x + v[0] + 6, y + v[1], 34 if p.zoom == '1.5' else 24)
    p.put(name, x, y, sh=None)
def ringed(p, x, y, her, b='circB', f='circF', hero=None):
    birds(p, b, x, y); p.put(her, x, y + 8)
    if hero: p.hero(*hero)
    birds(p, f, x, y)
def dust(p, x, y, n, r): p.turf(x, y, n, r); p.leaves(x, y - 4, n // 2, r, r * 0.4)
def look():
    a = Panel(at=LAMP, seed=1); a.put('old', 360, 272, k=1.5); a.hero(1914, 490, 282)
    b = Panel(at=LAMP, seed=2); b.put('anew', 370, 272); b.hero(1914, 520, 282)
    c = Panel(at=LAMP, seed=3); c.light(440, 250, 230, 0.55); c.put('newR', 480, 268); c.hero(1914, 620, 282)
    d = Panel(at=LAMP, seed=3); d.light(440, 250, 230, 0.55); d.put('newB', 470, 235); d.hero(400, 600, 272, True)
    return [('', 'HER LOOK', 'The same woman in the same white gown. New: a long train of white feathers with living vines in it, and a wide crown of bare stems. She stands a little taller.', None, 'middling: a new train and a new crown on the body she has', [(a, 'Today, in the game.'), (b, 'As she was painted anew.'), (c, 'New.'), (d, 'New, from behind.')])]
def flock():
    a = Panel(at=WALL, seed=4); a.light(370, 220, 270, 0.5); ringed(a, 370, 222, 'still'); a.hero(1914, 690, 290)
    b = Panel(at=WALL, seed=5); b.light(300, 220, 270, 0.5); ringed(b, 290, 222, 'still', 'holeB', 'holeF'); b.put('dazed_side', 560, 214); b.put('dazed_sideL', 640, 296); b.feathers(600, 230, 22, 80, 50); b.hero(1340, 700, 262, True)
    c = Panel(at=WALL, seed=6); c.light(330, 220, 270, 0.5); birds(c, 'holeB', 330, 222); c.put('still', 330, 230); birds(c, 'holeF', 330, 222); c.hero(1340, 480, 232, True); c.hit(372, 174); c.put('dazed_side', 650, 190); c.put('dazed_sideL', 690, 290)
    return [('', 'THE FLOCK', 'Eleven wild swans run round and round her, necks low, hissing. They are her spear, her shield and her wings.', 'A swan struck down sits dazed for a while, its head under its wing, then joins in again. Every bird down is a hole in her shield.', 'large: eleven birds that keep their places round her; everything else hangs on them', [(a, 'Nobody gets through to her.'), (b, 'Two birds down: there is a hole.'), (c, 'In through the hole!')])]
def spear():
    a = Panel(at=LAKE, seed=7); a.light(210, 220, 250, 0.5); birds(a, 'gapB', 210, 222); a.put('point', 210, 230); birds(a, 'gapF', 210, 222); a.put('goes', 440, 240); a.hero(1914, 690, 280)
    b = Panel(at=LAKE, seed=8); b.light(110, 220, 220, 0.5); birds(b, 'gapB', 60, 222); b.put('point', 60, 230); birds(b, 'gapF', 60, 222); b.blob(470, 282, 60); dust(b, 380, 276, 40, 120); b.put('spear', 470, 262, sh=None); b.feathers(360, 240, 14, 110, 30); b.hero(1080, 690, 262, turn=-10, up=26); b.hit(606, 226, 18)
    c = Panel(at=LAKE, seed=9); c.light(300, 220, 250, 0.5); c.blob(610, 226, 50); c.put('spearUp', 600, 200, sh=None); birds(c, 'gapB', 290, 226); c.put('still', 290, 234); c.hero(1340, 440, 236, True); c.hit(332, 178); birds(c, 'gapF', 290, 226)
    return [('1', 'THE SPEAR', 'She stretches out her arm, and one swan shoots out of the ring at you, low over the grass, its neck like a lance. Her everyday blow.', 'It leaves a gap, and the gap runs round with the ring. Step in there.', 'middling: one bird out and back; it aims ahead of whoever runs', [(a, 'Her arm says which way.'), (b, 'A swan\'s wing breaks an arm.'), (c, 'It flies back in a curve. Meanwhile there is a gap.')])]
def bursts():
    global H
    H0, H = H, 400
    a = Panel(at=LAMP, seed=10); a.light(400, 286, 290, 0.75); birds(a, 'burstB', 395, 270); a.put('cocked', 395, 282); birds(a, 'burstF', 395, 270); a.feathers(395, 170, 20, 300, 70)
    a.hero(1914, 725, 356)
    b = Panel(at=FAR, zoom='1', seed=11); b.light(395, 200, 190, 0.6); birds(b, 'runB_s', 395, 208); b.put('openR_s', 395, 212); birds(b, 'runF_s', 395, 208); b.hero(1386, 535, 304, True)
    for t in range(11): q = math.radians(t / 11 * 360 + 41); dust(b, 395 + math.cos(q) * 150, 208 + math.sin(q) * 75, 6, 20)
    c = Panel(at=LAMP, seed=12); c.light(400, 300, 220, 0.6); c.put('awake_frontL', 690, 130); c.put('hiss_sideL', 730, 240); c.put('alone', 400, 318); c.hero(1340, 540, 330, True); c.hit(446, 256, 20); c.feathers(400, 320, 14, 260, 40)
    H = H0
    return [('2', 'THE RING BURSTS', 'They all stop, turn round, rear up with their wings open. Then they run out in every direction at once.', 'Stand between two of them and let them run by. For a moment she is all alone.', 'middling: the turn, the rearing up and the run', [(a, 'All at once they are twice as tall.'), (b, 'Out, every way at once. Between two of them there is room.'), (c, 'Nobody round her now!')])]
def arrow():
    a = Panel(at=FAR, zoom='1', seed=13); a.light(200, 240, 170, 0.5); birds(a, 'offB_s', 420, 90); dust(a, 390, 200, 30, 130); a.put('flungB_s', 180, 270); a.hero(1914, 600, 290)
    b = Panel(at=FAR, zoom='1', seed=14, lamps=0.55, amb=0.92); b.light(395, 90, 190, 0.6); b.put('glideT_s', 395, 128)
    for k in range(120): x, y = b.R.uniform(20, 770), b.R.uniform(120, 326); L = b.R.uniform(6, 14); b.d.line([(x, y), (x + (x - 395) / 40, y + L * 0.45)], fill=b.R.choice([(118, 146, 92), (92, 122, 78), (150, 174, 112)]) + (255,), width=1)
    b.hero(0, 395, 222); birds(b, 'vee_s', 395, 278); b.feathers(395, 200, 16, 330, 60)
    c = Panel(at=LAKE, seed=15); c.light(330, 250, 230, 0.6); c.put('glide', 400, 262); c.hero(1140, 250, 284); c.hit(352, 210, 20); c.feathers(420, 292, 18, 330, 24); c.put('fly1_front', 700, 250, sh=None)
    return [('3', 'THE ARROWHEAD', 'The whole flock runs, takes off over the wall and is gone. Then it comes back, low, as one great arrowhead through the whole garden.', 'The arrowhead is open in the middle. Stand there. She comes gliding behind it, without her ring.', 'middling: one flight for eleven birds; it reaches the far end of the lawn, so it finds whoever keeps away', [(a, 'Off over the wall. It gets quiet.'), (b, 'The grass lies flat, the lamps flicker, and there they are.'), (c, 'Behind them she comes, with nobody round her.')])]
def lash():
    a = Panel(at=WALL, seed=16); a.light(300, 210, 200, 0.5); a.put('lash1', 330, 215); a.hero(1914, 690, 250)
    b = Panel(at=WALL, seed=17); b.light(260, 250, 220, 0.5); b.put('lash2', 215, 264); dust(b, 610, 176, 40, 80); b.hero(1080, 690, 214, turn=-12, up=10)
    c = Panel(at=WALL, seed=18); c.light(330, 250, 220, 0.5); c.put('lash3', 330, 262); c.hero(1140, 190, 270); c.hit(290, 226, 18)
    return [('4', 'THE VINE LASH', 'A whip of living vine, her whole body behind it. She keeps it for whoever hangs back too long.', 'It only sweeps what is in front of her. Run round behind her.', 'small: it is in the game already', [(a, 'She winds herself up like a spring.'), (b, 'It reaches a long way.'), (c, 'Behind her it does not reach him.')])]
def carry():
    global H
    H0, H = H, 470   # (her great move: three taller pictures)
    a = Panel(at=LAKE, seed=20); a.light(330, 380, 260, 0.6); a.scar([(390 + i * 27, 436 + 6 * math.sin(i * 1.3) - i * 1.5) for i in range(15)], 8); a.put('swing', 330, 446, sh=None); a.blob(330, 450, 60); a.feathers(330, 260, 20, 300, 130); a.hero(1056, 110, 430, True)
    b = Panel(at=LAKE, seed=21); b.light(420, 390, 250, 0.7); b.put('lowL', 460, 430, sh=None); b.blob(460, 440, 60); b.hero(1140, 280, 440); b.hit(384, 372, 24); b.put('fly1_backL', 150, 190, sh=None); b.put('fly2_away', 225, 90, sh=None); b.feathers(300, 230, 24, 150, 110)
    c = Panel(at=LAKE, seed=22); c.light(400, 370, 260, 0.7); dust(c, 400, 386, 90, 150); c.put('down', 400, 392); c.hero(1340, 555, 406, True); c.hit(448, 346, 24); c.put('fly1_backL', 660, 170, sh=None); c.put('fly2_away', 520, 96, sh=None); c.put('fly1_back', 150, 150, sh=None); c.feathers(420, 230, 44, 300, 150)
    H = H0
    return [('5', 'THEY CARRY HER', 'The swans take her train in their beaks and lift her off the ground. She swings low across the lawn, there and back like a bell\'s clapper, the lash trailing behind her.', 'At the lowest point you can reach her. Every good blow makes a swan let go; three gone, and she comes down hard. The fewer birds are up, the lower she hangs.', 'large: the new great move', [(a, 'Eleven swans beating over her. The lash tears up the grass.'), (b, 'Now, at the lowest point! Another one lets go.'), (c, 'Down she comes, and lies there open.')])]
def hush():
    a = Panel(at=LAMP, seed=23, lamps=0.35, amb=0.8, tint=(0.88, 0.97, 1.25)); a.put('awake_frontL', 420, 118); a.put('awake_sideL', 640, 140); a.light(260, 260, 200, 0.7); a.put('hush', 270, 284); a.hero(1914, 640, 300)
    b = Panel(at=LAMP, seed=24, **SKY); b.put('awake_frontL', 420, 118); b.put('awake_sideL', 640, 140); b.light(270, 280, 130, 0.9); b.put('gone', 280, 292, clip=286); b.feathers(270, 262, 60, 130, 50); b.hero(1914, 590, 296)
    c = Panel(at=LAMP, seed=25, **SKY); c.light(430, 200, 120, 0.45)
    for n, x, y in [('awake_toward', 432, 112), ('awake_front', 290, 138), ('awake_frontL', 580, 138), ('awake_side', 200, 218), ('awake_sideL', 640, 218), ('awake_back', 250, 308), ('awake_backL', 590, 310)]: c.light(x, y, 46, 0.5); c.put(n, x, y)
    c.feathers(430, 206, 12, 30, 12); c.leaves(430, 208, 12, 26, 9); c.hero(2343, 510, 262)
    d = Panel(at=LAMP, seed=26, **SKY); d.light(400, 230, 230, 0.9); d.put('awake_front', 270, 116); d.put('awake_frontL', 640, 130); d.feathers(400, 220, 40, 150, 80); d.put('reel', 390, 270); d.hero(1340, 545, 284, True); d.hit(430, 200, 22)
    return [('6', 'HUSH', 'A finger on her lips, and every lamp goes out. She is gone, without a sound. A moment later she bursts up right beside you.', 'She makes no noise, but her swans give her away: all their heads turn to where she will be. Get there first.', 'middling: the going and the coming are new', [(a, 'Hush. The lamps go down.'), (b, 'She sinks into her own feathers.'), (c, 'Look at the swans.'), (d, 'He was there before her.')])]
def ride():
    a = Panel(at=WALL, seed=27, **SKY); a.light(330, 260, 240, 0.9); a.put('fly2_side', 200, 130, sh=None); a.put('fly1_side', 600, 120, sh=None); a.put('form', 330, 280); a.hero(1914, 690, 290)
    b = Panel(at=WALL, seed=28, **SKY); b.light(400, 270, 260, 0.9); b.put('fly2_side', 130, 90, sh=None); b.put('fly1_side', 610, 118, sh=None); b.put('leap', 380, 322, sh=None); b.blob(400, 300, 105); dust(b, 170, 300, 30, 60); b.put('fly1_side', 170, 236, sh=None); b.hero(1056, 610, 312)
    c = Panel(at=WALL, seed=29, **SKY); c.light(430, 270, 250, 0.9); c.put('fly2_side', 690, 130, sh=None); c.put('fly1_side', 200, 116, sh=None); c.put('land', 440, 268); dust(c, 500, 290, 60, 110); c.hero(1140, 230, 296); c.hit(330, 262, 18)
    return [('7', 'THE GHOST HORSE', 'It comes up out of the grass under her, and she rides you down. It stays exactly the horse it is; the swans fly beside it.', 'It comes down where you were as it sprang. Run towards it, under the leap, and you are behind it.', 'small: the ride is in the game; the swans beside it are new', [(a, 'Out of the grass, with her on its back.'), (b, 'Leap after leap.'), (c, 'He ran under it.')])]
def says(p, t, X, Y):
    w = p.d.textlength(t, font=FN(19)); X -= w / 2
    for q in [(-2, 0), (2, 0), (0, -2), (0, 2), (1, 1), (-1, -1)]: p.d.text((X + q[0], Y + q[1]), t, font=FN(19), fill=(20, 10, 26, 255))
    p.d.text((X, Y), t, font=FN(19), fill=(255, 138, 58, 255))
def end():
    a = Panel(at=LAKE, seed=30, **SKY); a.light(400, 270, 230, 0.8); a.put('end3', 400, 284); a.put('awake_front', 210, 150); a.put('awake_side', 190, 262); a.put('awake_sideL', 600, 196); a.put('awake_frontL', 560, 120); a.feathers(400, 290, 14, 120, 16); says(a, 'Stop the dancing.', 400, 138); a.hero(0, 640, 312, True)
    b = Panel(at=LAKE, seed=31, lamps=0, amb=0.72, tint=(0.95, 0.95, 1.3)); b.light(400, 262, 230, 0.8); birds(b, 'mournB', 395, 236); b.put('end2', 395, 262); birds(b, 'mournF', 395, 236); b.feathers(400, 300, 14, 220, 20)
    c = Panel(at=LAKE, seed=32, lamps=0, amb=0.9, tint=(1.06, 0.99, 1.14)); c.light(400, 262, 250, 0.7, DAWN); c.feathers(400, 262, 46, 90, 26); c.put('dazed_side', 330, 262); c.put('goes', 500, 262)
    for n, x, y, k in [('fly1_side', 560, 160, .85), ('fly2_side', 420, 128, .75), ('fly1_side', 610, 92, .6), ('fly2_side', 500, 72, .5), ('fly1_side', 400, 60, .42), ('fly2_side', 630, 44, .36), ('fly1_side', 540, 34, .3)]: c.put(n, x, y, sh=None, k=k)
    d = Panel(at=LAKE, seed=33, lamps=0, amb=1.05, tint=(1.2, 1.02, 0.98)); d.light(400, 262, 330, 0.8, DAWN); d.feathers(400, 268, 70, 84, 24, big=1.2); d.feathers(400, 220, 12, 200, 90); d.hero(0, 560, 286, True)
    return [('', 'HER END', 'She falls silently. The swans come down round her and lay their necks over her. Then, one after another, they fly off over the wall.', None, 'middling: her fall and her words are in the game; what the swans do and the first daylight are new', [(a, 'The first thing she ever says, and the last.'), (b, 'They cover her.'), (c, 'One after another, into the first daylight.'), (d, 'Where she lay there are only feathers.')])]
def page(parts, name, no):
    o = Image.new('RGB', (2400, 4200), (236, 235, 240)); d = ImageDraw.Draw(o); d.text((8, 8), 'THE PRINCESS: HER FIGHT, DRAWN', font=FN(28), fill=(28, 24, 40)); d.text((600, 17), f'She fights with swans. Nothing of this is built.  {no} of 2.', font=FN(18, False), fill=(90, 86, 104)); y = 48
    for bar, rows in parts:
        if bar: d.rectangle([0, y, 2400, y + 31], fill=(28, 24, 40)); d.text((8, y + 5), bar[0], font=FN(18), fill=(248, 206, 104)); d.text((26 + d.textlength(bar[0], font=FN(18)), y + 6), bar[1], font=FN(17, False), fill=(226, 222, 234)); y += 37
        for no_, nm, what, trick, cost, ps in rows:
            if nm and not ps:
                t = no_ + '  ' + nm; d.text((8, y + 2), t, font=FN(20), fill=(168, 28, 80)); d.text((26 + d.textlength(t, font=FN(20)), y + 5), what, font=FN(17), fill=(28, 24, 40)); y += 27; continue
            if nm or trick:
                x = 8
                if nm: t = (no_ + '  ' if no_ else '') + nm; d.text((8, y + 2), t, font=FN(20), fill=(168, 28, 80)); x = 8 + d.textlength(t, font=FN(20)) + 18; d.text((x, y + 5), what, font=FN(17), fill=(28, 24, 40)); y += 27
                if nm and x + d.textlength(what, font=FN(17)) > 2390: print('TOO LONG', nm)
                x = 8
                if trick: d.text((x, y), 'What you work out:', font=FN(15), fill=(20, 110, 124)); x += d.textlength('What you work out:', font=FN(15)) + 7; d.text((x, y), trick, font=FN(15, False), fill=(28, 24, 40)); x += d.textlength(trick, font=FN(15, False)) + 34
                d.text((x, y), 'To build:', font=FN(15), fill=(110, 100, 120)); d.text((x + d.textlength('To build:', font=FN(15)) + 7, y), cost, font=FN(15, False), fill=(90, 86, 104)); y += 21
                if x + 80 + d.textlength(cost, font=FN(15, False)) > 2392: print('TOO LONG', nm, 'cost')
            n = len(ps); w = (2384 - 7 * (n - 1)) // n
            for i, (p, cap) in enumerate(ps):
                q = (W - w) // 2 if n > 3 else 0; im = p.done(); hh = im.height; im = im.crop((q, 0, q + w, hh)); X = 8 + i * (w + 7); o.paste(im, (X, y)); d.text((X + 2, y + hh + 2), cap, font=FN(16 if n < 4 else 15, False), fill=(28, 24, 40))
                if d.textlength(cap, font=FN(16 if n < 4 else 15, False)) > w or len(cap.split()) > 12: print('CAPTION', cap)
            y += hh + 26
    o = o.crop((0, 0, 2400, y + 4)); o.quantize(256, dither=Image.Dither.NONE).save(f'{OUT}/{name}', optimize=True) if False else o.save(f'{OUT}/{name}', optimize=True); print(name, o.size)
def shapes():
    N = [('her, new', [('newR', 0, 0, 1)]), ('the flock round her', [('circB', 0, 0, 1), ('still', 0, 8, 1), ('circF', 0, 0, 1)]), ('1 the spear', [('point', 0, 0, 1), ('spear', 320, 20, 1)]), ('2 the ring bursts', [('burstB', 0, 0, 1), ('cocked', 0, 10, 1), ('burstF', 0, 0, 1)]), ('3 the arrowhead', [('vee_s', 0, 0, 1)]), ('4 the vine lash', [('lash2', 0, 0, 1)]), ('5 they carry her', [('swing_s', 0, 0, 1)]), ('6 hush', [('hush', 0, 0, 1)]), ('6 look at the swans', [('awake_front', -150, -70, 1), ('awake_frontL', 150, -70, 1), ('awake_side', -230, 10, 1), ('awake_sideL', 230, 10, 1), ('awake_back', -170, 100, 1), ('awake_backL', 170, 100, 1)]), ('7 the ghost horse', [('leap', 0, 0, 1), ('fly1_side', 300, -150, 1)]), ('a swan, dazed', [('dazed_side', 0, 0, 2)]), ('her end', [('mournB', 0, 0, 1), ('end2', 0, 26, 1), ('mournF', 0, 0, 1)])]
    n = 6; w = 2384 // n; hh = 330; o = Image.new('RGB', (2400, 46 + 2 * (hh + 8)), (236, 235, 240)); d = ImageDraw.Draw(o); d.text((8, 10), 'THE PRINCESS: ALL OF IT AS BLACK SHAPES', font=FN(21), fill=(28, 24, 40))
    for i, (t, l) in enumerate(N):
        c = Image.new('RGBA', (1300, 900))
        for nm, x, yy, k in l: a, im = act(nm); im = im.resize((round(im.width * k), round(im.height * k)), 0); z = Image.new('RGBA', c.size); z.paste(im, (int(600 + x - a['ax'] * k), int(600 + yy - a['ay'] * k))); c.alpha_composite(z)
        m = c.crop(c.getbbox()).split()[3].point(lambda v: 255 if v > 90 else 0); k = min((w - 24) / m.width, (hh - 44) / m.height, 1.35); m = m.resize((round(m.width * k), round(m.height * k)), 0); x = 8 + (i % n) * w; y = 44 + (i // n) * (hh + 8)
        d.rectangle([x, y, x + w - 8, y + hh], fill=(196, 192, 206)); o.paste((14, 11, 20), (x + (w - 8 - m.width) // 2, y + hh - 34 - m.height), m); d.text((x + 8, y + hh - 27), t, font=FN(17), fill=(120, 20, 60))
    o.save(f'{OUT}/shapes.png', optimize=True); print('shapes.png', o.size)
if __name__ == '__main__':
    W1 = sys.argv[3].split(',') if len(sys.argv) > 3 else ['1', '2', 's']
    if '1' in W1: page([(None, look()), (('BY LAMPLIGHT', ''), flock() + spear() + bursts() + arrow() + lash())], 'fight_drawn.png', 1)
    if '2' in W1: page([(('FROM HALF HER LIFE', 'Now the swans carry her too.'), carry()), (('THE LAMPS GO OUT', 'They stay out. There is only the moon, and what is white: her, and her swans.'), hush() + ride()), (('FIRST DAYLIGHT', 'The lamps stay dark. The sky over the wall grows pale.'), end())], 'fight_drawn_2.png', 2)
    if 's' in W1: shapes()
