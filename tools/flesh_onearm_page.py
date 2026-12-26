# The Fleshmancer: one great arm, his two blows, and the heart in the open: stills in his own hall. Nothing of it is built. The layers come from tools/flesh_onearm_look.ts and
# tools/flesh_open_look.ts; the hall is the running game's own, nobody in it (docs/audit/2026-12-25/flesh-one-arm-2/hall.png: `--only=fleshfight --what=hall`, twenty phone pictures laid together).
#   python3 tools/flesh_onearm_page.py <scratch> <out dir> [still,still]      <scratch>/oa: him;  /op: the heart, the floor's layers;  /flat: what this leaves for `pages`
#   python3 tools/flesh_onearm_page.py <scratch> <out dir> pages              afterwards: all of them small, and the flat shapes; `sides`: his great moments flat, from all eight sides; `beside`: his arm beside the drawn page's
# Every still: <n>_<name>.png, the phone's whole picture (1266 x 584), and <n>_<name>_close.png, a piece of it three times enlarged.
import json, math, os, random, sys
import numpy as np
from PIL import Image, ImageDraw
W, H = 1266, 584
FIRE = [(76, 12, 60), (150, 24, 84), (255, 79, 138), (255, 176, 112), (255, 244, 200)]
CYAN = [(20, 90, 110), (60, 180, 210), (90, 220, 240), (170, 246, 255), (255, 255, 255)]
STONE = [(24, 20, 40), (44, 38, 62), (74, 66, 92), (112, 104, 126), (170, 164, 180)]
HERE = os.path.dirname(os.path.abspath(__file__)) + '/../'
def nz(x, y, s):
    v = np.sin(np.floor(x) * 12.9898 + np.floor(y) * 78.233 + s * 37.7) * 43758.5453; return v - np.floor(v)
PAN = np.asarray(Image.open(HERE + 'docs/audit/2026-12-25/flesh-one-arm-2/hall.png').convert('RGB')).astype(np.float32)
# (the paving's own joints: a corner of a flag, and a flag's half ways)
VX, VY = 961, 515
# (without his dead on the floor: each covered with paving of its own kind from beside it, moved by whole flags)
BODIES = [((750, 427), (112, 24)), ((1119, 387), (-96, 16)), ((1150, 489), (-96, 32)), ((977, 568), (-128, -32)), ((675, 612), (-96, 48)), ((936, 684), (-112, 24))]
def bare(keep=()):
    p = PAN.copy()
    for i, ((x, y), (dx, dy)) in enumerate(BODIES):
        if i in keep: continue
        yy, xx = np.mgrid[-28:30, -50:52]; e = np.hypot(xx / 48, yy / 27) + 0.12 * (nz(xx / 3, yy / 2, i) - 0.5); q = PAN[y - 28 + dy:y + 30 + dy, x - 50 + dx:x + 52 + dx]; o = PAN[y - 28:y + 30, x - 50:x + 52]
        # (its light carried over from the ring round it, in a slope from side to side)
        ring = (e > 0.98) & (e < 1.2); A = np.stack([np.ones_like(xx), xx / 50, yy / 28], -1).astype(np.float32); m = e < 1
        for c in range(3): w = np.linalg.lstsq(A[ring], (o[..., c] - q[..., c])[ring], rcond=None)[0]; t = q[..., c] + A @ w; p[y - 28:y + 30, x - 50:x + 52, c][m] = np.clip(t, 0, 255)[m]
    return p
HERO = HERE + 'godot/assets/heroes/'; HJ = json.load(open(HERO + 'warrior.json')); HS = [Image.open(HERO + n).convert('RGBA') for n in HJ['sheets']]
GL, DL, CL, RUNR = 1924, 1100, 1210, 1386
class Scene:
    """`at`: the place of the hall (its own dots) at the middle of the phone's picture. `dusk`: how far the hall's own light has gone. Places are given in the hall's dots."""
    def __init__(p, at, hall=None, dusk=0.0, seed=1):
        p.x0, p.y0 = int(at[0] - W // 2), int(at[1] - H // 2); p.R = random.Random(seed); yy, xx = np.mgrid[0:H, 0:W]; p.yy, p.xx = yy.astype(np.float32), xx.astype(np.float32); g = PAN if hall is None else hall
        p.bg = g[p.y0:p.y0 + H, p.x0:p.x0 + W].copy(); p.bg *= np.array([1 - 0.5 * dusk, 1 - 0.55 * dusk, 1 - 0.28 * dusk]); p.src = p.bg.copy()
        p.gain = np.zeros((H, W, 3), np.float32); p.shad = np.zeros((H, W), bool); p.over = []; p.under = p.deep = None; p.solid, p.lies, p.other = [], np.zeros((H, W), bool), []
        # (whose flag each dot is on, and where that flag's middle is)
        X, Y = p.xx + p.x0 - VX, p.yy + p.y0 - VY; a, b = (X / 16 + Y / 8) / 2, (Y / 8 - X / 16) / 2; i, j = np.floor(a), np.floor(b); p.fx, p.fy = 16 * (i - j) + VX - p.x0, 8 * (i + j) + 8 + VY - p.y0; p.fr = nz(i, j, 5)
    def P(p, x, y): return x - p.x0, y - p.y0
    # --- LIGHT: it falls on the paving flag by flag, each stone with its own step, its edge broken in the floor's own dots; it lies on what is there, it is no paint
    def light(p, x, y, r, k, col, flat=0.5, steps=7, even=0.0):
        X, Y = p.P(x, y); d1 = np.hypot((p.xx - X) / r, (p.yy - Y) / (r * flat)); d2 = np.hypot((p.fx - X) / r, (p.fy - Y) / (r * flat)); d = 0.45 * d1 + 0.55 * d2 + 0.1 * (p.fr - 0.5) + 0.04 * (nz(p.xx / 2, p.yy, 3) - 0.5); q = np.clip(1.04 - d, 0, 1) ** 1.35
        p.gain += (np.ceil(q * steps - 0.3 + 0.3 * (((p.xx + p.yy) % 2) - 0.5)).clip(0, steps) / steps * k)[..., None] * np.array(col, np.float32) / 255 * (1 - even * p.shad)[..., None]
    # --- THE PAVING ITSELF, cut out along its joints
    def flag(p, i, j): return VX + 16 * (i - j), VY + 8 * (i + j) + 8
    def flagat(p, x, y): a, b = ((x - VX) / 16 + (y - VY) / 8) / 2, ((y - VY) / 8 - (x - VX) / 16) / 2; return math.floor(a), math.floor(b)
    def cells(p, x, y, rx, ry):
        i0, j0 = p.flagat(x, y); n = int(max(rx / 16, ry / 8)) + 4
        for i in range(i0 - n, i0 + n + 1):
            for j in range(j0 - n, j0 + n + 1):
                cx, cy = p.flag(i, j); d = math.hypot((cx - x) / rx, (cy - y) / ry)
                if d < 1.6: yield i, j, cx, cy, d
    def put(p, y, t, x=0, yy=0):
        if t is not None: p.over.append((y, t if isinstance(t, tuple) else (t, x, yy)))
    def lift(p, i, j, up, tilt=(0, 0), tone=1.0, shift=(0, 0), size=(1, 1), th=6):
        """One flag (or `size` of them) lifted by `up` dots and tipped, its thickness under it: a small picture and where it goes."""
        a, b = size; cx, cy = p.flag(i, j); X, Y = p.P(cx, cy); q = [(X + 16 * (u - v), Y - 8 + 8 * (u + v)) for u, v in ((0, 0), (a, 0), (a, b), (0, b))]; xs0, ys0 = [v[0] for v in q], [v[1] for v in q]
        if min(xs0) < 1 or max(xs0) > W - 2 or min(ys0) < 1 or max(ys0) > H - 2: return None
        x0, x1, y0, y1 = int(min(xs0)), int(max(xs0)) + 1, int(min(ys0)), int(max(ys0)) + 1; mx, my = (x0 + x1) / 2, (y0 + y1) / 2; z = lambda x, y: up + tilt[0] * (x - mx) / (x1 - x0) * 2 + tilt[1] * (y - my) / (y1 - y0) * 2
        P0 = [(x + shift[0], y + shift[1] - z(x, y)) for x, y in q]; ox, oy = int(min(v[0] for v in P0)) - 2, int(min(v[1] for v in P0)) - 2; w, h = int(max(v[0] for v in P0)) - ox + 4, int(max(v[1] for v in P0)) - oy + th + 4; P2 = [(x - ox, y - oy) for x, y in P0]
        t = Image.new('RGBA', (w, h)); d = ImageDraw.Draw(t); src = p.src; base = src[y0:y1, x0:x1].reshape(-1, 3); c = np.median(base, 0) * tone; lit = 1.04 + 0.014 * (-tilt[0] + tilt[1]); dk, md = tuple(int(v * 0.4) for v in c), tuple(int(v * 0.68) for v in c)
        d.polygon([P2[3], P2[2], (P2[2][0], P2[2][1] + th), (P2[3][0], P2[3][1] + th)], fill=md + (255,)); d.polygon([P2[2], P2[1], (P2[1][0], P2[1][1] + th), (P2[2][0], P2[2][1] + th)], fill=dk + (255,))
        # (its face: the very dots of the floor)
        m = Image.new('L', (w, h)); ImageDraw.Draw(m).polygon(P2, fill=255); ys, xs = np.nonzero(np.asarray(m)); A = np.array([[P2[1][0] - P2[0][0], P2[3][0] - P2[0][0]], [P2[1][1] - P2[0][1], P2[3][1] - P2[0][1]]])
        if len(ys) and abs(np.linalg.det(A)) > 20:
            uv = np.clip(np.linalg.inv(A) @ np.stack([xs + 0.5 - P2[0][0], ys + 0.5 - P2[0][1]]), 0, 0.999); sx = q[0][0] + (q[1][0] - q[0][0]) * uv[0] + (q[3][0] - q[0][0]) * uv[1]; sy = q[0][1] + (q[1][1] - q[0][1]) * uv[0] + (q[3][1] - q[0][1]) * uv[1]
            n = np.asarray(t).copy(); n[ys, xs, :3] = np.clip(src[np.clip(sy.astype(int), 0, H - 1), np.clip(sx.astype(int), 0, W - 1)] * np.clip(lit, 0.75, 1.5) * tone, 0, 255); n[ys, xs, 3] = 255; t = Image.fromarray(n)
        ImageDraw.Draw(t).line([P2[3], P2[0], P2[1]], fill=tuple(int(min(255, v * 1.7 + 14)) for v in c) + (255,)); return (t, ox, oy, 'lit')
    def hollow(p, i, j, k=0.5, size=(1, 1)):
        for a in range(size[0]):
            for b in range(size[1]): cx, cy = p.flag(i + a, j + b); X, Y = p.P(cx, cy); p.hole([(X, Y - 8), (X + 16, Y), (X, Y + 8), (X - 16, Y)], k)
    def heave(p, x, y, rx, ry, how, big=0.5, empty=0.52):
        """Flags round (x, y): `how(d, angle, rnd)` gives (up, tilt x, tilt y) or None to leave one lying. Returned from the far ones to the near."""
        L = []; used = set()
        for i, j, cx, cy, d in sorted(p.cells(x, y, rx, ry), key=lambda c: c[3]):
            if (i, j) in used: continue
            r = p.R.random; s = (1, 1)
            if r() < big: s = p.R.choice([(2, 1), (1, 2), (2, 2)])
            if any((i + a, j + b) in used for a in range(s[0]) for b in range(s[1])): s = (1, 1)
            h = how(d, math.atan2((cy - y) / ry, (cx - x) / rx), r)
            if h is None: continue
            used |= {(i + a, j + b) for a in range(s[0]) for b in range(s[1])}; L.append((cy + 8 * (s[0] + s[1] - 2) / 2, i, j, h, s))
        for _, i, j, h, s in L: p.hollow(i, j, empty, s)
        return [(cy, p.lift(i, j, h[0], h[1:], size=s)) for cy, i, j, h, s in L]
    def crack(p, x, y, r0, r1, n, seed=0, k=0.34):
        """Cracks that run out from (x, y): jagged, each of its own length, forked once, thinner outward; a lit lower lip."""
        R = random.Random(seed); m = Image.new('L', (W, H)); d = ImageDraw.Draw(m); X, Y = p.P(x, y); a0 = R.uniform(0, 6.28)
        for i in range(n):
            a = a0 + (i + 0.7 * R.random()) * math.tau / n; q, e = R.uniform(0.6, 1) * r0, R.uniform(0.55, 1) * r1; pts = []
            while q < e: pts.append((X + math.cos(a) * q, Y + math.sin(a) * q * 0.5)); q += R.uniform(8, 17); a += R.uniform(-0.3, 0.3)
            for u, (v, w) in enumerate(zip(pts, pts[1:])): d.line([v, w], fill=255, width=3 if u < 1 else 2 if u < len(pts) * 0.5 else 1)
            if len(pts) > 3: u = pts[len(pts) // 2]; b = a + R.choice([-0.7, 0.7]); d.line([u, (u[0] + math.cos(b) * 17, u[1] + math.sin(b) * 9)], fill=255)
        m = np.asarray(m) > 0; lip = np.zeros_like(m); lip[1:] = m[:-1]; p.bg[m] *= k; p.src[m] *= k; p.bg[lip & ~m] *= 1.5
    def crater(p, x, y, rx, ry, deep=7.0, seed=0, yb=None, yf=None, hide=0.55):
        """Where something very heavy came down: the flags in the middle gone into the ground, broken; round them the next ones tipped, their outer edge up; cracks out into the floor."""
        R = random.Random(seed); p.crack(x, y, rx * 1.05, rx * 2.0, 8, seed)
        for i, j, cx, cy, d in p.cells(x, y, rx, ry):
            if d < 0.78: X, Y = p.P(cx, cy); c = R.uniform(0.3, 0.52); p.hole([(X, Y - 8), (X + 16, Y), (X, Y + 8), (X - 16, Y)], c); s_ = R.choice([-1, 1]); p.hole([(X - 12, Y - 1), (X + 12 * s_, Y + 5 * s_), (X + 13 * s_, Y + 3 * s_)], 0.5)
        def how(d, a, r):
            if d < 0.78 or d > 1.42 or r() < 0.1 or (math.sin(a) > hide and d < 1.0): return None
            T = deep * (1.5 - d) * (0.8 + 0.8 * r()); T = min(T, 5.5) if math.sin(a) > 0.35 else T; return (T + 1, T * math.cos(a) + 3 * (r() - 0.5), T * math.sin(a) + 3 * (r() - 0.5))
        for cy, t in p.heave(x, y, rx, ry, how, 0.3, 0.42): p.put((y - 30 if yb is None else yb) + 0.01 * cy if cy < y + 6 else (y + 30 if yf is None else yf) + 0.01 * cy, t)
    def fly(p, x, y, L, y_=None):
        """Flags in the air, each thrown out of the floor by itself, turning over: `L`: (dx, dy, up, tilt x, tilt y, size); its place on the floor is empty, its shade under it."""
        for dx, dy, up, tx, ty, s in L:
            i, j = p.flagat(x + dx, y + dy); t = p.lift(i, j, up, (tx, ty), size=s); p.hollow(i, j, 0.5, s); cx, cy = p.flag(i, j); X, Y = p.P(cx + up * 0.62, cy - up * 0.24); m = Image.new('L', (W, H)); ImageDraw.Draw(m).polygon([(X, Y - 6), (X + 12 * s[0], Y + 2), (X, Y + 6 * s[1]), (X - 12, Y)], fill=255); p.shad |= np.asarray(m) > 0
            p.put((y_ or y + 40) + 0.01 * up, t)
    def ridge(p, line, wide, high, gaps=0.16, at=0):
        """THE SLABS HEAVED OVER WHAT LIES UNDER THEM, along `line` (the hall's dots): a roof of them, tipped to both sides, some gone, so that one sees what is there."""
        L = np.array(line, float); seg = L[1:] - L[:-1]; n = len(L); used = set(); out = []
        for i0, j0 in sorted({p.flagat(x + dx, y + dy) for x, y in L[::3] for dx in range(-int(wide), int(wide) + 1, 12) for dy in range(-int(wide * 0.5), int(wide * 0.5) + 1, 6)}, key=lambda v: v[0] + v[1]):
            if (i0, j0) in used: continue
            cx, cy = p.flag(i0, j0); D = np.hypot(L[:, 0] - cx, (L[:, 1] - cy) * 2); k = int(D.argmin()); e = D[k] / wide
            if e > 1 or (e > 0.7 and p.R.random() < 0.4): continue
            if e < 0.42 and p.R.random() < gaps: p.hollow(i0, j0, 0.42); continue
            s = (1, 1)
            if e > 0.3 and p.R.random() < 0.35: s = p.R.choice([(2, 1), (1, 2)]); s = (1, 1) if any((i0 + a, j0 + b) in used for a in range(s[0]) for b in range(s[1])) else s
            used |= {(i0 + a, j0 + b) for a in range(s[0]) for b in range(s[1])}; u = k / max(1, n - 1); h = high * (0.45 + 0.75 * math.sin(math.pi * min(1, max(0, 0.12 + 0.76 * u)))) * (0.8 + 0.4 * p.R.random()); vx, vy = L[k][0] - cx, (L[k][1] - cy) * 2; q = math.hypot(vx, vy) or 1; T = 0.62 * h * (1 if e > 0.16 else 0.4)
            p.hollow(i0, j0, 0.6, s); out.append((cy + at, p.lift(i0, j0, h * (1 - 0.8 * e) + 1.5, (T * vx / q + 4 * (p.R.random() - 0.5), T * vy / q + 4 * (p.R.random() - 0.5)), size=s)))
        for y, t in out: p.put(y, t)
    def hole(p, q, k):
        m = Image.new('L', (W, H)); ImageDraw.Draw(m).polygon(q, fill=255); p.bg[np.asarray(m) > 0] *= k
    def pit(p, x, y, rx, ry, seed=3, glow=0.0, col=(255, 70, 90)):
        """The hole: its edge goes along the joints; the paving's thickness at its far side; red deep down."""
        m = Image.new('L', (W, H)); d = ImageDraw.Draw(m); R = random.Random(seed)
        for i, j, cx, cy, e in p.cells(x, y, rx, ry):
            if e < 1.02 + 0.14 * (R.random() - 0.5): X, Y = p.P(cx, cy); d.polygon([(X, Y - 9), (X + 17, Y), (X, Y + 9), (X - 17, Y)], fill=255)
        m = np.asarray(m) > 0; X, Y = p.P(x, y); dn = np.zeros_like(m); dn[7:] = m[:-7]; wall = m & ~dn; far = np.hypot((p.xx - X) / rx, (p.yy - Y - 6) / ry); t = np.clip(1.1 - far, 0, 1)
        q = np.floor(t * 4 + 0.5 * ((p.xx + p.yy) % 2) + 1.6 * (nz(p.xx / 13, p.yy / 5, 8) - 0.5)) / 4; c = np.array([20, 8, 30]) + q[..., None] * (np.array([64, 12, 44]) + 0.5 * glow * np.array(col) * 0.6); p.bg[m] = np.maximum(c, 6)[m]; p.under = m; p.bg[wall] = (np.array([70, 56, 92]) * (0.8 + 0.3 * nz(p.xx / 9, 0 * p.yy, 2)[..., None]))[wall]
    # --- what stands and lies in it
    def lay(p, name, x, y, tone=None, d='op', crop=None):
        im = Image.open(f'{S}/{d}/{name}.png').convert('RGBA'); ax, ay = (700, 480) if d == 'op' else (450, 480); X, Y = p.P(x, y); t = Image.new('RGBA', (W, H)); t.paste(im, (int(X - ax), int(Y - ay))); q = np.asarray(t).copy()
        if crop is not None: q[~crop(p.xx + p.x0, p.yy + p.y0)] = 0
        if tone: q = np.clip(q.astype(np.float32) * np.array([*tone, 1]), 0, 255).astype(np.uint8)
        q = Image.fromarray(q); p.solid.append(q); return q
    def onfloor(p, t):
        """Laid into the floor: it takes the floor's light."""
        q = np.asarray(t).astype(np.float32); m = q[..., 3:] / 255; p.bg = p.bg * (1 - m) + q[..., :3] * m; p.lies |= m[..., 0] > 0.5
    def shade(p, name, x, y, d='oa', crop=None):
        im = Image.open(f'{S}/{d}/{name}_sh.png'); ax, ay = (700, 480) if d == 'op' else (450, 480); X, Y = p.P(x, y); t = Image.new('RGBA', (W, H)); t.paste(im, (int(X - ax), int(Y - ay))); m = np.asarray(t)[..., 3] > 0
        if crop is not None: m &= crop(p.xx + p.x0, p.yy + p.y0)
        p.shad |= m
    def him(p, name, x, y, tone=None, y_=None): p.shade(name, x, y); p.put(y_ or y, p.lay(name, x, y, tone, d='oa'))
    def ghosts(p, base, names, x, y, cx, cy, k=0.78, y_=None):
        """Where the great arm was a moment ago: only what the figure itself does not cover, torn into streaks along its way round (cx, cy), the older the thinner."""
        b = np.asarray(p.lay(base, x, y, d='oa'))[..., 3] > 0; X, Y = p.P(cx, cy); r = np.hypot(p.xx - X, (p.yy - Y) * 2); a = np.arctan2((p.yy - Y) * 2, p.xx - X)
        for i, n in enumerate(names):
            q = np.asarray(p.lay(n, x, y, d='oa')).astype(np.float32).copy(); m = (q[..., 3] > 0) & ~b; f = k * (0.58 ** i); n_ = 0.7 * nz(r / 4.5, a * 5 + 3 * nz(r / 4.5, 0 * a, 4), i + 3) + 0.3 * nz(r / 2, a * 14, i + 5); q[..., :3] = q[..., :3] * 0.78 + np.array([44, 16, 34]); q[..., 3] = np.where(m & (n_ < f), 165 - 45 * i, 0); p.put((y_ or y) - 2 - i, Image.fromarray(np.clip(q, 0, 255).astype(np.uint8)))
    def hero(p, i, x, y, up=0, y_=None, turn=0):
        f = HJ['frames'][i]; q = HJ['parts'][f[5]]; im = HS[f[0]].crop((f[1], f[2], f[1] + f[3], f[2] + f[4])); ax, ay = round(q['ax'] * 2), round(q['ay'] * 2)
        X, Y = p.P(x, y); t = Image.new('RGBA', (W, H)); t.paste(im, (int(X - ax), int(Y - ay - up)))
        if turn: t = t.rotate(turn, Image.NEAREST, center=(X, Y - up - 28))
        a = np.asarray(t)[..., 3] > 60; ys, xs = np.nonzero(a); zz = np.maximum(0, Y - ys); sx = np.clip((xs + zz * 0.62).astype(int), 0, W - 1); sy = np.clip((Y - zz * 0.24).astype(int), 0, H - 1); p.shad[sy, sx] = True; p.shad[np.clip(sy + 1, 0, H - 1), sx] = True; p.put(y_ or y, t); p.other.append(t); p.light(x, y, 70, 0.4, (90, 210, 235))
    def draw(p, y, f): t = Image.new('RGBA', (W, H)); f(ImageDraw.Draw(t)); p.put(y, t)
    # --- dust off the floor: in the floor's own colour, lighter than it; torn streaks that run the way they were thrown, thick where they start; never a round patch
    def dustmask(p, m1, m2, y):
        """`m1` thin, `m2` thick. Ground stone in the light that is there; the thick of it lit along its upper edge, dark below."""
        c = np.array([128, 112, 130], np.float32) * (0.58 + 0.52 * np.minimum(p.gain, 1.15)); up, lo = m2.copy(), m2.copy(); up[2:] &= ~m2[:-2]; lo[:-2] &= ~m2[2:]
        q = np.zeros((H, W, 4), np.float32); q[..., :3] = np.clip(c * np.where(up, 1.34, np.where(lo, 0.74, 1))[..., None], 0, 236); q[..., 3] = np.where(m2, 208, np.where(m1, 104, 0)); p.put(y, Image.fromarray(q.astype(np.uint8)))
    def burst(p, x, y, rx, ry, seed=0, k=1.0, y_=None, way=None, arc=math.pi):
        """Dust thrown out along the floor from where something heavy came down (or only `way`, radians, `arc` to either side): it goes in tongues, no two of a length, bare floor between them;
        each tongue a row of lumps, small where it starts, biggest near its end, risen a little, torn at their edges; each lump lit from above, dark below."""
        X, Y = p.P(x, y); R = random.Random(seed * 7 + 1); L = []; n = max(3, int(round(7 * k * (1 if way is None else min(1, arc / 2)))))
        for c in range(n):
            a0 = ((c + 0.75 * R.random()) / n * 2 - 1) * (math.pi if way is None else arc) + (0 if way is None else way); far = R.uniform(0.62, 1.12); m = R.choice([3, 4, 4, 5])
            for q in range(m):
                v = q / (m - 1); u = 0.34 + (far - 0.34) * v; s = rx * (0.055 + 0.085 * math.sin(math.pi * (0.16 + 0.66 * v))) * R.uniform(0.75, 1.3); a = a0 + R.uniform(-0.16, 0.16)
                L.append((X + math.cos(a) * u * rx, Y + math.sin(a) * u * ry - s * (0.2 + 0.5 * v), s, 0.2 + 0.75 * v ** 1.6, R.randrange(99)))
                if R.random() < 0.55: L.append((X + math.cos(a + 0.2) * u * rx, Y + math.sin(a + 0.2) * u * ry - s * 0.1, s * 0.55, 0.5, R.randrange(99)))
        q = np.zeros((H, W, 4), np.float32); lit = 0.6 + 0.5 * np.minimum(p.gain, 1.1)
        for cx, cy, s, old, sd in sorted(L, key=lambda v: v[1]):
            # (its edge is scalloped like a cloud's, no two bulges alike; three flat tones, the lit one a smaller cloud on its shoulder)
            dx, dy = (p.xx - cx) / s, (p.yy - cy) / (s * 0.66); d, t = np.hypot(dx, dy), np.arctan2(dy, dx); k = 5 + sd % 3; f1 = sd * 0.7
            edge = 0.74 + 0.27 * np.abs(np.sin(k * t / 2 + f1)) * (0.75 + 0.25 * np.sin(t * 2 + sd)) + 0.05 * np.sin(t * 9 + sd); m = d < edge
            e = np.hypot(dx + 0.2, dy + 0.34); t2 = np.arctan2(dy + 0.34, dx + 0.2); top = e < 0.6 * (0.76 + 0.3 * np.abs(np.sin((k - 1) * t2 / 2 + f1 + 1))); low = np.hypot(dx + 0.1, dy + 0.3) > 0.98 * (0.8 + 0.2 * np.abs(np.sin(k * t / 2 + f1 + 0.6)))
            q[m, :3] = (np.array([122, 106, 126], np.float32) * lit * np.where(top, 1.34, np.where(low, 0.72, 1.02))[..., None])[m]; q[m, 3] = 228 - 104 * old
        q[..., :3] = np.clip(q[..., :3], 0, 232); p.put(y_ or y + 2, Image.fromarray(q.astype(np.uint8)))
    def sweep(p, x, y, a0, a1, r0, r1, seed=0, k=1.0, y_=None):
        """What the great hand tears off the floor as it goes round: ONE torn sheet from where it has been (`a0`, radians round (x, y), the picture's way) to where it is (`a1`): broad and thick at the
        hand, narrower and in rags behind it, gone before it is half way round. No lines, no hoop."""
        X, Y = p.P(x, y); dx, dy = p.xx - X, (p.yy - Y) * 2; r = np.hypot(dx, dy); a = np.arctan2(dy, dx); s = 1 if a1 > a0 else -1; u = (((a - a0) * s) % (2 * math.pi)) / abs(a1 - a0); mid = r1 - 0.36 * (r1 - r0); w = (r1 - r0) * (0.1 + 0.42 * np.clip(u, 0, 1) ** 1.6)
        n1 = nz(r / 13 + 1.6 * nz(a * 5, 0 * a, 7), a * 6.5 + 2.2 * nz(r / 13, 0 * a, 9), seed); n2 = nz(r / 5, a * 15 + 3 * nz(r / 5, 0 * a, 8), seed + 1); v = np.abs(r - mid - 5 * (n1 - 0.5)) / w; f = np.where((u < 1) & (v < 1.15), np.clip((u - 0.3) / 0.7, 0, 1) ** 1.1 * np.clip(1.2 - v, 0, 1) ** 0.6, 0)
        n = 0.62 * n1 + 0.38 * n2; p.dustmask(n < 0.86 * f * k, n < 0.42 * f * k, y_ or y - 40)
    def bits(p, x, y, n, r, up, col=STONE, y_=None, big=4, way=None, arc=0.7):
        """Splinters of the paving in the air, each with corners; its small shade under it."""
        def f(d):
            X, Y = p.P(x, y)
            for _ in range(n):
                a = p.R.uniform(0, math.tau) if way is None else way + p.R.uniform(-arc, arc); q = r * p.R.uniform(0.3, 1); u, w, z = X + math.cos(a) * q, Y + math.sin(a) * q * 0.45, up * p.R.random() ** 1.5; s = p.R.uniform(1.2, big); c = p.R.choice([2, 2, 3]); v = w - z; d.polygon([(u - s, v), (u - s * 0.2, v - s * 0.8), (u + s, v - s * 0.1), (u + s * 0.3, v + s * 0.7)], fill=col[c] + (255,)); d.line([(u - s, v), (u - s * 0.2, v - s * 0.8)], fill=col[c + 1] + (255,))
        p.draw(y_ or y + 3, f)
    def cut(p, x, y, L, turn=0.0, y_=None):
        """The hero's blade's own path: a thin torn sheet of cyan, broad at the blade."""
        def f(d):
            X, Y = p.P(x, y); n = 16; o, q = [], []
            for i in range(n + 1): a = turn + i / n * 2.0; w = 0.42 * (i / n) ** 1.3; o.append((X + math.cos(a) * L, Y + math.sin(a) * L * 0.62)); q.append((X + math.cos(a) * L * (1 - w - 0.05 * (i % 2)), Y + math.sin(a) * L * 0.62 * (1 - w)))
            d.polygon(o + q[::-1], fill=(60, 180, 210, 150)); d.polygon(o[5:] + [((a + c) / 2, (b + e) / 2) for (a, b), (c, e) in zip(o, q)][5:][::-1], fill=(150, 240, 250, 220))
        p.draw(y_ or y + 20, f)
    def sparks(p, x, y, n, r, col=CYAN, y_=None, way=None, arc=0.6):
        def f(d):
            X, Y = p.P(x, y)
            for _ in range(n): a = p.R.uniform(0, math.tau) if way is None else way + p.R.uniform(-arc, arc); q = r * p.R.random() ** 0.7; u, v = X + math.cos(a) * q, Y + math.sin(a) * q * 0.8; L = p.R.uniform(1, 6); d.line([(u, v), (u + math.cos(a) * L, v + math.sin(a) * L * 0.8)], fill=col[2 + p.R.randrange(3)] + (255,), width=p.R.choice([1, 1, 2]))
        p.draw(y_ or y + 60, f)
    def splash(p, x, y, r, seed, y_=None):
        """Where a heavy drop came down: a flat torn patch of it, gold inside, burning pink at the rim, small drops leaping off."""
        def f(d):
            X, Y = p.P(x, y); R = random.Random(seed); n = 13; rim = [r * R.uniform(0.62, 1.25) for _ in range(n)]
            for k, c in ((1, FIRE[1]), (0.82, FIRE[2]), (0.52, FIRE[3]), (0.24, FIRE[4])): d.polygon([(X + math.cos(i / n * math.tau) * rim[i] * k, Y + math.sin(i / n * math.tau) * rim[i] * k * 0.46) for i in range(n)], fill=c + (255,))
            for _ in range(5): a = R.uniform(0, math.tau); q = r * R.uniform(1.2, 2); u, v, s = X + math.cos(a) * q, Y + math.sin(a) * q * 0.45 - R.uniform(0, r), R.uniform(1, 2.4); d.ellipse([u - s, v - s, u + s, v + s], fill=FIRE[R.choice([2, 3])] + (255,))
        p.draw(y_ or y, f); p.light(x, y, r * 7, 0.7, GOLD)
    def flat(p):
        """THE SAME PICTURE AS A FLAT SHAPE: he, or the heart and its vessels, black; the hero grey, for the measure; the floor, and every flag that covers something, one plain ground."""
        F = np.where(p.lies & (~p.under if p.under is not None else True), 1, 0).astype(np.uint8)
        for _, (t, x, y, *lit) in sorted(p.over, key=lambda v: v[0]):
            what = 0 if lit else 1 if any(t is v for v in p.solid) else 2 if any(t is v for v in p.other) else None
            if what is None: continue
            q = np.asarray(t)[..., 3] > 60; h, w = q.shape; X0, Y0, X1, Y1 = max(0, x), max(0, y), min(W, x + w), min(H, y + h)
            if X1 > X0 and Y1 > Y0: F[Y0:Y1, X0:X1][q[Y0 - y:Y1 - y, X0 - x:X1 - x]] = what
        return F
    def done(p):
        lift = p.gain; g = p.gain if p.under is None else np.where(p.under[..., None], np.minimum(p.gain, 0.7), p.gain); soft = lambda v: np.where(v > 150, 150 + 90 * (1 - np.exp(-(v - 150) / 110)), v); b = p.bg * np.where(p.shad, 0.46, 1)[..., None]
        if p.deep is not None: b = b * np.where(p.deep, 0.62, 1)[..., None] * np.where(p.deep[..., None], np.array([0.8, 0.8, 1.05]), 1); g = np.where(p.deep[..., None], 0.28 * g, g); lift = np.where(p.deep[..., None], 0.28 * lift, lift)
        o = Image.fromarray(np.clip(soft(b * (1 + g * np.where(p.shad, 0.7, 1)[..., None]) + g * 16 * np.where(p.shad, 0.5, 1)[..., None]), 0, 255).astype(np.uint8)).convert('RGBA')
        for _, (t, x, y, *lit) in sorted(p.over, key=lambda v: v[0]):
            if lit:
                q = np.asarray(t).astype(np.float32); h, w = q.shape[:2]; X0, Y0, X1, Y1 = max(0, x), max(0, y), min(W, x + w), min(H, y + h)
                if X1 <= X0 or Y1 <= Y0: continue
                G = np.zeros((h, w, 3), np.float32); G[Y0 - y:Y1 - y, X0 - x:X1 - x] = lift[Y0:Y1, X0:X1]; t = Image.fromarray(np.concatenate([np.clip(soft(q[..., :3] * (1 + 0.95 * G) + 13 * G), 0, 255), q[..., 3:]], -1).astype(np.uint8))
            o.alpha_composite(t, (max(0, x), max(0, y)), (max(0, -x), max(0, -y)))
        return o.convert('RGB')
# --- HIS OWN FIRE ON THE FLOOR: ember near the staff, rose and violet farther out
EMBER, RED, ROSE, GOLD = (255, 128, 74), (238, 74, 116), (255, 96, 88), (255, 150, 90)
def skull(p, x, y, k=1.0, r=1.0): p.light(x, y, 290 * r, 0.8 * k, (186, 88, 156)); p.light(x, y, 185 * r, 0.95 * k, (244, 92, 104)); p.light(x, y, 104 * r, 1.0 * k, EMBER)
SC = {}
def scene(name, zoom):
    def f(g): SC[name] = (zoom, g); return g
    return f
# --- ONE ARM -------------------------------------------------------------------------------------------------------------------------------------------
A1 = bare(keep=(0, 1, 2, 4)); A2 = bare()
# (where he stands: the paving's darkest third, so that his fire is what lights him and it)
def one(name, side, x, y, hero, lx=0, ly=0, l=1.0, hall=None, at=(40, -20), press=None, **k):
    p = Scene((x + at[0], y + at[1]), A1 if hall is None else hall, seed=k.get('seed', 5)); skull(p, x + lx, y + ly, l); p.him(f'{name}_{side}', x, y)
    if hero: p.hero(*hero)
    # (what it stands on gives: a few flags have tipped up under the weight of the great hand, all of them under it, none over its fingers)
    if press: hx, hy, r = press; [p.put(y - 30 + 0.01 * cy, t) for cy, t in p.heave(x + hx, y + hy, r, r * 0.46, lambda d, a, q: None if d < 0.8 or d > 1.5 or q() < 0.5 else (2 + 4 * q(), -5 * math.cos(a) * q(), -4 * math.sin(a) * q()), 0.15, 0.7)]
    return p
SX, SY = 860, 520
scene('stand', (SX + 20, SY - 42))(lambda: one('stand', 'toward', SX, SY, (GL, SX + 172, SY + 48), press=(62, 32, 50)).done())
WX, WY = 850, 460
WALK = [(30, 0), (50, 25), (45, 45), (45, 55), (60, 62)]
for i in range(1, 6):
    def walk(i=i):
        p = one(f'walk{i}', 'toward', WX, WY, (GL, 1046, 616), press=(62, 50, 52) if i < 4 else None, ly=[0, 14, 40, 44, 44][i - 1])
        if i == 1: p.burst(WX + 60, WY + 50, 66, 28, 4, 0.8, y_=WY - 1); p.bits(WX + 62, WY + 48, 9, 60, 24)
        if i == 3: p.burst(WX - 8, WY + 46, 48, 18, 6, 0.55, y_=WY - 1)
        if i == 4: p.bits(WX + 66, WY + 40, 9, 34, 26, y_=WY - 2)
        return p.done()
    scene(f'walk{i}', (WX + WALK[i - 1][0], WY + WALK[i - 1][1] - 28))(walk)
# --- HIS TWO BLOWS OUT OF ONE WIND-UP
BX, BY = 830, 520
def wind(h): return one('wind', 'side', BX, BY, h).done()
scene('swing1', (BX + 40, BY - 20))(lambda: wind((GL, BX + 160, BY + 6)))
scene('throw1', (BX + 40, BY - 20))(lambda: wind((GL, BX + 160, BY + 6)))
def swing2():
    p = one('swing2', 'side', BX, BY, None); p.hero(RUNR, BX + 226, BY + 20, up=9)
    # (from behind him, round by the far side, to where the hand is now)
    p.sweep(BX - 10, BY + 4, -math.pi * 1.04, -0.05, 66, 190, 3, 1.0, y_=BY - 60); p.ghosts('swing2_side', ['swing2a_side', 'swing2b_side'], BX, BY, BX - 14, BY); p.bits(BX + 120, BY - 4, 16, 76, 30, y_=BY - 2, way=0.5, arc=1.1); return p.done()
scene('swing2', (BX + 52, BY - 26))(swing2)
def swing3():
    p = one('swing3', 'side', BX, BY, None, lx=20, ly=10); p.hero(GL, BX + 256, BY - 22)
    p.sweep(BX + 12, BY + 6, -math.pi * 1.0, 0.36, 84, 222, 3, 1.0, y_=BY - 60); p.ghosts('swing3_side', ['swing3a_side', 'swing3b_side'], BX, BY, BX + 46, BY); p.bits(BX + 160, BY + 44, 16, 70, 26, y_=BY - 2, way=1.0, arc=1.0); return p.done()
scene('swing3', (BX + 78, BY - 10))(swing3)
def swing4():
    p = one('swing4', 'side', BX, BY, None, lx=44, ly=18, press=(166, 52, 46)); p.hero(CL, BX + 112, BY + 84); p.cut(BX + 82, BY + 44, 32, 2.7, y_=BY + 120); p.sparks(BX + 68, BY + 30, 16, 24, y_=BY + 130); return p.done()
scene('swing4', (BX + 90, BY + 4))(swing4)
scene('throw2', (BX + 30, BY - 96, 270))(lambda: one('throw2', 'side', BX, BY, (GL, BX + 160, BY + 6)).done())
scene('throw3', (BX + 70, BY - 78, 270))(lambda: one('throw3', 'side', BX, BY, (RUNR, BX + 200, BY + 52), lx=60).done())
def throw4():
    p = one('throw4', 'side', BX, BY, None, lx=70, ly=12); hx, hy = BX + 172, BY + 4; p.crater(hx, hy, 62, 31, 8, 4, yb=BY - 60, yf=BY - 30)
    p.burst(hx + 8, hy, 152, 66, 3, 1.0, y_=BY - 40, way=-1.2, arc=1.75); p.burst(hx + 24, hy + 16, 120, 50, 8, 0.8, y_=BY + 70, way=0.7, arc=0.7); p.bits(hx + 14, hy, 20, 100, 52, y_=BY - 2)
    p.hero(CL, BX + 84, BY + 70); p.cut(BX + 52, BY + 30, 34, 2.7, y_=BY + 120); p.sparks(BX + 38, BY + 18, 16, 24, y_=BY + 130); return p.done()
scene('throw4', (BX + 105, BY - 4))(throw4)
# --- ONE HAND LEFT ------------------------------------------------------------------------------------------------------------------------------------
UX, UY = 830, 470
def crutch(i):
    p = one(f'crutch{i}', 'toward', UX, UY, (GL, UX + 196, UY + 136), hall=A2, l=1.05, lx=30, ly=[0, 6, 40, 50][i - 1], press=(-48, 48, 56) if i < 4 else (-100, 60, 50))
    if i == 4: p.burst(UX + 8, UY + 72, 56, 20, 6, 0.55, y_=UY - 1)
    return p.done()
for i in range(1, 5): scene(f'crutch{i}', (UX + 16, UY + [-24, -34, 0, 24][i - 1], 250))(lambda i=i: crutch(i))
# (his walk on two arms as the game has it, bone for bone, in the new skin: a picture more, `two_arms`)
def both():
    p = one('walk2_0', 'toward', UX + 20, UY + 10, (GL, UX + 214, UY + 146), hall=A2, l=1.05, ly=10)
    for x, y in ((-74, 62), (78, 84)):
        for cy, t in p.heave(UX + 20 + x, UY + y, 50, 23, lambda d, a, q: None if d < 0.8 or d > 1.5 or q() < 0.5 else (2 + 4 * q(), -5 * math.cos(a) * q(), -4 * math.sin(a) * q()), 0.15, 0.7): p.put(UY - 20 + 0.01 * cy, t)
    return p.done()
scene('two_arms', (UX + 24, UY - 6, 270))(both)
LX, LY = 800, 500
def leap(i):
    p = one(f'leap{i}', 'side', LX, LY, None if i == 4 else (GL, LX + 286, LY + 36) if i < 3 else (RUNR, LX + 300, LY + 76), hall=A2, lx=[0, 30, 90, 100][i - 1], ly=[0, 0, 0, 14][i - 1], l=1.05, press=(36, 42, 54) if i == 1 else (30, 30, 52) if i == 2 else None)
    if i == 2: p.burst(LX + 26, LY + 28, 96, 40, 4, 0.9, y_=LY - 1); p.bits(LX + 28, LY + 26, 14, 60, 44, y_=LY - 2)
    if i == 4:
        hx, hy = LX + 290, LY + 26; p.crater(hx, hy, 80, 40, 10, 6, yb=LY - 70, yf=LY - 40)
        p.burst(hx + 6, hy, 190, 84, 3, 1.0, y_=LY - 50, way=-1.2, arc=1.75); p.burst(hx + 24, hy + 20, 150, 62, 9, 0.8, y_=LY + 70, way=0.7, arc=0.7); p.bits(hx + 16, hy, 28, 120, 66, y_=LY - 2)
        p.hero(CL, LX + 158, LY + 66); p.cut(LX + 128, LY + 26, 34, 2.7, y_=LY + 130); p.sparks(LX + 112, LY + 14, 16, 24, y_=LY + 140)
    return p.done()
for i in range(1, 5): scene(f'leap{i}', (LX + [60, 40, 181, 200][i - 1], LY + [-34, -100, -98, -14][i - 1], [240, 330, 330, 240][i - 1]))(lambda i=i: leap(i))
# --- THE HEART IN THE OPEN ----------------------------------------------------------------------------------------------------------------------------
HX, HY = 905, 520; PRX, PRY = 80, 42; A3 = A2
WAYS = REAR = None
def hall3(at=(HX, HY - 45), dusk=0.6, seed=7): return Scene(at, A3, dusk, seed)
def rim(p, k=1.0, x=HX, y=HY, rx=PRX, ry=PRY, up=11):
    '''The broken edge of the hole: flags tipped up off it, outward, none higher than a knee.'''
    for cy, t in p.heave(x, y + 8, rx, ry, lambda d, a, r: None if d < 1.02 or d > 1.42 or r() < 0.22 else (up * k * (1.5 - d) * (0.7 + 0.9 * r()), -11 * k * math.cos(a) * (1.5 - d) * (0.5 + r()), -9 * k * math.sin(a) * (1.5 - d) * (0.5 + r())), 0.4): p.put(y - 30 + (cy - y) * 1.0 if cy < y + 8 else y + 30 + cy - y, t)
def heart(p, name, dy=0, tone=None, x=HX, y=HY, sunk=True, shade=True):
    '''In its hole: what is under the near edge of it is not seen.'''
    crop = (lambda X, Y: Y < y + 6 + PRY * 1.02 * np.sqrt(np.clip(1 - ((X - x) / (PRX * 1.04)) ** 2, 0, 1)) - 4) if sunk else None
    if shade: p.shade(name, x, y + dy, 'op', crop=lambda X, Y: X > x + 40)
    p.put(y, p.lay(name, x, y + dy, tone, crop=crop))
def heaved(p, high=13, seed=0):
    '''The two that go under the paving: the slabs over them, and those broken up round the place where they come out.'''
    for w in WAYS:
        if not w['deep']: continue
        L = [(HX + x, HY + y) for x, y in w['deep']]; k = next(i for i, (x, y) in enumerate(L) if math.hypot((x - HX) / PRX, (y - HY - 8) / PRY) > 1.3); p.ridge(L[k:-4], w['r'][0] * 1.75, high, at=-6)
        x, y = L[-1]; a0 = math.atan2((w['way'][8][1] - w['way'][0][1]) * 2, w['way'][8][0] - w['way'][0][0])
        for cy, t in p.heave(x, y, w['r'][0] * 1.5, w['r'][0] * 0.8, lambda d, a, r: None if d < 0.55 or d > 1.45 or abs((a - a0 + math.pi) % math.tau - math.pi) < 0.75 or r() < 0.12 else (high * (1.5 - d) * (0.6 + 0.8 * r()), -13 * math.cos(a) * (1.5 - d), -11 * math.sin(a) * (1.5 - d)), 0.2): p.put(cy - 4 if cy < y else cy + 6, t)
def beds(p, floor, skip=None):
    '''Here and there a flag stands tipped at a vessel's side, where it has pushed it up.'''
    for n, w in enumerate(WAYS):
        if n == skip: continue
        q = w['way']
        for u in p.R.sample([0.14, 0.27, 0.4, 0.52, 0.62], 2 if n in (2, 4) else 3):
            k = int(u * (len(q) - 1)); x, y = q[k]
            if (floor == 'floor_first' and math.hypot(x, y * 2) > 330) or p.src[min(H - 1, max(0, int(HY + y - p.y0))), min(W - 1, max(0, int(HX + x - p.x0)))].sum() > 150: continue
            a = p.R.choice([-1, 1]); g = q[k + 1]; L = math.hypot(g[0] - x, g[1] - y) or 1; r = w['r'][0]; ox, oy = -(g[1] - y) / L * a * (r + 15), (g[0] - x) / L * a * (r + 15) * 0.6; i, j = p.flagat(HX + x + ox, HY + y + oy); p.hollow(i, j, 0.62); p.put(HY + y + oy - 30, p.lift(i, j, 3 + 4 * p.R.random(), (-8 * np.sign(ox) * p.R.random(), -7 * np.sign(oy)), size=p.R.choice([(1, 1), (2, 1), (1, 2)])))
FT = (0.72, 0.62, 0.8)
def base(p, floor='floor_rest', glow=0.5, tone=None, skip=None, high=13):
    p.shade(floor, HX, HY, 'op')
    # (where a branch goes down: the crack it has made, black, a stride wide)
    IN = [] if floor == 'floor_first' else [(HX + e['at'][0], HY + e['at'][1], e['r']) for n, w in enumerate(WAYS) if n != skip for e in w['ends'] if not e['cut']]
    for x, y, r in IN:
        p.crack(x, y, 6, 46, 5, int(x), 0.42); X, Y = p.P(x, y); R = random.Random(int(x * 7)); p.hole([(X + math.cos(k / 9 * math.tau) * r * R.uniform(1.35, 2.3), Y + 1 + math.sin(k / 9 * math.tau) * r * R.uniform(0.7, 1.15)) for k in range(9)], 0.16)
    p.onfloor(p.lay(floor, HX, HY, tone or FT))
    for x, y, r in IN:
        for cy, t in p.heave(x, y + 1, r * 3.0, r * 1.5, lambda d, a, q: None if d < 0.62 or d > 1.15 or q() < 0.45 or math.sin(a) < -0.2 else (3 + 3 * q(), 5 * math.cos(a), 4 * math.sin(a)), 0.0, 0.7): p.put(cy - 20, t)
    m = np.asarray(p.lay(floor, HX, HY))[..., 3] > 0; p.shad &= ~m; heaved(p, high); beds(p, floor, skip); p.pit(HX, HY + 6, PRX, PRY, glow=glow)
def rise1():
    p = hall3(dusk=0.35); p.light(HX, HY, 200, 1.9, ROSE); p.light(HX, HY, 96, 1.6, GOLD); p.him('gives_30_toward', HX - 205, HY - 6); skull(p, HX - 205, HY - 6, 0.8, 0.8)
    # (pushed up from under it: the highest in the middle, each flag sliding off the top of it, no two alike, some stood on edge; the light of the beat in every crack)
    m = np.hypot((p.xx - (HX - p.x0)) / 84, (p.yy - (HY + 2 - p.y0)) / 42) + 0.12 * (nz(p.xx / 9, p.yy / 5, 4) - 0.5); p.bg = np.where((m < 0.98)[..., None], np.array([176, 44, 74]) * np.clip(1.2 - m, 0.3, 1)[..., None], p.bg)
    def how(d, a, r):
        if d > 1.3 or (d > 0.98 and r() < 0.55) or (0.1 < d < 0.9 and r() < 0.17): return None
        h = 35 * max(0, 1 - (d / 1.12) ** 2); t = 9 + 9 * r(); e = 11 * (r() - 0.5); f = 9 * (r() - 0.5); return (max(1.5, h + 7 * (r() - 0.4)), -t * math.cos(a) * min(1, d * 1.5) + e, -t * math.sin(a) * min(1, d * 1.5) + f)
    for cy, t in p.heave(HX, HY + 4, 92, 48, how, 0.62, 1.0): p.put(cy, t)
    p.burst(HX, HY + 10, 178, 84, 5, 0.9, y_=HY - 70); p.bits(HX, HY - 26, 16, 100, 46); p.hero(GL, HX + 190, HY + 70); return p.done()
def rise2():
    p = hall3(dusk=0.5); p.crack(HX, HY + 6, 92, 210, 11, 3); p.pit(HX, HY + 6, PRX, PRY, glow=1.6); p.light(HX, HY, 330, 1.7, ROSE); p.light(HX, HY, 170, 1.2, GOLD); heart(p, 'heart_rest', 52, (1.02, 0.86, 0.9), shade=False); rim(p, 2.0, up=17)
    # (the flags that lay over it: thrown up and out, turning over, great ones among them)
    p.fly(HX, HY, [(-128, -10, 66, 9, -9, (2, 2)), (-170, 26, 34, -7, -6, (2, 1)), (-98, 44, 40, 10, -4, (1, 1)), (-190, -30, 112, -9, -10, (1, 2)), (104, 30, 50, -10, -7, (2, 1)), (146, 2, 92, 9, -10, (2, 2)), (182, 40, 30, 8, -5, (1, 1)), (118, -40, 150, -9, -8, (1, 2)), (-70, -56, 168, 10, -9, (2, 1)), (40, 72, 26, 6, -4, (2, 1))])
    p.burst(HX, HY + 6, 270, 124, 6, 1.0, y_=HY - 60); p.burst(HX, HY + 30, 230, 104, 9, 0.8, y_=HY + 44, way=math.pi / 2, arc=1.2); p.bits(HX, HY - 40, 40, 170, 130, big=6); p.hero(RUNR, HX + 216, HY + 80, up=4); return p.done()
def rise3():
    p = hall3(dusk=0.15); base(p, 'floor_first', 1.4, (0.86, 0.76, 0.84), high=17); p.light(HX, HY, 760, 1.35, ROSE, steps=9); p.light(HX, HY, 260, 1.3, GOLD); heart(p, 'heart_clench', 16, (1.12, 1.05, 1.0)); rim(p)
    # (they are still growing outward: at the end of each the paving bursts open)
    for w in WAYS:
        q = w['deep'] + w['way']; x, y = q[min(len(q) - 1, int(11 * 39.19 / 3))]; x, y = HX + x, HY + y
        for cy, t in p.heave(x, y, 36, 20, lambda d, a, r: None if d > 1.3 or r() < 0.2 else (5 + 13 * (1.3 - d), 10 * math.cos(a) * r(), 8 * math.sin(a) * r())): p.put(cy, t)
        p.burst(x, y, 60, 26, 4, 0.8); p.bits(x, y, 7, 40, 30)
    p.hero(GL, HX + 205, HY + 80); return p.done()
def rest():
    p = hall3(dusk=0.5); base(p, 'floor_rest', 0.7); p.light(HX, HY, 520, 0.7, (214, 84, 120)); p.light(HX, HY, 300, 1.0, ROSE); heart(p, 'heart_rest'); rim(p); p.hero(RUNR, HX + 215, HY + 72); return p.done()
def beat():
    p = hall3(dusk=1.0); base(p, 'floor_beat', 0.9, (0.98, 0.88, 0.96))
    for w in WAYS:
        q = w['deep'] + w['way']; k = int(6.2 * 39.19 / 3); x, y = HX + q[k][0], HY + q[k][1]; p.light(x, y, 135, 1.9, GOLD); p.light(x, y, 230, 0.9, ROSE)
        for u in (k + 3, k - 9):
            X, Y = HX + q[u][0], HY + q[u][1]; way = math.atan2((q[u + 3][1] - q[u - 3][1]) * 2, q[u + 3][0] - q[u - 3][0])
            for cy, t in p.heave(X, Y, 50, 25, lambda d, a, r: None if d < 0.85 or d > 1.5 or abs(math.sin(a - way)) < 0.62 or r() < 0.35 else (7 + 15 * r(), 9 * math.cos(a) * r(), 7 * math.sin(a) * r()), 0.2): p.put(cy - 14, t)
        p.bits(x, y, 9, 54, 40, col=FIRE)
    p.light(HX, HY, 160, 0.9, ROSE); heart(p, 'heart_clench', 16, (0.98, 0.92, 0.94)); rim(p); p.hero(GL, HX + 226, HY + 100); return p.done()
def out():
    p = hall3((HX - 60, HY - 25), dusk=0.55); base(p, 'floor_rest', 0.6); p.light(HX, HY, 300, 1.1, ROSE); heart(p, 'heart_rest'); rim(p); q = WAYS[0]['way'][64]; x, y = HX + q[0], HY + q[1]; skull(p, x, y, 1.2)
    p.him('bids_7_toward', x, y + 4); p.burst(x, y + 10, 84, 34, 3, 0.8); p.bits(x, y, 16, 70, 38); p.hero(DL, x + 118, y + 56); return p.done()
def torn(p):
    '''The bed it lay in: the flags it has thrown off lie tipped along it on both sides, the joints between them wet with it.'''
    q = WAYS[0]['way']
    for n in range(62, len(q) - 4, 5):
        x, y = q[n]; g = q[n + 3]; L = math.hypot(g[0] - x, (g[1] - y) * 2) or 1
        for sd in (-1, 1):
            if p.R.random() < 0.38: continue
            o = p.R.uniform(12, 24); X, Y = HX + x - (g[1] - y) * 2 / L * o * sd, HY + y + (g[0] - x) / L * o * 0.5 * sd; i, j = p.flagat(X, Y); s_ = p.R.choice([(1, 1), (2, 1), (1, 2)]); p.hollow(i, j, 0.6, s_); p.put(HY + y - 40 + 8 * sd, p.lift(i, j, 3 + 6 * p.R.random(), (-9 * np.sign(X - HX - x) * p.R.random() + 3 * (p.R.random() - 0.5), -8 * np.sign(Y - HY - y) * p.R.random()), size=s_))
        X, Y = p.P(HX + x, HY + y); r = 9 * p.R.uniform(0.5, 1.2); m = (np.hypot((p.xx - X) / (r * 1.7), (p.yy - Y) / (r * 0.6)) + 0.5 * (nz(p.xx / 4, p.yy / 2, n) - 0.5)) < 1; p.bg[m] = p.bg[m] * 0.45 + np.array([92, 14, 42]) * 0.55
def rear():
    p = hall3((HX - 150, HY - 30), dusk=0.6); base(p, 'floor_loose', 0.8, skip=0); A, B = REAR['foot'], REAR['to']; torn(p)
    # (its shade lies on the floor first, where it will come down: itself, laid flat along that line, dark and whole, its edge catching the light of what it spurts)
    m = np.asarray(p.lay('fallen', HX, HY))[..., 3] > 0; g = m.copy(); g[1:] |= m[:-1]; g[:-1] |= m[1:]; g[:, 1:] |= m[:, :-1]; g[:, :-1] |= m[:, 1:]; p.deep = m; e = g & ~m & (nz(p.xx / 5, p.yy / 3, 2) < 0.72); p.bg[e] = p.bg[e] * 0.45 + np.array([176, 40, 92]) * 0.55
    p.light(HX, HY, 340, 1.1, ROSE); heart(p, 'heart_full'); rim(p); x, y = HX + A[0], HY + A[1]; e = REAR['end']; p.light(HX + e[0] - 60, y + 46, 230, 1.1, GOLD); p.light(HX + e[0] - 60, y + 46, 330, 0.5, ROSE)
    for cy, t in p.heave(x, y, 48, 25, lambda d, a, r: None if d < 0.4 or d > 1.45 or r() < 0.12 else (6 + 16 * (1.4 - d) * (0.6 + 0.7 * r()), -13 * math.cos(a) * (1.4 - d), -11 * math.sin(a) * (1.4 - d))): p.put(cy if cy < y else cy + 30, t)
    p.put(y + 8, p.lay('reared', HX, HY)); p.bits(x, y + 6, 14, 74, 30, y_=y - 2)
    for k, (wx, wy) in enumerate(REAR['wet'][:2]): p.splash(HX + wx, HY + wy, [9, 7][k], k + 3); p.splash(HX + wx + 24 - 50 * k, HY + wy + 9, 5, k + 9)
    p.hero(1392, HX + B[0] + 96, HY + B[1] + 44); return p.done()
def down():
    p = hall3((HX - 120, HY - 10), dusk=0.6); base(p, 'floor_loose', 0.9, skip=0); A, B = REAR['lies'], REAR['falls']; p.light(HX - 40, HY + 10, 360, 1.2, ROSE); torn(p)
    p.pit(HX - 40, HY + 18, 78, 38, seed=9, glow=0.9); p.shade('heart_pulled', HX, HY, 'op', crop=lambda X, Y: X > HX + 60); p.put(HY + 30, p.lay('heart_pulled', HX, HY, crop=lambda X, Y: Y < HY + 60)); rim(p, 1.3, HX - 28, HY + 12, 108, 50)
    p.shade('felled', HX, HY, 'op'); p.put(HY + 66, p.lay('felled', HX, HY)); e = REAR['down']
    for i in range(1, 5):
        x, y = HX + A[0] + (B[0] - A[0]) * i / 5, HY + A[1] + (B[1] - A[1]) * i / 5
        ux, uy = B[0] - A[0], (B[1] - A[1]) * 2; ul = math.hypot(ux, uy); off = lambda a, d: abs((x + math.cos(a) * d * 44 - HX - A[0]) * uy - (y + math.sin(a) * d * 22 - HY - A[1]) * 2 * ux) / ul
        for cy, t in p.heave(x, y, 44, 22, lambda d, a, r: None if d < 1.1 or d > 1.5 or off(a, d) < 44 or r() < 0.5 else (3 + 8 * r(), 7 * math.cos(a) * r(), 6 * math.sin(a) * r()), 0.4): p.put(HY + 65 if cy < y else HY + 67, t)
    for k, (x, y) in enumerate(REAR['wetl'][:3] + [[e[0] - 58, e[1] + 26], [e[0] - 34, e[1] + 40]]): p.splash(HX + x - 16 * (k % 3), HY + y + 5 * (k % 2), [10, 6, 5, 7, 5][k], k + 11)
    p.light(HX + e[0], HY + e[1], 150, 1.4, GOLD); x, y = HX + 250, HY - 22; p.him('doubled_14_frontL', x, y); skull(p, x, y, 0.9, 0.9)
    p.hero(CL, HX + 6, HY + 104, y_=HY + 180); p.cut(HX - 26, HY + 62, 40, 2.2, HY + 190); p.sparks(HX - 34, HY + 44, 34, 40, y_=HY + 200); return p.done()
def last1():
    p = hall3(dusk=1.0); base(p, 'floor_still', 0.05); p.light(HX, HY, 230, 0.4, (210, 120, 150)); heart(p, 'heart_still', 0, (0.82, 0.78, 0.86)); rim(p); x, y = HX - 190, HY + 60; p.him('end_14_frontL', x, y); skull(p, x, y, 0.95, 0.9); p.hero(CL, HX - 60, HY + 100); return p.done()
def last2():
    p = hall3(dusk=1.0); base(p, 'floor_grey', 0.0, (0.5, 0.44, 0.58), high=7); p.light(HX, HY, 210, 0.55, (170, 150, 200)); p.shade('heart_sack', HX, HY + 12, 'op'); rim(p, 0.9); q = np.asarray(p.lay('heart_sack', HX, HY + 14)).astype(np.float32)
    # (nothing lights it but his staff, from the left, as it is painted: tools/flesh_open_look.ts)
    l = (q[..., :3] @ np.array([0.4, 0.45, 0.15], np.float32))[..., None]; q[..., :3] = 0.74 * (q[..., :3] * 0.42 + 0.58 * l * np.array([0.98, 0.9, 1.07])); q = Image.fromarray(np.clip(q, 0, 255).astype(np.uint8)); p.solid.append(q); p.put(HY + 100, q); x, y = HX - 190, HY + 60; p.him('end_52_frontL', x, y); skull(p, x, y, 1.0, 0.9); p.hero(GL, HX - 60, HY + 110); return p.done()
for n, z, f in [('heart1', (HX - 68, HY - 26, 230), rise1), ('heart2', (HX + 40, HY - 50, 270), rise2), ('heart3', (HX + 30, HY - 50, 310), rise3), ('rest', (HX + 30, HY - 50, 310), rest), ('beat', (HX + 40, HY - 40, 330), beat), ('out', (HX - 90, HY - 30, 320), out), ('rear', (HX - 215, HY - 92, 366), rear), ('down', (HX - 70, HY - 10, 330), down), ('last1', (HX - 70, HY - 20, 310), last1), ('last2', (HX - 70, HY + 10, 250), last2)]: scene(n, z)(f)
# --- WHICH HAND: the two, on his floor, one beside the other (for us)
def hands():
    p = Scene((SX + 40, SY - 20), A2, seed=5)
    for n, x in (('hand_open', SX - 130), ('hand_fist', SX + 130)): skull(p, x, SY, 0.9, 0.8); p.him(f'{n}_toward', x, SY)
    return p.done()
scene('hands', (SX + 40, SY - 42, 220))(hands)

ORDER = ['stand'] + [f'walk{i}' for i in range(1, 6)] + [f'swing{i}' for i in range(1, 5)] + [f'throw{i}' for i in range(1, 5)] + [f'crutch{i}' for i in range(1, 5)] + [f'leap{i}' for i in range(1, 5)] + ['heart1', 'heart2', 'heart3', 'rest', 'beat', 'out', 'rear', 'down', 'last1', 'last2']
def make(n, out, named):
    """One still, twice: as the phone shows it, and a piece of it three times enlarged."""
    origin = {}; old = Scene.done
    def done(p): origin['at'] = (p.x0, p.y0); os.makedirs(f'{S}/flat', exist_ok=True); Image.fromarray(p.flat() * 100).save(f'{S}/flat/{n}.png'); return old(p)
    Scene.done = done; z, g = SC[n]; q = g(); Scene.done = old; w, h = W // 3, (z[2] if len(z) > 2 else 220); x0, y0 = (int(min(max(0, v - o - s // 2), m - s)) for v, o, s, m in zip(z, origin['at'], (w, h), (W, H))); f = f'{out}/{named}'
    q.save(f + '.png'); q.crop((x0, y0, x0 + w, y0 + h)).resize((w * 3, h * 3), 0).save(f + '_close.png'); return n
def pages(out):
    """What is laid from the stills when they are all there: all of them small; and every one as a flat black shape (the hero grey, for the measure)."""
    # (a row for each move, the swing right above the throw)
    ROWS = [['stand', 'walk1', 'walk2', 'walk3'], ['walk4', 'walk5', 'two_arms'], [f'swing{i}' for i in range(1, 5)], [f'throw{i}' for i in range(1, 5)], [f'crutch{i}' for i in range(1, 5)], [f'leap{i}' for i in range(1, 5)], ['heart1', 'heart2', 'heart3', 'rest'], ['beat', 'out', 'rear', 'down'], ['last1', 'last2']]
    nm = lambda n: f'{out}/{ORDER.index(n) + 1:02d}_{n}.png' if n in ORDER else f'{out}/{n}.png'; w, h = W // 2, H // 2; g = Image.new('RGB', (w * 4 + 18, (h + 6) * len(ROWS) - 6), (8, 6, 12))
    for j, r in enumerate(ROWS):
        for i, n in enumerate(r): g.paste(Image.open(nm(n)).resize((w, h), Image.LANCZOS), ((w + 6) * i, (h + 6) * j))
    g.save(f'{out}/all_small.png'); INK = np.array([(118, 108, 134), (14, 10, 20), (84, 75, 100)], np.uint8); F = {n: np.asarray(Image.open(f'{S}/flat/{n}.png')) // 100 for n in ORDER}
    # (his: each cut out round him, in the picture's own dots)
    L = [n for n in ORDER[:22] if n != 'throw1']; w, h = 400, 320; g = Image.new('RGB', ((w + 4) * 6 - 4, (h + 4) * 4 - 4), tuple(INK[0]))
    for i, n in enumerate(L):
        # (he whole, always; and as much of the hero as there is room for)
        ys, xs = np.nonzero(F[n]); bs, as_ = np.nonzero(F[n] == 1); x0, y0 = (int(np.clip(np.clip((v.min() + v.max() - m) // 2, u.max() - m + 6, u.min() - 6), 0, M - m)) for v, u, m, M in ((xs, as_, w, W), (ys, bs, h, H))); g.paste(Image.fromarray(INK[F[n][y0:y0 + h, x0:x0 + w]]), ((w + 4) * (i % 6), (h + 4) * (i // 6)))
    g.save(f'{out}/flat_him.png'); L = ['heart3', 'rest', 'beat', 'rear', 'down', 'last2']; g = Image.new('RGB', (W * 2 + 6, (H + 6) * 3 - 6), (8, 6, 12))
    for i, n in enumerate(L): g.paste(Image.fromarray(INK[F[n]]), ((W + 6) * (i % 2), (H + 6) * (i // 2)))
    g.save(f'{out}/flat_heart.png')
def beside(out):
    """THE PAGE IS THE PROMISE: what is drawn there (docs/audit/2026-12-23/flesh-fight/fight_drawn.png) at the left, the same of him now at the right, all of it at one size: the heroes are as high."""
    page = Image.open(HERE + 'docs/audit/2026-12-23/flesh-fight/fight_drawn.png').convert('RGB'); A = np.asarray(page).astype(int); paper = A[2, page.width - 3]; CW, Z = 240, 3
    def drawn(x, y, w, h):
        # (one of its pictures, whole as far as it goes: from the middle of the figure out to its paper; its dots are two wide)
        far = lambda dx, dy, m: next((k for k in range(4, m) if np.abs(A[max(0, y + dy * k - 40 * abs(dx)):y + dy * k + 40 * abs(dx) + 1, max(0, x + dx * k - 40 * abs(dy)):x + dx * k + 40 * abs(dy) + 1] - paper).sum(-1).mean() < 9), m)
        l, r, t, b = far(-1, 0, w), far(1, 0, w), far(0, -1, h), far(0, 1, h); q = page.crop((x - l + 1, y - t + 1, x + r - (l + r - 1) % 2, y + b - (t + b - 1) % 2)); q = q.resize((q.width // 2 * Z, q.height // 2 * Z), 0); g = Image.new('RGB', (w * Z, h * Z), (8, 6, 12)); g.paste(q, ((w * Z - q.width) // 2, (h * Z - q.height) // 2)); return g
    def now(n, w, h):
        q = Image.open(f'{out}/{ORDER.index(n) + 1:02d}_{n}.png' if n in ORDER else f'{out}/{n}.png').convert('RGB'); ys, xs = np.nonzero(np.asarray(Image.open(f'{S}/flat/{n}.png')) == 100); x0, y0 = int(np.clip((xs.min() + xs.max() - w) // 2, 0, W - w)), int(np.clip((ys.min() + ys.max() - h) // 2, 0, H - h)); return q.crop((x0, y0, x0 + w, y0 + h)).resize((w * Z, h * Z), 0)
    ROW = [240, 216, 238]; Y = [0, ROW[0] * Z + 12, (ROW[0] + ROW[1]) * Z + 24]; X = [0, CW * Z + 6, 2 * CW * Z + 30, 3 * CW * Z + 36]; g = Image.new('RGB', (4 * CW * Z + 36, sum(ROW) * Z + 24), (8, 6, 12))
    g.paste(drawn(1748, 270, 2 * CW + 2, ROW[0]), (0, 0)); g.paste(now('two_arms', 2 * CW + 2, ROW[0]), (X[2], 0))
    for j, (a, b, m, n) in enumerate([((330, 730), (1070, 740), 'throw2', 'swing4'), ((330, 2800), (1130, 2800), 'crutch2', 'crutch4')]):
        for x, t in zip(X, (drawn(*a, CW, ROW[j + 1]), drawn(*b, CW, ROW[j + 1]), now(m, CW, ROW[j + 1]), now(n, CW, ROW[j + 1]))): g.paste(t, (x, Y[j + 1]))
    g.save(f'{out}/arm_beside_page.png')
def sides(out):
    """His great moments from all eight sides, flat and black, at the game's own size (<scratch>/eight: tools/flesh_onearm_look.ts <scratch>/eight <the eight> <these>): what is it, from there?"""
    M, V = ['wind', 'swing2', 'swing3', 'throw2', 'throw3', 'leap1', 'leap2', 'leap3'], ['front', 'toward', 'frontL', 'sideL', 'backL', 'away', 'back', 'side']; w, h = 400, 330; g = Image.new('RGB', (w * 8, h * 8), (118, 108, 134))
    for j, m in enumerate(M):
        for i, v in enumerate(V):
            a = Image.fromarray(np.where(np.asarray(Image.open(f'{S}/eight/{m}_{v}.png').convert('RGBA'))[..., 3] > 60, 255, 0).astype(np.uint8)); x0, y0, x1, y1 = a.getbbox(); a = a.crop((x0, y0, x1, y1)); g.paste((14, 10, 20), (w * i + (w - a.width) // 2, h * j + (h - a.height) // 2), a)
    g.save(f'{out}/flat_eight_sides.png')
if __name__ == '__main__':
    S, OUT = sys.argv[1:3]; ONLY = sys.argv[3].split(',') if len(sys.argv) > 3 else ORDER; os.makedirs(OUT, exist_ok=True); WAYS = json.load(open(f'{S}/op/ways.json')); REAR = json.load(open(f'{S}/op/rear.json'))
    if ONLY == ['pages']: pages(OUT); sys.exit()
    if ONLY == ['sides']: sides(OUT); sys.exit()
    if ONLY == ['beside']: beside(OUT); sys.exit()
    for n in ONLY: make(n, OUT, f'{ORDER.index(n) + 1:02d}_{n}' if n in ORDER else n); print(n, flush=True)
