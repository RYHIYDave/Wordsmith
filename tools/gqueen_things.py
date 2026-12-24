# HER STANDING GLASSES AND HER PIECES, on one sheet:  npx tsx tools/gqueen_things.ts <dir>;  python3 tools/gqueen_things.py <dir>
# godot/assets/gqueen_fight/things.png and things.json (name: [x, y, w, h, ax, ay], the anchor its foot on the floor). A glass three ways: `p` its foot
# runs down to the right of the picture, `n` up to the right, `f` flat to the eye (her great one), `g` that one on the hall's end wall. Of each: `frame_`, dark behind the silver; `pane_`, the
# silver with light lying across it (clear between); `mask_`, where its glass is; `crack1_`, `crack2_`; `gone_`, the frame with what teeth are left.
import json, math, os, random, sys
import numpy as np
from PIL import Image, ImageDraw
D = sys.argv[1]; OUT = 'godot/assets/gqueen_fight'; os.makedirs(OUT, exist_ok=True)
PIC = {}
INK, SIL, LIT, SHD = (14, 12, 34, 255), (128, 124, 146, 255), (232, 226, 222, 255), (70, 64, 92, 255)
PANE = [(16, 20, 50), (40, 52, 94), (92, 114, 166), (196, 214, 246), (250, 252, 255)]
def shear(im, slope):
    a = np.asarray(im); h, w = a.shape[:2]; z = np.zeros((h + int(abs(slope) * w) + 2, w, 4), np.uint8)
    for i in range(w): s = int(round((i - w / 2) * slope + abs(slope) * w / 2)); z[s:s + h, i] = a[:, i]
    return Image.fromarray(z)
def glass(tag, W, H, slope, seed):
    R = random.Random(seed); T, S = 38, 11; w, h = W + 2 * S, H + T + 7      # (room over it for its points of glass, beside it for its frame)
    K = 4; m = Image.new('L', (w * K, h * K)); d = ImageDraw.Draw(m); arch = [(S + W / 2 + W / 2 * math.cos(t), T + W * 0.4 - W * 0.4 * math.sin(t)) for t in [math.pi * i / 10 for i in range(11)]]
    inner = [(S + W, T + H)] + arch + [(S, T + H)]; d.polygon([(x * K, y * K) for x, y in inner], fill=255); m = np.asarray(m.resize((w, h), Image.BOX)) > 127
    pad = lambda n: np.any([np.roll(np.roll(m, i, 0), j, 1) for i in range(-n, n + 1) for j in range(-n, n + 1) if i * i + j * j <= n * n + 1], 0)
    def framed(fill):
        z = np.zeros((h, w, 4), np.uint8); im = Image.fromarray(z); q = ImageDraw.Draw(im)
        # her crown stands on it: five long points of glass, each one edge light and one dark, thrown a little
        for k, (u, tall, lean) in enumerate(((0.5, 33, -3), (0.3, 20, -8), (0.7, 24, 6), (0.13, 11, -7), (0.87, 13, 8))):
            i = u * 10; a, b = arch[int(10 - i)], arch[min(10, int(10 - i) + 1)] if int(10 - i) < 10 else arch[10]; x, y = S + W * u, min(a[1], b[1]) - 1; t = (x + lean, y - tall)
            q.polygon([(x - 5, y + 3), t, (x + 5, y + 3)], fill=(28, 34, 84, 255)); q.polygon([(x - 5, y + 3), t, (x, y + 3)], fill=(126, 148, 206, 255)); q.line([(x - 5, y + 3), t], fill=(255, 255, 255, 255)); q.line([t, (x + 5, y + 3)], fill=INK)
        z = np.asarray(im).copy(); o6, o5, o1 = pad(6), pad(5), pad(1); z[o6] = INK; z[o5] = SIL; z[o5 & ~np.roll(np.roll(o5, 1, 0), 1, 1)] = LIT; z[o5 & ~np.roll(np.roll(o5, -1, 0), -1, 1)] = SHD
        # (its silver is flat pieces let one into the other, each its own tone)
        yy, xx = np.mgrid[0:h, 0:w]; seg = np.floor((np.arctan2(yy - T - H / 2, xx - w / 2) + math.pi) * 5.4).astype(int); cut = (seg != np.roll(seg, 1, 1)) & o5 & ~pad(2); tone = ((seg * 7) % 3 - 1) * 13
        ring = o5 & ~o1; z[ring, :3] = np.clip(z[ring, :3].astype(int) + tone[ring][:, None], 0, 255); z[cut] = SHD; z[o1] = INK; z[m] = fill
        for x in (S - 3, S + W + 2): z[h - 9:h, max(0, x - 4):x + 5] = SHD; z[h - 9:h - 7, max(0, x - 4):x + 5] = LIT; z[h - 1:, max(0, x - 5):x + 6] = INK
        return Image.fromarray(z)
    def only(f): z = np.zeros((h, w, 4), np.uint8); im = Image.fromarray(z); f(ImageDraw.Draw(im)); z = np.asarray(im).copy(); z[~m] = 0; return Image.fromarray(z)
    yy, xx = np.mgrid[0:h, 0:w]; b = (xx + yy * 0.62 + 9 * seed) % 78; z = np.zeros((h, w, 4), np.uint8); z[..., :3] = PANE[1]; z[..., 3] = 70
    z[(b > 16) & (b < 33)] = PANE[2] + (120,); z[(b > 40) & (b < 44)] = PANE[3] + (130,); z[~m] = 0
    c = (S + W * R.uniform(0.35, 0.65), T + H * R.uniform(0.36, 0.52)); rays = []
    # (four long lines from one point to the frame, straight runs with a sharp turn between, each splitting once; no rings)
    for i, a0 in enumerate((-1.9, -0.35, 1.05, 2.75)):
        def run(q, a, far): 
            out = [q]
            for n in range(far): a1 = a + (0.42 if n % 2 else -0.42) * R.uniform(0.35, 1.25); l = R.uniform(8, 17); out.append((out[-1][0] + math.cos(a1) * l, out[-1][1] + math.sin(a1) * l * 1.15))
            return out
        a = a0 + R.uniform(-0.25, 0.25); k = R.choice([2, 3]); q = run(c, a, 11); rays.append((q, k, run(q[k], a + R.choice([-1, 1]) * R.uniform(0.5, 0.75), 9)))
    def cracks(n, far):
        def f(d):
            for q, k, z in rays[:n]:
                for p in (q[:far + 1], z[:max(0, far - k)]):
                    if len(p) < 2: continue
                    d.line([(x + 1, y + 1) for x, y in p], fill=(6, 8, 30, 255), width=2); d.line(p, fill=PANE[4] + (255,))
                    # (one side of a line gives back a little light)
                    d.line([(x - 1, y) for x, y in p[1:3]], fill=PANE[3] + (255,))
        return f
    def teeth(d):
        n = 26; edge = [(S + W * i / 5, T + H) for i in range(6)] + [(S + W, T + H * (1 - i / 7)) for i in range(1, 6)] + arch + [(S, T + H * (0.3 + i / 9)) for i in range(6)]
        for i in range(len(edge)):
            a, e = edge[i], edge[(i + 1) % len(edge)]; k = R.uniform(0.12, 0.5) if R.random() < 0.8 else 0.05; t = (a[0] + (c[0] - a[0]) * k + R.uniform(-5, 5), a[1] + (c[1] - a[1]) * k + R.uniform(-5, 5))
            d.polygon([a, t, e], fill=PANE[R.choice([1, 1, 2])] + (225,)); d.line([a, t], fill=PANE[4] + (255,)); d.line([t, e], fill=PANE[0] + (255,))
    mk = np.zeros((h, w, 4), np.uint8); mk[m] = 255
    dark = framed((9, 11, 34, 255)); gone = framed((7, 8, 22, 255)); gone.alpha_composite(only(teeth))
    for n, im in (('frame', dark), ('pane', Image.fromarray(z)), ('mask', Image.fromarray(mk)), ('crack1', only(cracks(3, 3))), ('crack2', only(cracks(4, 11))), ('gone', gone)):
        s = shear(im, slope); PIC[f'{n}_{tag}'] = (s, s.width // 2, round(s.height - 2 - abs(slope) * s.width / 2))
glass('p', 62, 106, 0.5, 3); glass('n', 62, 106, -0.5, 4); glass('f', 98, 146, 0.0, 2); glass('g', 98, 146, -0.5, 6)
at = json.load(open(f'{D}/at.json'))
for n, (ax, ay) in at.items(): PIC[n] = (Image.open(f'{D}/{n}.png').convert('RGBA'), ax, ay)
# (rows of like heights)
W = 1024; x = y = row = 0; J = {}; o = Image.new('RGBA', (W, 2048))
for n, (im, ax, ay) in sorted(PIC.items(), key=lambda q: -q[1][0].height):
    if x + im.width + 1 > W: x = 0; y += row + 1; row = 0
    o.paste(im, (x, y)); J[n] = [x, y, im.width, im.height, ax, ay]; x += im.width + 1; row = max(row, im.height)
o = o.crop((0, 0, W, y + row)); o.save(f'{OUT}/things.png', optimize=True); json.dump(J, open(f'{OUT}/things.json', 'w')); print('things', o.size, len(J), 'pictures')
