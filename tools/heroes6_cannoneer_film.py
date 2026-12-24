# THE CANNONEER: a small film of his moves on two of the game's floors at the phone's size and the true speed (30 pictures a second), laid together, not played.
#   python3 tools/heroes6_cannoneer_film.py <scratch dir with floors/> <out.mp4> [stills: t,t,...]
import subprocess, sys, json, math
from heroes6_cannoneer_kit import *
from heroes6_cannoneer_fx import burst, muzzle, rgba, warm, scorch, shade
import numpy as np
from PIL import Image, ImageDraw, ImageFont
S, OUT = sys.argv[1], sys.argv[2]; STILL = [int(x) for x in sys.argv[3].split(',')] if len(sys.argv) > 3 and sys.argv[3][0].isdigit() else None
E, F2 = 'side', 'front'; WAY = {E: (1.0, 0.0), F2: (0.8165, 0.408)}; TILE = {E: 45.25, F2: 39.2}   # (a tile's length on the screen, going that way, along WAY)
N = {'stand': 60, 'tap1': 22, 'tap2': 22, 'tap3': 22, 'hold': 25, 'roll': 13, 'big_in': 24, 'big_1': 24, 'big_2': 24, 'big_3': 16, 'big_go': 18, 'big_end': 20, 'fall': 76, 'run': 16}
need = set(); SHOTS = []; ONE = next((int(a[4:]) for a in sys.argv if a.startswith('one=')), None)
def cut(floor, title, start, side, plan, foes): SHOTS.append((floor, title, start, side, plan, foes))
row = lambda x, y, n, d: [(x + (i % 3) * 34 + (i // 3) * 12, y + (i // 3) * 26 - (i % 3) * 14, i) for i in range(n)]
for sd, at in ((E, (330, 300)), (F2, (330, 190))): cut('f3_clean', 'TAP, three shots', at, sd, [('stand', 0, 8), ('tap1', 0, 16), ('tap2', 0, 16), ('tap3', 0, 17), ('tap1', 0, 16), ('tap2', 0, 16), ('tap3', 0, 22), ('stand', 0, 10)], 5)
cut('f3_clean', 'HOLD, the keg', (520, 300), F2, [('stand', 0, 6), ('hold', 0, 25), ('stand', 0, 80)], 0)
for sd, at in ((E, (420, 290)), (F2, (470, 200))): cut('f11_clean', 'SWIPE, the roll', at, sd, [('stand', 0, 10), ('roll', 0, 13), ('stand', 0, 10), ('roll', 0, 13), ('stand', 0, 14)], 0)
for sd, at in ((E, (400, 300)), (F2, (450, 236))): cut('f11_clean', 'SWIPE AND HOLD, the big one', at, sd, [('stand', 0, 8), ('big_in', 0, 24), ('big_1', 0, 24), ('big_2', 0, 24), ('big_3', 0, 16), ('big_go', 0, 18), ('big_end', 0, 20), ('stand', 0, 24)], 12)
cut('f11_clean', 'HIS FALL', (600, 330), F2, [('stand', 0, 10), ('fall', 0, 76), ('fall', 76, 14)], 0)
for _, _, _, sd, plan, _ in SHOTS:
    for mv, a, n in plan:
        for i in range(n): need.add((mv, sd, min(a + i, N[mv]) if mv not in ('stand',) else (a + i) % 60))
if ONE is None: subprocess.run(['npx', 'tsx', 'tools/heroes6_cannoneer_pics.ts', f'{S}/f'] + [f'{m}_{s}_{f}={m}:{s}:{f}:3' for m, s, f in sorted(need)] + [f'stand2_{F2}_{f}=stand:{F2}:{f}:2' for f in range(60)] + [f'kl{k}=keg:{k / 20}' for k in range(20)], cwd=ROOT, check=True, stdout=subprocess.DEVNULL)
if ONE is None:
    # (each scene by a painter of its own, four at once; then joined)
    from concurrent.futures import ThreadPoolExecutor
    go = lambda k: subprocess.run([sys.executable, __file__, S, f'{S}/part{k}.mp4', f'one={k}'], check=True)
    with ThreadPoolExecutor(4) as ex: list(ex.map(go, range(len(SHOTS))))
    open(f'{S}/parts.txt', 'w').write(''.join(f"file '{S}/part{k}.mp4'\n" for k in range(len(SHOTS))))
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', f'{S}/parts.txt', '-c', 'copy', '-movflags', '+faststart', OUT], check=True); sys.exit(print('FILM', OUT))
SHOTS = [SHOTS[ONE]]; INFO = json.load(open(f'{S}/f/pics.json')); C = {}
def pic(n):
    if n not in C: C[n] = Image.open(f'{S}/f/{n}.png').convert('RGBA')
    return C[n]
SMALL, SO = burst(72, 5); BIG, BO = burst(181, 11, 26, 20, 13, 1.45, 1.3) if any(m == 'big_go' for m, _, _ in SHOTS[0][4]) else (None, None); KEG, KO = burst(72, 8, 22, 11, 7, 1.4, 1.2); MZ = {}
def mz(d, k=1.0):
    q = (round(d[0], 1), round(d[1], 1), k)
    if q not in MZ: MZ[q] = muzzle(d[0], d[1], k, 3)
    return MZ[q]
FT = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 26); pipe = None; no = 0
def give(img):
    global pipe, no
    if STILL is None:
        if pipe is None: pipe = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '1266x584', '-r', '30', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', OUT], stdin=subprocess.PIPE)
        pipe.stdin.write(img.tobytes())
    elif no in STILL: img.save(f'{S}/still_{no:04d}.png')
    no += 1
for floor, title, (x0, y0), sd, plan, foes in SHOTS:
    base = Image.open(f'{S}/floors/{floor}.png').convert('RGB'); w = WAY[sd]; tl = TILE[sd]; t0 = no; x, y = float(x0), float(y0); fx = []; marks = []; kegs = []
    reach = 5.2 if foes == 5 else 8.0; hx, hy = x0 + w[0] * tl * reach, y0 + w[1] * tl * reach
    F = [dict(x=hx + (i % 4 - 1.5) * (30 if foes == 5 else 44) + (i // 4) * 16, y=hy + (i // 4 - .8) * 30 + (i % 3) * 7, k=('skeleton', 'skeleton', 'archer', 'skeleton', 'cultist')[i % 5], dead=None, back=0.0) for i in range(foes)]
    t = 0
    for mv, a, n in plan:
        for i in range(n):
            f = min(a + i, N[mv]) if mv != 'stand' else (a + i) % 60; nm = f'{mv}_{sd}_{f}'
            if kegs and mv == 'stand': nm = f'stand2_{sd}_{f}'
            if mv == 'roll' and i < 9: x += w[0] * tl * 3 / 9; y += w[1] * tl * 3 / 9
            if mv == 'big_go' and 11 < f <= 16: x -= w[0] * tl * .12; y -= w[1] * tl * .12
            if mv == 'big_go' and 3 < f <= 13: back = .27 if f <= 11 else 0; x -= w[0] * tl * back; y -= w[1] * tl * back
            inf = INFO[nm]; mx, my = x - inf['ax'] + inf['mx'], y - inf['ay'] + inf['my']; hit = {'tap1': 7, 'tap2': 8, 'tap3': 8, 'big_go': 3}.get(mv)
            shake = (0, 0)
            if hit == f:
                big = mv == 'big_go'; d = (w[0], w[1] - (0.9 if big else 0)); m, o = mz(d, 1.25 if big else .85); fx.append((t, m, o, mx, my, 'over')); fly = 9 if big else 4
                fx.append((t + fly, BIG if big else SMALL, BO if big else SO, hx if big else hx - 20 + 10 * (t % 5), hy, 'blast')); fx.append((t, None, (mx, my, hx, hy, fly, big), 0, 0, 'ball'))
            if mv == 'hold' and f == 13: kegs.append((t, x + (27 + 19) * 1.155, y + (27 - 19) * .577))
            img = base.copy()
            for q in fx:
                if q[5] == 'blast' and t >= q[0]:
                    u = t - q[0]; r = 181 if q[1] is BIG else 72
                    img = scorch(img, (q[3], q[4]), r * .45, .5)
                    if u < 9: img = warm(img, (q[3], q[4]), r * 1.3, 1 - u / 9)
                    if u == 0:
                        for g in F:
                            if g['dead'] is None and math.hypot(g['x'] - q[3], (g['y'] - q[4]) * 2) < r * 1.25: g['dead'] = t; e = math.hypot(g['x'] - q[3], (g['y'] - q[4]) * 2) + 8; g['back'] = ((g['x'] - q[3]) / e, (g['y'] - q[4]) * 2 / e); g['far'] = (r * (1.0 if r > 100 else .75) + 20 - e * .35) ; g['up'] = 74 + (int(g['x'] * 7) % 40) if r > 100 else 44
                    if u < len(q[1]): put(img, rgba(q[1][u][1]), q[2], (q[3], q[4]))
                    if u < 5: k = (5 - u) * (2.2 if r > 80 else .8); shake = (round(k * math.sin(t * 2.4)), round(k * math.cos(t * 3.1)))
            if mv == 'stand' and i == 0 and t and plan[0][0] == 'stand' and False: pass
            things = []
            for g in F:
                if g['dead'] is None: p, ft = foe(g['k'], 2, 1, (t // 4 + int(g['x'])) % 8); things.append((g['y'], p, ft, (g['x'] - t * .12 * w[0], g['y'] - t * .12 * w[1]), 1))
                else:
                    u = t - g['dead']; ln = 17 if g['k'] != 'cultist' else 20; ff = min(ln - 1, u // 3 if u < 18 else 6 + (u - 18)); p, ft = foe(g['k'], 2, 3, ff); fk = min(1, u / 18); h = g['up'] * 4 * fk * (1 - fk); gx, gy = g['x'] + g['back'][0] * g['far'] * fk, g['y'] + g['back'][1] * g['far'] * fk * .5
                    if u < 18:
                        m = max(p.size) * 2; o = Image.new('RGBA', (m, m)); o.paste(p, (m // 2 - p.width // 2, m // 2 - p.height // 2)); p = o.rotate(-g['back'][0] * u * 22, Image.NEAREST); ft = (m // 2, m // 2 + 18); img = shade(img, (gx, gy), 10, 4)
                    if u < 52: things.append((gy + 14 if u < 18 else gy, p, ft, (gx, gy - h), 0))
            things.append((y, pic(nm), (inf['ax'], inf['ay']), (x, y), 2))
            for t1, kx, ky in kegs:
                u = t - t1
                if u < 74: things.append((ky - 1 if u > 8 else ky + 1, pic(f'kl{min(19, u // 4)}'), (116, 148), (kx, ky), 0)); img = warm(img, (kx, ky), 24 + 5 * (t % 3), .5)
                if u == 74: fx.append((t, KEG, KO, kx, ky, 'blast'))
            for g in things:
                if g[4]: img = shade(img, (g[3][0] + 3, g[3][1] if g[4] == 1 else y), 26 if g[4] == 2 else 14, 11 if g[4] == 2 else 6)
            for q in fx:
                if q[5] == 'blast' and 0 <= t - q[0] < len(q[1]): things.append((q[4], rgba(q[1][t - q[0]][0]), q[2], (q[3], q[4]), 0))
            for g in sorted(things, key=lambda g: g[0]): put(img, g[1], g[2], g[3])
            for q in fx:
                u = t - q[0]
                if q[5] == 'ball' and 0 < u <= q[2][4]:
                    ax, ay, bx, by, fly, big = q[2]; k = u / fly; px, py = ax + (bx - ax) * k, ay + (by - ay) * k - (260 * k * (1 - k) if big else 0); d = ImageDraw.Draw(img); r = 6 if big else 4
                    for z in range(1, 6): kk = max(0, k - z * .05); zx, zy = ax + (bx - ax) * kk, ay + (by - ay) * kk - (260 * kk * (1 - kk) if big else 0); d.rectangle([zx - 2, zy - 2, zx + 2, zy + 2], fill=((255, 226, 150), (255, 156, 44), (180, 60, 30), (90, 80, 104), (70, 62, 90))[z - 1])
                    d.ellipse([px - r, py - r, px + r, py + r], fill=(22, 20, 44)); d.ellipse([px - r + 1, py - r + 1, px + 1, py + 1], fill=(110, 118, 146))
                elif q[5] == 'over' and 0 <= u < len(q[1]): put(img, rgba(q[1][u]), q[2], (q[3], q[4]))
            if mv in ('big_in', 'big_1', 'big_2', 'big_3'):
                r = {'big_in': 1.2 + i / 24 * .8, 'big_1': 2 + i / 24, 'big_2': 3 + i / 24, 'big_3': 4}[mv] * 45; A_ = np.asarray(img).copy(); Y, X = np.mgrid[0:584, 0:1266]; dd = np.hypot(X - hx, (Y - hy) * 2); m = np.abs(dd - r) < np.where(np.abs(Y - hy) * 2 > r * .8, 2.0, 1.1); A_[m] = (60, 220, 232); img = Image.fromarray(A_)
            if shake != (0, 0): j = img.copy(); j.paste(img, shake); img = j
            d = ImageDraw.Draw(img); d.rectangle([410, 6, 856, 44], fill=(14, 12, 34)); d.text((633 - d.textlength(title, FT) / 2, 9), title, (240, 236, 224), FT); give(img); t += 1
if pipe: pipe.stdin.close(); pipe.wait()
print('FILM', no, 'pictures', round(no / 30, 1), 's')
