# THE RANGER'S NEW MOVES IN MOTION, at the true speed (30 pictures a second), from two sides at once on a real floor; and all of them as sheets from eight sides.
#   python3 tools/ranger_moves_film.py <scratch> film|sheets      (the scratch: tools/ranger_moves_page.py)
import json, math, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
S, WHAT = sys.argv[1:3]; ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); OUT = os.path.join(ROOT, 'docs/audit/2026-12-24/heroes6/ranger')
F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
LONG = {'tap1': 29, 'tap2': 29, 'tap3': 29, 'hold': 33, 'roll': 13, 'big_in': 12, 'big_1': 16, 'big_2': 12, 'big_3': 12, 'big_go': 4, 'big_end': 22, 'bar_in': 9, 'bar_on': 12, 'bar_end': 16, 'struck_f': 10, 'struck_b': 10, 'fall': 49, **{f'{m}_walk{w}': n for m, n in (('tap1', 20), ('tap2', 20), ('tap3', 20), ('hold', 25)) for w in range(4)}}
def painted(want, tag):
    want = list(dict.fromkeys(want)); told = {}; parts = [want[i::4] for i in range(4)]
    for i, w in enumerate(parts): json.dump(w, open(f'{S}/{tag}{i}.json', 'w'))
    ps = [subprocess.Popen(['node', '--import', 'tsx', 'tools/ranger_moves_pics.ts', f'{S}/{tag}{i}'] + w, cwd=ROOT) for i, w in enumerate(parts)]
    assert all(p.wait() == 0 for p in ps)
    for i in range(4):
        for n, t in enumerate(json.load(open(f'{S}/{tag}{i}/told.json'))): told[t['w']] = (Image.open(f'{S}/{tag}{i}/{n:03d}.png').convert('RGBA'), t)
    return told
if WHAT == 'sheets':
    SIDES = ['side', 'toward', 'front', 'frontL', 'sideL', 'backL', 'away', 'back'] if False else ['front', 'side', 'toward', 'frontL', 'sideL', 'away', 'backL', 'back']
    ROWS = [('SHOT ONE', 'tap1', (3, 6, 9, 10, 13, 20)), ('SHOT TWO', 'tap2', (2, 4, 9, 10, 13, 20)), ('SHOT THREE', 'tap3', (2, 6, 9, 10, 13, 20)), ('VOLLEY', 'hold', (3, 6, 9, 11, 12, 20)), ('ROLL', 'roll', (0, 2, 4, 6, 8, 11)), ('POWER DRAW', None, (('big_in', 4), ('big_1', 0), ('big_2', 0), ('big_3', 0), ('big_go', 1), ('big_end', 5))), ('BARRAGE', None, (('bar_in', 4), ('bar_on', 0), ('bar_on', 2), ('bar_on', 3), ('bar_on', 5), ('bar_end', 3))), ('STRUCK', None, (('struck_f', 2), ('struck_f', 4), ('struck_f', 6), ('struck_b', 2), ('struck_b', 4), ('struck_b', 6))), ('FALL', 'fall', (6, 15, 20, 24, 30, 48))]
    K = [(t, [(m, f) if m else f for f in fs]) for t, m, fs in ROWS]
    told = painted([f'{m}:{s}:{f}' for _, fs in K for m, f in fs for s in SIDES], 'sh')
    for page, sides in ((1, SIDES[:4]), (2, SIDES[4:])):
        W, H = 104, 92; im = Image.new('RGB', (6 * W, len(K) * 4 * H), (62, 58, 84)); flat = Image.new('RGB', im.size, (62, 58, 84))
        for r, (_, fs) in enumerate(K):
            for q, s in enumerate(sides):
                for c, (m, f) in enumerate(fs):
                    p, t = told[f'{m}:{s}:{f}']; x, y = c * W + W // 2 - t['ax'] + (10 if m in ('big_go', 'big_end') and s in ('side', 'front', 'back') else 0), (r * 4 + q) * H + H - 16 - t['ay']; im.paste(p, (x, y), p)
                    a = Image.new('RGBA', p.size, (240, 232, 214, 255)); a.putalpha(p.getchannel('A').point(lambda v: 255 if v else 0)); flat.paste(a, (x, y), a)
        # (laid out in three columns of three moves)
        o = Image.new('RGB', (3 * 6 * W, 3 * (4 * H + 14)), (40, 36, 60)); fl = Image.new('RGB', o.size, (40, 36, 60))
        for r in range(9): 
            box = (0, r * 4 * H, 6 * W, (r + 1) * 4 * H); at = (r // 3 * 6 * W, r % 3 * (4 * H + 14) + 14)
            for src, dst in ((im, o), (flat, fl)): dst.paste(src.crop(box), at); ImageDraw.Draw(dst).text((at[0] + 4, at[1] - 13), K[r][0], '#e8e4f0', F(11))
        o.save(f'{OUT}/moves_{page}.png', optimize=True)
        if page == 1: fl.save(f'{OUT}/outline.png', optimize=True)
    sys.exit()
def run(m, a=0, b=None): return [(m, i) for i in range(a, LONG[m] if b is None else b)]
rest = [('tap1', 0)]
SEQ = [('TAP', rest * 12 + (run('tap1', 0, 20) + run('tap2', 0, 20) + run('tap3', 0, 20)) * 2 + run('tap3', 20) + rest * 6), ('HE SHOOTS AS HE WALKS: AHEAD', [q for m in ('tap1', 'tap2', 'tap3') for q in run(m + '_walk0')]), ('AND BACK', [q for m in ('tap1', 'tap2', 'tap3') for q in run(m + '_walk2')]), ('TO HIS LEFT', [q for m in ('tap1', 'tap2') for q in run(m + '_walk1')]), ('TO HIS RIGHT', [q for m in ('tap3', 'tap1') for q in run(m + '_walk3')] + rest * 8), ('HOLD', run('hold') + rest * 10), ('SWIPE', run('roll') + rest * 14 + run('roll') + rest * 10),
       ('SWIPE AND HOLD', run('big_in') + run('big_1') + run('big_2') * 2 + run('big_3') * 3 + run('big_go') + run('big_end', 1) + rest * 8), ('THE BARRAGE', run('bar_in') + run('bar_on') * 5 + run('bar_end') + rest * 6), ('STRUCK', run('struck_f') + rest * 10 + run('struck_b') + rest * 10), ('HIS FALL', run('fall') + [('fall', 48)] * 24)]
VIEW = [('side', (150, 226), (45.25, 0), 0), ('front', (440, 170), (32, 16), -26.565)]
want = [f'{m}:{v[0]}:{f}' for _, l in SEQ for m, f in l for v in VIEW]
fx = [f'fx:shot:{d}:{i}' for d in (0, -27, 60, 45) for i in range(3)] + [f'fx:snap:{d}:{i}' for d in (0, -27) for i in range(2)] + [f'fx:lane:{d}:{r}:{i}' for d, r in ((0, 420), (-27, 230)) for i in range(6)]
told = painted(want + fx, 'fi')
bg = Image.open(f'{S}/floors/f11_hall.png').convert('RGB').crop((0, 240, 633, 532)); d0 = ImageDraw.Draw(bg); d0.rectangle((0, 0, 0, 0))
os.makedirs(f'{S}/film', exist_ok=True); n = 0; base = np.asarray(bg).copy(); Y, X = np.mgrid[0:292, 0:633]
off = [np.zeros(2), np.zeros(2)]; arrows = []
OUTP = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '1266x584', '-r', '30', '-i', '-', '-c:v', 'libx264', '-crf', '17', '-pix_fmt', 'yuv420p', f'{OUT}/moves.mp4'], stdin=subprocess.PIPE)
for title, l in SEQ:
    went = 0
    if title == 'HE SHOOTS AS HE WALKS: AHEAD': off = [np.array((-60., -6.)), np.array((-210., -112.))]
    if title == 'TO HIS LEFT': off = [np.array((-50., 20.)), np.array((-150., 70.))]
    if title == 'HOLD': off = [np.zeros(2), np.zeros(2)]
    for m, f in l:
        im = Image.fromarray(base.copy()); lay = []
        for v, (side, home, step, deg) in enumerate(VIEW):
            if m == 'roll' and f < 9: off[v] += np.array(step) * 3 / 9 * (1 if went % 2 == 0 else -1)
            if '_walk' in m:
                # (as the game carries him: slowed for the shot's first moment)
                fast = 4.6 / 30 * (.4 if f < .18 * 30 else 1); w = int(m[-1]); left = (0, -22.6) if side == 'side' else (32, -16); off[v] += np.array({0: step, 1: left, 2: (-step[0], -step[1]), 3: (-left[0], -left[1])}[w]) * fast
            x, y = home[0] + off[v][0], home[1] + off[v][1]; a = np.asarray(im).astype(float); k = ((X - x - 2) / 20) ** 2 + ((Y - y - 1) / 8) ** 2 < 1; a[k] *= .58; im = Image.fromarray(a.astype('uint8'))
            p, t = told[f'{m}:{side}:{f}']; lay.append((p, x - t['ax'], y - t['ay'])); D = -27 if v else 0; bx, by = x + t['bow'][0], y + t['bow'][1]
            if (m[:4] in ('tap1', 'tap2', 'tap3') and f == 10) or (m == 'bar_on' and f % 3 == 0): arrows.append([bx, by, D, 0, 'shot', 24.1])
            if m == 'hold' and f == 12: arrows += [[bx + q * 5, by, 60 if v == 0 else 45, 0, 'shot', 30] for q in (-1, 0, 1)]
            if m == 'big_go' and f == 0: arrows.append([bx, by, D, 0, 'lane', 0])
        for q in arrows[:]:
            x, y, D, age, kind, fast = q
            if kind == 'shot':
                a = math.radians(D); r = 14 + fast * age; p, t = told[f'fx:shot:{D}:{age % 3}']; lay.append((p, x + math.cos(a) * r - t['ax'], y - math.sin(a) * r - t['ay']))
                if age < 2 and D <= 0: p, t = told[f'fx:snap:{D}:{age}']; lay.append((p, x - t['ax'], y - t['ay']))
                if age > 24: arrows.remove(q)
            else:
                i = min(5, age // 2); p, t = told[f'fx:lane:{D}:{420 if D == 0 else 230}:{i}']; lay.append((p, x - t['ax'], y - t['ay']))
                if age > 10: arrows.remove(q)
            q[3] += 1
        for p, x, y in lay: im.paste(p, (round(x), round(y)), p)
        big = im.resize((1266, 584), 0); d = ImageDraw.Draw(big); w = d.textlength(title, F(26)); d.rectangle((633 - w / 2 - 14, 8, 633 + w / 2 + 14, 44), fill='#16142a'); d.text((633 - w / 2, 11), title, '#e8f8fa', F(26)); OUTP.stdin.write(big.tobytes()); n += 1
        if m == 'roll' and f == 12: went += 0
    if title == 'SWIPE': off = [np.zeros(2), np.zeros(2)]
OUTP.stdin.close(); OUTP.wait(); print('FILM', n, 'pictures', round(n / 30, 1), 's')
