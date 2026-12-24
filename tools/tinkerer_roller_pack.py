# THE ROLLER AND THE TURRETS, BAKED, step two: laid on sheets, one byte a dot on disk.   python3 tools/tinkerer_roller_pack.py <raw dir>   -> godot/assets/heroes_anew/tinkerer_roller*.png, .json
#   pics: "<side>:<list>:<i>" his, "<kind>:<side>:<list>:<i>" a turret's -> [x, y, w, h, ax, ay, sheet]; marks: where a turret's shot leaves it and its horns' tips, dots from its foot
import glob, hashlib, json, os, sys
import numpy as np
from PIL import Image
RAW = sys.argv[1]; OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'godot/assets/heroes_anew'); L = json.load(open(f'{RAW}/lists.json')); FX, FY = L['foot']; MOST = 2048
its, pics = {}, {}
for p in sorted(glob.glob(f'{RAW}/*~*.png')):
    a = np.asarray(Image.open(p).convert('RGBA')); ys, xs = np.nonzero(a[..., 3]); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1; q = np.where(a[..., 3:] > 0, a, 0)[y0:y1, x0:x1]; k = hashlib.md5(q.tobytes() + bytes(q.shape)).digest(); its.setdefault(k, q); pics[os.path.basename(p)[:-4].replace('~', ':')] = (k, int(FX - x0), int(FY - y0))
for part, own in (('', lambda n: n.count(':') == 2), ('_turrets', lambda n: n.count(':') == 3)):
    mine = {n: v for n, v in pics.items() if own(n)}; keys = sorted({v[0] for v in mine.values()}, key=lambda k: (-its[k].shape[0], -its[k].shape[1], k)); W = MOST if not part else 1024; x = y = row = n = 0; at, hs = {}, []
    for k in keys:
        h, w = its[k].shape[:2]
        if x + w + 1 > W: x, y, row = 0, y + row + 1, 0
        if y + h > MOST: hs.append(y); n += 1; x = y = row = 0
        at[k] = (x, y, w, h, n); x += w + 1; row = max(row, h)
    hs.append(y + row); col, inv = np.unique(np.concatenate([its[k].reshape(-1, 4) for k in keys]), axis=0, return_inverse=True); assert len(col) <= 256, len(col); print(part or 'his', len(mine), 'pictures', len(keys), 'of their own', len(col), 'colours', [(W, h) for h in hs])
    if tuple(col[0]) != (0, 0, 0, 0): col = np.vstack([np.zeros((1, 4), np.uint8), col])
    code = {tuple(c): i for i, c in enumerate(col.tolist())}; out = [np.zeros((h, W), np.uint8) for h in hs]; pal32 = {int.from_bytes(bytes(c), 'little'): i for c, i in code.items()}
    for k in keys:
        X, Y, w, h, s = at[k]; v = its[k].copy().reshape(-1, 4).view(np.uint32).ravel(); u, iv = np.unique(v, return_inverse=True); out[s][Y:Y + h, X:X + w] = np.array([pal32[int(c)] for c in u], np.uint8)[iv].reshape(h, w)
    for i, o in enumerate(out): im = Image.fromarray(o, 'P'); im.putpalette(col[:, :3].astype(np.uint8).tobytes()); im.save(f'{OUT}/tinkerer_roller{part}-{i}.png', optimize=True, transparency=bytes(col[:, 3].astype(np.uint8).tolist()))
    d = {'pics': {m: [*at[v[0]][:4], v[1], v[2], at[v[0]][4]] for m, v in mine.items()}, 'sheets': len(out)}
    if part: marks = {}; [marks.update(json.load(open(p))) for p in glob.glob(f'{RAW}/told_*.json')]; d['marks'] = marks; d['lists'], d['fps'] = L['T_LISTS'], L['T_FPS']
    else: d['lists'], d['fps'], d['hits'] = L['LISTS'], L['FPS'], L['HITS']
    json.dump(d, open(f'{OUT}/tinkerer_roller{part}.json', 'w'), separators=(',', ':')); print('  memory, one byte a dot: %.1f MB; on disk %d kB' % (sum(W * h for h in hs) / 1e6, sum(os.path.getsize(f'{OUT}/tinkerer_roller{part}-{i}.png') for i in range(len(out))) // 1000))
