# THE GUNSLINGER IN MOTION, at the true speed (30 pictures a second), from two sides at once on a real floor; and all his moves as sheets.
#   python3 tools/heroes6_spellslinger_film.py <backgrounds> <fx> <work> <out>       (what they are: tools/heroes6_spellslinger_pages.py)
import json, math, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
BG, FX, WORK, OUT = sys.argv[1:5]
FXAT = json.load(open(FX + '/fx.json')); FXIM = {}
bold = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', s)
def fxim(n):
    if n not in FXIM: FXIM[n] = Image.open('%s/%s.png' % (FX, n)).convert('RGBA')
    return FXIM[n]
def snap(d): d = round(d) % 360; return min(list(range(0, 360, 15)) + [27, 153, 207, 333], key=lambda a: min(abs(a - d), 360 - abs(a - d)))
LONG = {'stand': 72, 'stand_hat': 42, 'stand_spin': 30, 'run': 14, 'town_stand': 80, 'town_walk': 16, 'tap1': 22, 'tap2': 23, 'tap3': 22, 'reload': 20, 'hold': 5, 'hold_on': 3, 'hold_end': 13, 'roll': 12, 'big_in': 9, 'big_on': 24, 'big_end': 24, 'struck_f': 11, 'struck_b': 11, 'fall': 56}
GO = {0: 'r', 4: 'l', 8: 'rl', 12: 'rl', 16: 'r', 20: 'l'}
# (move, from picture, to picture, lights at its start)
SEQ = [('TAP', [('stand', 0, 20, 6), ('tap1', 0, 14, 6), ('tap2', 0, 15, 5), ('tap3', 0, 21, 4), ('tap1', 0, 14, 3), ('tap2', 0, 15, 2), ('tap3', 0, 14, 1), ('reload', 0, 20, 0), ('stand', 0, 20, 6)]),
       ('HOLD', [('hold', 0, 5, 6)] + [('hold_on', 0, 2, 6 - i) for i in range(6)] + [('hold_end', 0, 13, 0), ('reload', 0, 20, 0), ('stand', 0, 15, 6)]),
       ('SWIPE', [('roll', 0, 12, 6), ('stand', 0, 15, 6)]),
       ('SWIPE AND HOLD', [('big_in', 0, 8, 6)] + [('big_on', 0, 23, 6)] * 4 + [('big_end', 0, 23, 0), ('stand', 0, 24, 6)]),
       ('STRUCK', [('struck_f', 0, 11, 6), ('stand', 0, 12, 6), ('struck_b', 0, 11, 6), ('stand', 0, 12, 6)]),
       ('RUN', [('run', 0, 13, 6)] * 4), ('FALL', [('stand', 0, 12, 6), ('fall', 0, 56, 6), ('fall', 56, 56, 0)] + [('fall', 56, 56, 0)] * 24)]
SIDES = ['side', 'back']
specs = {}
def key(m, i, side, l): return '%s:%.5f:%s:%d' % (m, i / 30, side, l)
def lamps(m, i, l):
    hit = {'tap1': 4, 'tap2': 5, 'tap3': 7, 'hold_on': 1}.get(m)
    if hit is not None and i >= hit: return l - 1
    if m == 'reload': return 6 if i >= 8 else l
    if m == 'big_end': return min(6, max(0, (i - 5) // 3))
    return l
for side in SIDES:
    for _, seg in SEQ:
        for m, a, b, l in seg:
            for i in range(a, b + 1): specs.setdefault(side, {}).setdefault(key(m, i, side, lamps(m, i, l)), None)
SHEET = {'front': [], 'back': []}
for side in SHEET:
    for m, n in LONG.items(): SHEET[side].append([key(m, round(n * j / 9 * (1 if m not in ('stand', 'run', 'town_stand', 'town_walk', 'hold_on', 'big_on') else 0.9)), side, 6) for j in range(10)])
    for row in SHEET[side]:
        for k in row: specs.setdefault('sheet_' + side, {})[k] = None
E8 = ['front', 'toward', 'frontL', 'sideL', 'backL', 'away', 'back', 'side']
EIGHT = [('stand', 0), ('run', 3), ('tap1', 4), ('tap2', 5), ('tap3', 7), ('reload', 8), ('hold_on', 1), ('roll', 5), ('big_on', 8), ('big_end', 10), ('struck_f', 2), ('fall', 50), ('town_stand', 0)]
for m, i in EIGHT:
    for sd in E8: specs.setdefault('eight', {})[key(m, i, sd, 6)] = None
def paint(name, ks):
    d = '%s/%s' % (WORK, name); return d, subprocess.Popen(['node', '--import', 'tsx', 'tools/heroes6_spellslinger_pics.ts', d] + ks)
P = {}
jobs = [(k, list(v), *paint(k, list(v))) for k, v in specs.items()]
for n, ks, d, p in jobs:
    assert p.wait() == 0
    for i, t in enumerate(json.load(open(d + '/told.json'))): P[ks[i]] = (Image.open('%s/%03d.png' % (d, i)).convert('RGBA'), t)
# ---- the sheets
for side, rows in SHEET.items():
    im = Image.new('RGB', (150 + 10 * 226, len(rows) * 170), '#8f8a92'); dr = ImageDraw.Draw(im)
    for r, row in enumerate(rows):
        if r % 2: dr.rectangle((0, r * 170, im.width, r * 170 + 169), fill='#34323f')
        dr.text((6, r * 170 + 70), list(LONG)[r], '#ffffff', bold(20))
        for c, k in enumerate(row): p, t = P[k]; q = p.crop((t['ax'] - 56, t['ay'] - 76, t['ax'] + 57, t['ay'] + 9 + 0)).resize((226, 170), 0); im.paste(q, (150 + c * 226, r * 170), q)
    im.save('%s/moves_%s.png' % (OUT, 'in_front' if side == 'front' else 'behind'), optimize=True)
im = Image.new('RGB', (8 * 300, len(EIGHT) * 228), '#6f6a78')
for r, (m, i) in enumerate(EIGHT):
    for c, sd in enumerate(E8): p, t = P[key(m, i, sd, 6)]; q = p.crop((t['ax'] - 50, t['ay'] - 68, t['ax'] + 50, t['ay'] + 8)).resize((300, 228), 0); im.paste(q, (c * 300, r * 228), q)
im.save(OUT + '/eight_sides.png', optimize=True)
# ---- the film
bg = Image.open(BG + '/floor6_a_empty.png').convert('RGB')
W, H = 316, 292
def shade(im, x, y):
    a = np.asarray(im).astype(float); Y, X = np.mgrid[0:im.height, 0:im.width]; d = ((X - x) / 17) ** 2 + ((Y - y) / 8) ** 2
    return Image.fromarray((a * np.where(d < 1, 1 - 0.42 * np.clip((1 - d) * 2, 0, 1), 1)[..., None]).astype('uint8'))
STEP = {'side': (1.1547, 0.0), 'back': (0.8165, -0.408)}
os.makedirs(WORK + '/film', exist_ok=True); n = 0; ran = 0; SPEED = 4.6 * 32 / math.sqrt(2 / 3)
for name, seg in SEQ:
    pos = {s: [150.0 - (60 if name in ('SWIPE', 'RUN') else 0), 190.0 + (30 if s == 'back' and name in ('SWIPE', 'RUN') else 0)] for s in SIDES}; air = {s: [] for s in SIDES}
    for m, a, b, l in seg:
        for i in range(a, b + 1):
            fr = Image.new('RGB', (1266, 584))
            for c, side in enumerate(SIDES):
                g = STEP[side]; x, y = pos[side]
                if m == 'roll': f = 117.6 * min(1, i / 9); x += g[0] * f; y += g[1] * f
                k = key(m, i, side, lamps(m, i, l)); p, t = P[k]; view = bg.crop((470, 150, 470 + W, 150 + H))
                if m == 'run': o = ran; view = bg.crop((250 + round(g[0] * o), 190 + round(g[1] * o), 250 + round(g[0] * o) + W, 190 + round(g[1] * o) + H)); x, y = 150, 190
                fr1 = shade(view, x, y); X, Y = round(x), round(y); fr1.paste(p, (X - t['ax'], Y - t['ay']), p)
                L = air[side]
                go = {('tap1', 4): 'l', ('tap2', 5): 'r', ('tap3', 7): 'l', ('hold_on', 1): 'r'}.get((m, i)) or (GO.get(i) if m == 'big_on' else None)
                for h in go or '': L.append(['k' if m == 'big_on' else 'b', X + t[h][0], Y + t[h][1], t[h + 'd'], 0])
                if m == 'reload' and i == 8: L.append(['s', X, Y - 8, 0, 0])
                if m == 'big_end' and i in (6, 7): L.append(['m', X + t['r' if i == 6 else 'l'][0], Y + t['r' if i == 6 else 'l'][1], i % 2, 0])
                for q in L:
                    kind, qx, qy, d, age = q
                    def put(nm, px, py): ax, ay = FXAT[nm]; z = fxim(nm); fr1.paste(z, (round(px) - ax, round(py) - ay), z)
                    if kind == 'b':
                        if age < 3: put('flash_%d_%d' % (snap(d), age), qx, qy)
                        far = 24 + age * 19; put('shot_%d_%d' % (snap(d), age % 3), qx + math.cos(math.radians(d)) * far, qy - math.sin(math.radians(d)) * far)
                    elif kind == 'k':
                        if age < 3: put('flash_%d_%d' % (snap(d), age), qx, qy)
                        if age < 6: put('streak_%d_150_%d' % (snap(d), age // 2), qx, qy)
                        if 0 < age < 6: put('strike_%d_%d' % (snap(d), age - 1), qx + math.cos(math.radians(d)) * 150, qy - math.sin(math.radians(d)) * 150)
                    elif kind == 's' and age < 9: put('sparks_%d' % age, qx, qy)
                    elif kind == 'm' and age < 24: put('smoke_%d_%d' % (d, age // 3), qx, qy)
                    q[4] += 1
                air[side] = [q for q in L if q[4] < 26]
                fr.paste(fr1.resize((632, 584), 0), (c * 634, 0))
            if m == 'run': ran += SPEED / 30
            ImageDraw.Draw(fr).text((14, 8), name, '#ffffff', bold(30), stroke_width=4, stroke_fill='#16142a')
            fr.save('%s/film/%04d.png' % (WORK, n), compress_level=1); n += 1
subprocess.run('ffmpeg -y -loglevel error -framerate 30 -i %s/film/%%04d.png -c:v libx264 -crf 17 -pix_fmt yuv420p %s/moves.mp4' % (WORK, OUT), shell=True, check=True)
print('FILM', n, 'pictures', round(n / 30, 1), 's')
