"""Reads any baked figure of the game back in colours: figure(name) -> F; F.pic(side, list, frame) -> RGBA. (How it is laid: godot/scripts/monsters.gd, baked_figure.gd.)
Four kinds of files: <name>.json with `frames` and `at` or `lens`; `packs` (a sheet a move and side); `pics` (a name a picture); folk.solid."""
import base64, functools, glob, gzip, io, json, os, struct, sys
import numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
A = os.environ.get('WS_ASSETS') or os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', '..', 'godot', 'assets')
A = os.path.abspath(A)


def pal_of(d, n):
    """The list of colours a one-byte sheet is shown through: the first body's own."""
    s = n.split('_', 1)[-1]
    for c in (f'{n}-c0-pal', f'{n}-pal', f'pal_{s}_0', f'{n}_ink', f'{n[:-1]}_ink', f'{n}-inks', 'pal'):
        if os.path.exists(f'{A}/{d}/{c}.png'):
            return np.asarray(Image.open(f'{A}/{d}/{c}.png').convert('RGBA'))[0]
    return None


class F:
    def __init__(s, path):
        s.d, s.n = os.path.dirname(path), os.path.basename(path)
        s.j = json.load(open(f'{A}/{path}.json'))
        s.sheets, s.pal = {}, None
        j = s.j
        if isinstance(j.get('at'), dict): j['pics'] = {k: [*t[1:5], 0, 0, t[0]] for k, t in j['at'].items()}
        if isinstance(j.get('pics'), dict):
            s.kind = 'pics'; s.keys = sorted(j['pics'])
        elif j.get('packs'):
            s.kind = 'packs'; s.keys = [(p['name'], i) for p in j['packs'] for i in range(len(p['frames']))]
        else:
            s.kind = 'at'
            L = j.get('lens') or [[len(j['frames'])]]
            if j.get('at'):
                a = j['at']; s.map = {(a[i], a[i + 1], a[i + 2]): a[i + 3] for i in range(0, len(a), 4)}
            else:
                s.map, k = {}, 0
                for v, row in enumerate(L):
                    for l, n in enumerate(row):
                        for f in range(n): s.map[(v, l, f)] = k; k += 1
            s.sides, s.lens = len(L), L

    def sheet(s, i):
        n = (s.j['sheets'][i] if isinstance(s.j.get('sheets'), list) else f'{s.n}-{i}.png') if isinstance(i, int) else i
        if n not in s.sheets:
            q = Image.open(f'{A}/{s.d}/{n}')
            if q.mode in ('L', 'LA'):
                if s.pal is None: s.pal = s.inks()
                k = np.asarray(q); a0 = None
                if k.ndim == 3: a0, k = k[..., 1], k[..., 0]
                p = s.pal if len(s.pal) >= 256 else np.vstack([s.pal, np.zeros((256 - len(s.pal), 4), np.uint8)])
                a = p[k].copy()
                if a0 is not None: a[..., 3] = np.minimum(a[..., 3], a0)
            else: a = np.asarray(q.convert('RGBA'))
            s.sheets[n] = a
        return s.sheets[n]

    def inks(s):
        if isinstance(s.j.get('inks'), dict): s.j['inks'] = next(iter([v for k, v in s.j['inks'].items() if k != 'low'] or s.j['inks'].values()))
        if isinstance(s.j.get('inks'), list):
            q = np.array([(c if isinstance(c, list) else [int((c.lstrip('#') + 'ff')[i:i + 2], 16) for i in (0, 2, 4, 6)]) for c in s.j['inks']], dtype=float)
            q = np.hstack([q, np.full((len(q), 4 - q.shape[1]), 255)]) if q.shape[1] < 4 else q
            return q.astype(np.uint8)
        p = pal_of(s.d, s.n)
        if p is None: raise ValueError('no list of colours')
        return p

    def rect(s, key):
        if s.kind == 'pics':
            x, y, w, h = s.j['pics'][key][:4]; t = s.j['pics'][key]
            return (t[6] if len(t) > 6 else 0, x, y, w, h)
        if s.kind == 'packs':
            p = next(p for p in s.j['packs'] if p['name'] == key[0]); return (p['sheet'], *p['frames'][key[1]][:4])
        return tuple(s.j['frames'][s.map[key]][:5])

    def pic(s, key):
        i, x, y, w, h = s.rect(key); return s.sheet(i)[y:y + h, x:x + w]


def solid(path):
    """folk.solid: {who: (frames, lists, sheet in colours)}"""
    b = open(f'{A}/{path}', 'rb').read(); z, n = struct.unpack('<II', b[4:12]); H = json.loads(gzip.decompress(b[12:12 + z])); o = 12 + z; out = {}
    for who, p in H['people'].items():
        at = p['at']; im = np.asarray(Image.open(io.BytesIO(b[o + at[0]:o + at[0] + at[1]])).convert('RGB'))[..., 0]
        pal = np.array(p['pal'][-1], dtype=np.uint8); pal = np.vstack([pal, np.zeros((256 - len(pal), 4), np.uint8)])
        out[who] = (p['frames'], p['lists'], pal[im])
    return out
