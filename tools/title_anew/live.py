"""PICTURE 1 COMES ALIVE: what moves in it is made picture by picture out of the same solid things as the still, and packed. live.py [samples] [which, "he far ..."; all]
Every moving thing begins, at 0 of its round, exactly as it stands in the still. Out: godot/assets/title_anew/live.bin (what moves), 1_plate.png and 1_plate_tall.png (the
still without it, its place in the wheel left open). Work is kept in $TITLE_TMP; what is there already is not made again unless it is asked for by name.
  A FILM in live.bin: a box of the picture, so many pictures a second, each dot a number into 255 inks (0: nothing there). Eight pictures lie packed together (zstd),
  so that what stays the same from one to the next costs nothing. Told in the head (json): for each film x y w h n fps, where its packets begin, where its inks are."""
import os, sys, json, struct, subprocess
import numpy as np, zstandard
from PIL import Image
import over1 as O
from over1 import rgb, take, PX, PY, SHIFT
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '../../godot/assets/title_anew'); T = os.environ.get('TITLE_TMP') or '/tmp/title_live'; L = T + '/live'; os.makedirs(L, exist_ok=True)
NS = int(sys.argv[1]) if len(sys.argv) > 1 else 4; ASK = sys.argv[2].split() if len(sys.argv) > 2 else []
W, H = 768, 512; yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); px, py = xx - PX - SHIFT, yy - PY
def build():
    for p in ('pic1', 'pic1a'): subprocess.run(['g++', '-std=c++20', '-O2', '-march=native', '-ffast-math', '-fopenmp', '-I' + HERE, f'{HERE}/{p}.cpp', '-o', f'{L}/{p}'], check=True)
def shoot(prog, name, box, lines, *told):
    """Pictures of one part, one to each line; box in the whole picture's dots."""
    mark = f'{L}/{name}.done'; key = f'{NS} {box} {len(lines)} {told}'
    if not os.path.exists(mark) or open(mark).read() != key or name.split('.')[0] in ASK or 'all' in ASK:
        with open(f'{L}/{name}.txt', 'w') as f: f.write('\n'.join(lines) + '\n')
        x, y, w, h = box; subprocess.run([f'{L}/{prog}', str(NS), f'{L}/{name}', f'{x - PX},{y - PY},{w},{h}', f'list={L}/{name}.txt', *told], check=True, stderr=subprocess.DEVNULL); open(mark, 'w').write(key)
    return [take(f'{L}/{name}_{i:03d}.raw') for i in range(len(lines))]
def solid(r): return np.dstack([r['rgba'][..., :3], (r['rgba'][..., 3] > 0) * 255]).astype(np.uint8)
def calm(F, m, round_=True):
    """A dot that turns to another colour and back within less than m pictures keeps the one it had: nothing glitters that only moves."""
    F = np.asarray(F).copy(); n = len(F); k = (F[..., 0].astype(np.int64) << 24) + (F[..., 1].astype(np.int64) << 16) + (F[..., 2].astype(np.int64) << 8) + F[..., 3]
    for l in range(1, m):
        for i in range(0 if round_ else 1, n if round_ else n - l):
            a, b = (i - 1) % n, (i + l) % n; w = (k[a] == k[b]) & (k[i] != k[a])
            if w.any():
                for j in range(l): k[(i + j) % n][w] = k[a][w]; F[(i + j) % n][w] = F[a][w]
    return F
def inks(F, most=255):
    """Numbers and inks: at most 255 colours, the like of each other put together, the more often seen the truer."""
    s = F.reshape(-1, 4).copy(); s[s[:, 3] == 0] = 0; u, inv, c = np.unique(s.view(np.uint32).ravel(), return_inverse=True, return_counts=True); col = u.view(np.uint8).reshape(-1, 4).astype(np.float32); on = col[:, 3] > 0; far = 0.
    lab = np.zeros(len(u), np.int64); pal = np.zeros((256, 4), np.uint8); at = 1
    for al in sorted(set(col[on, 3])):  # (what is half see-through is kept apart from what is solid)
        g = np.nonzero(on & (col[:, 3] == al))[0]; room = max(1, int(round((most - len(set(col[on, 3])) + 1) * len(g) / on.sum()))) if len(set(col[on, 3])) > 1 else most; room = min(room, most - at + 1, len(g))
        if len(g) <= room: cen = col[g, :3].copy(); own = np.arange(len(g))
        else:
            w = c[g].astype(np.float32) ** .6; pts = col[g, :3]; cen = pts[[int(w.argmax())]]; d = ((pts - cen[0]) ** 2).sum(1)
            while len(cen) < room: i = int((d * w ** .5).argmax()); cen = np.vstack([cen, pts[i]]); d = np.minimum(d, ((pts - pts[i]) ** 2).sum(1))
            for _ in range(12):
                own = ((pts[:, None] - cen[None]) ** 2).sum(-1).argmin(1)
                for j in range(len(cen)):
                    q = own == j
                    if q.any(): cen[j] = (pts[q] * w[q, None]).sum(0) / w[q].sum()
            own = ((pts[:, None] - cen[None]) ** 2).sum(-1).argmin(1); far = max(far, float(np.sqrt(((pts - cen[own]) ** 2).sum(1)).max()))
        pal[at:at + len(cen), :3] = np.clip(cen + .5, 0, 255); pal[at:at + len(cen), 3] = al; lab[g] = own + at; at += len(cen)
    return lab[inv].reshape(F.shape[:-1]).astype(np.uint8), pal, len(u) - 1, far
FILMS = {}; DATA = [b'']; ORDER = []
def film(name, F, x, y, fps, pack=8, m=1, round_=True, **more):
    """One film into the pack: cut to what is ever seen of it."""
    F = calm(F, m, round_) if m > 1 else np.asarray(F); on = F[..., 3].max(0) > 0; ys, xs = np.nonzero(on); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1; F = F[:, y0:y1, x0:x1]; I, pal, cols, far = inks(F); c = zstandard.ZstdCompressor(level=19, write_content_size=True); at, ln = [], []
    for i in range(0, len(I), pack): b = c.compress(I[i:i + pack].tobytes()); at.append(sum(map(len, DATA))); ln.append(len(b)); DATA.append(b)
    pa = sum(map(len, DATA)); DATA.append(pal.tobytes()); FILMS[name] = dict(x=int(x + x0), y=int(y + y0), w=int(x1 - x0), h=int(y1 - y0), n=len(I), fps=fps, pack=pack, at=at, len=ln, pal=pa, **more)
    print(f'{name:10s} {len(I):4d} pictures of {x1 - x0} x {y1 - y0}, {fps} a second, {cols} colours (furthest put together {far:.0f}), {I.size / 1024:.0f} KB plain, {sum(ln) / 1024:.0f} KB packed', flush=True); return F, x + x0, y + y0
def r(name, n): return [f'{name}={k / n:.6f}' for k in range(n)]
def bbox(m, g=0): ys, xs = np.nonzero(m); return max(0, xs.min() - g), max(0, ys.min() - g), min(W, xs.max() + 1 + g) - max(0, xs.min() - g), min(H, ys.max() + 1 + g) - max(0, ys.min() - g)
# ---------------------------------------------------------------------------------------------------------------------------------------------------------------
MAN = 'legs,skirt,upper,scarf'; build(); FULL = (0, 0, W, H)
# --- THE PLATES: the still without what moves; its place in the wheel open ---
PLATE = {}
for form in ('', 'tall'):
    r0 = shoot('pic1', 'plate' + form, FULL, [''], f'without=name,{MAN},fire1,fire2', 'lit=1', *([form] if form else []))[0]; P = O.Page(f'{L}/plate{form}_000.raw'); P.ox += SHIFT; O.lying(P); O.tidy(P.im, (py > 226) & (r0['who'] == 0)); hole = r0['who'] == 9
    im = np.dstack([np.clip(P.im + .5, 0, 255).astype(np.uint8), np.where(hole, 0, 255).astype(np.uint8)]); im[hole] = 0; Image.fromarray(im).save(f'{OUT}/1_plate{"_tall" if form else ""}.png', optimize=True); PLATE[form] = dict(im=im, z=r0['z'], who=r0['who'])
hole = PLATE['']['who'] == 9; pz = PLATE['']['z']; HB = bbox(hole)
def cut(a, box): x, y, w, h = box; return a[y:y + h, x:x + w]
# --- IN THE WHEEL: what lies behind him (its air laid on, its far part marked, alpha 254, for the shafts), he, the trunk with his hand, the ferns before him ---
N = 9 * 20; R = shoot('pic1a', 'far', HB, r('air', N), 'only=far'); bx, by, bw, bh = HB; B = cut(O.backdrop(H, W, px, py), HB); F = []
for q in R: m = q['rgba'][..., 3] > 0; pl = B.copy(); pl[m] = q['rgba'][..., :3][m]; O.haze(pl, m, q['z']); F.append(np.dstack([np.clip(pl + .5, 0, 255).astype(np.uint8), np.where(m & (q['z'] <= 10), 255, 254).astype(np.uint8)]) * cut(hole, HB)[..., None])
film('far', F, bx, by, 20, m=5)
def him(q, line=True):
    """His dots: what of him lies far back is in the haze, and (alpha 254) in the shafts; one dot of shade round him on what lies behind."""
    s = solid(q); w = s[..., 3] > 0; c = s[..., :3].astype(np.float32); O.haze(c, w, q['z']); s[..., :3] = np.clip(c + .5, 0, 255); s[w & (q['z'] > 10), 3] = 254
    if line: n = np.roll(w, 1, 0) | np.roll(w, -1, 0) | np.roll(w, 1, 1) | np.roll(w, -1, 1); s[n & ~w] = (*rgb('10241e'), 96)
    return s
N = 108; HE = shoot('pic1a', 'he', HB, [f'br={k / N:.6f} air={k / N:.6f}' for k in range(N)], 'only=he'); TR = shoot('pic1a', 'trunk', HB, [''], 'only=trunk')[0]; tr = solid(TR) * cut(hole, HB)[..., None]; film('trunk', [tr], bx, by, 1)
behind = tr[..., 3] > 0; HEF = calm([him(q) * (cut(hole, HB) & ~behind)[..., None] for q in HE], 4); film('he', HEF, bx, by, 24)
EB = (PX + SHIFT + 426, PY + 38, 66, 42); LOOK = dict(mid='gx=-.030 gy=-.012', him='gx=-.060 gy=-.026', half='lid=.5', shut='lid=1.02'); E = []
for n, w in LOOK.items():
    e = calm([him(q, False) for q in shoot('pic1a', 'eyes.' + n, EB, [f'br={k / N:.6f} air={k / N:.6f} {w}' for k in range(N)], 'only=he')], 4); b_ = HEF[:, EB[1] - by:EB[1] - by + EB[3], EB[0] - bx:EB[0] - bx + EB[2]]; e[(e == b_).all(-1) | (b_[..., 3] < 250)] = 0; E.append(e)
film('eyes', np.concatenate(E), EB[0], EB[1], 24, pack=12, states={n: i * N for i, n in enumerate(LOOK)}, round=N)
def grip(t):
    """One finger after the other let go of the rim, and take hold of it anew a little further: up, over, down hard; a moment's more weight on it, that ebbs."""
    out = []
    for i in range(4):
        u = t - .26 * i; s = lambda a: a * a * (3 - 2 * a) if 0 < a < 1 else float(a >= 1); g = s(u / .24) * (1 - s((u - .30) / .13)); p_ = s((u - .36) / .08) * (1 - s((u - .52) / .55)); out.append(f'g{i}={g:.4f} p{i}={p_:.4f}')
    return ' '.join(out)
GB = (PX + SHIFT + 505, PY + 66, 52, 62); G = shoot('pic1a', 'hand', GB, [grip(k / 24) for k in range(44)], 'only=trunk'); whole = np.zeros((H, W, 4), np.uint8); whole[by:by + bh, bx:bx + bw] = tr; g0 = cut(whole, GB); G = np.array([solid(q) * cut(hole, GB)[..., None] for q in G]); same = (G == g0[None]).all(-1); wipe = (G[..., 3] == 0) & (g0[None][..., 3] > 0); print('   (of the trunk laid bare by a finger:', int(wipe.sum()), 'dots)'); G[same] = 0; film('hand', G, GB[0], GB[1], 24, round_=False, m=2)
NB = (bx, PY + 118, bw, by + bh - PY - 118); film('near', [solid(q) * cut(hole, NB)[..., None] for q in shoot('pic1a', 'near', NB, r('air', 180), 'only=near')], NB[0], NB[1], 20, m=3)
# --- THE WARRIOR, in four pieces: legs, strips, all above the belt, the ends of his scarf. The wheel's light on his edge; a friend's cyan line round each (half see-through: drawn under all of them; darker and stronger than the still's own, whose ground is darker right beside him) ---
RIM = np.array((25, 136, 148, 186), np.uint8); MB = (PX + SHIFT + 318, PY + 96, 158, 146); mz = cut(pz, MB); mh = cut(hole, MB); mx_, my_ = cut(px, MB), cut(py, MB)
def man(q, edge=True):
    s = solid(q); w = s[..., 3] > 0; im = s[..., :3].astype(np.float32)
    if edge: O.lit(im, w, mh & ~w, mx_, my_)
    out = np.dstack([np.clip(im + .5, 0, 255).astype(np.uint8), w * np.uint8(255)]); n = np.zeros_like(w); near = np.full(w.shape, 1e9, np.float32)
    for a, b in ((0, 1), (0, -1), (1, 0), (-1, 0)): k = np.roll(w, (a, b), (0, 1)); n |= k; near = np.where(k, np.minimum(near, np.roll(q['z'], (a, b), (0, 1))), near)
    m = n & ~w & (mz > near + .02) & ~((mx_ > 382) & (mx_ < 421) & (my_ > 134) & (my_ < 152)); out[m] = RIM; return out
ease = lambda t: t * t * t * (t * (t * 6 - 15) + 10); K = 28; B4 = 96
def breath(p): p %= 1.; s = lambda t: ease(min(1., max(0., t))); return s(p / .40) if p < .42 else 1 - s((p - .46) / .40)
UP = [(0, k) for k in range(B4)] + [(ease((k + 1) / (K + 1)), k) for k in range(K)] + [(1, k) for k in range(B4)] + [(1 - ease((k + 1) / (K + 1)), k) for k in range(K)]; look = [ease((k + 1) / 11) for k in range(11)]; UPL = [(l, b, 0.) for l, b in UP] + [(0, 0, u) for u in look] + [(1, 0, u) for u in look]
film('upper', [man(q) for q in shoot('pic1', 'upper', MB, [f'load={l:.5f} bre={breath(b / B4):.5f} up={u:.5f}' for l, b, u in UPL], 'only=upper')], MB[0], MB[1], 24, m=2, round_=False, ranges=dict(A=[0, B4], AB=[B4, K], B=[B4 + K, B4], BA=[2 * B4 + K, K], upA=[2 * B4 + 2 * K, 11], upB=[2 * B4 + 2 * K + 11, 11]), hip=[int(round(3.07 * l)) for l, b, u in UPL], neck=[[int(round(1.2 * l)), -int(round(.78 * breath(b / B4) - 1.2 * u))] for l, b, u in UPL])
film('legs', [man(q) for q in shoot('pic1', 'legs', MB, [f'load={l:.5f}' for l in [0.] + [ease((k + 1) / (K + 1)) for k in range(K)] + [1.]], 'only=legs')], MB[0], MB[1], 24, round_=False)
film('skirt', [man(q, False) for q in shoot('pic1', 'skirt', MB, r('skirt', 60), 'only=skirt')], MB[0], MB[1], 24, m=2); UZ = shoot('pic1', 'upper', MB, [f'load={l:.5f} bre={breath(b / B4):.5f} up={u:.5f}' for l, b, u in UPL], 'only=upper')[0]['z']
def ends(q): q['rgba'][q['z'] > UZ] = 0; q['z'][q['z'] > UZ] = 1e9; return q
film('scarf', [man(ends(q), False) for q in shoot('pic1', 'scarf', MB, r('scarf', 72), 'only=scarf')], MB[0], MB[1], 24, m=2)  # (what of it goes round behind his neck is not seen)
# --- THE FIRES, the burning stone (as it differs from the plate), the light of his sword on the flags ---
def seen(q, box): s = solid(q); s[q['z'] >= cut(pz, box)] = 0; return s
for n, box in (('fire1', (PX + SHIFT + 222, PY + 84, 70, 112)), ('fire2', (PX + SHIFT + 562, PY + 76, 76, 112))): F = [seen(q, box) for q in shoot('pic1', n, box, r('fire', 48), 'only=' + n)]; film(n, F, box[0], box[1], 24, high=[int((f[..., 3] > 0).sum()) for f in F])
def other(q, box, form=''): s = solid(q); s[(s == cut(PLATE[form]['im'], box)).all(-1) | (q['who'] == 9)] = 0; return s
SB = (PX + SHIFT + 270, PY - 4, 66, 72); F = np.array([other(q, SB) for q in shoot('pic1', 'sign', SB, [f'sign={k / 48:.6f}' for k in range(48)], 'only=hall,wheel,sign')]); on = (F[..., 3] > 0).any(0); film('sign', F * on[None, ..., None], SB[0], SB[1], 24)
XB = (PX + SHIFT + 300, PY + 222, 190, 66); film('glow', [other(shoot('pic1', 'glow', XB, [''], f'without=name,{MAN}', 'glow=1')[0], XB)], XB[0], XB[1], 1)
# --- A GAME IS BEGUN: the wheel goes on by one stone. It strains, tears loose, runs, falls into its place and gives once more; the place behind it grows bright ---
def go(t):
    """How far it is (in stones), t seconds after the tap."""
    if t < .125: return -.045 * ease(t / .125)
    if t < .75: u = (t - .125) / .625; return -.045 + 1.105 * (u ** 2.3 * (1 - .22 * u) / .78)
    u = t - .75; return 1 + .060 * np.exp(-u * 13) * np.cos(u * 34)
TURN = 23; WB = bbox(PLATE['']['who'] == 4, 6); WB = (WB[0], WB[1], WB[2], WB[3]); at = [(k + 1) / 24 for k in range(TURN)]
for form in ('',):
    pl = PLATE[form]; F = []
    for q in shoot('pic1', 'turn', WB, [f'turn={go(t):.5f} flare={1 + 2.6 * ease(min(1, max(0, (t - .30) / .62))):.4f}' for t in at], f'without=name,{MAN},fire1,fire2,sign'):
        s = solid(q); w0, w1 = cut(pl['who'], WB) == 4, q['who'] == 4; s[~(w0 | w1)] = 0; F.append(s)
    film('turn', F, WB[0], WB[1], 24, pack=4, round_=False, go=[round(float(go(t)), 4) for t in at])
# --- THE NAME: every letter with its chains somebody of its own, so that each can swing; how far a dot is from its rune's cut (0 in it, to 6; 7 further) for when that burns up ---
K2 = np.array([rgb(c) for c in ('06183a', '0a2c56', '0f4a74', '147098', '1c9cb8', '2cc8d8', '6ce8ec', 'b4f8f6', 'f4fffe')]); K2B = np.array([rgb(c) for c in ('0a3a5c', '0b5478', '0f7f9c', '1cacc0', '3cdce8', '5ce8ee', '8af4f4', 'c8fcfa', 'ffffff')])
for form in ('', 'tall'):
    q = shoot('pic1', 'name' + form, FULL, [''], 'letters=31', *([form] if form else []))[0]; q['who'] = np.where((q['who'] >= 31) & (q['who'] <= 39), q['who'] - 30, 0); s = solid(q); s[q['who'] == 0] = 0; idn = np.where(s[..., 3] > 0, q['who'], 0); w = idn > 0; z = np.where(w, q['z'], 1e9)
    run = w & ((s[..., None, :3].astype(int) == np.vstack([K2, K2B])[None, None]).all(-1).any(-1)); near = np.full((H, W), 7, np.uint8); f = run.copy(); near[f] = 0
    for d in range(1, 7): g = f.copy(); g[1:] |= f[:-1]; g[:-1] |= f[1:]; g[:, 1:] |= f[:, :-1]; g[:, :-1] |= f[:, 1:]; near[g & ~f] = d; f = g
    n = np.zeros_like(w); nz = np.full((H, W), 1e9, np.float32); ni = np.zeros((H, W), int)
    for a, b in ((0, 1), (0, -1), (1, 0), (-1, 0)): zz = np.roll(z, (a, b), (0, 1)); k = zz < nz; nz = np.where(k, zz, nz); ni = np.where(k, np.roll(idn, (a, b), (0, 1)), ni); n |= np.roll(w, (a, b), (0, 1))
    m = n & ~w & (PLATE[form]['z'] > nz + .02); s[m] = (10, 9, 27, 230); idn = np.where(m, ni, idn); x0, y0, w0, h0 = bbox(idn > 0); s, idn, near = (v[y0:y0 + h0, x0:x0 + w0] for v in (s, idn, near)); I, pal, cols, far = inks(s[None]); b = np.dstack([I[0], (idn * 16 + np.where(idn > 0, near, 0)).astype(np.uint8)]).tobytes(); c = zstandard.ZstdCompressor(level=19, write_content_size=True).compress(b)
    at_ = sum(map(len, DATA)); DATA.append(c); pa = sum(map(len, DATA)); DATA.append(pal.tobytes()); own = [bbox(idn == i) if (idn == i).any() else (0, 0, 0, 0) for i in range(1, 10)]; FILMS['name' + form] = dict(x=int(x0), y=int(y0), w=int(w0), h=int(h0), n=1, fps=1, pack=1, at=[at_], len=[len(c)], pal=pa, own=[[int(v) for v in o] for o in own]); print(f'name{form:6s} {w0} x {h0}, {cols} colours, {len(b) / 1024:.0f} KB plain, {len(c) / 1024:.0f} KB packed')
# --- THE CHALK, stroke by stroke ---
Q = O.tally(); col = {c: i for i, c in enumerate(O.CH)}; b = b''.join(struct.pack('<HHBB', x + PX + SHIFT, y + PY, i, col[c]) for i, q in enumerate(Q) for x, y, c in q); TALLY = dict(at=sum(map(len, DATA)), len=len(b), strokes=len(Q), inks=list(O.CH)); DATA.append(b); print(len(Q), 'strokes of chalk')
# --- HOW MUCH OF EACH PLACE'S LIGHT IS FIRE'S, how much the name's and the sword's, how much the wheel's: two dots by two three numbers ---
lit = np.fromfile(f'{L}/plate_000.lit', np.uint8).reshape(H, W, 3).astype(np.float32); lit = lit.reshape(H // 2, 2, W // 2, 2, 3).mean((1, 3)); b = np.clip(lit + .5, 0, 255).astype(np.uint8).tobytes(); c = zstandard.ZstdCompressor(level=19, write_content_size=True).compress(b); LIGHT = dict(at=sum(map(len, DATA)), len=len(c), w=W // 2, h=H // 2); DATA.append(c); print(f'the light: {len(c) / 1024:.0f} KB packed')
ys, xs = np.nonzero(hole); AIR = [[w_, round(t_, 4), round(float(x_), 2), round(float(y_), 2), round(l_, 3), round(an_, 3), round(fo_, 3), c_] for w_, t_, x_, y_, l_, an_, fo_, c_ in O.air()]
HEAD = json.dumps(dict(films=FILMS, tally=TALLY, light=LIGHT, hole=[int(v) for v in bbox(hole)], air=AIR, ways=O.WAYS, sizes=[[l0, l1] for n, w, wd, l0, l1 in O.STREAMS], leaves=O.LV), separators=(',', ':')).encode()
with open(f'{OUT}/live.bin', 'wb') as f: f.write(struct.pack('<4sI', b'LIVE', len(HEAD)) + HEAD + b''.join(DATA))
# --- THE STILL is their first picture, with the leaves that are in the air just then ---
import prove
for form in ('', 'tall'): P = O.Page(f'{L}/plate{form}_000.raw'); P.ox += SHIFT; P.im = prove.compose(tall=form == 'tall').astype(np.float32); O.flying(P); P.out().save(f'{OUT}/1_wheel{"_tall" if form else ""}.png', optimize=True)
print(f'live.bin {os.path.getsize(OUT + "/live.bin") / 1024:.0f} KB; the plates {sum(os.path.getsize(f"{OUT}/1_plate{t}.png") for t in ("", "_tall")) / 1024:.0f} KB')
