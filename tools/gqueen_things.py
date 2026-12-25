# HER STANDING GLASSES AND HER PIECES, on one sheet:  npx tsx tools/gqueen_things.ts <dir>;  python3 tools/gqueen_things.py <dir>
# godot/assets/gqueen_fight/things.png and things.json (name: [x, y, w, h, ax, ay], the anchor its foot on the floor). A glass three ways: `p` its foot
# runs down to the right of the picture, `n` up to the right, `f` flat to the eye (her great one), `g` that one on the hall's end wall. THEY ARE THE PAGE'S (docs/audit/2026-12-23/gqueen-fight/
# fight_drawn.png, tools/gqueen_fight_drawn.py glass): blue glass with broad slanting bands of light in a plain rim of old silver, nothing standing on it. Of each: `frame_`, the silver and the glass
# in it; `pane_`, what light lies over whoever is seen in it; `mask_`, where its glass is; `crack1_`, `crack2_`; `gone_`, broken: black, with blue splinters left along the frame.
import json, math, os, random, sys
import numpy as np
from PIL import Image, ImageDraw
D = sys.argv[1]; OUT = 'godot/assets/gqueen_fight'; os.makedirs(OUT, exist_ok=True)
PIC = {}
INK, SIL, LIT, SHD = (14, 12, 34, 255), (150, 142, 152, 255), (236, 229, 220, 255), (84, 76, 98, 255)
# (behind it all; the glass; a band of light on it; its bevel in the light; what is whitest)
PANE = [(16, 20, 50), (58, 72, 120), (112, 137, 194), (168, 190, 236), (250, 252, 255)]
HOLE = (8, 8, 24)
def shear(im, slope):
    a = np.asarray(im); h, w = a.shape[:2]; z = np.zeros((h + int(abs(slope) * w) + 2, w, 4), np.uint8)
    for i in range(w): s = int(round((i - w / 2) * slope + abs(slope) * w / 2)); z[s:s + h, i] = a[:, i]
    return Image.fromarray(z)
def glass(tag, W, H, slope, seed):
    R = random.Random(seed); T, S = 4, 11; B = T + 6 + H; w, h = W + 2 * S, B + 8
    K = 4; m = Image.new('L', (w * K, h * K)); d = ImageDraw.Draw(m); arch = [(S + W / 2 + W / 2 * math.cos(t), T + 6 + W * 0.42 - W * 0.42 * math.sin(t)) for t in [math.pi * i / 14 for i in range(15)]]
    inner = [(S + W, B)] + arch + [(S, B)]; d.polygon([(x * K, y * K) for x, y in inner], fill=255); m = np.asarray(m.resize((w, h), Image.BOX)) > 127
    pad = lambda n: np.any([np.roll(np.roll(m, i, 0), j, 1) for i in range(-n, n + 1) for j in range(-n, n + 1) if i * i + j * j <= n * n + 1], 0)
    yy, xx = np.mgrid[0:h, 0:w]
    # (one broad band and one narrow of light, slanting: the page's; her great glass has two of each)
    b = (xx + yy * 0.62 + 11 * seed + 12) % 78; band = (b > 14) & (b < 33); thin = (b > 39) & (b < 43)
    # (its bevel: two dots along the frame, light above and to the left, dark below and to the right)
    inn = lambda n: np.all([np.roll(np.roll(m, i, 0), j, 1) for i in range(-n, n + 1) for j in range(-n, n + 1) if i * i + j * j <= n * n + 1], 0)
    rim = m & ~inn(2); lit = rim & (~np.roll(np.roll(m, 2, 0), 2, 1)); low = rim & ~lit
    pic = np.zeros((h, w, 3), np.uint8); pic[:] = PANE[1]; pic[band | thin] = PANE[2]; pic[lit] = PANE[3]; pic[low] = (38, 48, 90)
    def framed(fill):
        z = np.zeros((h, w, 4), np.uint8); o6, o5, o1 = pad(6), pad(5), pad(1); z[o6] = INK; z[o5] = SIL; z[o5 & ~np.roll(np.roll(o5, 2, 0), 2, 1)] = LIT; z[o5 & ~np.roll(np.roll(o5, -2, 0), -2, 1)] = SHD
        # (old silver: here and there a dull place in its light edge, a dent)
        for k in range(7): u, v = R.randrange(h), R.randrange(w); q = (np.abs(yy - u) < 3) & (np.abs(xx - v) < 3) & o5 & ~o1; z[q, :3] = (z[q, :3] * 0.86).astype(np.uint8)
        z[o1] = INK; z[m, :3] = fill[m]; z[m, 3] = 255
        for x in (S - 3, S + W + 2): z[B:B + 6, max(0, x - 4):x + 5] = SIL; z[B:B + 2, max(0, x - 4):x + 5] = LIT; z[B + 5, max(0, x - 5):x + 6] = INK
        return Image.fromarray(z)
    def only(f): z = np.zeros((h, w, 4), np.uint8); im = Image.fromarray(z); f(ImageDraw.Draw(im)); z = np.asarray(im).copy(); z[~m] = 0; return Image.fromarray(z)
    z = np.zeros((h, w, 4), np.uint8); z[band & m] = PANE[2] + (62,); z[thin & m] = PANE[3] + (104,); z[rim] = np.dstack([pic, np.full((h, w), 255, np.uint8)])[rim]
    c = (S + W * R.uniform(0.38, 0.62), T + H * R.uniform(0.36, 0.5)); rays = []
    # (four long lines from one point to the frame, straight runs with a sharp turn between, each splitting once; no rings)
    for i, a0 in enumerate((-1.9, -0.35, 1.05, 2.75)):
        def run(q, a, far): 
            out = [q]
            for n in range(far): a1 = a + (0.42 if n % 2 else -0.42) * R.uniform(0.35, 1.25); l = R.uniform(8, 17); out.append((out[-1][0] + math.cos(a1) * l, out[-1][1] + math.sin(a1) * l * 1.15))
            return out
        a = a0 + R.uniform(-0.25, 0.25); k = R.choice([2, 3]); q = run(c, a, 11); rays.append((q, k, run(q[k], a + R.choice([-1, 1]) * R.uniform(0.5, 0.75), 9)))
    def cracks(n, far, holes=0):
        def f(d):
            # (struck twice, two or three pieces are out of it already)
            for i in range(holes): a = 0.5 + i * 2.2 + R.uniform(-0.2, 0.2); e = a + R.uniform(0.4, 0.7); l = R.uniform(18, 30) * (2.1 if W > 80 else 1.0); d.polygon([c, (c[0] + math.cos(a) * l, c[1] + math.sin(a) * l * 1.2), (c[0] + math.cos(e) * l * 0.8, c[1] + math.sin(e) * l)], fill=HOLE + (255,))
            for q, k, z in rays[:n]:
                for p in (q[:far + 1], z[:max(0, far - k)]):
                    if len(p) < 2: continue
                    d.line([(x + 1, y + 1) for x, y in p], fill=(12, 14, 44, 255), width=2); d.line(p, fill=PANE[4] + (255,))
                    # (one side of a line gives back a little light)
                    d.line([(x - 1, y) for x, y in p[1:3]], fill=PANE[3] + (255,))
        return f
    # BROKEN: a black hole torn out of its middle; round it, along the frame, what is left: eleven splinters of the blue glass itself, no two as deep, white along the break
    def broken():
        edge = [(S + W * i / 3, B) for i in range(4)] + [(S + W, B - (B - T - 30) * i / 4) for i in range(1, 4)] + arch[::3] + [(S, T + 34 + (B - T - 34) * i / 4) for i in range(0, 4)]
        im = Image.fromarray(np.dstack([pic, np.full((h, w), 255, np.uint8)])); d = ImageDraw.Draw(im); tip = []; n = len(edge)
        for i in range(n):
            a, e = edge[i], edge[(i + 1) % n]; k = [0.46, 0.14, 0.3, 0.1, 0.58, 0.2][(i * 5 + seed) % 6] * R.uniform(0.85, 1.1); u = R.uniform(0.3, 0.7); f = (a[0] + (e[0] - a[0]) * u, a[1] + (e[1] - a[1]) * u); tip.append((f[0] + (c[0] - f[0]) * k + R.uniform(-3, 3), f[1] + (c[1] - f[1]) * k + R.uniform(-3, 3)))
        # (between two splinters the hole runs nearly to the frame)
        hole = []
        for i in range(n): a = edge[i]; k = R.uniform(0.0, 0.05); hole += [(a[0] + (c[0] - a[0]) * k, a[1] + (c[1] - a[1]) * k), tip[i]]
        d.polygon(hole, fill=HOLE + (255,))
        for i in range(len(hole)):
            p, q = hole[i], hole[(i + 1) % len(hole)]; d.line([p, q], fill=(PANE[4] if i % 2 == 0 else PANE[3]) + (255,))
        # (one splinter hangs loose in the dark)
        x, y = c[0] + R.uniform(-8, 8), c[1] + 24; d.polygon([(x - 5, y - 9), (x + 6, y - 4), (x + 1, y + 11)], fill=PANE[1] + (255,)); d.line([(x - 5, y - 9), (x + 6, y - 4)], fill=PANE[4] + (255,))
        return np.asarray(im)[..., :3]
    mk = np.zeros((h, w, 4), np.uint8); mk[m] = 255
    for n, im in (('frame', framed(pic)), ('pane', Image.fromarray(z)), ('mask', Image.fromarray(mk)), ('crack1', only(cracks(3, 3))), ('crack2', only(cracks(4, 11, 4 if W > 80 else 3))), ('gone', framed(broken()))):
        s = shear(im, slope); PIC[f'{n}_{tag}'] = (s, s.width // 2, round(s.height - 3 - abs(slope) * s.width / 2))
glass('p', 62, 106, 0.5, 3); glass('n', 62, 106, -0.5, 4); glass('f', 98, 146, 0.0, 2); glass('g', 98, 146, -0.5, 6)
at = json.load(open(f'{D}/at.json'))
for n, (ax, ay) in at.items(): PIC[n] = (Image.open(f'{D}/{n}.png').convert('RGBA'), ax, ay)
# (rows of like heights)
W = 1024; x = y = row = 0; J = {}; o = Image.new('RGBA', (W, 2048))
for n, (im, ax, ay) in sorted(PIC.items(), key=lambda q: -q[1][0].height):
    if x + im.width + 1 > W: x = 0; y += row + 1; row = 0
    o.paste(im, (x, y)); J[n] = [x, y, im.width, im.height, ax, ay]; x += im.width + 1; row = max(row, im.height)
o = o.crop((0, 0, W, y + row)); o.save(f'{OUT}/things.png', optimize=True); json.dump(J, open(f'{OUT}/things.json', 'w')); print('things', o.size, len(J), 'pictures')
