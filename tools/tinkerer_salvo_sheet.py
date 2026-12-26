# THE FIRST PAGE OF STILLS: the dragon from every side, what it does, beside her other machines, the fan on her back, its smoke, the target snapping shut.
#   python3 tools/tinkerer_salvo_sheet.py <out.jpg> [<dir of the game's own pictures (film_hero.gd --scene=stills)>]
import glob, json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); H = f'{R}/godot/assets/heroes'; D = json.load(open(f'{H}/tinkerer_dragons.json')); T = [Image.open(f'{H}/tinkerer_dragons-{i}.png').convert('RGBA') for i in range(D['sheets'])]; HER = json.load(open(f'{H}/tinkerer_salvo.json'))
F = lambda s, b=False: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if b else ''), s)
INKC, SOFT, TEAL = (28, 26, 44), (92, 88, 112), (18, 122, 140); W = 2400; FLOOR = (86, 92, 118); SAND = (206, 184, 146)
def pic(n): s, x, y, w, h, ax, ay = D['at'][n]; return T[s].crop((x, y, x + w, y + h)), ax, ay
def lay(im, n, x, y): p, ax, ay = pic(n); im.alpha_composite(p, (int(x - ax), int(y - ay)))
def tile(w, h, col=FLOOR): return Image.new('RGBA', (w, h), (*col, 255))
def big(im, k): return im.resize((im.width * k, im.height * k), Image.NEAREST)
def her(lst, i, side):
    out = []
    for f in ('tinkerer_salvo', 'tinkerer_salvo-plain'):
        d = json.load(open(f'{H}/{f}.json')); pk = d['packs'][side]; L = d['names'][lst]; a = pk['at']; k = next(a[n + 4] for n in range(0, len(a), 5) if a[n + 1] == side and a[n + 2] == L and a[n + 3] == i); x, y, w, h, p = pk['frames'][k]; q = d['parts'][p]; out.append((Image.open(f'{H}/{pk["sheet"]}').convert('RGBA').crop((x, y, x + w, y + h)), int(q['ax'] * 2), int(q['ay'] * 2)))
    return out
FAN = [11, -11, 33, -33, 55, -55, 77, -77]; _S, _B, _N = [0, -6, -6, 0, -5, -8, -10, -10], [0, -6, -6, 0, 0, 0, 7, 7], [0, -6, -6, 0, 0, -6, -6, 0]
BACKS, ON = [_S, _B, _N, _S, _S, _B, _N, _S], [-1, 3, 0, 0, -2, 3, 0, -2]   # (tinkerer_dragon.ts BACKS, ON)
def with_fan(side, awake, lst='sv_aim', i=0, looks=None, w=112, h=138, col=FLOOR, foot=(56, 128)):
    im = tile(w, h, col); X, Y = foot; hub = HER['points']['hub'][lst][side][i]; b0 = D['basis'][str(side)][0]; hub = [hub[0] + b0[0] * ON[side] / 100, hub[1] + b0[1] * ON[side] / 100]; hx = HER['points']['hubx'][lst][side][i]; B = D['basis'][str(side)]; far = (B[0][2] * hx[0] + B[1][2] * hx[1]) / 100; un = []
    for n in range(8):
        a = math.radians(FAN[n]); x, y, z = -3 + BACKS[side][n], math.sin(a) * 15.5, math.cos(a) * 15.5; fw = round(math.degrees(math.atan2(B[0][2], B[0][0])) / 22.5)
        yaw = {0: -45, 1: 45, 2: -90, 3: -135, 4: 180, 5: 135, 6: 90, 7: 0}[side]; l = round((yaw + ([0, 20, -30, 35, 10, -15, 25, -25][n])) / 22.5) % 16
        st = 'shut' if n >= awake else ('snap%d' if n % 3 == 1 else 'look%d') % l; un.append(((B[0][2] * x + B[1][2] * y) / 100 + far, X + hub[0] + (B[0][0] * x + B[1][0] * y + B[2][0] * z) / 100, Y + hub[1] + (B[0][1] * x + B[1][1] * y + B[2][1] * z) / 100, f'b:{side}:{n}:{st}'))
    def half(under):
        l2 = Image.new('RGBA', im.size)
        if (far > -2) == under: lay(l2, f'wheel:{side}:2', X + hub[0], Y + hub[1])
        for d, x, y, n in sorted(un, reverse=True):
            if (d > 0) == under: lay(l2, n, x, y)
        a = np.asarray(l2)[..., 3] > 0; e = a.copy()
        for q, x in ((1, 0), (-1, 0), (1, 1), (-1, 1)): e |= np.roll(a, q, x)
        r = np.zeros((*a.shape, 4), np.uint8); r[e & ~a] = (34, 208, 224, 110); im.alpha_composite(Image.fromarray(r, 'RGBA')); im.alpha_composite(l2)
    half(True)
    for p, ax, ay in her(lst, i, side): im.alpha_composite(p, (X - ax, Y - ay))
    half(False); return im
rows = []
def row(title, note, ims, gap=14, under=None):
    hh = max(i.height for i in ims); r = Image.new('RGB', (W, hh + 74 + (34 if under else 0)), (236, 235, 242)); d = ImageDraw.Draw(r); d.text((24, 10), title, font=F(30, True), fill=TEAL); d.text((40 + d.textlength(title, font=F(30, True)), 16), note, font=F(24), fill=INKC); x = 24
    for n, i in enumerate(ims):
        r.paste(i.convert('RGB'), (x, 58))
        if under: d.text((x, 62 + hh), under[n], font=F(20), fill=SOFT)
        x += i.width + gap
    rows.append(r)
def one(n, w=70, h=62, k=5, col=FLOOR, c=None, fl=True):
    im = tile(w, h, col); x, y = c or (w // 2, h // 2 + 6); m = D['marks'].get(n)
    if m and fl and not n.startswith(('d:up', 'd:bite', 'd:snap:%s:0' % n.split(':')[2])): a = round(math.atan2(m[3], m[2]) / 2 / math.pi * 32) % 32; f = f'flame:{"long" if math.hypot(m[2], m[3]) > 13 else "short"}:{a}:0'; (lay(im, f, x + m[0], y + m[1]) if m[3] <= 0 else None); lay(im, n, x, y); (lay(im, f, x + m[0], y + m[1]) if m[3] > 0 else None)
    else: lay(im, n, x, y)
    return big(im, k)
row('THE DRAGON', 'from eight sides, its wings spread, its fire lit', [one(f'd:beat:{w}:{i}', 72, 60, 4) for w, i in ((0, 0), (2, 1), (4, 5), (6, 1), (8, 0), (10, 5), (12, 1), (14, 0))], 6)
row('WHAT IT DOES', '', [one(n, 76, 66, 3) for n in ('d:up:0:0', 'd:snap:0:1', 'd:snap:14:2', 'd:beat:14:0', 'd:beat:14:3', 'd:left:15:0', 'd:right:9:0', 'd:dive:14:1', 'd:dive:1:2', 'd:bite:14:1')], 6, ['shot up, wings shut', 'throws them open', '', 'beats', '', 'leans into a turn', '', 'dives', '', 'bites'])
RO = json.load(open(f'{R}/godot/assets/heroes_anew/tinkerer_roller.json')); TU = json.load(open(f'{R}/godot/assets/heroes_anew/tinkerer_roller_turrets.json'))
def ro(of, key, im, x, y): d = RO if of == '' else TU; q = d['pics'][key]; s = Image.open(f'{R}/godot/assets/heroes_anew/tinkerer_roller{of}-{q[6]}.png').convert('RGBA'); im.alpha_composite(s.crop((q[0], q[1], q[0] + q[2], q[1] + q[3])), (x - q[4], y - q[5]))
im = tile(300, 138); ro('', 'side:stand:0', im, 48, 120); fan = with_fan(7, 5); im.paste(fan.crop((8, 0, 108, 138)), (90, 0)); ro('_turrets', 'bombs:side:stand:0', im, 206, 122); lay(im, 'd:beat:15:1', 250, 40); m = D['marks']['d:beat:15:1']; lay(im, 'flame:long:%d:0' % (round(math.atan2(m[3], m[2]) / 2 / math.pi * 32) % 32), 250 + m[0], 40 + m[1])
r = np.random.default_rng(3); road = tile(280, 118, SAND)
def smoke(im, t0, x0, y0, n=20, long=170):
    pf = []
    for i in range(n):
        u = i / (n - 1); a = (1 - u) * .62 + t0
        if a < .88: pf.append((x0 + u * long + r.uniform(-2, 2) * (1 + 2 * a), y0 - 34 * math.sin(u * 2.7) - 7 * a + r.uniform(-2, 2) * (1 + 2 * a), r.integers(7), min(11, int(a / .88 * 12))))
    for l in ('shade', 'flesh', 'crown', 'warm'):
        for x, y, v, i in pf:
            if (l != 'warm' or i < 5) and f'smoke:{v}:{i}:{l}' in D['at']: lay(im, f'smoke:{v}:{i}:{l}', x, y)
S4 = []
for k, t0 in enumerate((0, .2, .4, .6)): q = tile(230, 76, SAND if k % 2 == 0 else FLOOR); smoke(q, t0, 24, 58); S4.append(q)
sm = Image.new('RGB', (1140, 552), (236, 235, 242)); d = ImageDraw.Draw(sm); d.text((0, 0), 'ITS SMOKE', font=F(30, True), fill=TEAL); d.text((200, 6), 'at four ages, on bright ground and on dark', font=F(24), fill=INKC)
for i, q in enumerate(S4): x, y = (i % 2) * 570, 50 + (i // 2) * 250; sm.paste(big(q, 2).resize((560, 185), Image.NEAREST).convert('RGB'), (x, y)); d.text((x, y + 190), ['it flies', 'a fifth of a second after', 'two fifths', 'three fifths: it goes'][i], font=F(20), fill=SOFT)
row('ONE WORKSHOP', 'her roller, she herself, her turret, the dragon', [big(im, 4), sm], 20)
row('THE FAN', 'eight burrows, asleep; four awake; all eight awake, each looking at its own prey', [big(with_fan(s, n), 3) for s, n in ((2, 0), (2, 4), (0, 8), (7, 0), (7, 8), (1, 8), (6, 8))], 4)
if len(sys.argv) > 2:
    G = sys.argv[2]; rows += [Image.open(p).convert('RGB') for p in sorted(glob.glob(f'{G}/targets*.png'))]
top = Image.new('RGB', (W, 84), (236, 235, 242)); d = ImageDraw.Draw(top); d.text((24, 16), "THE TINKERER'S SALVO: HER CLOCKWORK DRAGONS", font=F(44, True), fill=INKC); rows.insert(0, top)
out = Image.new('RGB', (W, sum(i.height for i in rows)), (236, 235, 242)); y = 0
for i in rows: out.paste(i, (0, y)); y += i.height
out.save(sys.argv[1], quality=92); print(out.size)
