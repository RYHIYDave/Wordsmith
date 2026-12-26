# THE SALVO, BAKED, step two: laid on sheets the game reads, one byte a dot on disk.
#   python3 tools/tinkerer_salvo_pack.py <raw dir> her|things
# her: godot/assets/heroes/tinkerer_salvo.json and a pack a side (her without a wrench), tinkerer_salvo-<wrench> the wrench alone over her, as tinkerer_moves is (tools/tinkerer_moves_pack.py).
# things: godot/assets/heroes/tinkerer_dragons.json, -0.png ...: the fan's burrows, the dragons in the air, their shades, their pieces, and all that burns (tools/tinkerer_salvo_fx.py):
#   at: name -> [sheet, x, y, w, h, and the point it is told from]; marks: a dragon's pipe, the way out of it, its jaws; feet: where each burrow stands from the fan's middle, and how far away from us it is
import glob, hashlib, json, os, sys
import numpy as np
from PIL import Image
RAW, WHAT = sys.argv[1:3]; OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'godot/assets/heroes')
RIM = (0x22, 0xd0, 0xe0, 110)
def png(path, a):
    f = np.where(a[..., 3:] > 0, a, 0).reshape(-1, 4).copy(); k = f.view(np.uint32).ravel(); c, inv = np.unique(k, return_inverse=True)
    if len(c) > 256: Image.fromarray(a, 'RGBA').save(path, optimize=True); return len(c)
    p = c.view(np.uint8).reshape(-1, 4); im = Image.fromarray(inv.reshape(a.shape[:2]).astype(np.uint8), 'P'); im.putpalette(p[:, :3].tobytes()); im.save(path, optimize=True, transparency=bytes(p[:, 3].tolist())); return len(c)
def lay(its, w, most, gap=0):
    order = sorted(range(len(its)), key=lambda i: (-(its[i].shape[0] >> 2), i)); x = y = gap; row = 0; at = {}; n = 0; hs = []
    for i in order:
        h, b = its[i].shape[:2]
        if x + b + gap > w: x = gap; y += row + gap; row = 0
        if y + h + gap > most: hs.append(y); n += 1; x = y = gap; row = 0
        at[i] = (n, x, y, b, h); x += b + gap; row = max(row, h)
    hs.append(y + row + gap); out = [np.zeros(((h + 3) & ~3, w, 4), np.uint8) for h in hs]
    for i, (n, x, y, b, h) in at.items(): out[n][y:y + h, x:x + b] = its[i]
    return out, at
def her():
    sides = [json.load(open(f'{RAW}/{v}.json')) for v in range(8)]; W, H, AX, AY = (sides[0][k] for k in ('w', 'h', 'ax', 'ay')); raw = [np.memmap(f'{RAW}/{v}.bin', np.uint8, 'r').reshape(-1, H, W, 4) for v in range(8)]
    LISTS = list(dict.fromkeys(t['list'] for t in sides[0]['told'])); num = lambda n: len([1 for t in sides[0]['told'] if t['list'] == n]); told = 0
    for f in os.listdir(OUT):
        if f.startswith('tinkerer_salvo') and f.endswith(('.png', '.json')): os.remove(f'{OUT}/{f}')
    def trim(a):
        ys, xs = np.nonzero(a[..., 3])
        if not len(ys): return np.zeros((2, 2, 4), np.uint8), AX, AY
        x0, x1, y0, y1 = xs.min() & ~1, (xs.max() + 2) & ~1, ys.min() & ~1, (ys.max() + 2) & ~1; return np.asarray(a[y0:y1, x0:x1]).copy(), int(x0), int(y0)
    def group(name, pic, aura):
        parts, pat, packs, size = [], {}, [], 0
        for v in range(8):
            its, info, at, seen = [], [], [], {}
            for t in sides[v]['told']:
                a, x0, y0 = trim(pic(v, t)); q = {'w': a.shape[1] / 2, 'h': a.shape[0] / 2, 'ax': (AX - x0) / 2, 'ay': (AY - y0) / 2, 'density': 2}
                if aura: q['aura'] = {'x': (AX - 4 - x0) / 2, 'y': (AY - 30 - y0) / 2, 'r': 23, 'color': '#28dcf0', 'a': 0.2}
                k = json.dumps(q)
                if k not in pat: pat[k] = len(parts); parts.append(q)
                key = hashlib.md5(a.tobytes() + bytes([pat[k] & 255, pat[k] >> 8])).digest()
                if key not in seen: seen[key] = len(its); its.append(a); info.append(pat[k])
                at += [0, v, LISTS.index(t['list']), t['i'], seen[key]]
            out, wh = lay(its, 512, 4096); assert len(out) == 1; f = f'{name}-big-{v}.png'; png(f'{OUT}/{f}', out[0]); size = max(size, out[0].shape[0] * 512); packs.append({'name': f'big-{v}', 'sheet': f, 'frames': [[*wh[i][1:], info[i]] for i in range(len(its))], 'at': at})
        d = {'mark': 'moves', 'group': name, 'names': {n: i for i, n in enumerate(LISTS)}, 'sheets': [], 'frames': [], 'parts': parts, 'packs': packs, 'keys': [{'cls': 'tinkerer', 'place': 'dungeon', 'vet': False, 'lens': [[num(n) for n in LISTS]] * 8, 'at': []}]}
        if aura:
            d['fps'] = {n: 15 if n == 'sv_aim' else 30 for n in LISTS}; d['points'] = {k: {n: [[t[k] for t in sides[v]['told'] if t['list'] == n] for v in range(8)] for n in LISTS} for k in ('lamp', 'hub', 'hubx')}; d['ways'] = sides[0]['ways']; d['strides'] = sides[0]['strides']; d['round'] = sides[0]['round']
        json.dump(d, open(f'{OUT}/{name}.json', 'w'), separators=(',', ':')); print(name, sum(len(p['frames']) for p in packs), 'pictures, a side at most', size // 1024, 'kB held')
    group('tinkerer_salvo', lambda v, t: raw[v][t['pics'][0]], True)
    for k, skin in enumerate(sides[0]['skins'][1:], 1):
        def layer(v, t):
            b, f = raw[v][t['pics'][0]], raw[v][t['pics'][k]]; return np.where((b != f).any(-1)[..., None], f, 0)
        group(f'tinkerer_salvo-{skin}', layer, False)
def ringed(a, col):
    """One dot of `col` round a picture."""
    b = np.zeros((a.shape[0] + 2, a.shape[1] + 2, 4), np.uint8); b[1:-1, 1:-1] = a; on = b[..., 3] > 0; r = np.zeros_like(on)
    for dy, dx in ((0, 1), (1, 0), (0, -1), (-1, 0)): r |= np.roll(np.roll(on, dy, 0), dx, 1)
    b[r & ~on] = col; return b
def bordered(a):
    # (no line of ink round it, the owner's word of 26 December: its own stuff goes one dot on, to where the line ended)
    b = np.zeros((a.shape[0] + 2, a.shape[1] + 2, 4), np.uint8); b[1:-1, 1:-1] = a; on = b[..., 3] > 0; out = b.copy()
    for dy, dx in ((-1, 0), (0, -1), (0, 1), (1, 0)):
        q = np.roll(b, (dy, dx), (0, 1)); m = ~on & (q[..., 3] > 0) & (out[..., 3] == 0); out[m] = q[m]
    return out
def things():
    its, at, key, marks = [], {}, {}, {}
    def add(name, a, ax, ay):
        k = hashlib.md5(a.tobytes() + repr(a.shape).encode()).digest()
        if k not in key: key[k] = len(its); its.append(a)
        at[name] = (key[k], ax, ay)
    feet, basis = {}, {}
    for f in sorted(glob.glob(f'{RAW}/things_*.json')):
        d = json.load(open(f)); S = d['s']; r = np.memmap(f[:-4] + 'bin', np.uint8, 'r').reshape(-1, S, S, 4); feet.update(d['feet']); basis.update(d['basis'])
        for n, q in d['pics'].items():
            a = np.asarray(r[q['at']]); ys, xs = np.nonzero(a[..., 3])
            if not len(ys): continue
            y0, x0 = ys.min(), xs.min(); a = a[y0:ys.max() + 1, x0:xs.max() + 1].copy(); ax, ay = S // 2 - x0, S // 2 - y0
            if n.startswith('shade'): a = np.where(a[..., 3:] > 0, np.array([10, 8, 24, 255], np.uint8), 0).astype(np.uint8)
            elif n.startswith('bit'): a = bordered(a); ax += 1; ay += 1
            elif n[:2] in ('d:', 's:'): a = bordered(a); a = ringed(a, RIM); ax += 2; ay += 2
            else: a = bordered(a); ax += 1; ay += 1
            add(n, a, int(ax), int(ay))
            if 'tail' in q: marks[n] = q['tail'] + q['way'] + q['mouth']
    for f in sorted(glob.glob(f'{RAW}/fx*.npz')):
        z = np.load(f)
        for n in z.files:
            if not n.endswith('|at'): add(n, z[n], int(z[n + '|at'][0]), int(z[n + '|at'][1]))
    groups = {}
    for n, (i, ax, ay) in at.items(): groups.setdefault('blast' if n.startswith(('blast', 'pop')) else 'air' if n[:2] in ('d:', 's:') else 'rack' if n.startswith(('b:', 'wheel:')) else 'rest', []).append(n)
    for f in os.listdir(OUT):
        if f.startswith('tinkerer_dragons') and f.endswith(('.png', '.json')): os.remove(f'{OUT}/{f}')
    told, n0, held = {}, 0, 0
    for g, ns in sorted(groups.items()):
        ids = sorted({at[n][0] for n in ns}); out, wh = lay([its[i] for i in ids], 2048 if g == 'rack' else 1024, 2048, 2); back = {i: j for j, i in enumerate(ids)}
        for j, o in enumerate(out): c = png(f'{OUT}/tinkerer_dragons-{n0 + j}.png', o); held += o.shape[0] * o.shape[1]; print(g, o.shape, c, 'colours', os.path.getsize(f'{OUT}/tinkerer_dragons-{n0 + j}.png') // 1024, 'kB')
        for n in ns: q = wh[back[at[n][0]]]; told[n] = [q[0] + n0, *q[1:], at[n][1], at[n][2]]
        n0 += len(out)
    json.dump({'sheets': n0, 'at': told, 'marks': marks, 'feet': feet, 'basis': basis}, open(f'{OUT}/tinkerer_dragons.json', 'w'), separators=(',', ':')); print(len(told), 'names', len(its), 'pictures,', round(held / 1e6, 1), 'million dots')
(her if WHAT == 'her' else things)()
