# HER GREATEST BLOW AND HER ROLL, as small films at the true speed, from two sides, over the hall of her pages.   python3 tools/heroes6_necromancer_film.py <scratch> <out dir> [list]
#   `list`: writes <scratch>/film.json, the figures the films need (then tools/heroes6_necromancer_actors.ts <scratch>/act2 <scratch>/film.json), and stops.
import json, math, random, subprocess, sys
from concurrent.futures import ProcessPoolExecutor
S, OUT = sys.argv[1:3]
WAY = {'side': (1.0, 0.0), 'front': (0.894, 0.447), 'frontL': (-0.894, 0.447)}      # the way she faces on the picture; a tile that way:
TILE = {'side': 45.25, 'front': 35.8, 'frontL': 35.8}
UPS = [0, 24, 48, 72]; GO = 98
def pose(t):
    """Her picture `t` of the harvest: (move, picture), and how many of her dead still stand."""
    if t < 12: return ('stand', t % 60), 5
    t -= 12
    if t < 12: return ('big_in', t), 5
    if t < 24: return ('big_0', (t - 12) % 16), 5
    for i, (u, d) in enumerate(((24, 3), (48, 1), (72, 0))):
        if u <= t < u + 6: return (f'big_up{i + 1}', t - u), d
        if u + 6 <= t < u + 24 or (i == 2 and t >= 78 and t < GO): return (f'big_{i + 1}', (t - u - 6) % 16), d
    if t < GO + 18: return ('big_go3', t - GO), 0
    if t < GO + 48: return ('big_wait', (t - GO - 18) % 16), 0
    if t < GO + 68: return ('big_end', t - GO - 48), 0
    return ('stand', (t - GO - 68) % 60), 0
END = 12 + GO + 68 + 24
FLY = (GO + 12 + 8, GO + 12 + 49)
def wheel(t):
    a, b = FLY
    if not a <= t < b: return None
    k = (t - a) / (b - a); far = math.sin(k * math.pi); far = 1 - (1 - min(1, far * 1.02)) ** 1.25
    n = t - a; return (0.7, 1.3, 2.0)[n] if n < 3 else max(2.0, 1.2 + 6.0 * far) if k < 0.5 else 1.0 + 6.2 * far, (-10 + n * 40) % 360, k, (0.3, 0.6, 0.85)[n] if n < 3 else 1
DEAD = [(-1.3, -46, 0, 24), (1.2, 50, 1, 25), (-0.9, 52, 2, 48), (1.6, -48, 3, 49), (-2.0, 6, 4, 72)]      # her dead: tiles ahead of her, dots aside, which, when it crumbles
CROWD = [(2.3, -8, 'skeleton'), (3.1, 12, 'dagger'), (3.8, -14, 'cultist'), (4.5, 6, 'skeleton'), (5.2, -4, 'dagger'), (5.9, 14, 'skeleton'), (4.2, 60, 'cultist'), (3.0, -62, 'skeleton')]
def names():
    L = {}
    for side in ('side', 'front'):
        for t in range(END): (m, f), d = pose(t); L[f'{m}_{f}_{side}_{d}'] = ['her', m, f, side, {'dead': d}]
        for i, (x, y, w, when) in enumerate(DEAD):
            for f in range(30): L[f'st_{f}_{side}_{w}'] = ['dead', 'dead_stand', f, side, w]
            for f in range(13): L[f'cr_{f}_{side}_{w}'] = ['dead', 'dead_crumble', f, side, w]
        for a in range(0, 360, 1):
            for u in {wheel(t)[3] for t in range(END) if wheel(t) and wheel(t)[1] == a}: L[f'wh_{a}_{side}_{u}'] = ['wheel', a, side, 3, u]
        for f in range(14): L[f'roll_{f}_{side}'] = ['her', 'roll', f, side, {'dead': 3}]
        for f in range(60): L[f'stand_{f}_{side}_3'] = ['her', 'stand', f, side, {'dead': 3}]
        for f in range(20): L[f'run_{f}_{side}'] = ['her', 'run', f, side, {'dead': 3}]
    for i in range(12): L[f'bone{i}'] = ['bone', i % 3, i * 31]
    return L
if len(sys.argv) > 3 and sys.argv[3] == 'list': json.dump([[k] + v for k, v in names().items()], open(f'{S}/film.json', 'w')); sys.exit()
sys.argv = [sys.argv[0], S, OUT]
import heroes6_necromancer_pages as P
from PIL import ImageDraw
P.A = json.load(open(f'{S}/act2/actors.json')); from PIL import Image
def act(n): a = P.A[n]; return Image.open(f'{S}/act2/{n}.png').convert('RGBA'), a['ax'], a['ay']
P.act = act; P.PLATE = Image.open(f'{S}/plate_clean.png').convert('RGB')
AT = {'side': (0, 112), 'front': (0, 94)}; HER = {'side': (170, 178), 'front': (150, 146)}
def harvest(a):
    side, t = a; (m, f), d = pose(t); s = P.Scene(1266, 584, 2, AT[side]); hx, hy = HER[side]; ux, uy = WAY[side]; T = TILE[side]
    # (from the front the way runs down the picture: the crowd stands along it)
    at = lambda far, off: (hx + ux * far * T - uy * off, hy + uy * far * T + ux * off * 0.55)
    w = wheel(t); reach = max([wheel(q)[0] for q in range(FLY[0], t + 1) if wheel(q)] or [0])
    if reach > 1.2:
        # (each place of the gash is torn open as the wheel goes out over it, and is closed again within a second)
        when = lambda d: next((q for q in range(FLY[0], FLY[1]) if wheel(q)[0] >= 0.9 + d / T), FLY[1]); s.furrow(*at(0.9, 0), *at(reach, 0), hot=110 if w and w[2] < 0.5 else 1, left=lambda d: max(0.0, min(1.0, 1.35 - (t - when(d)) / 24)))
    lit = 1 + (t - 36) / 60 if 36 < t < GO + 12 else 1
    s.her(f'{m}_{f}_{side}_{d}', hx, hy, glow=lit)
    for x, y, k, when in DEAD:
        q = t - 12 - when; X, Y = at(x, y)
        if q < 0: s.dead(f'st_{(t + k * 7) % 30}_{side}_{k}', X, Y)
        elif q < 13: s.dead(f'cr_{q}_{side}_{k}', X, Y)
        if 6 <= q < 24:      # its bones climb the blade
            R = random.Random(k); bx, by = hx - ux * 34 - 2, hy - 44 - uy * 20
            for i in range(9):
                u = (q - 6 - i * 0.8) / 9
                if 0 < u < 1: e = u * u * (3 - 2 * u); s.put(act(f'bone{(i * 5 + q) % 12}'), X + (bx + R.uniform(-8, 40) - X) * e, Y + (hy - Y) * e + 1, lift=e * (hy - by + R.uniform(0, 40)) + 20 * math.sin(u * 3.1), shade=False)
    for i, (x, y, k) in enumerate(CROWD):
        X, Y = at(x, y * 0.62); hit = next((q for q in range(*FLY) if abs(y) < 30 and wheel(q)[0] >= x - 0.25), None); n = t - hit if hit is not None else -1
        if n < 0: s.foe(k, 2, 1 if t < 100 and i % 2 else 0, (t // 3 + i * 3) % (8 if t < 100 and i % 2 else 12), X, Y); continue
        if n < 26: u = n / 16; up = max(0, 34 * 4 * u * (1 - u)) if u < 1 else 0; s.foe(k, 2, 3, min(16, 2 + n), X + ux * min(n, 16) * 1.5 * (1 if i % 2 else 0.6), Y + (3 if y > 0 else -3) * min(1, u) * 5, hit=n < 3, lift=up, turn=(-1 if i % 2 else 1) * min(1, u) * 0 + (40 * u * (1 - u) if u < 1 else 0))
        if n < 14:
            R = random.Random(i)
            for j in range(7): v = n / 14; g = R.random() * 6.28; s.put(act(f'bone{(j * 3 + n // 2) % 12}'), X + math.cos(g) * v * 50 + ux * v * 40, Y + math.sin(g) * v * 24, lift=90 * v * (1 - v) * R.uniform(0.6, 1.4))
    if w: X, Y = at(w[0], 0); s.put(act(f'wh_{w[1]}_{side}_{w[3]}'), X, Y, z=6); s.light(X, Y, 120, 0.75); s.dust(X - ux * 20, Y, 40, 34, 12, t)
    im = s.done()
    if GO + 12 + 8 <= t < GO + 12 + 11: k = (3, -2, 1)[t - GO - 20]; c = im.copy(); c.paste(im, (k, k)); im = c
    return cap(im, 'THE HARVEST' if side == 'side' else 'THE HARVEST, FROM THE FRONT')
def cap(im, t): d = ImageDraw.Draw(im); d.text((22, 16), t, font=P.FN(26), fill=(20, 14, 40)); d.text((20, 14), t, font=P.FN(26), fill=(250, 248, 240)); return im
def roll(a):
    side, t, slow = a; s = P.Scene(1266, 584, 2, AT[side]); ux, uy = WAY[side]; T = TILE[side]; f = t % 74
    # she glides in, rolls three tiles in 0.3 s, comes up out of it, stands
    far = (-3.4 + 5.2 * f / 30 * 0.72) if f < 24 else (-0.41 + 3 * min(1, (f - 24) / 9)); hx, hy = HER[side][0] + 62, HER[side][1]
    n = f'run_{f % 20}_{side}' if f < 24 else f'roll_{f - 24}_{side}' if f < 38 else f'stand_{(f - 38) % 60}_{side}_3'
    s.her(n, hx + ux * far * T, hy + uy * far * T); return cap(s.done(), 'THE ROLL' + (', SLOWLY' if slow else ''))
def film(name, jobs, fn):
    p = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '1266x584', '-r', '30', '-i', '-', '-c:v', 'libx264', '-crf', '17', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', f'{OUT}/{name}.mp4'], stdin=subprocess.PIPE)
    with ProcessPoolExecutor(4) as ex:
        for im in ex.map(fn, jobs, chunksize=8): p.stdin.write(im.tobytes())
    p.stdin.close(); p.wait(); print(name, len(jobs) / 30, 's')
if __name__ == '__main__':
    film('harvest', [(s, t) for s in ('side', 'front') for t in range(END)], harvest)
    film('roll', [(s, t, False) for s in ('side', 'front') for _ in range(2) for t in range(66)] + [(s, t, True) for s in ('side', 'front') for t in range(20, 46) for _ in range(3)], roll)
