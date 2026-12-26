# HER STANDING GLASSES AND HER PIECES, on one sheet:  npx tsx tools/gqueen_things.ts <dir>;  python3 tools/gqueen_things.py <dir>
# godot/assets/gqueen_fight/things.png and things.json (name: [x, y, w, h, ax, ay], the anchor its foot on the floor). A glass three ways: `p` its foot
# runs down to the right of the picture, `n` up to the right, `f` flat to the eye (her great one), `g` that one on the hall's end wall. THEY ARE THE PAGE'S (docs/audit/2026-12-23/gqueen-fight/
# fight_drawn.png, tools/gqueen_fight_drawn.py glass): blue glass with broad slanting bands of light in a plain rim of old silver, nothing standing on it. Of each: `frame_`, the silver and the glass
# in it; `pane_`, what light lies over whoever is seen in it; `mask_`, where its glass is; `crack1_`, `crack2_`. BROKEN (`gone0_` to `gone4_`, five different breaks; the great one's and the last one's their
# own, `gone0_g`, `gone0_f`): behind a mirror is its BOARD, dull slate-blue wood, planks, grain, a few nails, dust; of the glass there are long wedges left, standing in from the frame, each with its
# streak of light, one or two hanging askew; the rest lies on the floor before it (`heap0_` ...).
import json, math, os, random, sys
import numpy as np
from PIL import Image, ImageDraw
D = sys.argv[1]; OUT = 'godot/assets/gqueen_fight'; os.makedirs(OUT, exist_ok=True)
PIC = {}
INK, SIL, LIT, SHD = (14, 12, 34, 255), (150, 142, 152, 255), (236, 229, 220, 255), (84, 76, 98, 255)
# (behind it all; the glass; a band of light on it; its bevel in the light; what is whitest)
PANE = [(16, 20, 50), (58, 72, 120), (112, 137, 194), (168, 190, 236), (250, 252, 255)]
# (the board behind the glass: its seams, its grain, two planks, a worn place, dust; a nail)
BOARD = [(26, 30, 54), (36, 42, 68), (44, 52, 79), (52, 61, 90), (62, 73, 103), (80, 91, 120)]; NAIL = (134, 144, 166)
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
    # (where a piece is out of a cracked one, the board is seen)
    def only(f):
        z = np.zeros((h, w, 4), np.uint8); im = Image.fromarray(z); f(ImageDraw.Draw(im)); z = np.asarray(im).copy(); z[~m] = 0; o = (z[..., 0] == 1) & (z[..., 1] == 2) & (z[..., 3] == 255); z[o, :3] = board(w, h, S, W, T, B, m, seed)[o]
        # (its thickness: a light edge above, the glass's shade on the wood below it)
        up = o & ~np.roll(o, 1, 0); z[up, :3] = PANE[3]; lo = o & np.roll(up, 1, 0) | o & np.roll(up, 2, 0); z[lo, :3] = BOARD[0]
        return Image.fromarray(z)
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
            for i in range(holes): a = 0.5 + i * 2.2 + R.uniform(-0.2, 0.2); e = a + R.uniform(0.4, 0.7); l = R.uniform(18, 30) * (2.1 if W > 80 else 1.0); d.polygon([c, (c[0] + math.cos(a) * l, c[1] + math.sin(a) * l * 1.2), (c[0] + math.cos(e) * l * 0.8, c[1] + math.sin(e) * l)], fill=(1, 2, 3, 255))
            for q, k, z in rays[:n]:
                for p in (q[:far + 1], z[:max(0, far - k)]):
                    if len(p) < 2: continue
                    d.line([(x + 1, y + 1) for x, y in p], fill=(12, 14, 44, 255), width=2); d.line(p, fill=PANE[4] + (255,))
                    # (one side of a line gives back a little light)
                    d.line([(x - 1, y) for x, y in p[1:3]], fill=PANE[3] + (255,))
        return f
    brd = board(w, h, S, W, T, B, m, seed)
    def broken(k):
        # (its own frame of numbers: u from its left side to its right, v from its foot up; a wedge is two places on the frame and the point it runs to)
        O = lambda u, v: (S + W * u, B - (B - T - 6) * v); z = brd.copy(); Q = random.Random(seed * 31 + k); gl = pic.copy()
        # (the glass that is left has slipped a little: its light does not run on from wedge to wedge)
        for (p, q, tip, *hang) in BREAKS[k if W < 80 else ('great' if tag == 'g' else 'last')]:
            pts = [O(*p), O(*q), O(*tip)]
            # (its two long sides run in short straight breaks, not one line)
            def side(a, e, n): return [(a[0] + (e[0] - a[0]) * i / n + Q.uniform(-1.6, 1.6), a[1] + (e[1] - a[1]) * i / n + Q.uniform(-1.6, 1.6)) for i in range(1, n)]
            l1, l2 = side(pts[1], pts[2], 3), side(pts[2], pts[0], 3); poly = [pts[0], pts[1]] + l1 + [pts[2]] + l2; run = [pts[1]] + l1 + [pts[2]] + l2 + [pts[0]]
            if hang:
                # (it has let go of the frame but for one corner, and hangs from it)
                c0, s0 = math.cos(hang[0]), math.sin(hang[0]); o = pts[0]; tr = lambda q: (o[0] + (q[0] - o[0]) * c0 - (q[1] - o[1]) * s0 + hang[1], o[1] + (q[0] - o[0]) * s0 + (q[1] - o[1]) * c0 + hang[2]); poly, run = [tr(q) for q in poly], [tr(q) for q in run] + [tr(pts[1])]
            def fill(ps): im = Image.new('L', (w, h)); ImageDraw.Draw(im).polygon(ps, fill=255); return (np.asarray(im) > 0) & m
            on = fill(poly); sh = np.roll(np.roll(on, 3 if hang else 2, 0), 3 if hang else 2, 1) & m & ~on; z[sh] = np.minimum(z[sh], BOARD[1]) * 0 + np.array(BOARD[0] if hang else BOARD[1])
            # (each has its own streak of light, along it)
            shift = Q.randrange(-14, 15); g = np.roll(gl, shift, 1); g[rim] = pic[rim]; z[on] = g[on]
            ax, ay = (poly[0][0] + poly[1][0]) / 2, (poly[0][1] + poly[1][1]) / 2; tx, ty = tr(pts[2]) if hang else pts[2]; im = Image.fromarray(z); d = ImageDraw.Draw(im)
            f = Q.uniform(-0.22, 0.22); wd = max(2, int(math.hypot(poly[1][0] - poly[0][0], poly[1][1] - poly[0][1]) * 0.16)); q0 = (ax + (tx - ax) * 0.08 + (poly[1][0] - poly[0][0]) * f, ay + (ty - ay) * 0.08 + (poly[1][1] - poly[0][1]) * f); q1 = (ax + (tx - ax) * 0.8, ay + (ty - ay) * 0.8)
            st = Image.new('L', (w, h)); ImageDraw.Draw(st).line([q0, q1], fill=255, width=wd); s_ = (np.asarray(st) > 0) & on; z = np.asarray(im).copy(); z[s_] = PANE[2]; s2 = s_ & ~np.roll(s_, 1, 1); z[s2] = PANE[3]
            # (white along the break where it takes the light, blue where it is turned from it)
            im = Image.fromarray(z); d = ImageDraw.Draw(im)
            for i in range(len(run) - 1):
                p0, p1 = run[i], run[i + 1]; ny = p1[0] - p0[0]; d.line([p0, p1], fill=PANE[4] if ny * 0.8 - (p1[1] - p0[1]) * 0.6 < 0 or hang else PANE[3])
            z = np.asarray(im).copy()
        # (and here and there a tooth no longer than a thumb is left in the frame's own groove)
        im = Image.fromarray(z); d = ImageDraw.Draw(im); edge = [(S, B - (B - T - 40) * i / 9) for i in range(10)] + arch[::-1] + [(S + W, T + 40 + (B - T - 40) * i / 9) for i in range(10)] + [(S + W * (1 - i / 5), B) for i in range(6)]; c1 = (S + W / 2, (T + B) / 2)
        for i in range(len(edge) - 1):
            p0, p1 = edge[i], edge[i + 1]; mx_, my_ = (p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2; dd = math.hypot(c1[0] - mx_, c1[1] - my_); l = Q.choice([0, 0, 0, 0, 1, 2, 4, 6]); q = (mx_ + (c1[0] - mx_) / dd * (l + 2), my_ + (c1[1] - my_) / dd * (l + 2)); x, y = int(q[0]), int(q[1])
            if l and tuple(z[min(h - 1, max(0, y)), min(w - 1, max(0, x))]) in [tuple(v) for v in BOARD]: d.polygon([p0, p1, q], fill=PANE[1]); d.line([p0, q], fill=PANE[3])
        return np.asarray(im)[..., :3]
    mk = np.zeros((h, w, 4), np.uint8); mk[m] = 255
    for n, im in (('frame', framed(pic)), ('pane', Image.fromarray(z)), ('mask', Image.fromarray(mk)), ('crack1', only(cracks(3, 3))), ('crack2', only(cracks(4, 11, 4 if W > 80 else 3)))):
        s = shear(im, slope); PIC[f'{n}_{tag}'] = (s, s.width // 2, round(s.height - 3 - abs(slope) * s.width / 2))
    for k in range(5 if W < 80 else 1): s = shear(framed(broken(k)), slope); PIC[f'gone{k}_{tag}'] = (s, s.width // 2, round(s.height - 3 - abs(slope) * s.width / 2)); PIC[f'heap{k}_{tag}'] = heap(tag, W, seed * 17 + k)
def board(w, h, S, W, T, B, m, seed):
    R = random.Random(seed + 500); z = np.zeros((h, w, 3), np.uint8); z[:] = BOARD[2]; x = S - 2; n = 0; seams = []
    while x < S + W:
        wd = R.choice([13, 15, 17, 20]); base = [2, 3, 2, 1, 3][(n + seed) % 5]; z[:, max(0, x):x + wd] = BOARD[base]; seams.append((x, wd, base)); x += wd; n += 1
    for x, wd, base in seams:
        # (grain: long broken lines down the plank, bent round a knot)
        kx, ky = x + wd * R.uniform(0.35, 0.65), R.uniform(T + 30, B - 20); knot = R.random() < 0.55
        for g in range(max(3, wd // 4)):
            u = x + 2 + (wd - 4) * (g + R.uniform(0.1, 0.9)) / max(3, wd // 4); tone = BOARD[max(1, base - 1)] if g % 2 else BOARD[min(4, base + 1)]; y = T + R.randrange(0, 14)
            while y < B:
                l = R.randrange(14, 46)
                for yy in range(y, min(B, y + l)):
                    v = u + 0.9 * math.sin(yy / 17 + g) + ((3.6 if u > kx else -3.6) * math.exp(-((yy - ky) / 7) ** 2) if knot else 0.0); q = int(round(v))
                    if x + 1 <= q < x + wd - 1 and 0 <= q < w: z[yy, q] = tone
                y += l + R.randrange(3, 12)
        if knot:
            for yy in range(int(ky) - 3, int(ky) + 4):
                for q in range(int(kx) - 2, int(kx) + 3):
                    e = ((q - kx) / 2.2) ** 2 + ((yy - ky) / 3.4) ** 2
                    if e < 1 and 0 <= q < w: z[yy, q] = BOARD[0] if e < 0.3 else BOARD[1]
        if 0 <= x < w: z[:, x] = BOARD[0]
        if 0 <= x + 1 < w: z[:, x + 1] = BOARD[min(5, base + 1)]
        # (nailed at head and foot, now and then one missing)
        for yy in (T + int((B - T) * 0.24), B - int((B - T) * 0.13)):
            for q in (x + 4, x + wd - 4):
                if R.random() < 0.72 and 1 <= q < w - 1: z[yy, q] = NAIL; z[yy + 1, q] = BOARD[0]; z[yy, q + 1] = BOARD[0]
    # (dust lies along the foot, and hangs in the corners; the frame's shade falls in from above and from the right)
    for x in range(w):
        l = 3 + int(2.2 * math.sin(x / 5.0 + seed) + R.randrange(0, 3)); z[B - max(1, l):B, x] = BOARD[4]; z[B - 1, x] = BOARD[5]
        if R.random() < 0.3: z[B - max(1, l) - R.randrange(1, 6), x] = BOARD[4]
    top = m & ~np.roll(np.roll(m, 4, 0), -3, 1); z[top] = BOARD[1]; top = m & ~np.roll(np.roll(m, 2, 0), -2, 1); z[top] = BOARD[0]
    return z
# THE BREAKS: ((u, v) on the frame, (u, v) on the frame, the point; [hanging: how far turned, moved by]). v 1 is the head of the arch, v 0 the foot
BREAKS = {
    # struck high on the right: tall spears stand up out of the foot
    0: [((0, .52), (0, .02), (.44, .30)), ((.06, 0), (.40, 0), (.30, .58)), ((.44, 0), (.70, 0), (.62, .36)), ((.74, 0), (1, .10), (.80, .47)), ((.02, .74), (.22, .93), (.40, .66)), ((.52, 1), (.72, .97), (.58, .76))],
    # struck low: long ones hang down from the arch, one of them only by its corner
    1: [((.08, .84), (.34, .98), (.24, .34)), ((.60, .99), (.86, .88), (.76, .40)), ((1, .52), (1, .16), (.66, .22)), ((0, .30), (0, .04), (.30, .12)), ((.38, .99), (.56, 1), (.50, .60), .24, 1, 3)],
    # one great sheet still stands, from the left side to the foot
    2: [((0, .82), (0, 0), (.52, .46)), ((0, .10), (.46, 0), (.50, .47)), ((1, .70), (1, .44), (.62, .58)), ((.82, 0), (1, .06), (.90, .32)), ((.44, 1), (.66, .98), (.62, .80))],
    # two blows: one long tongue reaches nearly across between them
    3: [((0, .60), (0, .40), (.86, .56)), ((.30, .97), (.52, 1), (.36, .72)), ((.88, .86), (1, .68), (.74, .70)), ((.10, 0), (.32, 0), (.16, .27)), ((.62, 0), (.96, 0), (.82, .33)), ((1, .34), (1, .20), (.70, .24), -.2, 0, 2)],
    # nearly all of it is down: a few slivers in the corners, one swinging
    4: [((0, .20), (.16, 0), (.12, .52)), ((.80, 0), (1, .16), (.90, .60)), ((0, .80), (.10, .90), (.30, .52)), ((.62, .99), (.80, .93), (.70, .54), -.3, 1, 3)],
    'great': [((0, .66), (0, .40), (.40, .50)), ((0, .32), (0, .03), (.31, .27)), ((.05, 0), (.28, 0), (.25, .46)), ((.31, 0), (.47, 0), (.40, .24)), ((.52, 0), (.80, 0), (.64, .53)), ((.86, 0), (1, .16), (.80, .34)), ((1, .60), (1, .34), (.72, .50)),
              ((.90, .84), (1, .70), (.70, .72)), ((.10, .86), (.26, .95), (.33, .62)), ((.40, 1), (.54, 1), (.47, .70)), ((.62, .99), (.76, .95), (.66, .58), .2, 1, 4), ((.30, .97), (.37, .99), (.385, .80), -.16, 0, 2)],
    'last': [((0, .5), (0, .1), (.4, .3)), ((.1, 0), (.4, 0), (.3, .5)), ((.6, 0), (.9, 0), (.7, .4)), ((1, .7), (1, .4), (.7, .5)), ((.3, .97), (.5, 1), (.4, .6))]}
# WHAT FELL OUT OF IT lies before it on the floor, flat on the stones: long wedges near its foot, small ones further out
def heap(tag, W, seed):
    R = random.Random(seed); u, o = {'p': ((1, 0), (0, 1)), 'n': ((0, -1), (1, 0)), 'g': ((0, -1), (1, 0)), 'f': ((.7071, -.7071), (.7071, .7071))}[tag]; half = W / 64 * (1 if tag != 'f' else 0.7071)
    w, h = (210, 130) if W > 80 else (150, 96); cx, cy = w // 2, h // 2; z = Image.new('RGBA', (w, h)); L = []
    for i in range(26 if W > 80 else 15):
        far = R.uniform(0, 1) ** 1.6; d = 0.10 + 1.05 * far; a = R.uniform(-1, 1) * half * (0.95 + 0.25 * far); l = (0.52 - 0.34 * far) * R.uniform(0.55, 1.15); wd = l * R.uniform(0.28, 0.5); L.append((d, a, l, wd, R.uniform(0, math.pi * 2)))
    for d, a, l, wd, turn in sorted(L):
        c, s = math.cos(turn), math.sin(turn); P = [(-l * .5, -wd * .4), (-l * .1, -wd * .55), (l * .5, R.uniform(-.1, .1) * wd), (l * .05, wd * .5), (-l * .42, wd * .35)]; P = P if R.random() < .6 else [P[0], P[2], P[3]]
        q = []
        for x, y in P: x, y = x * c - y * s, x * s + y * c; X, Y = u[0] * a + o[0] * d + x, u[1] * a + o[1] * d + y; q.append((cx + (X - Y) * 32, cy + (X + Y) * 16))
        D_ = ImageDraw.Draw(z); D_.polygon([(x + 1, y + 2) for x, y in q], fill=(18, 20, 44, 255)); tone = R.choice([1, 1, 2, 1]); D_.polygon(q, fill=PANE[tone] + (255,))
        # (its streak of light, and its edges)
        k = R.uniform(.25, .7); m0 = (q[0][0] + (q[1][0] - q[0][0]) * k, q[0][1] + (q[1][1] - q[0][1]) * k); m1 = (q[-1][0] + (q[-2][0] - q[-1][0]) * k, q[-1][1] + (q[-2][1] - q[-1][1]) * k)
        if l > .2: D_.line([m0, m1], fill=PANE[3 if tone == 2 else 2] + (255,), width=2)
        for i in range(len(q)): e, f = q[i], q[(i + 1) % len(q)]; D_.line([e, f], fill=(PANE[4] if f[0] > e[0] and l > .16 else PANE[3] if f[0] > e[0] else PANE[2]) + (255,))
    # (nothing of it lies behind the glass's own foot)
    return z, cx, cy
glass('p', 62, 106, 0.5, 3); glass('n', 62, 106, -0.5, 4); glass('f', 98, 146, 0.0, 2); glass('g', 98, 146, -0.5, 6)
at = json.load(open(f'{D}/at.json'))
for n, (ax, ay) in at.items(): PIC[n] = (Image.open(f'{D}/{n}.png').convert('RGBA'), ax, ay)
# (rows of like heights)
W = 1024; x = y = row = 0; J = {}; o = Image.new('RGBA', (W, 2048))
for n, (im, ax, ay) in sorted(PIC.items(), key=lambda q: -q[1][0].height):
    if x + im.width + 1 > W: x = 0; y += row + 1; row = 0
    o.paste(im, (x, y)); J[n] = [x, y, im.width, im.height, ax, ay]; x += im.width + 1; row = max(row, im.height)
o = o.crop((0, 0, W, y + row)); o.save(f'{OUT}/things.png', optimize=True); json.dump(J, open(f'{OUT}/things.json', 'w')); print('things', o.size, len(J), 'pictures')
