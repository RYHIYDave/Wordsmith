"""THE MAP, THREE IDEAS: a level read out of the game's own files, once for all three pictures.
   place()   the whole level as the game draws it, one picture (its ground, then what stands on it: godot/assets/<place>/<laying>.solid)
   sight()   what a hero has seen who has walked a way through it (godot/scripts/sight.gd: 180 rays, eleven tiles, a step of 0.3)"""
import base64, gzip, io, json, math, os, struct
import numpy as np
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), *['..'] * 5))
A = ROOT + '/godot/assets/'
TMP = os.environ.get('WS_TMP', '/tmp/map_anew')
os.makedirs(TMP, exist_ok=True)


def solid(path):
    b = open(path, 'rb').read()
    n = struct.unpack('<I', b[4:8])[0]
    return json.loads(gzip.decompress(b[12:12 + n])), b[12 + n:]


def place(folder='troll_city', laying='trollcity', without=('camp',)):
    """(numbers a dot, the colours, the dot of the screen its corner is)"""
    keep = f'{TMP}/{laying}.npz'
    if os.path.exists(keep):
        z = np.load(keep)
        return z['im'], z['night'], int(z['x0']), int(z['y0'])
    h, blob = solid(f'{A}{folder}/{laying}.solid')
    night = np.array(solid(f'{A}{folder}/shared.solid')[0]['night'], np.uint8)
    pic = lambda at: np.array(Image.open(io.BytesIO(blob[at[0]:at[0] + at[1]])))[:, :, 0]
    P = h['pieces'] + [p for m in h['movers'] if m['kind'] not in without and m['steps'] and m['steps'][0] for p in m['steps'][0]['pics']]
    x0, y0 = min([b[0] for b in h['blocks']] + [p[4] for p in P]), min([b[1] for b in h['blocks']] + [p[5] for p in P])
    x1, y1 = max([b[0] + 512 for b in h['blocks']] + [p[4] + p[2] for p in P]), max([b[1] + 512 for b in h['blocks']] + [p[5] + p[3] for p in P])
    im = np.zeros((y1 - y0, x1 - x0), np.uint8)
    for b in h['blocks']:
        im[b[1] - y0:b[1] - y0 + 512, b[0] - x0:b[0] - x0 + 512] = pic(b[2:4])[:512]
    sheet = pic(h['sheet']['at'])
    for p in sorted(P, key=lambda q: q[6]):
        q = sheet[p[1]:p[1] + p[3], p[0]:p[0] + p[2]]
        a = im[p[5] - y0:p[5] - y0 + p[3], p[4] - x0:p[4] - x0 + p[2]]
        a[q > 0] = q[q > 0]
    np.savez_compressed(keep, im=im, night=night, x0=x0, y0=y0)
    return im, night, x0, y0


def layout(laying='trollcity'):
    p = f'{A}{laying}/layout.json'
    d = json.loads(open(p, 'rb').read() if os.path.exists(p) else gzip.decompress(open(p + '.gz', 'rb').read()))
    g = lambda v: np.frombuffer(base64.b64decode(v), np.uint8) if isinstance(v, str) else np.array(v, np.uint8)
    return d, g(d['tiles']).reshape(d['h'], d['w'])


def sight(tiles, way):
    seen = np.zeros(tiles.shape, bool)
    for (ax, ay), (bx, by) in zip(way, way[1:]):
        n = max(1, int(math.hypot(bx - ax, by - ay) / 0.5))
        for i in range(n + 1):
            x, y = ax + (bx - ax) * i / n, ay + (by - ay) * i / n
            for k in range(180):
                dx, dy = math.cos(k / 180 * math.tau), math.sin(k / 180 * math.tau)
                s = 0.0
                while s <= 11:
                    tx, ty = int(x + dx * s), int(y + dy * s)
                    if not (0 <= tx < tiles.shape[1] and 0 <= ty < tiles.shape[0]):
                        break
                    seen[ty, tx] = True
                    if tiles[ty, tx] != 1:
                        break
                    s += 0.3
    return seen


# HALF OF IT WALKED: from where he comes in, over the river, round through the high grass, to the middle of the hunters' camp.
WAY = [(38.6, 134.4), (43, 134.6), (47, 136.0), (54, 135.6), (59, 134.6), (64, 134.6), (68, 135.4), (73, 134.4), (78, 132.6), (83, 134.6), (86.6, 132.4), (86.2, 127.6), (84.4, 124), (82.6, 118.6), (80.2, 112), (80.4, 107), (77.4, 103.8)]
HERO, BOSS, CHEST = (77.4, 103.8), (43.06, 41.0), (55.0, 127.25)
