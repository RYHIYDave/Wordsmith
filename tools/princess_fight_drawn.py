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
def around(p, l):
    """Her swans, asleep or awake about the lawn: far enough from what happens."""
    for n, x, y in l: p.put(n, x, y)
def look():
    a = Panel(at=LAMP, seed=1); around(a, [('asleep_side', 560, 130)]); a.put('old', 360, 272, k=1.5); a.hero(1914, 490, 282)
    b = Panel(at=LAMP, seed=2); around(b, [('asleep_side', 560, 130)]); b.put('anew', 370, 272); b.hero(1914, 520, 282)
    c = Panel(at=LAMP, seed=3); around(c, [('asleep_front', 610, 120)]); c.light(440, 250, 230, 0.55); c.put('newR', 480, 268); c.hero(1914, 620, 282)
    d = Panel(at=LAMP, seed=3); around(d, [('asleep_front', 610, 120)]); d.light(440, 250, 230, 0.55); d.put('newB', 470, 235); d.hero(400, 600, 272, True)
    return [('', 'HER LOOK', 'All the nettle cloth she ever knitted now hangs from her shoulders: a train, longer than she is tall. The crown is a wide ring of bare stems. She stands a little taller.', None, 'middling: new cloth and a new crown on the body she has', [(a, 'Today, in the game.'), (b, 'As she was painted anew.'), (c, 'New: the same woman, the same white gown, and the train.'), (d, 'New, from behind. The end is not finished.')])]
def lash():
    a = Panel(at=WALL, seed=4); around(a, [('awake_front', 90, 150)]); a.light(300, 210, 200, 0.5); a.put('lash1', 330, 215); a.hero(1914, 640, 250)
    b = Panel(at=WALL, seed=5); around(b, [('asleep_side', 110, 120)]); b.light(260, 270, 220, 0.5); b.put('net2', 560, 176); b.put('net1', 660, 168); b.put('lash2', 215, 264); b.turf(610, 160, 26, 60); b.leaves(560, 150, 26, 120, 40); b.hero(1080, 690, 214, turn=-12, up=10)
    c = Panel(at=WALL, seed=6); around(c, [('asleep_side', 110, 120)]); c.light(260, 270, 220, 0.5); c.put('net1', 650, 160); c.put('lash3', 215, 264); c.leaves(540, 150, 12, 120, 30); c.hero(1340, 392, 270, True); c.hit(290, 208)
    return [('1', 'THE LASH', 'A whip of living nettle, her whole body behind it. Her everyday blow.', 'Only the far end bites. Get in close, by her skirts.', 'small: the lash is in the game; the nettles it leaves are new', [(a, 'She winds herself up like a spring.'), (b, 'Where the end strikes the grass, nettles shoot up. They stay.'), (c, 'Close to her it goes over his head.')])]
def shirts():
    a = Panel(at=LAKE, seed=7); around(a, [('awake_front', 110, 130), ('asleep_side', 660, 110)]); a.light(400, 270, 210, 0.5); a.put('net3', 520, 262); a.put('pluck', 440, 285); a.leaves(500, 250, 14, 60, 40); a.turf(500, 280, 14, 40); a.hero(1914, 690, 280)
    b = Panel(at=LAKE, seed=8); around(b, [('awake_sideL', 690, 170), ('awake_front', 130, 120)]); b.light(400, 270, 220, 0.6); b.put('knit', 400, 288); b.hero(1914, 600, 290)
    c = Panel(at=LAKE, seed=9); around(c, [('asleep_side', 120, 120)]); c.light(270, 270, 210, 0.5); c.put('fling', 330, 280); c.put('busk_sideL', 650, 262); c.blob(610, 262, 40); c.put('shirtA', 590, 130, sh=None); c.hero(1914, 470, 318)
    d = Panel(at=LAKE, seed=10); around(d, [('awake_front', 100, 130)]); d.light(395, 270, 220, 0.7); d.feathers(395, 200, 46, 230, 90); d.put('half_toward', 395, 292); d.feathers(395, 262, 14, 120, 40); d.hero(1914, 640, 290)
    e = Panel(at=LAKE, seed=11); around(e, [('asleep_side', 660, 100)]); e.light(395, 270, 260, 0.45); e.put('young_side', 220, 278); e.put('guard_sideL', 640, 282); e.feathers(210, 170, 8, 80, 70); e.hero(1914, 430, 300)
    f = Panel(at=LAKE, seed=12); around(f, [('awake_front', 100, 120)]); f.light(230, 260, 200, 0.45); f.put('gape', 280, 256); f.put('cutn', 500, 292); f.put('cutn', 620, 300); f.put('net2', 700, 262); f.hero(1140, 520, 300); f.swath((560, 296), (740, 250)); f.leaves(650, 240, 40, 90, 50)
    return [('2', 'THE SHIRTS', 'She tears up an armful of nettles, knits a shirt out of it and throws it over a swan. The swan is her brother.', 'No nettles, no shirt. Mow them down before she gets there, or fight her on the stone path, where nothing grows.', 'large: the knitting, the shirt in flight, two brothers with a sword', [(a, 'Bare hands, straight into the nettles.'), (b, 'She knits as fast as you can look.'), (c, 'Over the nearest swan with it.')]),
            None_row([(d, 'A man gets up in it, wings and all.'), (e, 'They fight until their shirts wear out. The youngest kept a wing.'), (f, 'Mown in time: her hands stay empty.')])]
def None_row(ps): return ('', None, None, None, None, ps)
def twelfth():
    a = Panel(at=LAMP, seed=13); a.light(250, 250, 200, 0.5); a.put('ringA', 500, 232); a.put('cast', 250, 268); a.leaves(480, 200, 24, 160, 60); a.hero(400, 500, 262, True)
    b = Panel(at=LAMP, seed=14); b.light(400, 250, 230, 0.45); b.put('hedgeB', 420, 250, k=1.5); b.blob(420, 262, 46); b.hero(2343, 420, 268); b.put('hedgeF', 420, 268, k=1.35); b.put('shirtB', 450, 88, sh=None)
    c = Panel(at=LAMP, seed=15); c.light(400, 230, 260, 0.5); c.light(420, 130, 150, 0.5, CYAN); c.put('hedgeB', 320, 270, k=1.5); c.put('hedgeF', 320, 270, k=1.5); c.blob(470, 282, 50); c.put('you_side', 440, 170, sh=None); c.feathers(330, 200, 18, 90, 50)
    d = Panel(at=LAMP, seed=16); d.light(380, 260, 200, 0.5); d.put('hedgeB', 60, 230, k=1.5); d.put('hedgeF', 60, 230, k=1.5); d.put('gapeL', 390, 282); d.hero(1340, 560, 290, True); d.feathers(600, 200, 26, 70, 70); d.hit(446, 226, 20)
    return [('3', 'THE TWELFTH SHIRT IS FOR YOU', 'She has eleven brothers and has knitted twelve shirts. She throws her train round you, it takes root, and then the last shirt comes.', 'Let it catch you! For three seconds you are a swan: you cannot strike, but you can fly. Over the hedge, and down behind her.', 'large: the hero as a swan, one body for all heroes; the hedge is in the game', [(a, 'Her whole train, once round you.'), (b, 'It is a hedge now. And here comes the shirt.'), (c, 'You are a swan. Nothing on the ground can hold you.'), (d, 'Down behind her back, and a man again.')])]
def hush():
    a = Panel(at=LAMP, seed=17, lamps=0.35, amb=0.8, tint=(0.88, 0.97, 1.25)); around(a, [('asleep_front', 420, 110), ('awake_sideL', 640, 140)]); a.light(260, 260, 200, 0.7); a.put('hush', 270, 284); a.hero(1914, 640, 300)
    b = Panel(at=LAMP, seed=18, **SKY); around(b, [('awake_front', 420, 120), ('asleep_side', 640, 130)]); b.light(270, 280, 130, 0.9); b.put('gone', 280, 292, clip=286); b.feathers(270, 262, 60, 130, 50); b.hero(1914, 560, 290)
    c = Panel(at=LAMP, seed=19, **SKY); c.light(430, 200, 120, 0.45)
    for n, x, y in [('awake_toward', 432, 108), ('awake_front', 290, 134), ('awake_frontL', 575, 134), ('awake_side', 200, 214), ('awake_sideL', 640, 214), ('awake_back', 250, 304), ('awake_backL', 590, 306)]: c.light(x, y, 46, 0.5); c.put(n, x, y)
    c.feathers(430, 206, 12, 30, 12); c.leaves(430, 208, 12, 26, 9); c.hero(2343, 510, 262)
    d = Panel(at=LAMP, seed=20, **SKY); d.light(400, 230, 230, 0.9); around(d, [('awake_front', 270, 110), ('awake_frontL', 640, 130)]); d.feathers(400, 220, 40, 150, 80); d.put('reel', 390, 270); d.hero(1340, 545, 284, True); d.hit(430, 200, 22)
    return [('4', 'HUSH', 'A finger on her lips, and every lamp goes out. She is gone, without a sound. A moment later she bursts up right beside you.', 'She makes no noise. Her swans give her away: all their heads turn to where she will be. Get there first.', 'middling: the going and the coming are new; the swans on the lawn, too', [(a, 'Hush. The lamps go down.'), (b, 'She sinks into her own feathers.'), (c, 'Look at the swans.'), (d, 'He was there before her.')])]
def ride():
    a = Panel(at=WALL, seed=21, **SKY); around(a, [('awake_front', 120, 130)]); a.light(330, 260, 240, 0.9); a.put('form', 330, 280); a.hero(1914, 640, 290)
    b = Panel(at=WALL, seed=22, **SKY); b.light(400, 270, 260, 0.9); around(b, [('awake_front', 690, 120)]); b.put('leap', 380, 322, sh=None); b.blob(400, 300, 105); b.turf(160, 288, 30, 50); b.leaves(180, 270, 14, 60, 30); b.hero(1056, 610, 312)
    c = Panel(at=WALL, seed=23, **SKY); c.light(430, 270, 250, 0.9); c.put('net3', 390, 240); c.put('net1', 590, 262); c.put('land', 400, 268); c.put('cutn', 470, 296); c.turf(470, 292, 60, 110); c.leaves(480, 262, 60, 130, 50); c.hero(1386, 215, 306, True)
    return [('5', 'THE GHOST HORSE', 'It comes up out of the grass under her, and she rides you down. It stays the horse it is.', 'It comes down where you stood. So stand in her nettles, and it tramples them for you.', 'small: the ride is in the game; that it flattens nettles and brothers is new', [(a, 'Out of the grass, with her on its back.'), (b, 'Leap after leap, right at you.'), (c, 'He stood in the nettles. Now there are none.')])]
def end():
    a = Panel(at=LAKE, seed=24, **SKY); a.light(330, 270, 230, 0.8); a.put('end1', 270, 284); a.hero(1914, 630, 300)
    b = Panel(at=LAKE, seed=25, lamps=0, amb=0.72, tint=(0.95, 0.95, 1.3)); b.light(400, 280, 190, 0.8); b.put('end3', 400, 296)
    for n, x, y, k in [('fly2_side', 190, 178, .9), ('fly1_side', 590, 190, .9), ('fly1_side', 300, 128, .75), ('fly2_side', 470, 122, .75), ('fly1_side', 610, 100, .62), ('fly2_side', 180, 84, .6), ('fly1_side', 390, 70, .52), ('fly2_side', 510, 52, .48), ('fly2_side', 290, 44, .42), ('fly1_side', 640, 42, .42)]: b.put(n, x, y, sh=None, k=k)
    c = Panel(at=LAKE, seed=26, lamps=0, amb=0.86, tint=(1.05, 0.98, 1.16)); c.light(400, 262, 230, 0.7, DAWN); c.put('lay_toward', 330, 262); c.put('end2', 430, 296); c.feathers(420, 296, 10, 190, 18)
    d = Panel(at=LAKE, seed=27, lamps=0, amb=1.0, tint=(1.18, 1.0, 1.0)); d.light(400, 262, 300, 0.8, DAWN); d.put('lay_toward', 330, 262); d.put('end2', 430, 296); d.feathers(400, 296, 16, 260, 20); d.hero(0, 640, 290, True)
    t = 'Stop the dancing.'; w = d.d.textlength(t, font=FN(19)); X, Y = 452 - w / 2 + 40, 118
    for q in [(-2, 0), (2, 0), (0, -2), (0, 2), (1, 1), (-1, -1)]: d.d.text((X + q[0], Y + q[1]), t, font=FN(19), fill=(20, 10, 26, 255))
    d.d.text((X, Y), t, font=FN(19), fill=(255, 138, 58, 255))
    return [('', 'HER END', 'She falls silently, the nettles go grey on her, and the swans fly off over the wall. Her last words stay as they are.', None, 'middling: her fall, the swans and the words are in the game; the youngest and the first daylight are new', [(a, 'All of it goes grey at once.'), (b, 'Ten of them fly off over the wall.'), (c, 'The youngest cannot. He has only the one wing.'), (d, 'The first thing she ever says, and the last.')])]
def page(parts, name, no):
    o = Image.new('RGB', (2400, 4200), (236, 235, 240)); d = ImageDraw.Draw(o); d.text((8, 8), 'THE PRINCESS: HER FIGHT, DRAWN', font=FN(28), fill=(28, 24, 40)); d.text((600, 17), f'Her eleven brothers are swans. Shirts knitted of nettles can make them men again. Nothing of this is built.  {no} of 2.', font=FN(18, False), fill=(90, 86, 104)); y = 48
    for bar, rows in parts:
        if bar: d.rectangle([0, y, 2400, y + 31], fill=(28, 24, 40)); d.text((8, y + 5), bar[0], font=FN(18), fill=(248, 206, 104)); d.text((26 + d.textlength(bar[0], font=FN(18)), y + 6), bar[1], font=FN(17, False), fill=(226, 222, 234)); y += 37
        for no_, nm, what, trick, cost, ps in rows:
            if nm:
                t = (no_ + '  ' if no_ else '') + nm; d.text((8, y + 2), t, font=FN(20), fill=(168, 28, 80)); x = 8 + d.textlength(t, font=FN(20)) + 18; d.text((x, y + 5), what, font=FN(17), fill=(28, 24, 40)); y += 27; x = 8
                if x + d.textlength(what, font=FN(17)) > 2390: print('TOO LONG', nm)
                if trick: d.text((x, y), 'What you work out:', font=FN(15), fill=(20, 110, 124)); x += d.textlength('What you work out:', font=FN(15)) + 7; d.text((x, y), trick, font=FN(15, False), fill=(28, 24, 40)); x += d.textlength(trick, font=FN(15, False)) + 34
                d.text((x, y), 'To build:', font=FN(15), fill=(110, 100, 120)); d.text((x + d.textlength('To build:', font=FN(15)) + 7, y), cost, font=FN(15, False), fill=(90, 86, 104)); y += 21
                if x + 80 + d.textlength(cost, font=FN(15, False)) > 2392: print('TOO LONG', nm, 'cost')
            n = len(ps); w = (2384 - 7 * (n - 1)) // n
            for i, (p, cap) in enumerate(ps):
                q = (W - w) // 2 if n > 3 else 0; im = p.done().crop((q, 0, q + w, H)); X = 8 + i * (w + 7); o.paste(im, (X, y)); d.text((X + 2, y + H + 2), cap, font=FN(16 if n < 4 else 15, False), fill=(28, 24, 40))
                if d.textlength(cap, font=FN(16 if n < 4 else 15, False)) > w or len(cap.split()) > 12: print('CAPTION', cap)
            y += H + 26
    o = o.crop((0, 0, 2400, y + 4)); o.quantize(256, dither=Image.Dither.NONE).save(f'{OUT}/{name}', optimize=True) if False else o.save(f'{OUT}/{name}', optimize=True); print(name, o.size)
def shapes():
    N = [('her, new', [('newR', 0, 0, 1)]), ('1 the lash', [('lash2', 0, 0, 1)]), ('2 plucks', [('net3', 90, 0, 1), ('pluck', 0, 0, 1)]), ('2 knits', [('knit', 0, 0, 1)]), ('2 throws', [('fling', 0, 0, 1), ('shirtA', 250, -140, 1), ('busk_sideL', 330, -10, 1)]), ('2 a brother gets up', [('half_toward', 0, 0, 1)]), ('2 the youngest', [('young_side', 0, 0, 1)]), ('3 her train round you', [('ringA', 270, -20, 1), ('cast', 0, 0, 1)]), ('3 you, a swan', [('hedgeB', 0, 0, 1.1), ('hedgeF', 0, 0, 1.1), ('you_side', 60, -150, 1)]), ('4 hush', [('hush', 0, 0, 1)]), ('5 the ghost horse', [('leap', 0, 0, 1)]), ('her end', [('lay_toward', -100, -34, 1), ('end2', 0, 0, 1)])]
    n = 6; w = 2384 // n; hh = 330; o = Image.new('RGB', (2400, 46 + 2 * (hh + 8)), (236, 235, 240)); d = ImageDraw.Draw(o); d.text((8, 10), 'THE PRINCESS: ALL OF IT AS BLACK SHAPES', font=FN(21), fill=(28, 24, 40))
    for i, (t, l) in enumerate(N):
        c = Image.new('RGBA', (1300, 900))
        for nm, x, yy, k in l: a, im = act(nm); im = im.resize((round(im.width * k), round(im.height * k)), 0); z = Image.new('RGBA', c.size); z.paste(im, (int(600 + x - a['ax'] * k), int(600 + yy - a['ay'] * k))); c.alpha_composite(z)
        m = c.crop(c.getbbox()).split()[3].point(lambda v: 255 if v > 90 else 0); k = min((w - 24) / m.width, (hh - 44) / m.height, 1.35); m = m.resize((round(m.width * k), round(m.height * k)), 0); x = 8 + (i % n) * w; y = 44 + (i // n) * (hh + 8)
        d.rectangle([x, y, x + w - 8, y + hh], fill=(196, 192, 206)); o.paste((14, 11, 20), (x + (w - 8 - m.width) // 2, y + hh - 34 - m.height), m); d.text((x + 8, y + hh - 27), t, font=FN(17), fill=(120, 20, 60))
    o.save(f'{OUT}/shapes.png', optimize=True); print('shapes.png', o.size)
if __name__ == '__main__':
    W1 = sys.argv[3].split(',') if len(sys.argv) > 3 else ['1', '2', 's']
    if '1' in W1: page([(None, look()), (('BY LAMPLIGHT', 'Her swans lie asleep about the lawn. Nettles take root in the grass, never in the stone path.'), lash() + shirts() + twelfth())], 'fight_drawn.png', 1)
    if '2' in W1: page([(('THE LAMPS GO OUT', 'From half her life on. Now there is only the moon, and what is white: her, and her swans.'), hush() + ride()), (('FIRST DAYLIGHT', 'The lamps stay dark. The sky over the wall grows pale.'), end())], 'fight_drawn_2.png', 2)
    if 's' in W1: shapes()
