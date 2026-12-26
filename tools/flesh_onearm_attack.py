# The pictures an attack is judged by (docs/art/ATTACK_STANDARD.md 6), of the Fleshmancer's one arm, from the pictures the game shows (godot/assets/monsters/flesh_onearm*):
#   python3 tools/flesh_onearm_attack.py <move> <out dir> [<film of --what=force> <its log> <measure's gif>]
# strip_bare.png  every thirtieth of a second of it bare, in rows, twice its size, facing us turned right (his side `front`); the beats marked
# bare.gif        the bare move from all eight sides, the game's size
# full.gif        with everything on, on a hero who stands there, shot in the running game (tools/flesh_onearm_film.sh <dir> force force); beside_measure.gif: that beside its measure
import json, re, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw
D = 'godot/assets/monsters/'
move, out = sys.argv[1], sys.argv[2]; film, log, meas = (sys.argv[3:6] + [None] * 3)[:3]
F = json.load(open(D + 'flesh_onearm.json')); L = [q['name'] for q in json.load(open(D + 'flesh_onearm_lists.json'))['flesh_onearm']['lists']]; T = json.load(open(D + 'flesh_onearm_moves.json')); M = T['moves'][move]
INK = [np.array(Image.open(D + f'flesh_onearm_{n}.png').convert('RGBA'))[0] for n in ('ink', 'arm')]
AT = {(F['at'][k], F['at'][k + 1], F['at'][k + 2]): F['at'][k + 3] for k in range(0, len(F['at']), 4)}; SH = {}
WAYS = {0: (1, 0), 1: (0, -1), 2: (1, 1), 3: (0, 1), 4: (-1, 1), 5: (-1, 0), 6: (-1, -1), 7: (1, -1)}
def sheet(n):
    if n not in SH: SH[n] = np.array(Image.open(D + F['sheets'][n]).convert('L'))
    return SH[n]
def scr(x, y): return (x - y) * 32.0, (x + y) * 16.0
def picture(side, i, W, H, cx, cy, bg):
    """picture i from a side, his first floor point at (cx, cy)"""
    im = np.array(bg.convert('RGB')).astype(np.float32); w = np.array(WAYS[side], float); w /= np.hypot(*w); l = np.array([w[1], -w[0]]); r = M['root'][i]; p = w * r[0] + l * r[1]; X, Y = scr(*p); X += cx; Y += cy
    s = T['shade'][f'{side}:{move}']; q = s['at'][i]; a = (sheet(s['sheet'])[q[1]:q[1] + q[3], q[0]:q[0] + q[2]] >> q[6]) & 1; blend(im, a[..., None] * 0.54, np.zeros(3), X - q[4], Y - q[5])
    h = M['hand'][i]; far = (w * h[0] + l * h[1] - p).sum() < 0
    for part in ((1, 0) if far else (0, 1)):
        f = F['frames'][AT[(side, L.index(move + ('+' if part else '')), i)]]; P = F['parts'][f[5]]; n = sheet(f[0])[f[2]:f[2] + f[4], f[1]:f[1] + f[3]]; c = INK[part][n]; blend(im, c[..., 3:4] / 255.0, c[..., :3], X - P['ax'] * 2, Y - P['ay'] * 2)
    return Image.fromarray(im.clip(0, 255).astype(np.uint8))
def blend(im, a, c, x, y):
    x, y = int(round(x)), int(round(y)); H, W = im.shape[:2]; h, w = a.shape[:2]; x0, y0, x1, y1 = max(0, x), max(0, y), min(W, x + w), min(H, y + h)
    if x1 <= x0 or y1 <= y0: return
    a = a[y0 - y:y1 - y, x0 - x:x1 - x]; c = c if c.ndim == 1 else c[y0 - y:y1 - y, x0 - x:x1 - x]; im[y0:y1, x0:x1] = im[y0:y1, x0:x1] * (1 - a) + c * a
def floor(W, H, cx, cy):
    y, x = np.mgrid[0:H, 0:W]; a = (x - cx) / 32.0 + (y - cy) / 16.0; b = (y - cy) / 16.0 - (x - cx) / 32.0; g = 58 + 6 * ((np.floor(a) * 7 + np.floor(b) * 13) % 5 - 2) - 14 * ((np.mod(a, 1) < 0.05) | (np.mod(b, 1) < 0.05)); return Image.fromarray(np.stack([g * 0.98, g * 0.9, g * 1.25], -1).clip(0, 255).astype(np.uint8))
def at(t): return max(i for i, q in enumerate(M['times']) if q <= t + 5e-4)
K = T['moments'][move.upper()]; hit = K['hit']; n0 = round(hit * 30); times = [max(0.0, hit + (k - n0) / 30.0) for k in range(int((M['long'] - (hit - n0 / 30.0)) * 30) + 1)]
def gif(frames, f, ms=33): frames[0].save(f, save_all=True, append_images=frames[1:], duration=ms, loop=0, optimize=True, disposal=1)
def flat(ims, colours=96):
    """one list of colours for all of them"""
    k = Image.new('RGB', (ims[0].width, ims[0].height * min(6, len(ims)))); [k.paste(ims[int(j * (len(ims) - 1) / 5)] if len(ims) > 5 else ims[j], (0, j * ims[0].height)) for j in range(min(6, len(ims)))]; p = k.quantize(colours, dither=Image.Dither.NONE); return [im.quantize(palette=p, dither=Image.Dither.NONE) for im in ims]
# --- every thirtieth of a second, bare
W, H, cx, cy = (580, 520, 215, 340) if move == 'leap' else (340, 330, 120, 170); bg = floor(W, H, cx, cy); pick = [k for k, t in enumerate(times) if move == 'swing' or move == 'leap' and (0.55 < t < 1.3 or k % 4 == 0) or move != 'leap' and t < 1.75 or k % 6 == 0]; cols = 7 if move == 'leap' else 12; sc = 1
cells = []
for k in pick:
    im = picture(0, at(times[k]), W, H, cx, cy, bg); d = ImageDraw.Draw(im); say = 'CONTACT' if k == n0 else ('sets off' if abs(times[k] - K['goes']) < 0.017 else ''); d.text((5, 4), f'{k}  {times[k]:.2f} s  {say}', fill=(255, 220, 120) if say else (235, 235, 245)); d.rectangle([0, 0, W - 1, H - 1], outline=(255, 190, 90) if k == n0 else (30, 26, 40)); cells.append(im)
S = Image.new('RGB', (cols * W, -(-len(cells) // cols) * H)); [S.paste(c, ((j % cols) * W, (j // cols) * H)) for j, c in enumerate(cells)]; S.quantize(128, dither=Image.Dither.NONE).save(f'{out}/strip_bare.png', optimize=True); print('strip', S.size, len(cells))
# --- the bare move from all eight sides
W, H = (560, 560) if move == 'leap' else (400, 330); ims = []; order = [0, 2, 3, 4, 5, 6, 1, 7]; bgs = {}
for s in order:
    w = np.array(WAYS[s], float); w /= np.hypot(*w); e = scr(*(w * 1.7)); bgs[s] = (int(W / 2 - e[0] * (1.6 if move == 'leap' else 1)), int(H * (0.72 if move == 'leap' else 0.64) - e[1]))
for k in range(0, len(times), 2):
    im = Image.new('RGB', (4 * W, 2 * H))
    for j, s in enumerate(order): c = bgs[s]; im.paste(picture(s, at(times[k]), W, H, c[0], c[1], floor(W, H, *c)), ((j % 4) * W, (j // 4) * H))
    ims.append(im)
gif(flat(ims, 64), f'{out}/bare.gif', 67); print('bare', len(ims))
if film:
    a, b = [int(v) for v in re.search(rf'CUT {move} (-?\d+) (\d+)', open(log).read()).groups()]; a = max(0, a); w, h = 1266, 584
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', film, '-vf', f"select='between(n,{a},{b})'", '-vsync', '0', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout; A = np.frombuffer(raw, np.uint8).reshape(-1, h, w, 3)
    X, Y, W, H = (330, 0, 620, 470) if move == 'leap' else (380, 90, 500, 360); full = [Image.fromarray(q[Y:Y + H, X:X + W]) for q in A[::3]]; gif(flat(full, 72), f'{out}/full.gif', 100); print('full', len(full))
    if meas:
        g = Image.open(meas); R = []; t = 0
        while True:
            try: g.seek(len(R)); R.append((t, g.convert('RGB'))); t += g.info.get('duration', 30)
            except EOFError: break
        n = max(len(full), int(t / 100)); ims = []
        for k in range(n):
            im = Image.new('RGB', (W + 20 + R[0][1].width, H), (20, 18, 28)); im.paste(full[min(k, len(full) - 1)], (0, 0)); q = [r for r in R if r[0] <= (k * 100) % t][-1][1]; im.paste(q, (W + 20, (H - q.height) // 2)); ims.append(im)
        gif(flat(ims, 72), f'{out}/beside_measure.gif', 100); print('beside', n)
