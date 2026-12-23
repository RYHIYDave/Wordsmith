# THE PHYSICIAN: HIS FIGHT, DRAWN, as two pages and his black shapes. Nothing of it is built.
#   npx tsx tools/physician_fight_drawn.ts <dir>/act;  <dir>/hall: his hall out of the running game, empty (floor 14 anew, art/floor14-anew a411c96f; docs/audit/2026-12-23/physician-fight/hall)
#   python3 tools/physician_fight_drawn.py <dir> <out dir>          (how the hall is lit and a page is set: tools/wsboss_fight_drawn.py on art/wsboss-anew)
import json, math, os, random, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
S, OUT = sys.argv[1:3]
A = json.load(open(f'{S}/act/actors.json'))
HERO, MOB = 'godot/assets/heroes/', 'godot/assets/monsters/'
def book(d, n): j = json.load(open(f'{d}{n}.json')); return j, [Image.open(d + q).convert('RGBA') for q in j['sheets']]
WARRIOR, PATIENT, TODAY = book(HERO, 'warrior'), book(MOB, 'patient'), book(MOB, 'physician')
FN = lambda n, b=True: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans' + ('-Bold' if b else '') + '.ttf', n)
W, H = 790, 330
HALL = {f[:-4]: np.asarray(Image.open(f'{S}/hall/{f}').convert('RGB')).astype(np.float32) for f in os.listdir(f'{S}/hall') if f.endswith('.png')}
LAMP = [(40, 26, 30), (96, 62, 40), (190, 140, 70), (255, 214, 130), (255, 248, 214)]
PALE = [(16, 34, 24), (36, 70, 40), (96, 150, 78), (190, 230, 130), (246, 255, 214)]
RED = [(44, 6, 20), (110, 14, 28), (200, 38, 36), (255, 120, 76), (255, 230, 200)]
GREEN = [(6, 40, 20), (14, 96, 34), (60, 190, 50), (160, 250, 90), (240, 255, 210)]
BLUE = [(14, 10, 60), (34, 24, 130), (80, 66, 220), (150, 140, 255), (236, 232, 255)]
EMBER = [(50, 10, 16), (120, 30, 20), (214, 84, 36), (255, 170, 90), (255, 236, 190)]
LIFE = [(10, 40, 60), (14, 70, 96), (20, 120, 140), (110, 236, 240), (224, 255, 255)]
PINK = [(60, 8, 34), (120, 20, 60), (200, 40, 100), (255, 110, 160), (255, 214, 230)]
WOOD = [(26, 14, 26), (52, 28, 38), (88, 48, 50), (134, 82, 66), (190, 134, 96)]
CLOTH = [(60, 58, 84), (110, 110, 130), (170, 170, 176), (214, 210, 200), (250, 248, 236)]
def nz(x, y, s):
    v = np.sin(np.floor(x) * 12.9898 + np.floor(y) * 78.233 + s * 37.7) * 43758.5453
    return v - np.floor(v)
class Panel:
    """One moment. `hall`: which picture of his hall; `at`: its corner that is this panel's; `amb`: how light the hall is; `tint` its colour; `k`: one dot of the figures' own size (1.5 near, 1 far)."""
    def __init__(p, hall='near', at=(0, 0), amb=0.9, tint=(1, 1, 1), seed=1):
        p.R = random.Random(seed); p.k = 1.0 if hall.startswith('far') else 1.5; g = HALL[hall]; hh, ww, _ = g.shape; yy, xx = np.mgrid[0:H, 0:W]
        p.bg = g[np.clip(yy + at[1], 0, hh - 1), np.clip(xx + at[0], 0, ww - 1)].copy(); p.lit = np.ones((H, W, 3), np.float32) * amb * np.array(tint, np.float32); p.xx, p.yy = xx, yy
        p.lay = Image.new('RGBA', (W, H)); p.d = ImageDraw.Draw(p.lay); p.shad = np.zeros((H, W), np.uint8); p.add_ = np.zeros((H, W, 3), np.float32); p.sil = []; p.kind = 'you'; p.src = None; p.glows = []
    def light(p, x, y, r, k=1.0, col=LAMP, flat=0.5):
        dx, dy = (p.xx - x) / r, (p.yy - y) / r; d = np.sqrt(dx * dx + (dy / flat) ** 2); d = d + 0.12 * (nz(p.xx / 7, p.yy / 3, 3) - 0.5) + 0.1 * (nz(p.xx / 19, p.yy / 8, 5) - 0.5)
        n = np.clip(np.floor((1.06 - d) * 5.4), 0, 5) / 5 * k; c = np.array(col[3], np.float32) / 255 * 1.7 + 0.15; p.lit += n[..., None] * c; p.bg += (n * 12)[..., None] * np.array(col[2], np.float32) / 255; return p
    def lamp(p, x, y, r, k=1.0, foot=None, swing=0, lit=True):
        """The oil lamp of his entrance on its chain: a dented tin shade at (x, y), its light a cone straight out of its mouth to `foot`. Every shadow goes away from it."""
        fx, fy = foot or (x, y + 236); s = p.k / 1.5; d = p.d
        if lit:
            p.src = (fx, fy); p.light(fx, fy, r, k); m0 = 46 * s; y0 = y + 24 * s; t = np.clip((p.yy - y0) / max(1, fy - y0), 0, 1.0); cx = x + (fx - x) * t; w = m0 * 0.8 + (r * 0.84 - m0 * 0.8) * t; q = np.abs(p.xx - cx) / w; band = nz(((p.xx - cx) / w + 3) * 9, 0, 11)
            m = (q < 1) & (p.yy > y0) & (p.yy < fy + r * 0.36 * np.sqrt(np.clip(1 - q * q, 0, 1))); p.add_ += (m * (0.3 + 0.7 * (band > 0.4)) * 34 * k * (1 - 0.6 * t))[..., None] * np.array([1.0, 0.74, 0.4])
        a = math.atan2(fx - x, fy - y) * 0.9 if foot else 0.0
        if not lit: a = -0.32
        c, n = math.cos(a), math.sin(a); P = lambda u, v: (x + (u * c + v * n) * s, y + (-u * n + v * c) * s)
        top = P(0, -34); q0 = (top[0] - swing - 60 * n, -8); L = math.hypot(top[0] - q0[0], top[1] - q0[1]); N = max(3, int(L / (7 * s)))
        for i in range(N + 1):
            u = i / N; z = (q0[0] + (top[0] - q0[0]) * u, q0[1] + (top[1] - q0[1]) * u); e = (1.6, 4.4) if i % 2 else (3.4, 4.4); d.ellipse([z[0] - e[0] * s - 1, z[1] - e[1] * s - 1, z[0] + e[0] * s + 1, z[1] + e[1] * s + 1], fill=(10, 8, 24, 255)); d.ellipse([z[0] - e[0] * s, z[1] - e[1] * s, z[0] + e[0] * s, z[1] + e[1] * s], outline=(150, 146, 160, 255), width=2)
        poly = lambda pts, f: d.polygon([P(*z) for z in pts], fill=f + (255,))
        poly([(-11, -36), (11, -36), (13, -24), (51, 17), (52, 26), (-52, 26), (-51, 17), (-13, -24)], (10, 8, 24))
        TIN = [(22, 40, 44), (36, 66, 62), (62, 100, 80), (110, 148, 104), (176, 200, 140)]
        for a0, a1, b0, b1, t in ((-10, -6, -49, -34, 2), (-6, -1, -34, -12, 4), (-1, 4, -12, 14, 3), (4, 8, 14, 36, 1), (8, 10, 36, 49, 0)): poly([(a0, -24), (a1, -24), (b1, 18), (b0, 18)], TIN[t])
        poly([(16, -8), (24, -4), (22, 6), (13, 2)], TIN[0]); poly([(13, 2), (22, 6), (21, 9), (13, 5)], TIN[3])                     # (its dent)
        for u0, u1, t in ((-49, -12, 3), (-12, 14, 2), (14, 49, 1)): poly([(u0, 17), (u1, 17), (u1, 22), (u0, 22)], [(120, 74, 44), (176, 118, 52), (226, 170, 80), (250, 214, 130)][t])   # (its brass rim)
        poly([(-9, -35), (9, -35), (11, -24), (-11, -24)], (176, 118, 52)); poly([(-9, -35), (-2, -35), (-2, -24), (-11, -24)], (250, 214, 130))
        e = [(math.cos(z) * 45, 22 + math.sin(z) * 9) for z in [i * math.tau / 24 for i in range(24)]]
        if lit:
            poly(e, (214, 120, 48)); poly([(u * 0.8, 22 + (v - 22) * 0.8) for u, v in e], (255, 200, 104)); poly([(-15, 23), (-7, 19), (0, 20), (8, 18), (14, 23), (7, 34), (0, 37), (-8, 33)], (255, 226, 150)); poly([(-6, 23), (0, 21), (6, 23), (2, 32), (-2, 31)], (255, 252, 228))
        else: poly(e, (16, 12, 28)); poly([(-6, 22), (6, 22), (5, 32), (-5, 32)], (74, 84, 96)); poly([(-3, 23), (-1, 23), (-1, 31), (-3, 31)], (170, 190, 196))
        return p
    def off(p, x, y, sh):
        """Which way a shadow falls from (x, y): away from the lamp, longer the further off."""
        if not p.src or not sh: return sh
        a = max(-1.05, min(1.05, (x - p.src[0]) / 170)); b = max(-0.42, min(0.3, (y - p.src[1]) / 90)); return (a, b if abs(b) > 0.12 else (0.12 if b > 0 else -0.12))
    def glow(p, gx, gy, x, y, r, k, col):
        """What is in the glass on the hall and on whoever is near it: blades between the bars of its cage, along the boards and over their joints, dying away with no rim. (gx, gy): the glass; (x, y): the boards under it."""
        dx, dy = (p.xx - x) / r, (p.yy - y) / r * 2; d = np.sqrt(dx * dx + dy * dy); an = np.arctan2(dy, dx) / math.tau * 23 + 40 + 0.7 * nz(p.xx / 17, p.yy / 5, 9); spoke = np.where(nz(an, 0, 17) > 0.36, 1.0, 0.62); lum = p.bg.mean(-1); joint = np.clip(lum / np.maximum(1, (np.roll(lum, 2, 0) + np.roll(lum, -2, 0) + np.roll(lum, 3, 1) + np.roll(lum, -3, 1)) / 4), 0.6, 1.5) ** 1.6
        v = np.clip(1.25 / (1 + (2.1 * d) ** 2) - 0.13, 0, 1) * spoke * joint; v = np.floor(v * 7 + nz(p.xx, p.yy, 2) * 0.9) / 7 * k; c = np.array(col[2], np.float32) / 255; h = np.array(col[3], np.float32) / 255; w = np.clip(v, 0, 1)[..., None]
        p.lit += v[..., None] * (c * (1 - w) + h * w) * 2.3; p.glows.append((gx, gy, r * 0.8, k, col)); return p
    def _paste(p, im, x, y): p.sil.append((im, int(x), int(y), p.kind)); t = Image.new('RGBA', (W, H)); t.paste(im, (int(x), int(y))); p.lay.alpha_composite(t)
    def _shadow(p, im, x, y, foot, sh):
        t = Image.new('L', (W, H)); t.paste(im.split()[3].point(lambda v: 255 if v > 90 else 0), (int(x), int(y))); s = np.asarray(t); a, b = sh; u = (foot - p.yy) / (-b if abs(b) > 0.02 else 0.02); sx = np.round(p.xx - a * u).astype(int); sy = np.round(foot - u).astype(int)
        ok = (u >= 0) & (sx >= 0) & (sx < W) & (sy >= 0) & (sy < H); r = np.zeros((H, W), np.uint8); r[ok] = s[sy[ok], sx[ok]]; p.shad = np.maximum(p.shad, r)
    def put(p, name, x, y, sh=(0.75, -0.3), flip=False):
        a = A[name]; im = Image.open(f'{S}/act/{name}.png').convert('RGBA'); ax = a['ax']; q = 1
        if flip: im = im.transpose(Image.FLIP_LEFT_RIGHT); ax = im.width - ax; q = -1
        sh = p.off(x, y, sh)
        if sh: p._shadow(im, x - ax, y - a['ay'], y, sh)
        p.kind = 'thing' if name.startswith(('bed', 's_', 'leech', 'fat')) and name != 'bedbeak' else 'him'; p._paste(im, x - ax, y - a['ay']); p.kind = 'you'; return {k: (x + q * v[0], y + v[1]) for k, v in a['keys'].items()}
    def frame(p, bk, i, x, y, flip=False, sh=(0.75, -0.3), k=None, rot=0, tone=None):
        j, sheets = bk; f = j['frames'][i]; q = j['parts'][f[5]]; im = sheets[f[0]].crop((f[1], f[2], f[1] + f[3], f[2] + f[4])); ax, ay = round(q['ax'] * 2), round(q['ay'] * 2); k = k or p.k
        if flip: im = im.transpose(Image.FLIP_LEFT_RIGHT); ax = im.width - ax
        if k != 1: im = im.resize((round(im.width * k), round(im.height * k)), 0); ax, ay = round(ax * k), round(ay * k)
        if rot: w0, h0 = im.size; im = im.rotate(rot, Image.NEAREST, expand=True); ax, ay = im.width // 2, im.height // 2
        if tone: z = np.asarray(im).astype(np.float32).copy(); z[..., :3] = z[..., :3] * np.array(tone); im = Image.fromarray(np.clip(z, 0, 255).astype(np.uint8))
        sh = p.off(x, y, sh)
        if sh: p._shadow(im, x - ax, y - ay, y, sh)
        p._paste(im, x - ax, y - ay); return p
    def hero(p, i, x, y, flip=False, sh=(0.75, -0.3), rot=0, glow=True):
        p.frame(WARRIOR, i, x, y, flip, sh, rot=rot)
        if glow: p.light(x, y, 46 * p.k, 0.3, [(10, 40, 60)] * 2 + [(20, 90, 110), (90, 220, 240), (200, 255, 255)])
        return p
    def laid(p, x, y):
        """The hero on his back in the bed, one arm over its edge; his sword lies beside him, on the near side."""
        d = p.d
        a = A['herolies']; im = Image.open(f'{S}/act/herolies.png').convert('RGBA'); k = p.k; im = im.resize((round(im.width * k), round(im.height * k)), 0); p._paste(im, x - round(a['ax'] * k), y - round(a['ay'] * k)); d = p.d; y += 9
        for w, c in ((12, (10, 20, 50)), (7, (34, 200, 224)), (2, (222, 255, 255))): d.line([(x - 56, y), (x - 2, y)], fill=c + (255,), width=w)
        d.polygon([(x - 55, y - 5), (x - 68, y), (x - 55, y + 5)], fill=(60, 214, 232, 255)); d.line([(x, y - 11), (x, y + 11)], fill=(10, 20, 50, 255), width=8); d.line([(x, y - 9), (x, y + 9)], fill=(150, 146, 214, 255), width=4); d.line([(x + 3, y), (x + 15, y)], fill=(10, 20, 50, 255), width=9); d.line([(x + 4, y), (x + 14, y)], fill=(130, 72, 92, 255), width=5); return p
    def sick(p, i, x, y, flip=False, sh=(0.75, -0.3), tone=None, clean=True):
        """One of his patients. `clean`: without the Hush that leaks out of him (he is free of it)."""
        j, sheets = PATIENT; f = j['frames'][i]; q = j['parts'][f[5]]; im = sheets[f[0]].crop((f[1], f[2], f[1] + f[3], f[2] + f[4])).copy(); z = np.asarray(im).copy()
        if clean: r, g, b = [z[..., n].astype(int) for n in range(3)]; z[(b > r + 14) & (b > 90) & (np.mgrid[0:z.shape[0], 0:z.shape[1]][0] < z.shape[0] * 0.5), 3] = 0; pk = (r > 120) & (g < 90); z[pk, :3] = (40, 34, 46)
        if tone: z[..., :3] = np.clip(z[..., :3] * np.array(tone), 0, 255)
        im = Image.fromarray(z); ax, ay = round(q['ax'] * 2), round(q['ay'] * 2); k = p.k
        if flip: im = im.transpose(Image.FLIP_LEFT_RIGHT); ax = im.width - ax
        im = im.resize((round(im.width * k), round(im.height * k)), 0); ax, ay = round(ax * k), round(ay * k)
        sh = p.off(x, y, sh)
        if sh: p._shadow(im, x - ax, y - ay, y, sh)
        p._paste(im, x - ax, y - ay); return p
    # --- what flies and lies about ---
    def sparks(p, x, y, n, r, col=LAMP, up=1.0, way=None, spread=math.pi):
        for _ in range(n):
            a = (way if way is not None else -math.pi / 2) + (p.R.random() - 0.5) * 2 * spread; d = r * p.R.random() ** 0.7; q = (x + math.cos(a) * d, y + math.sin(a) * d * up); L = 2 + 8 * p.R.random(); c = col[2 + int(p.R.random() * 3)]; p.d.line([q, (q[0] + math.cos(a) * L, q[1] + math.sin(a) * L)], fill=c + (255,), width=p.R.choice([2, 2, 3]))
    def boards(p, x, y, r, n=11, up=34, hole=True, flat=0.46):
        """The boards where a blow lands: broken off short round a black hole, and long splinters of them in the air."""
        R = p.R; o = [(x + math.cos(i / 14 * math.tau) * r * R.uniform(0.6, 1.1), y + math.sin(i / 14 * math.tau) * r * flat * R.uniform(0.6, 1.1)) for i in range(14)]
        if hole: p.d.polygon([(a, b - 3) for a, b in o], fill=WOOD[3] + (255,)); p.d.polygon(o, fill=(10, 5, 14, 255))
        for i in range(n):
            a = math.pi + math.pi * (i + 0.5) / n + R.uniform(-0.2, 0.2); d = r * R.uniform(0.7, 1.25); L = R.uniform(18, 36) * p.k / 1.5; t = R.uniform(-1.1, 1.1) - math.pi / 2 + math.cos(a) * 0.8; q = (x + math.cos(a) * d, y + math.sin(a) * d * flat - R.uniform(0, up)); w = R.uniform(3, 6); c, s_ = math.cos(t), math.sin(t); nx, ny = -s_ * w, c * w * 0.7
            P = [(q[0] + nx, q[1] + ny), (q[0] + c * L * 0.8 + nx, q[1] + s_ * L * 0.8 + ny), (q[0] + c * L, q[1] + s_ * L), (q[0] + c * L * 0.7 - nx, q[1] + s_ * L * 0.7 - ny), (q[0] - nx, q[1] - ny)]; p.d.polygon(P, fill=WOOD[2] + (255,), outline=(14, 8, 18, 255)); p.d.line([P[0], P[1]], fill=WOOD[4] + (255,), width=2)
    def dust(p, x, y, rx, ry, seed=0, col=((66, 48, 64), (104, 78, 86), (150, 118, 112)), thick=0.8):
        def sn(a, b, s): i, j = np.floor(a), np.floor(b); u, v = a - i, b - j; u, v = u * u * (3 - 2 * u), v * v * (3 - 2 * v); return (nz(i, j, s) * (1 - u) + nz(i + 1, j, s) * u) * (1 - v) + (nz(i, j + 1, s) * (1 - u) + nz(i + 1, j + 1, s) * u) * v
        v = 0.6 * sn(p.xx / 26 + seed, p.yy / 15, seed) + 0.4 * sn(p.xx / 10, p.yy / 6 + seed, seed + 2); d = np.sqrt(((p.xx - x) / rx) ** 2 + ((p.yy - y) / ry) ** 2); t = np.clip(np.floor(((1.05 - d) * thick + (v - 0.5) * 1.1) * 4), 0, 3).astype(int); a = np.zeros((H, W, 4), np.uint8)
        for i in range(3): a[t == i + 1] = tuple(col[i]) + ((150, 190, 215)[i],)
        p.lay.alpha_composite(Image.fromarray(a))
    def feathers(p, x, y, n, r):
        for i in range(n):
            a = p.R.uniform(-math.pi, 0.25); d = r * p.R.random() ** 0.6; q = (x + math.cos(a) * d * 1.3, y + math.sin(a) * d * 0.8); t = p.R.uniform(0, math.pi); L = p.R.uniform(6, 13); c, s_ = math.cos(t) * L, math.sin(t) * L * 0.8; m = (-s_ * 0.32, c * 0.32); p.d.polygon([(q[0] - c, q[1] - s_), (q[0] + m[0], q[1] + m[1]), (q[0] + c, q[1] + s_), (q[0] - m[0], q[1] - m[1])], fill=CLOTH[2 + i % 3] + (255,)); p.d.line([(q[0] - c * 1.2, q[1] - s_ * 1.2), (q[0] + c, q[1] + s_)], fill=CLOTH[1] + (255,), width=1)
    def sweep(p, c, r0, r1, a0, a1, col=PALE, sq=1.0, k=0.8):
        """The sheet the glass itself swept: from where it was to where it is, torn, brightest at the blade."""
        n = 40; t = Image.new('RGBA', (W, H)); d = ImageDraw.Draw(t)
        for f, cc, al in ((1, 1, 110), (0.72, 2, 150), (0.42, 3, 200), (0.16, 4, 235)):
            o, i_ = [], []
            for i in range(n + 1): u = i / n; a = math.radians(a0 + (a1 - a0) * u); w = (r1 - r0) * u ** 1.2 * f * (0.8 + 0.4 * p.R.random()); m = (r0 + r1) / 2 + (r1 - r0) * 0.2 * (1 - f); o.append((c[0] + math.cos(a) * (m + w / 2), c[1] + math.sin(a) * (m + w / 2) * sq)); i_.append((c[0] + math.cos(a) * (m - w / 2), c[1] + math.sin(a) * (m - w / 2) * sq))
            d.polygon(o + i_[::-1], fill=col[cc] + (int(al * k),))
        p.lay.alpha_composite(t)
    def beam(p, a, b, w0, w1, col=LAMP, k=1.0):
        """The lens's light from `a` to `b` on the floor: long blades, dark between them, broad where they land. It lies on the hall (under everybody) and thinly over them."""
        dx, dy = b[0] - a[0], b[1] - a[1]; L = math.hypot(dx, dy); t = ((p.xx - a[0]) * dx + (p.yy - a[1]) * dy) / L; s = (-(p.xx - a[0]) * dy + (p.yy - a[1]) * dx) / L; u = np.clip(t / L, 0, 1.3); w = w0 + (w1 - w0) * u; q = s / w
        band = nz((q + 3) * 7, 0, 21); m = (t > 0) & (np.abs(q) < 1 - 0.1 * nz(p.yy / 4, p.xx / 9, 4)) & (u < 0.92 + 0.12 * np.sqrt(np.clip(1 - q * q, 0, 1)) - 0.26 * nz(p.yy / 5, p.xx / 26, 8) * nz(p.yy / 3, 0, 5)); e = m * (0.3 + 0.7 * (band > 0.35)) * k
        p.lit += e[..., None] * np.array(col[3], np.float32) / 255 * 1.15; p.add_ += (e * 34)[..., None] * np.array(col[3], np.float32) / 255; return p
    def bone(p, q, r, w=5, c=(246, 250, 232)):
        for g, cc, ww in ((0, (14, 10, 30), w + 4), (1, c, w)):
            p.d.line([q, r], fill=cc + (255,), width=int(ww))
            for z in (q, r): h = ww * 0.72; p.d.ellipse([z[0] - h, z[1] - h, z[0] + h, z[1] + h], fill=cc + (255,))
    def skull(p, x, y, s, way=1, c=(246, 250, 232)):
        d = p.d; d.ellipse([x - s * 1.12, y - s * 1.12, x + s * 1.12, y + s * 1.05], fill=(14, 10, 30, 255)); d.ellipse([x - s, y - s, x + s, y + s * 0.8], fill=c + (255,)); d.rectangle([x - s * 0.45 + way * s * 0.25, y + s * 0.3, x + s * 0.45 + way * s * 0.25, y + s * 1.2], fill=c + (255,), outline=(14, 10, 30, 255))
        for e in (-0.12, 0.62): ex = x + way * s * e; d.ellipse([ex - s * 0.26, y - s * 0.2, ex + s * 0.26, y + s * 0.34], fill=(14, 10, 30, 255))
        for e in (-0.2, 0.1, 0.4): ex = x + way * s * 0.25 + (e - 0.1) * s; d.line([(ex, y + s * 0.72), (ex, y + s * 1.15)], fill=(14, 10, 30, 255), width=1)
    def ribs(p, a, b, w, n=5, c=(246, 250, 232), thin=False):
        """A rib cage about the spine from `a` (neck) to `b`."""
        dx, dy = b[0] - a[0], b[1] - a[1]; L = math.hypot(dx, dy); ux, uy = dx / L, dy / L; nx, ny = -uy, ux
        for ow, cc in (((0, c),) if thin else ((4, (14, 10, 30)), (0, c))):
            p.d.line([a, b], fill=cc + (255,), width=3 + ow)
            for i in range(n):
                t = 0.12 + 0.7 * i / (n - 1); m = (a[0] + dx * t, a[1] + dy * t); r = w * (0.72 + 0.5 * math.sin(t * 2.6)); 
                for q in (1, -1): p.d.line([m, (m[0] + nx * q * r * 0.7 - ux * 3, m[1] + ny * q * r * 0.7 - uy * 3), (m[0] + nx * q * r + ux * 4, m[1] + ny * q * r + uy * 4)], fill=cc + (255,), width=(3 if p.k > 1 else 2) + ow, joint='curve')
    def coal(p, x, y, z):
        """A coal between the ribs of the one who lives: it lights the sheet from inside, no outline, no clean rim."""
        l = np.asarray(p.lay).astype(np.float32).copy(); d = np.sqrt(((p.xx - x) / (46 * z)) ** 2 + ((p.yy - y) / (24 * z)) ** 2); f = np.clip(1.15 - d, 0, 1) ** 0.75; f = np.floor(f * 6 + nz(p.xx // 2, p.yy // 2, 4) * 0.9) / 6; f = np.clip(f, 0, 1)[..., None] * (l[..., 3:] > 0); lum = l[..., :3].mean(-1, keepdims=True) / 255
        hot = np.array([200, 44, 24]) * (1 - f) + np.array([255, 150, 58]) * f; l[..., :3] = l[..., :3] * (1 - f * 0.92) + hot * f * 0.92 * (0.42 + 0.72 * lum); p.lay = Image.fromarray(np.clip(l, 0, 255).astype(np.uint8)); p.d = ImageDraw.Draw(p.lay); p.light(x, y + 24 * z, 80 * z, 0.9, EMBER)
    def ember(p, x, y, z):
        R = random.Random(5)
        for q, c in ((10, (190, 36, 18)), (8.4, (240, 84, 26)), (6.4, (255, 156, 54)), (4, (255, 238, 176))): p.d.polygon([(x + math.cos(t) * q * z * R.uniform(0.75, 1.15), y + math.sin(t) * q * z * 0.86 * R.uniform(0.75, 1.15)) for t in [i * math.tau / 9 for i in range(9)]], fill=c + (255,))
        for u in (-5.5, 0.5, 6.5): p.d.line([(x + (u + 2.6) * z, y - 9 * z), (x + u * z, y - 3 * z), (x + (u - 0.4) * z, y + 3 * z), (x + (u + 2.6) * z, y + 9 * z)], fill=(92, 14, 18, 255), width=round(1.7 * z), joint='curve')
    def bones_hero(p, x, y, flip=False):
        """The hero in the light of the lens: dark, and every bone of him to be seen (frame 1386 of his, which faces left)."""
        i = 1386; j, sh = WARRIOR; f = j['frames'][i]; q = j['parts'][f[5]]; im = np.asarray(sh[f[0]].crop((f[1], f[2], f[1] + f[3], f[2] + f[4]))).astype(np.float32).copy(); r, g, b = im[..., 0], im[..., 1], im[..., 2]; steel = (b > 170) & (g > 170) & (r < 230); lum = im[..., :3].mean(-1, keepdims=True); im[..., :3] = np.where(steel[..., None], im[..., :3], lum * np.array([0.16, 0.34, 0.5]) + np.array([4, 18, 40])); im = Image.fromarray(np.clip(im, 0, 255).astype(np.uint8)); k = p.k; ax, ay = q['ax'] * 2, q['ay'] * 2
        if flip: im = im.transpose(Image.FLIP_LEFT_RIGHT)
        ax_ = im.width - ax if flip else ax; im = im.resize((round(im.width * k), round(im.height * k)), 0); p._shadow(im, x - round(ax_ * k), y - round(ay * k), y, (0.75, -0.3)); p._paste(im, x - round(ax_ * k), y - round(ay * k)); w = f[3]
        P = lambda a, b: (x + ((w - a if flip else a) - ax_) * k, y + (b - ay) * k); c = (226, 255, 250); bw = 3 * k
        for a, b in (((33, 33), (20, 45)), ((20, 45), (11, 58)), ((11, 59), (4, 60)), ((37, 33), (51, 45)), ((51, 45), (56, 56)), ((24, 18), (20, 26)), ((20, 26), (29, 30)), ((44, 14), (46, 23)), ((46, 23), (37, 29))): p.bone(P(*a), P(*b), bw, c)
        p.ribs(P(33, 15), P(35, 32), 9 * k, 5, c); p.bone(P(30, 33), P(40, 33), 4 * k, c); p.skull(*P(31, 8), 6.6 * k, 1 if flip else -1, c)
    def bones_bed(p, k, live=False, c=(240, 236, 210)):
        """Who lies under the sheet, seen through it."""
        z = p.k; g = lambda n: k[n]
        if live: p.coal((g('neck')[0] + g('pel')[0]) / 2 + 3 * z, (g('neck')[1] + g('pel')[1]) / 2, z); c = (255, 206, 140)
        for a, b in (('pel', 'knee'), ('knee', 'foot'), ('shL', 'elL'), ('elL', 'haL'), ('shR', 'elR'), ('elR', 'haR')): p.bone(g(a), g(b), 2.6 * z, c)
        p.skull(g('hd')[0], g('hd')[1] - 3 * z, 6.5 * z, -1, c); p.ribs(g('neck'), g('pel'), 9 * z, 5, (255, 150, 66) if live else c, thin=live)
        if live: p.ember((g('neck')[0] + g('pel')[0]) / 2 + 3 * z, (g('neck')[1] + g('pel')[1]) / 2, z)
    def done(p):
        if p.glows:
            l = np.asarray(p.lay).astype(np.float32).copy()
            for gx, gy, r, k, col in p.glows:
                d = np.hypot(p.xx - gx, p.yy - gy) / r; a = l[..., 3] > 90; away = np.sign(p.xx - gx).astype(int); edge_ = a & ~np.where(away > 0, np.roll(a, 4, 1), np.roll(a, -4, 1)); f = np.floor((np.clip(1.1 - d, 0, 1) * 0.55 + edge_ * np.clip(1.5 - d, 0, 1) * 0.9) * 5) / 5 * k; f = np.clip(f, 0, 0.9)[..., None] * (d > 0.16)[..., None]
                l[..., :3] = l[..., :3] * (1 - 0.6 * f) + f * (np.array(col[3], np.float32) * (0.12 + 0.75 * l[..., :3].max(-1, keepdims=True) / 255))
            p.lay = Image.fromarray(np.clip(l, 0, 255).astype(np.uint8))
        s = p.shad.astype(np.float32)[..., None] / 255; b = p.bg * np.clip(p.lit, 0, 3.0) * (1 - 0.55 * s); b = np.where(b > 130, 130 + 112 * (1 - np.exp(-(b - 130) / 130)), b); o = Image.fromarray(np.clip(b, 0, 255).astype(np.uint8)).convert('RGBA'); o.alpha_composite(p.lay)
        q = np.asarray(o.convert('RGB')).astype(np.float32); q = q + p.add_ * (1 - q / 300); return Image.fromarray(np.clip(q, 0, 255).astype(np.uint8))

L, LL = (0.8, -0.28), (-0.8, -0.28)
NEAR, FAR, DARK = 'near', 'far', dict(amb=0.42, tint=(0.8, 0.82, 1.1))
def rows():
    out = []
    # --- his look ---
    a = Panel(NEAR, NAT, seed=1); a.light(396, 262, 250, 0.35); a.frame(TODAY, 80, 330, 278, sh=L); a.hero(1386, 500, 280, sh=L)
    b = Panel(NEAR, NAT, seed=2); b.light(396, 262, 250, 0.35); b.light(290, 262, 150, 0.4, PALE); b.put('look', 330, 278, sh=L); b.hero(1386, 500, 280, sh=L)
    c = Panel(NEAR, NAT, seed=3); c.light(396, 262, 250, 0.35); c.light(180, 262, 140, 0.4, PALE); c.put('carry', 230, 280, sh=L); c.put('lookside', 420, 280, sh=L); c.put('lookback', 610, 270, sh=L)
    out.append(('look', 'HIS LOOK', 'The needle is now as long as he is. He leans on it, strikes with it, and it is his lamp.', None, None, [(a, 'Today.'), (b, 'New. What is in the glass lights him and the floor.'), (c, 'On his shoulder as he walks, at his side, from behind.')]))
    # --- 1 ---
    a = Panel(NEAR, NAT, seed=4); a.light(200, 262, 190, 0.45, PALE); a.light(400, 270, 240, 0.2); a.put('rap1', 300, 282, sh=L); a.hero(1386, 540, 284, sh=L)
    b = Panel(NEAR, NAT, seed=5); b.light(430, 270, 190, 0.6, PALE); b.light(400, 270, 240, 0.2); b.sweep((262, 196), 150, 226, -148, 22, PALE, 0.86, 0.8); b.boards(478, 284, 44, 13, 60); b.put('rap2', 270, 274, sh=L); b.sparks(470, 262, 26, 70, PALE, 0.8); b.hero(1330, 640, 290, True, sh=L)
    c = Panel(NEAR, NAT, seed=6); c.light(480, 270, 180, 0.5, PALE); c.light(400, 270, 240, 0.2); c.boards(528, 288, 40, 9, 26); c.put('rap3', 320, 268, sh=L); c.hero(1210, 414, 304, sh=L); c.sparks(372, 224, 16, 34, [(10, 40, 60)] * 2 + [(90, 220, 240), (160, 245, 250), (240, 255, 255)])
    out.append(('1', 'THE RAP', 'Two light taps to hear where you are hollow, then his whole length comes down. His everyday blow.', 'He strikes like a heron, far out in front. Step IN, under his beak.', 'small: his blow stands; the long needle in both hands is new', [(a, 'Tap, tap. Then up on one leg.'), (b, 'Down: the boards break where it lands.'), (c, 'Close in, it goes over the hero, and he is wide open.')]))
    # --- 2 ---
    a = Panel(NEAR, NAT, amb=0.6, seed=7); k = a.put('lens1', 600, 280, sh=L); a.beam(k['lens'], (215, 272), 16, 112, LAMP, 1.0); a.bones_hero(236, 286, True)
    b = Panel(NEAR, NAT, amb=0.6, seed=8); ks = [b.put('bedlies', x, y, sh=None) for x, y in ((104, 236), (272, 262), (440, 232))]
    k = b.put('lens1', 690, 280, sh=L); b.beam(k['lens'], (250, 244), 16, 104, LAMP, 1.0)
    for i in range(3): b.bones_bed(ks[i], i == 1)
    b.hero(1386, 540, 316, sh=L)
    c = Panel(NEAR, NAT, amb=0.8, seed=9); c.light(520, 262, 170, 0.4, PALE); c.put('bedcut', 384, 272, sh=L); c.sick(144, 150, 268, True, sh=L); c.put('stoop', 590, 268, sh=L, flip=True); c.hero(1166, 278, 306, sh=L)
    out.append(('2', 'THE LENS', '“Say ah.” Its light goes through everything. Whoever it finds, his next blow hurts twice as much.', 'It shows YOU something too: where a heart glows, that one he wakes next. Cut those straps first.', 'large: the light stands; the bones, the glowing heart and the bed that can be cut open are new', [(a, 'In its light the hero is a skeleton.'), (b, 'And so are they. One of the three is alive.'), (c, 'Cut loose, he runs. The Physician finds an empty bed.')]))
    # --- 3 ---
    a = Panel(NEAR, NAT, amb=0.62, seed=10); a.put('needle', 440, 276, sh=L); a.glow(340, 236, 336, 268, 250, 1.0, RED); a.hero(2338, 226, 292, sh=LL)
    b = Panel(NEAR, NAT, amb=0.62, seed=11); b.boards(470, 296, 48, 8, 14); b.put('club1', 350, 280, sh=L); b.glow(280, 150, 330, 272, 230, 0.8, RED); b.hero(1330, 580, 288, True, sh=L)
    c = Panel(NEAR, NAT, amb=0.62, seed=12); c.glow(420, 250, 390, 280, 220, 0.7, GREEN); c.dust(226, 292, 70, 16, 5)
    im = Image.open(f'{S}/act/rat.png').convert('RGBA'); al = im.split()[3]
    for i, (x, o, f) in enumerate(((240, 60, 1), (308, 120, 1))): g = Image.new('RGBA', im.size, GREEN[f] + (255,)); q = np.asarray(al).copy(); q = np.where((q > 90) & (nz(np.mgrid[0:q.shape[0], 0:q.shape[1]][1] / 9, np.mgrid[0:q.shape[0], 0:q.shape[1]][0] / 3, 6) > 0.3), o, 0).astype(np.uint8); g.putalpha(Image.fromarray(q)); t = Image.new('RGBA', (W, H)); t.paste(g, (x - A['rat']['ax'], 286 - A['rat']['ay'])); c.lay.alpha_composite(t)
    c.put('rat', 386, 286, sh=L); c.hero(1386, 552, 300, sh=L)
    d = Panel(NEAR, NAT, amb=0.62, seed=13); d.put('sleep', 420, 276, sh=L); d.glow(A['sleep']['keys']['mid'][0] + 420, A['sleep']['keys']['mid'][1] + 276, 396, 268, 250, 1.0, BLUE); d.hero(1166, 306, 292, sh=LL)
    out.append(('3', 'THE NEEDLE IS FOR HIMSELF', 'He sets it against the boards and leans on it. The colour in the glass is what he will be.', 'Hit his hand while the glass is filling and he grabs the wrong one: the blue.', 'large: three bodies for a while (club arm, on all fours, asleep), the coloured glass, broken boards that stay', [(a, 'Red. You see it before he does it.'), (b, 'One arm like a cask. The floor stays broken.'), (c, 'Green: quick as a rat, on all fours.'), (d, 'Blue: asleep on one leg. Three free blows.')]))
    # --- 4 ---
    a = Panel(NEAR, NAT, seed=14, **DARK); a.lamp(590, 48, 230, 0.9, (520, 270)); a.light(330, 262, 170, 0.5, PALE); k = a.put('fling', 270, 268, sh=LL); q = k['jar']
    a.hero(1386, 640, 290, sh=LL)
    for i, (n, x, y) in enumerate((('leech1', 452, 156), ('leech2', 500, 206), ('leech1', 556, 176), ('leech1', 540, 262), ('leech2', 470, 288))): a.put(n, x, y, sh=L if y > 240 else None)
    a.sparks(q[0] + 40, q[1], 16, 50, PALE, 0.6, 0, 0.5)
    b = Panel(NEAR, NAT, seed=15, **DARK); b.lamp(400, 48, 260, 0.95, (440, 270)); b.light(180, 262, 130, 0.5, PALE); b.put('tall', 150, 276, sh=LL, flip=True)
    for i, (n, x, y) in enumerate((('fat1', 300, 262), ('fat2', 400, 296), ('fat1', 484, 256))):
        b.d.line([(620, 284), (x + 90, y + 3), (x + 24, y)], fill=(12, 30, 54, 255), width=8, joint='curve'); b.d.line([(620, 282), (x + 90, y + 1), (x + 24, y - 1)], fill=(40, 130, 150, 255), width=2)
    for i, (n, x, y) in enumerate((('fat1', 484, 256), ('fat1', 300, 262), ('fat2', 400, 296))): b.put(n, x, y, sh=LL); b.light(x, y, 60, 0.6, LIFE)
    b.hero(1386, 640, 288, sh=L); b.put('leech1', 650, 246, sh=None)
    c = Panel(NEAR, NAT, seed=16, **DARK); c.lamp(456, 48, 260, 0.95, (420, 270)); c.light(180, 262, 130, 0.35, PALE); c.put('lookside', 160, 276, sh=LL, flip=True)
    R = c.R
    for x, y, r in ((420, 292, 40), (580, 262, 26)):
        o = [R.uniform(0.75, 1.15) for _ in range(18)]
        for f, cc in ((1.12, (10, 14, 40)), (1, (20, 96, 122)), (0.62, (70, 210, 220))): c.d.polygon([(x + math.cos(i / 18 * math.tau) * r * f * o[i], y + math.sin(i / 18 * math.tau) * r * 0.42 * f * o[i]) for i in range(18)], fill=cc + (255,))
        c.d.line([(x - r * 0.5, y - r * 0.12), (x - r * 0.1, y - r * 0.2)], fill=(236, 255, 255, 255), width=3)
        for i in range(9): t = R.uniform(0, math.tau); q = r * R.uniform(1.2, 1.8); e = R.uniform(2, 5); c.d.ellipse([x + math.cos(t) * q - e, y + math.sin(t) * q * 0.45 - e * 0.6, x + math.cos(t) * q + e, y + math.sin(t) * q * 0.45 + e * 0.6], fill=(44, 170, 186, 255))
    c.light(430, 280, 90, 0.8, LIFE); c.hero(1358, 436, 288, True, sh=L); c.sparks(436, 220, 30, 80, LIFE, 0.9, None, 0.8); c.put('fat2', 300, 268, sh=LL); c.light(300, 268, 60, 0.6, LIFE)
    out.append(('bar', 'HALF HIS LIFE', 'He turns the lights of the ward out. Only the lamp over his table is left, and from now on it swings.'))
    out.append(('4', 'LEECHES', 'He throws a jar of them. They drink the life out of you, drop off, and crawl home to heal him with it.', 'Leave him alone for a moment. Tread on the full ones before they are home, and you have it back.', 'middling: small creatures of one kind; how they drink, fill and burst', [(a, 'Out of the jar, over the whole floor.'), (b, 'Full of your light and slow, all on the way to him.'), (c, 'Under the boot. What they drank is yours again.')]))
    # --- 5 ---
    a = Panel(FAR, FAT, seed=17, **DARK); a.lamp(390, 36, 220, 1.0, (470, 246)); a.dust(110, 262, 110, 22, 3); a.dust(210, 270, 60, 14, 9)
    a.put('run1', 210, 254, sh=LL); a.hero(1386, 470, 268, sh=LL)
    b = Panel(NEAR, NAT, seed=18, **DARK); b.lamp(610, 52, 260, 1.2, (656, 270)); b.dust(110, 290, 110, 24, 3); b.put('run', 250, 278, sh=LL); b.laid(393, 240)
    c = Panel(NEAR, NAT, amb=0.26, tint=(0.8, 0.82, 1.1), seed=19); c.lamp(420, 48, 250, 1.6, (400, 272)); c.put('bedflat', 430, 282, sh=None); c.put('op2', 268, 266, sh=LL); c.feathers(420, 200, 46, 120); c.hero(1166, 150, 292, sh=LL)
    out.append(('5', 'THE BED ON WHEELS', '“Hold still. This won\'t hurt.” He comes behind it at a run, scoops you up and wheels you to his table.', 'Roll off before the lamp. He operates all the same, bent deep over an empty bed.', 'large: a bed that carries the hero, the swinging lamp; his operation stands and gets bigger', [(a, 'You hear the wheels first.'), (b, 'Scooped up. The lamp comes nearer.'), (c, 'Off in time: feathers, and his back to you.')]))
    # --- his end ---
    a = Panel(NEAR, NAT, seed=20, **DARK); a.lamp(330, 46, 290, 1.15, (400, 272)); a.sick(81, 716, 256, True, sh=L); a.sick(243, 566, 226, True, sh=L); a.sick(243, 620, 240, True, sh=L); a.put('last', 430, 284, sh=L); a.hero(2338, 210, 292, sh=LL)
    b = Panel(NEAR, NAT, seed=21, **DARK); b.lamp(410, 52, 280, 1.3, (412, 274)); b.sick(144, 236, 262, sh=L); b.sick(117, 596, 252, True, sh=L); b.sick(63, 330, 236, sh=L); b.put('bedbeak', 412, 284, sh=L); b.hero(1386, 700, 292, sh=L)
    c = Panel(NEAR, NAT, amb=1.25, tint=(1.12, 1.04, 0.92), seed=22); c.light(410, 270, 330, 0.9); c.put('bedhat', 412, 284, sh=L); c.hero(1386, 640, 292, sh=L); c.sick(18, 190, 270, sh=L); c.sick(108, 104, 250, sh=L)
    c.lamp(430, 52, 0, lit=False)
    for i in range(9): x, y, q = 418 + 7 * math.sin(i * 0.8) + i * 2, 96 + i * 9, 7 - 0.5 * i; c.d.polygon([(x - q, y), (x - 1, y - 6), (x + q, y - 1), (x + 2, y + 6)], fill=((176, 164, 180), (140, 128, 152), (116, 104, 132))[i // 3] + (210 - 14 * i,))
    out.append(('6', 'HIS END', '“Your last words, please.” But everyone you cut loose comes back, and now HE lies in the bed.', None, 'large: a scene of its own; his patients, the bed, the sheet, the lamp that goes out', [(a, 'He hauls off, and it does not come down. Somebody is holding it.'), (b, 'Straps on, lamp down. His own bed.'), (c, 'They draw the sheet up: nobody there. The lamp goes out, light in every window.')]))
    return out
NAT, FAT = (0, 0), (0, 0)
def page(rs, name):
    o = Image.new('RGB', (2400, 3300), (236, 234, 238)); d = ImageDraw.Draw(o); d.text((8, 8), 'THE PHYSICIAN: HIS FIGHT, DRAWN', font=FN(27), fill=(24, 20, 40)); d.text((8 + d.textlength('THE PHYSICIAN: HIS FIGHT, DRAWN', font=FN(27)) + 14, 15), 'He treats you, he treats himself, and he is his own last patient. Nothing of this is built.', font=FN(18, False), fill=(96, 90, 110)); y = 48
    for r in rs:
        if r[0] == 'bar': d.rectangle([0, y, 2400, y + 31], fill=(26, 22, 38)); d.text((8, y + 5), r[1], font=FN(19), fill=(255, 208, 96)); d.text((8 + d.textlength(r[1], font=FN(19)) + 22, y + 7), r[2], font=FN(17, False), fill=(232, 228, 240)); y += 37; continue
        no, nm, what, work, cost, ps = r; t = (no + '  ' if no != 'look' else '') + nm; d.text((8, y), t, font=FN(19), fill=(170, 24, 70)); d.text((8 + d.textlength(t, font=FN(19)) + 16, y + 2), what, font=FN(17), fill=(24, 20, 40)); y += 25; x = 8
        if work: d.text((x, y), 'What you work out:', font=FN(15), fill=(16, 106, 122)); x += d.textlength('What you work out:', font=FN(15)) + 7; d.text((x, y), work, font=FN(15, False), fill=(28, 24, 40)); x += d.textlength(work, font=FN(15, False)) + 34
        if cost: d.text((x, y), 'To build:', font=FN(15), fill=(110, 100, 120)); d.text((x + d.textlength('To build:', font=FN(15)) + 7, y), cost, font=FN(15, False), fill=(90, 86, 104))
        if work or cost: y += 21
        n = len(ps); w = (2384 - 7 * (n - 1)) // n
        for i, (p, cap) in enumerate(ps): im = p.done(); q = CUT.get((no, i), (W - w) // 2) if n > 3 else 0; X = 8 + i * (w + 7); o.paste(im.crop((q, 0, q + w, H)), (X, y)); d.text((X + 2, y + H + 2), cap, font=FN(16, False), fill=(28, 24, 40))
        y += H + 26
    o.crop((0, 0, 2400, y + 2)).save(f'{OUT}/{name}', optimize=True); print(name, 2400, y + 2)
CUT = {}
def shapes(rs, name):
    """The same moments as black shapes: he is black, what stands about grey, the hero and his patients pale."""
    q = [(r[1], ps[0]) for r in rs if r[0] != 'bar' for ps in r[-1]]; C = 4; w, h = W * 3 // 4, H * 3 // 4; o = Image.new('RGB', (C * (w + 6) + 6, 40 + ((len(q) + C - 1) // C) * (h + 26)), (236, 234, 238)); d = ImageDraw.Draw(o); d.text((8, 8), 'THE PHYSICIAN: BLACK SHAPES', font=FN(20), fill=(24, 20, 40))
    for i, (nm, p) in enumerate(q):
        t = Image.new('RGBA', (W, H), (250, 250, 252, 255))
        for kind, c in (('thing', (150, 146, 164)), ('you', (182, 206, 214)), ('him', (0, 0, 0))):
            for im, x, y, k in p.sil:
                if k == kind: z = Image.new('RGBA', im.size, c + (255,)); z.putalpha(im.split()[3].point(lambda v: 255 if v > 90 else 0)); l = Image.new('RGBA', (W, H)); l.paste(z, (x, y)); t.alpha_composite(l)
        X, Y = 6 + i % C * (w + 6), 40 + i // C * (h + 26); o.paste(t.convert('RGB').resize((w, h), Image.LANCZOS), (X, Y)); d.text((X + 2, Y + h + 2), nm, font=FN(14, False), fill=(28, 24, 40))
    o.save(f'{OUT}/{name}', optimize=True); print(name, o.size)
if __name__ == '__main__': r = rows(); page(r, 'fight_drawn.png'); shapes(r, 'shapes.png')
