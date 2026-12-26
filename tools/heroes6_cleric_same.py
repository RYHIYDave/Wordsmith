"""THE CLERIC'S BAKE, OLD BESIDE NEW: which of her moves changed, dot by dot, in all her own colours.   python3 tools/heroes6_cleric_same.py <old heroes dir> <new heroes dir> [weapon ...]
Each picture of each list from each side is taken out of its sheet, laid by her foot and compared; says for each list how many pictures differ, by how many dots and how much."""
import json, sys
import numpy as np
from PIL import Image
from concurrent.futures import ProcessPoolExecutor

def load(d, g):
    j = json.load(open(f'{d}/{g}.json')); ink = np.array(Image.open(f'{d}/{g}-inks.png').convert('RGBA')).reshape(-1, 4)[:256].astype(np.int16) if 'inks' not in j else np.array([[int(c[i:i + 2], 16) for i in (1, 3, 5)] + [int(c[7:9], 16) if len(c) > 7 else 255] for c in j['inks']], np.int16)
    ink[0] = 0
    sheets = {}
    def pic(file, fr):
        if file not in sheets: sheets[file] = np.array(Image.open(f'{d}/{file}'))
        x, y, w, h = fr[:4]; p = j['parts'][fr[4]]
        return ink[sheets[file][y:y + h, x:x + w]], round(p['ax'] * 2), round(p['ay'] * 2)
    out, names = {}, {v: k for k, v in j['names'].items()} if not isinstance(next(iter(j['names'].values())), str) else j['names']
    for ki, k in enumerate(j['keys']):
        a = k['at']
        for i in range(0, len(a), 4): out[(ki, a[i], names[a[i + 1]], a[i + 2])] = ('held', a[i + 3])
    for pi, pk in enumerate(j['packs']):
        a = pk['at']
        for i in range(0, len(a), 5): out[(a[i], a[i + 1], names[a[i + 2]], a[i + 3])] = (pi, a[i + 4])
    def get(key):
        w, n = out[key]
        if w == 'held': f = j['frames'][n]; return pic(j['sheets'][f[0]], f[1:])
        pk = j['packs'][w]; return pic(pk['sheet'], pk['frames'][n])
    return j, out, get

def lay(p, s=400):
    a, ax, ay = p; o = np.zeros((s, s * 2, 4), np.int16); y, x = 260 - ay, 400 - ax; o[y:y + a.shape[0], x:x + a.shape[1]] = a; return o

def one(q):
    od, nd, g = q; J, A, ga = load(od, g); K, B, gb = load(nd, g); by, lines = {}, []
    for k in sorted(set(A) | set(B)):
        r = by.setdefault(k[2], [0, 0, 0, 0, 0])
        r[0] += 1
        if k not in A or k not in B: r[4] += 1; continue
        d = np.abs(lay(ga(k)) - lay(gb(k))).max(2); n = int((d > 0).sum())
        if n: r[1] += 1; r[2] = max(r[2], n); r[3] = max(r[3], int(d.max()))
    for n, r in by.items(): lines.append(f'  {n}: {r[0]} pictures, {r[1]} differ' + (f' (most dots {r[2]}, by at most {r[3]} of 255)' if r[1] else '') + (f', {r[4]} only in one of the two' if r[4] else ''))
    return g + '\n' + '\n'.join(lines)

if __name__ == '__main__':
    od, nd = sys.argv[1:3]; W = sys.argv[3:] or ['plain', 'star', 'flanges', 'bones']
    with ProcessPoolExecutor(4) as ex:
        for t in ex.map(one, [(od, nd, 'cleric_anew' if w == 'plain' else f'cleric_anew-{w}') for w in W]): print(t)
