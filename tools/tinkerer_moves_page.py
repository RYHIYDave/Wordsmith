# THE TINKERER: WHAT SHE DOES, her page for the owner; and THE GOLEM's.   python3 tools/tinkerer_moves_page.py <scratch> her|golem|shapes
# <scratch>/bg: pictures of real floors as the phone shows them, nobody on them (c<floor>_<n>.png); <scratch>/things: tools/tinkerer_moves_things.ts
import json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from tinkerer_moves_fx import *
from PIL import ImageFont
S, WHAT = sys.argv[1], sys.argv[2]; OUT = os.path.join(ROOT, 'docs/audit/2026-12-24/heroes6/tinkerer'); os.makedirs(OUT, exist_ok=True)
GROUND, INK, RED, SOFT = (236, 235, 240), (24, 20, 40), (14, 126, 148), (92, 86, 112)
def F(n, b=False): return ImageFont.truetype(f"/usr/share/fonts/truetype/dejavu/DejaVuSans{'-Bold' if b else ''}.ttf", n)
# (the game's own dots: a picture taken at two screen dots to one is halved, so that the floor's stones stand to her as they do on the phone)
def floor(n): i = Image.open(f'{S}/bg/{n}.png').convert('RGB'); return i.resize((i.width // 2, i.height // 2), Image.NEAREST) if i.width > 2000 else i
TOLD, GOL = {}, {}
HERS = json.load(open(f'{S}/things/hers.json')); hers = lambda n: (Image.open(f'{S}/things/{n}.png').convert('RGBA'), HERS[n][:2])
def bundle(src, out): subprocess.run(['npx', 'esbuild', src, '--bundle', '--platform=node', '--format=esm', f'--outfile={out}', '--log-level=error'], check=True)
def paint(her, him=()):
    bundle('tools/tinkerer_moves_pics.ts', f'{S}/pics.mjs'); bundle('tools/tinkerer_golem_pics.ts', f'{S}/gol.mjs')
    jobs = [(['node', f'{S}/pics.mjs', f'{S}/pg{k}'] + her[k::4]) for k in range(4) if her[k::4]] + ([['node', f'{S}/gol.mjs', f'{S}/pgg'] + list(him)[k::2] for k in range(2) if list(him)[k::2]])
    with ThreadPoolExecutor(4) as e: list(e.map(lambda j: subprocess.run(j, check=True), jobs))
    for k in range(4):
        if her[k::4]:
            for n, t in json.load(open(f'{S}/pg{k}/told.json')).items(): TOLD[n] = (Image.open(f'{S}/pg{k}/{n}.png').convert('RGBA'), t)
    for n in him: GOL[n] = Image.open(f"{S}/pgg/smith_{n.replace(':', '_')}.png").convert('RGBA')
class Scene:
    def __init__(s, img, box): s.o = box[:2]; s.img = img.crop(box)
    def at(s, x, y): return (x - s.o[0], y - s.o[1])
    def warm(s, x, y, r, k=1.0): s.img = warm(s.img, s.at(x, y), r, k); return s
    def cool(s, x, y, r, k=1.0):
        n = near(s.img, s.at(x, y), r * 1.15, r * .6)
        if n is None: return s
        a, Y, X, back = n; at = s.at(x, y); d = np.hypot((X - at[0]) / r, (Y - at[1]) / (r * 0.52)) + (noise(X / 13, Y / 7, 5) - 0.5) * 0.24
        for lim, f in ((1.0, 0.14), (0.7, 0.16), (0.4, 0.18)): a = np.where((d < lim)[..., None], a + (np.array([40, 190, 215]) * (0.25 + a / 255 * .9) - a * 0.3) * f * k, a)
        s.img = back(a); return s
    def scorch(s, x, y, r, k=.6): s.img = scorch(s.img, s.at(x, y), r, k); return s
    def she(s, n, x, y, lift=0, sh=17):
        p, t = TOLD[n.replace(':', '_')]
        if sh: s.img = shade(s.img, s.at(x + 2, y), sh, sh * .42)
        put(s.img, p, (t['ax'], t['ay']), s.at(x, y - lift)); s.m = {k: (x + t[k][0], y - lift + t[k][1]) for k in ('left', 'tip', 'pod', 'butt')}; return s
    def he(s, n, x, y, lift=0, sh=34, turn=0):
        if sh: s.img = shade(s.img, s.at(x + 4, y + 1), sh, sh * .42)
        put(s.img, GOL[n], (140, 180), s.at(x, y - lift)); return s
    def pic(s, p, foot, x, y, sh=0):
        if sh: s.img = shade(s.img, s.at(x + 2, y), sh, sh * .42)
        put(s.img, p, foot, s.at(x, y)); return s
    def foe(s, kind, face, l, f, x, y, up=0, turn=0, lit=None):
        s.img = shade(s.img, s.at(x + 2, y), 15 if up == 0 else 11, 6 if up == 0 else 4); p, ft = foe(kind, face, l, f)
        if turn: w = max(p.size) * 2; q = Image.new('RGBA', (w, w)); q.paste(p, (w // 2 - p.width // 2, w // 2 - p.height // 2)); p = q.rotate(turn, Image.NEAREST); ft = (w // 2, w // 2 + 20)
        if lit: a = np.asarray(p).astype(float); a[..., :3] += (np.array(lit[0]) - a[..., :3]) * lit[1]; p = Image.fromarray(a.astype('uint8'), 'RGBA')
        put(s.img, p, ft, s.at(x, y - up)); return s
    def fx(s, pics, org, t, x, y, layer=None, pal=None):
        for k in ((1, 0) if layer is None else (layer,)): put(s.img, rgba2(pics[t][k], PAL if pal is None else pal), org, s.at(x, y))
        return s
    def thing(s, n, x, y): put(s.img, Image.open(f'{S}/things/{n}.png').convert('RGBA'), (24, 24), s.at(x, y)); return s
    def mouth(s, x, y, dx, dy, t, seed=2, k=1.0, pal=None): p, o = muzzle(dx, dy, k, seed); put(s.img, rgba2(p[t], PAL if pal is None else pal), o, s.at(x, y)); return s
    def path(s, pts, seed, wide=5.0, hot=.34): t, o = trail([s.at(*p) for p in pts], seed, wide, s.img.width, s.img.height, hot); put(s.img, rgba(t), (0, 0), o); return s
    def rocket(s, pts, seed, big=False, wide=5.0, hot=.34):
        """A rocket at the end of its way, and what hangs behind it."""
        s.path(pts[::-1], seed, wide, hot); (ax, ay), (bx, by) = pts[-2], pts[-1]; a = math.degrees(math.atan2(ay - by, bx - ax)) % 360; d = (round(a / 15) * 15) % 360; w = math.radians(d); k = 9 if big else 6
        return s.thing(f"rocket{'b' if big else ''}_{d}", bx + math.cos(w) * k, by - math.sin(w) * k)
    def mark(s, x, y, r=19, c=(90, 236, 240)):
        """Whom she has marked: a ring on the floor round it, open in four places, a tooth at each."""
        a = np.asarray(s.img).copy(); H, W, _ = a.shape; Y, X = np.mgrid[0:H, 0:W]; X = X - s.at(x, y)[0]; Y = (Y - s.at(x, y)[1]) * 2; d = np.hypot(X, Y); g = np.degrees(np.arctan2(Y, X)) % 90
        flat = 1.1 + np.abs(Y) / np.maximum(d, 1) * 1.0; a[(np.abs(d - r) < flat) & (np.abs(g - 45) > 13)] = c; a[(np.abs(d - r - 4) < flat + 2.4) & ((g < 7) | (g > 83))] = c
        s.img = Image.fromarray(a); return s
    def beam(s, a, b, c=(120, 244, 246)):
        d = ImageDraw.Draw(s.img); n = math.hypot(b[0] - a[0], b[1] - a[1]); u = ((b[0] - a[0]) / n, (b[1] - a[1]) / n); q = 0; r = np.random.default_rng(4)
        while q < n: l = min(n - q, r.uniform(9, 26)); d.line([s.at(a[0] + u[0] * q, a[1] + u[1] * q), s.at(a[0] + u[0] * (q + l), a[1] + u[1] * (q + l))], fill=c); q += l + r.uniform(2, 5)
        return s
    def slabs(s, L):
        a = np.zeros((s.img.height, s.img.width), np.uint8); u = np.zeros_like(a)
        for i, (x, y, z, q, tn) in enumerate(L): slab(a, u, s.at(x, y), (0, 0, z), q, q * .24, tn, .5 + i * .8, i)
        for k in (u, a): put(s.img, rgba(k), (0, 0), (0, 0))
        return s
    def big(s, k): return s.img.resize((s.img.width * k, s.img.height * k), Image.NEAREST)
class Page:
    def __init__(s, h, title, sub): s.i = Image.new('RGB', (2400, h), GROUND); s.d = ImageDraw.Draw(s.i); s.d.text((24, 14), title, INK, F(44, True)); s.d.text((44 + s.d.textlength(title, F(44, True)), 32), sub, SOFT, F(27)); s.y = 84
    def head(s, a, b=''): s.d.text((24, s.y), a, RED, F(34, True)); s.d.text((44 + s.d.textlength(a, F(34, True)), s.y + 5), b, INK, F(29)); s.y += 48
    def row(s, pics, caps, gap=12):
        x = 24; h = max(p.height for p in pics)
        for p, c in zip(pics, caps):
            s.i.paste(p, (x, s.y)); s.d.text((x, s.y + h + 6), c, INK, F(27)); assert s.d.textlength(c, F(27)) <= p.width + 6 and len(c.split()) <= 12, (c, p.width, s.d.textlength(c, F(27))); x += p.width + gap
        assert x - gap <= 2378, x; s.y += h + 54
    def save(s, n): s.i.crop((0, 0, 2400, s.y + 6)).save(f'{OUT}/{n}.png', optimize=True); print(n, s.y + 6)
def curve(a, b, up, side=0.0, k0=0.0, k1=1.0, n=14):
    """A rocket's way: up and out to its side, over, and down on whom it was sent to."""
    q = []
    for i in range(n + 1):
        k = k0 + (k1 - k0) * i / n; q.append((a[0] + (b[0] - a[0]) * k + side * math.sin(k * math.pi) * .6, a[1] + (b[1] - a[1]) * k - up * math.sin(k * math.pi) * (1 - .25 * k) - side * math.sin(k * math.pi) * .35))
    return q
def sheet_of(fn):
    if not hasattr(sheet_of, 'c'): sheet_of.c = {}
    if fn not in sheet_of.c: sheet_of.c[fn] = {'vial': lambda: vialburst(44, 9), 'boom': lambda: burst(62, 5, 22, 9, 6), 'boom2': lambda: burst(54, 11, 22, 8, 5), 'small': lambda: burst(34, 7, 22, 5, 4), 'thud': lambda: burst(70, 21, 22, 12, 8)}[fn]()
    return sheet_of.c[fn]
quarry, quarry2, pit, yard = floor('c6_1'), floor('c6_0'), floor('c3_1'), floor('c2_0')
GX, GY = 330, 134
def her():
    paint(['tap1:7:side', 'tap2:7:side', 'tap3:7:side', 'tap1:8:side', 'hold:6:front', 'hold:8:side', 'hold:12:side'] + [f'roll:{f}:side' for f in (1, 3, 5, 7, 9, 10, 11)] + ['big_in:7:front', 'big_1:0:front', 'big_2:0:front', 'big_3:0:front', 'big_go:4:front', 'big_go:5:front', 'tap2:5:side', 'big_go:3:side'], ['charge2:side'])
    P = Page(6000, 'THE TINKERER: WHAT SHE DOES', 'Everything in her pockets, and all of it goes off.')
    V, VO = sheet_of('vial')
    P.head('TAP: THE VIAL', 'three different throws, one after the other')
    def tap(n, x0, y, seed, vx, vy, turn):
        s = Scene(quarry, (x0, y - 88, x0 + 193, y + 22)); s.foe('skeleton', 2, 1, seed, x0 + 176, y + 4).she(n, x0 + 48, y); m = s.m['left']; s.cool(m[0] + vx, y + 4, 26, .8)
        for q, k in ((.35, 3), (.68, 4)): d = ImageDraw.Draw(s.img); a = s.at(m[0] + vx * q, m[1] + vy * q); d.line([a, (a[0] + vx * .14, a[1] + vy * .14)], fill=(110, 238, 240), width=2)
        return s.thing(f'vial_{turn}', m[0] + vx, m[1] + vy).big(3)
    s = Scene(quarry, (620, 262, 813, 372)); s.cool(740, 344, 70).fx(V, VO, 4, 740, 346, 1, PAL_VIAL).foe('skeleton', 2, 3, 6, 790, 344, 40, -44, ((190, 255, 250), .25)).foe('archer', 0, 3, 6, 696, 336, 30, 40, ((190, 255, 250), .25)).fx(V, VO, 4, 740, 346, 0, PAL_VIAL)
    P.row([tap('tap1:7:side', 420, 330, 2, 34, -13, 1), tap('tap2:7:side', 640, 350, 4, 36, 1, 2), tap('tap3:7:side', 820, 330, 6, 30, -8, 3), s.big(3)], ['One: underhand, a long stride under it.', 'Two: over the shoulder.', 'Three: behind her back, without looking.', 'It breaks, and they fly.'])
    P.head('HOLD: THE GOLEM', 'she whistles, and shows him where')
    a = Scene(pit, (730, 284, 923, 426)).cool(820, 404, 34, .6).she('hold:6:front', 818, 404).big(3)
    d = Scene(pit, (730, 284, 923, 426)).cool(814, 404, 34, .6).she('hold:8:side', 810, 404).big(3)
    s = Scene(pit, (690, 284, 1078, 426)); s.cool(810, 402, 76, 1.1)
    s.foe('skeleton', 0, 3, 5, 962, 392, 40, 40).foe('archer', 0, 1, 2, 1052, 398).he('charge2:side', 802, 406).foe('skeleton', 2, 3, 6, 912, 414, 22, -50).foe('skeleton', 2, 3, 7, 996, 412, 66, 110)
    s.slabs([(758, 414, 8, 4, .4), (742, 408, 16, 5, 1.7), (730, 416, 5, 4, 2.6), (712, 410, 10, 3, 4)])
    P.row([a, d, s.big(3)], ['Two fingers in her mouth.', 'Her whole weight behind the arm.', 'And he comes, straight through everyone on the way.'])
    P.head('SWIPE: THE ROLL', 'everything falls out of her pockets')
    s = Scene(quarry, (320, 276, 1104, 376))
    for f, x in zip((1, 3, 5, 7, 9, 10), (370, 494, 626, 758, 894, 1030)): s.she(f'roll:{f}:side', x, 360, sh=20)
    P.row([s.big(3)], ['Over one shoulder, tools everywhere. The last one she snatches.'])
    P.head('SWIPE AND HOLD: SALVO', 'keep your thumb down and sweep; whoever is marked gets a rocket')
    def st(n, x0, y, marks, k):
        s = Scene(pit, (x0, y - 96, x0 + 193, y + 26)); X = x0 + 56
        for (mx, my) in marks: s.mark(x0 + mx, y + my)
        for i, (mx, my) in enumerate(((134, -22), (172, -4), (138, 14))): s.foe('skeleton', 0, 0, i * 3, x0 + mx, y + my) if my < 6 else None
        s.cool(X + 24, y + 8, 30 + 12 * k, .7).she(n, X, y); s.foe('skeleton', 0, 0, 6, x0 + 138, y + 14)
        return s.big(3)
    M3 = ((134, -22), (172, -4), (138, 14))
    P.row([*[st(n, 730, 398, M3[:k], k) for k, n in enumerate(('big_in:7:front', 'big_1:0:front', 'big_2:0:front', 'big_3:0:front'))]], ['A rocket rack climbs out of her pack.', 'One marked. One eye shut.', 'Two: it grows. She sinks.', 'Three: full, and heavy.'])
    B, BO = sheet_of('boom'); C, CO = sheet_of('boom2'); Q, QO = sheet_of('small')
    s = Scene(quarry, (GX, GY, GX + 588, GY + 262)); g = lambda x, y: (GX + x, GY + y); X, Y = g(92, 122)
    HIT = [(*g(300, 104), C, CO, 5), (*g(478, 116), B, BO, 4), (*g(290, 218), B, BO, 4), (*g(452, 222), C, CO, 3)]
    for x, y, *_ in HIT: s.warm(x, y, 104).scorch(x, y, 58, .5)
    for x, y, b, o, t in HIT: s.fx(b, o, t, x, y, 1)
    s.warm(X + 40, Y - 2, 84, 1.0)
    foes = lambda L: [s.foe(k, f, 3, p, *g(x, y), u, t, ((255, 210, 130), .16)) for k, f, p, x, y, u, t in L]
    foes([('skeleton', 0, 6, 252, 108, 40, 52), ('archer', 2, 6, 352, 104, 48, -60), ('skeleton', 0, 7, 432, 112, 50, 80), ('skeleton', 2, 5, 530, 118, 44, -46)])
    for x, y, b, o, t in HIT[:2]: s.fx(b, o, t, x, y, 0)
    s.foe('skeleton', 0, 1, 3, *g(560, 164)).foe('archer', 0, 1, 5, *g(196, 200))
    foes([('skeleton', 0, 6, 238, 226, 46, 66), ('cultist', 2, 4, 350, 222, 60, -96), ('archer', 0, 7, 404, 230, 40, 120), ('skeleton', 2, 6, 508, 228, 50, -40)])
    for x, y, b, o, t in HIT[2:]: s.fx(b, o, t, x, y, 0)
    s.slabs([(X - 30, Y + 4, 8, 4, .4), (X - 44, Y - 2, 15, 5, 1.7), (X - 20, Y + 8, 5, 3, 2.6), (X - 58, Y + 6, 6, 3, 4)])
    pod = TOLD['big_go_4_front'][1]; m, bt = [(X + pod[k][0], Y - 2 + pod[k][1]) for k in ('pod', 'butt')]
    s.mouth(bt[0] - 6, bt[1] - 4, -.8, -.5, 3, 5, .8).she('big_go:4:front', X, Y, 2)
    s.mouth(m[0] + 4, m[1], .8, .1, 1, 3, .8)
    for i, (b, up, sd, k) in enumerate(((g(470, 96), 46, 6, .6), (g(585, 150), 62, 4, .55), (g(470, 180), 26, -14, .5), (g(330, 190), 12, -26, .56), (g(590, 250), 30, -22, .66))): s.rocket(curve(m, b, up, sd, .12, k), 20 + i, True, 6.0, .5)
    P.row([s.big(4)], ['Let go: a rocket for every mark. It skids her backwards.'])
    P.head('LATER, IN HER TREE', 'two turns of it')
    s = Scene(yard, (430, 236, 818, 366)); x, y = 640, 336; s.warm(x, y, 90).fx(B, BO, 6, x, y, 1).foe('skeleton', 0, 3, 6, 596, 334, 46, 60).foe('skeleton', 2, 3, 6, 690, 334, 48, -50).fx(B, BO, 6, x, y, 0)
    for i, (a, e) in enumerate((((-100, 0), 34), ((30, -34), 44), ((108, 4), 36))): s.rocket(curve((x, y - 24), (x + a[0] * 1.25, y + a[1]), e, 0, .12, .62), 40 + i, False, 4.0, .75)
    s.foe('skeleton', 0, 1, 2, 500, 344).foe('archer', 2, 1, 5, 782, 342)
    q = Scene(yard, (430, 236, 818, 366)); q.cool(560, 336, 40, .8).pic(*hers('turret_bombs_front'), 560, 340, 17).she('roll:7:side', 690, 338, sh=20)
    q.foe('skeleton', 2, 1, 3, 780, 328)
    P.row([s.big(3), q.big(3)], ['CLUSTER ROCKETS: each one breaks into three more.', 'DROP IN: she leaves a turret where she stood.'])
    P.save('page_2')

def wheel(view):
    """HIM AS HE IS TODAY, on his wheel: the game's own picture (godot/assets/heroes/golem_wheel.json)."""
    if not hasattr(wheel, 'd'): wheel.d = json.load(open(f'{A}/heroes/golem_wheel.json'))['pics']
    x, y, w, h, ax, ay, n = wheel.d[f'{view}:idle:0']; return Image.open(f'{A}/heroes/golem_wheel-{n}.png').convert('RGBA').crop((x, y, x + w, y + h)), (ax, ay)
def golem():
    """THE GOLEM, drawn only: who he is, today and new; what he does with her turrets behind him."""
    paint(['hold:8:side', 'tap1:0:front'], ['rest:front', 'rest:side', 'rest:back', 'rest:away', 'breath:front', 'charge1:side', 'charge2:side', 'leap:side', 'slam:side', 'wind1:side', 'hit1:side', 'wind2:side', 'hit2:side', 'wind3:side', 'hit3:side'])
    P = Page(7000, "THE TINKERER'S GOLEM", 'A blacksmith\'s shop that got up and walked.')
    P.head('TODAY AND NEW', 'at the same size, on the same floor')
    s = Scene(quarry2_, (470, 236, 664, 380)); s.pic(*wheel('back'), 590, 316, 22).pic(*wheel('front'), 514, 366, 22)
    n = Scene(quarry2_, (470, 236, 664, 380)); n.cool(556, 366, 60, .5).he('rest:front', 536, 362).she('tap1:0:front', 632, 366)
    n2 = Scene(quarry2_, (470, 236, 664, 380)); n2.he('rest:away', 566, 356)
    P.row([s.big(4), n.big(4), n2.big(4)], ['TODAY: gold, on a wheel.', 'NEW, beside her: an anvil for a fist.', 'Bellows on his back, a forge in his chest.'])
    T, TO = sheet_of('thud')
    P.head('HOLD: SHE THROWS HIM IN', 'he ploughs through everyone on the way and lands with a slam')
    s = Scene(pit, (690, 282, 1080, 430)); s.cool(900, 404, 66, 1.1).she('hold:8:side', 716, 408); s.foe('skeleton', 0, 3, 5, 1024, 396, 44, 40).he('charge2:side', 862, 408).foe('skeleton', 2, 3, 6, 972, 418, 24, -50).foe('archer', 2, 3, 7, 1058, 414, 40, 110).slabs([(812, 418, 8, 4, .4), (796, 412, 16, 5, 1.7), (784, 420, 5, 4, 2.6), (770, 412, 10, 3, 4)])
    t = Scene(pit, (690, 282, 1080, 430)); t.scorch(918, 410, 74, .5).fx(T, TO, 5, 918, 410, 1, PAL_DUST); t.foe('skeleton', 0, 3, 6, 800, 398, 44, 60).foe('skeleton', 2, 3, 6, 1010, 392, 58, -60).cool(890, 408, 60, .8).he('slam:side', 868, 404).fx(NOFIRE(T), TO, 5, 918, 410, 0, PAL_DUST).foe('archer', 2, 3, 7, 1046, 420, 36, -110).foe('skeleton', 0, 3, 7, 752, 420, 26, 100)
    P.row([s.big(3), t.big(3)], ['Head down, anvil first. Nobody stays in his way.', 'He lands. The floor breaks, and they all go up.'])
    P.head('THERE HE FIGHTS ON HIS OWN', 'the bellows swell, the coals go white, the anvil comes')
    def sw(w, h, foes, x0=720):
        a = Scene(pit, (x0, 276, x0 + 193, 420)); a.cool(x0 + 100, 402, 56, .9); a.foe('skeleton', 2, 0, 3, x0 + 166, 398).he(w, x0 + 80, 400)
        b = Scene(pit, (x0, 276, x0 + 193, 420)); b.cool(x0 + 110, 402, 56, .7).he(h, x0 + 70, 400)
        for q in foes: b.foe(*q)
        for i in range(2): b.slabs([(x0 + 128 + i * 9, 402 - i * 3, 9 + i * 9, 3, i * 2.1)])
        return a.big(3), b.big(3)
    a1, b1 = sw('wind1:side', 'hit1:side', [('skeleton', 2, 3, 6, 888, 404, 44, -46)]); a2, b2 = sw('wind2:side', 'hit2:side', [('skeleton', 2, 3, 6, 880, 398, 36, -70)])
    P.row([a1, b1, a2, b2], ['He breathes in.', 'One: round from behind him.', 'He turns his back, and winds up.', 'Two: back the other way.'])
    s = Scene(pit, (690, 252, 1080, 430)); s.cool(810, 404, 62, .9)
    s.pic(*hers('turret_bombs_back'), 1036, 398, 16).pic(*hers('turret_bolts_front'), 1006, 424, 16)
    s.he('hit3:side', 786, 408)
    for q in (('skeleton', 2, 3, 6, 902, 404, 62, -40), ('archer', 2, 3, 6, 944, 410, 96, -80), ('skeleton', 2, 3, 7, 984, 406, 74, -130)): s.foe(*q)
    s.slabs([(834, 410, 14, 5, .4), (852, 404, 30, 6, 1.7), (868, 412, 12, 4, 2.6), (846, 414, 44, 4, 4)])
    t = Scene(pit, (690, 252, 1080, 430)); V, VO = sheet_of('vial'); t.cool(980, 402, 66).fx(V, VO, 4, 968, 402, 1, PAL_VIAL).pic(*hers('turret_bombs_back'), 1036, 398, 16).foe('skeleton', 2, 3, 6, 940, 398, 40, 40).foe('archer', 0, 3, 7, 1004, 398, 52, -60).fx(V, VO, 4, 968, 402, 0, PAL_VIAL).pic(*hers('turret_bolts_front'), 1006, 424, 16).foe('skeleton', 0, 1, 3, 880, 412).he('wind1:side', 778, 408)
    P.row([s.big(3), t.big(3)], ['Every third one is from below: up and back they go.', 'Straight into her turrets. They shoot, he hits.'])
    P.head('HOLD AGAIN', 'and he is off to wherever she points next')
    s = Scene(quarry, (320, 250, 1104, 392)); s.she('hold:8:side', 352, 372).foe('skeleton', 0, 1, 3, 1040, 372).foe('skeleton', 0, 1, 6, 1072, 350).foe('archer', 0, 1, 2, 1084, 384)
    for i, x in enumerate((470, 640, 820)): s.cool(x + 10, 372, 50, .6).he(('rest:side', 'charge1:side', 'charge2:side')[i], x, 372, 6 if i == 1 else 0)
    s.foe('skeleton', 0, 3, 6, 936, 372, 40, 50).slabs([(772, 380, 8, 4, .4), (756, 374, 16, 5, 1.7), (742, 382, 5, 4, 2.6), (724, 376, 10, 3, 4)])
    P.row([s.big(3)], ['He looks up, drops his head, and goes.'])
    P.save('golem_page')
    # (for us: his outline beside today\'s, and beside her and the turrets, in one flat colour)
    o = Image.new('RGB', (2600, 420), (226, 222, 214)); x = 20
    for im in [wheel('front')[0], wheel('back')[0]] + [GOL[k] for k in ('rest:front', 'rest:side', 'rest:away', 'breath:front', 'charge2:side', 'hit1:side', 'hit3:side')]:
        q = im.crop(im.getbbox()); a = np.asarray(q).copy(); a[..., :3] = (30, 28, 44); f = Image.fromarray(a, 'RGBA'); o.paste(f, (x, 130 - q.height), f); f2 = f.resize((q.width * 2, q.height * 2), 0); o.paste(f2, (x, 410 - f2.height), f2); x += q.width * 2 + 14
    o.crop((0, 0, x, 420)).save(f'{OUT}/golem_outline.png', optimize=True)
quarry2_ = floor('c6_1')
# (a blow of iron on stone: dust and slabs, a breath of his own cyan in it, no fire)
PAL_DUST = PAL.copy()
for i, h in enumerate(['#e8fffb', '#9ff2ee', '#4fcfd8', '#2a8ea4', '#24566e', '#22364e', '#1a2036', '#2a8ea4', '#57525e', '#6a6470', '#7e7784', '#938c96', '#3a4c60']): PAL_DUST[i + 1, :3] = [int(h[j:j + 2], 16) for j in (1, 3, 5)]
def NOFIRE(T): return [(np.where(o < 9, 0, o).astype(np.uint8), u) for o, u in T]
if WHAT == 'her': her()
if WHAT == 'golem': golem()
