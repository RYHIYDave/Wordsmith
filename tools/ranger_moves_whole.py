# HE AND A BOW OUT OF THE BAKED FILES, LAID OVER EACH OTHER, against the same picture painted whole: a sample of every list, side and bow.
#   python3 tools/ranger_moves_whole.py <scratch dir> [how many]        last line: WHOLE: n pictures, m dots of d not as painted whole
#   python3 tools/ranger_moves_whole.py look <out.png>                  a row to each bow, to look at (no feather: the game hangs it on)
import json, os, random, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw
A = 'godot/assets/heroes/'; BOWS = ['plain', 'rainwalker', 'threefold', 'poachers', 'fledgling', 'runnersbow', 'longshot']; SIDES = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side']
J, IM = {}, {}
def pic(g, l, v, i):
    if g not in J:
        j = J[g] = json.load(open(f'{A}{g}.json')); k = j['keys'][0]['at']; j['w'] = {(k[n + 1], k[n], k[n + 2]): (j['sheets'][0], j['frames'][k[n + 3]][1:]) for n in range(0, len(k), 4)}
        for p in j['packs']:
            q = p['at']
            for n in range(0, len(q), 5): j['w'][(q[n + 2], q[n + 1], q[n + 3])] = (p['sheet'], p['frames'][q[n + 4]])
    j = J[g]; f, (x, y, w, h, n) = j['w'][(j['names'][l], v, i)]
    if f not in IM: IM[f] = np.asarray(Image.open(A + f).convert('RGBA'))
    p = j['parts'][n]; return IM[f][y:y + h, x:x + w], round(p['ax'] * 2), round(p['ay'] * 2)
def over(l, v, i, bow, W=200, H=200, AX=100, AY=150):
    o = np.zeros((H, W, 4), np.uint8)
    for g in ('ranger_moves', f'ranger_moves-{bow}'):
        a, x, y = pic(g, l, v, i); q = o[AY - y:AY - y + a.shape[0], AX - x:AX - x + a.shape[1]]; m = a[..., 3] > 0; q[m] = a[m]
    return o
if sys.argv[1] == 'look':
    SHOW = [('tap1', 9, 7), ('tap1', 10, 7), ('tap2', 9, 0), ('tap3', 12, 7), ('hold', 11, 7), ('roll', 3, 7), ('big_in', 4, 7), ('big_1', 0, 0), ('big_2', 0, 7), ('big_3', 2, 7), ('big_3', 2, 4), ('big_go', 1, 7), ('bar_on', 0, 7), ('bar_on', 5, 0), ('struck_f', 3, 0), ('fall', 48, 4), ('tap1_walk0', 9, 7), ('tap2_walk2', 9, 0), ('tap3_walk1', 12, 1), ('hold_walk3', 12, 4)]
    o = Image.new('RGB', (len(SHOW) * 116, len(BOWS) * 112), (62, 58, 84)); d = ImageDraw.Draw(o)
    for r, b in enumerate(BOWS):
        for c, (l, i, v) in enumerate(SHOW): q = Image.fromarray(over(l, v, i, b), 'RGBA').crop((42, 56, 158, 168)); o.paste(q, (c * 116, r * 112), q)
        d.text((4, r * 112 + 2), b, '#e8e4f0')
    o.save(sys.argv[2], optimize=True); sys.exit()
S, N = sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 560
pic('ranger_moves', 'tap1', 0, 0); j = J['ranger_moves']; TWOS = {'tap1': 14, 'tap2': 14, 'tap3': 14, 'hold': 15, 'big_1': 0, 'big_end': 8, 'bar_end': 5, 'fall': 12}
rng = random.Random(7); names = list(j['names']); want = []
for n in range(N):
    l = names[n % len(names)]; long = j['keys'][0]['lens'][0][j['names'][l]]; i = rng.randrange(long); f = TWOS.get(l, 99)
    if i >= f: i = f + (i - f) // 2 * 2
    want.append((l, rng.randrange(8), i, BOWS[n % 7]))
parts = [want[q::4] for q in range(4)]
ps = [subprocess.Popen(['node', '--import', 'tsx', 'tools/ranger_moves_pics.ts', f'{S}/wh{q}'] + [f'{l}:{SIDES[v]}:{i}:{b}' for l, v, i, b in w]) for q, w in enumerate(parts)]; assert all(p.wait() == 0 for p in ps)
bad = dots = pics = 0
for q, w in enumerate(parts):
    told = json.load(open(f'{S}/wh{q}/told.json'))
    for n, (l, v, i, b) in enumerate(w):
        a = np.asarray(Image.open(f'{S}/wh{q}/{n:03d}.png').convert('RGBA')); o = over(l, v, i, b); t = told[n]; W = np.zeros_like(o); ys, xs = np.nonzero(a[..., 3]); W[ys - t['ay'] + 150, xs - t['ax'] + 100] = a[ys, xs]
        m = (W != o).any(-1); bad += int(m.sum()); dots += len(ys); pics += 1
        if m.sum() > 2 and '-v' in sys.argv: ys, xs = np.nonzero(m); print(l, SIDES[v], i, b, int(m.sum()), [(W[y, x].tolist(), o[y, x].tolist()) for y, x in list(zip(ys, xs))[:3]])
        if ((W[..., 3] > 0) != (o[..., 3] > 0)).any(): print('OUTLINE NOT THE SAME', l, SIDES[v], i, b)
print(f'WHOLE: {pics} pictures, {bad} dots of {dots} not as painted whole')
