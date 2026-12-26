"""THE RANGER'S BERET, AND NOTHING ELSE: a whole new bake of him (tools/ranger_anew_bake.sh, tools/ranger_moves_bake.sh, painted into <new dir>) laid over the sheets as they are, dot by dot, only where
the new picture shows felt of the cap (FELT in src/art/ranger_anew.ts) and the old one did not have that same tone. Sheets, lists and every other dot stay: it counts them.
   python3 tools/ranger_beret_only.py <new dir> [try]        (try: count, write nothing)"""
import glob, json, os, sys, numpy as np
from multiprocessing import Pool
from PIL import Image
D, N, TRY = 'godot/assets/heroes/', sys.argv[1] + '/', len(sys.argv) > 2
FELT = [tuple(int(c[i:i + 2], 16) for i in (0, 2, 4)) for c in ('131340', '152f60', '0f5078', '127c90', '26a6a6', '5cd0bc', 'c4f2d4')]
code = lambda r, g, b: (r << 16) | (g << 8) | b
F = np.array([code(*c) for c in FELT])
def load(d, g):
    j = json.load(open(d + g + '.json')); sheets = {}
    def sheet(n):
        if n not in sheets:
            im = Image.open(d + n); a = np.array(im.convert('RGBA')).astype(np.int64)
            sheets[n] = [np.where(a[..., 3] > 0, (a[..., 3] << 24) | (a[..., 0] << 16) | (a[..., 1] << 8) | a[..., 2], 0), im]
        return sheets[n]
    at = {}
    for k, key in enumerate(j['keys']):
        a = key['at']
        for i in range(0, len(a), 4): at[(k, *a[i:i + 3])] = (j['sheets'][j['frames'][a[i + 3]][0]], *j['frames'][a[i + 3]][1:])
    for p in j.get('packs') or []:
        a = p['at']
        for i in range(0, len(a), 5): at[tuple(a[i:i + 4])] = (p['sheet'], *p['frames'][a[i + 4]])
    return j, sheet, at
def one(g):
    o, os_, oa = load(D, g); n, ns, na = load(N, g)
    if oa.keys() != na.keys(): return f'{g}: NOT THE SAME PLACES'
    by = {}
    for pl, f in oa.items(): by.setdefault(f, []).append(pl)
    dots = kept = other = beyond = split = drift = 0; new = {}
    for f, pls in by.items():
        s, x, y, w, h, pt = f; O = os_(s)[0][y:y + h, x:x + w]; P = o['parts'][pt]; res = None
        for pl in pls[:1] if len({na[p] for p in pls}) == 1 else pls:
            s2, x2, y2, w2, h2, p2 = na[pl]; Q = n['parts'][p2]; B = ns(s2)[0][y2:y2 + h2, x2:x2 + w2]
            dx, dy = round((P['ax'] - Q['ax']) * 2), round((P['ay'] - Q['ay']) * 2); C = np.zeros_like(O)
            X0, Y0, X1, Y1 = max(0, dx), max(0, dy), min(w, dx + w2), min(h, dy + h2)
            if X1 > X0 and Y1 > Y0: C[Y0:Y1, X0:X1] = B[Y0 - dy:Y1 - dy, X0 - dx:X1 - dx]
            beyond += int((B != 0).sum() - (C != 0).sum())
            if res is not None and (res != C).any(): split += 1
            res = C if res is None else res
        opaque = lambda a: a >> 24 == 255; felt = lambda a: opaque(a) & np.isin(a & 0xffffff, F)
        # (felt now; or, in a bow's own layer, felt as it was, where the new layer holds nothing)
        d = (O != res); m = d & (felt(res) | (felt(O) & (res == 0))); dots += int(m.sum()); other += int((d & ~m).sum()); kept += int((O != 0).sum())
        if m.any(): new.setdefault(s, []).append((x, y, m, res))
    size = 0
    for s, l in new.items():
        A, im = os_(s); im = im.copy()
        if im.mode != 'P': return f'{g}: {s} is {im.mode}'
        pal = np.array(im.getpalette('RGBA')).reshape(-1, 4).astype(np.int64); used = len(pal); L = list(np.where(pal[:, 3] > 0, (pal[:, 3] << 24) | (pal[:, 0] << 16) | (pal[:, 1] << 8) | pal[:, 2], 0)); I = np.array(im)
        for x, y, m, r in l:
            for c in np.unique(r[m]):
                if c not in L:
                    if len(L) >= 256:
                        q = np.array(L); e = sum((((q >> k) & 255) - ((int(c) >> k) & 255)) ** 2 for k in (0, 8, 16, 24)); k = int(e.argmin()); drift += int((r[m] == c).sum()); I[y:y + m.shape[0], x:x + m.shape[1]][m & (r == c)] = k; continue
                    L.append(int(c))
                I[y:y + m.shape[0], x:x + m.shape[1]][m & (r == c)] = L.index(c)
        if TRY: continue
        out = Image.fromarray(I.astype(np.uint8), 'P'); out.putpalette(bytes(b for c in L for b in ((int(c) >> 16) & 255, (int(c) >> 8) & 255, int(c) & 255)), 'RGB')
        out.save(D + s, optimize=True, transparency=bytes((int(c) >> 24) & 255 for c in L)); size += os.path.getsize(D + s)
        # (read back: what is not the beret is as it was)
        back = np.array(Image.open(D + s).convert('RGBA')).astype(np.int64); back = np.where(back[..., 3] > 0, (back[..., 3] << 24) | (back[..., 0] << 16) | (back[..., 1] << 8) | back[..., 2], 0); mask = np.zeros(A.shape, bool)
        for x, y, m, r in l: mask[y:y + m.shape[0], x:x + m.shape[1]] |= m
        if (back != A)[~mask].any(): return f'{g}: {s} CHANGED ELSEWHERE'
    return f'{g}: {len(by)} pictures; {dots} dots of the beret laid anew, {kept - dots} others as they were ({other} would have differed by the new bake\'s own choice of rare colours: left as they are); {split} pictures shared by two poses that now differ; {beyond} dots outside the old layer; {drift} not in the sheet\'s colours'
if __name__ == '__main__':
    gs = sorted(os.path.basename(f)[:-5] for f in glob.glob(N + 'ranger_*.json'))
    with Pool(3) as p:
        for r in p.imap_unordered(one, gs): print(r, flush=True)
