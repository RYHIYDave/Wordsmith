# THE QUEEN OF GLASS: HER FIGHT, DRAWN, as two pages and her black shapes. Nothing of it is built.
#   npx tsx tools/gqueen_fight_drawn.ts <dir>/act;  <dir>/plate: her new hall, empty, off the phone's camera (floor 18 anew, art/floor18-anew: tools/gqueen_fight_plate.py);
#   python3 tools/gqueen_fight_drawn.py <dir> <out dir>       (the way of laying a page out: tools/wsboss_fight_drawn.py on art/wsboss-anew)
import json, math, random, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
S, OUT = sys.argv[1:3]
A = json.load(open(f'{S}/act/actors.json'))
def figure(js, sheets):
    j = json.load(open(js)); return j, [Image.open(sheets + n).convert('RGBA') for n in j['sheets']]
HERO, OLD = figure('godot/assets/heroes/warrior.json', 'godot/assets/heroes/'), figure('godot/assets/monsters/gqueen.json', 'godot/assets/monsters/')
def cut(F, i, flip=False):
    j, sh = F; f = j['frames'][i]; q = j['parts'][f[5]]; im = sh[f[0]].crop((f[1], f[2], f[1] + f[3], f[2] + f[4])); ax, ay = round(q['ax'] * 2), round(q['ay'] * 2)
    if flip: im = im.transpose(Image.FLIP_LEFT_RIGHT); ax = im.width - ax
    return im, ax, ay
FN = lambda n, b=True: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans' + ('-Bold' if b else '') + '.ttf', n)
PLATE = np.asarray(Image.open(f'{S}/plate/hall0.png').convert('RGB')).astype(np.float32)
try: O0, TW = json.load(open(f'{S}/plate/board.json'))      # the middle of one dark square in it, and half a square's width
except OSError: O0, TW = (760, 416), 32
ICE = [(22, 34, 92), (58, 88, 168), (124, 160, 226), (196, 220, 252), (250, 253, 255)]
SUN = [(70, 40, 60), (150, 96, 70), (236, 178, 84), (255, 232, 160), (255, 255, 250)]
VENOM = [(30, 4, 50), (76, 16, 104), (150, 42, 170), (216, 96, 224), (252, 214, 255)]
CYAN = [(10, 40, 60)] * 2 + [(20, 90, 110), (90, 220, 240), (200, 255, 255)]
def nz(x, y, s):
    v = np.sin(np.floor(x) * 12.9898 + np.floor(y) * 78.233 + s * 37.7) * 43758.5453
    return v - np.floor(v)
def sn(x, y, s):
    i, j = np.floor(x), np.floor(y); a, e = x - i, y - j; a = a * a * (3 - 2 * a); e = e * e * (3 - 2 * e)
    return (nz(i, j, s) * (1 - a) + nz(i + 1, j, s) * a) * (1 - e) + (nz(i, j + 1, s) * (1 - a) + nz(i + 1, j + 1, s) * a) * e
def glassy(im, k=1.0):
    """A figure of glass, or one seen in a glass: her light and dark kept, all of it cold."""
    q = np.asarray(im).astype(np.float32).copy(); l = np.clip(q[..., :3].mean(-1) / 255 * 1.25 + 0.12, 0, 0.999) * 4; i = np.floor(l).astype(int); t = np.array(ICE, np.float32)
    c = t[i] + (t[np.minimum(i + 1, 4)] - t[i]) * (np.floor((l - i) * 2) / 2)[..., None]; q[..., :3] = q[..., :3] * (1 - k) + c * k; return Image.fromarray(q.astype(np.uint8))
def dimmed(im, c, k):
    q = np.asarray(im).astype(np.float32).copy(); q[..., :3] = q[..., :3] * (1 - k) + np.array(c, np.float32) * k; return Image.fromarray(q.astype(np.uint8))
class Panel:
    """One moment, in the phone's own dots, shown `k` times as large. `at`: where in the plate its upper left corner lies."""
    def __init__(p, w, at, k=2, h=390, seed=1, amb=0.86):
        at = (at[0] + 128, at[1] + 64); p.k = k; p.w, p.h = math.ceil(w / k), math.ceil(h / k); p.size = (w, h); p.at = at; p.R = random.Random(seed); W, H = p.w, p.h; p.yy, p.xx = np.mgrid[0:H, 0:W]
        p.bg = PLATE[np.clip(p.yy + at[1], 0, PLATE.shape[0] - 1), np.clip(p.xx + at[0], 0, PLATE.shape[1] - 1)].copy(); p.lit = np.ones((H, W, 3), np.float32) * amb; p.shad = np.zeros((H, W), np.uint8); p.lay = Image.new('RGBA', (W, H)); p.d = ImageDraw.Draw(p.lay)
    def flat(p, layer):
        """What lies on the floor: under every shadow and every light."""
        q = np.asarray(layer).astype(np.float32); a = q[..., 3:] / 255; p.bg = p.bg * (1 - a) + q[..., :3] * a
    def light(p, x, y, r, k=1.0, col=ICE, sq=0.5):
        d = np.sqrt(((p.xx - x) / r) ** 2 + ((p.yy - y) / r / sq) ** 2) + 0.13 * (nz(p.xx / 5, p.yy / 2, 3) - 0.5) + 0.1 * (nz(p.xx / 13, p.yy / 6, 5) - 0.5)
        n = np.clip(np.floor((1.06 - d) * 5.4), 0, 5) / 5 * k; p.lit += n[..., None] * (np.array(col[3], np.float32) / 255 * 1.2); p.bg += (n * 12)[..., None] * np.array(col[2], np.float32) / 255
    def _shadow(p, im, x, y, foot, sh=(0.7, -0.32)):
        t = Image.new('L', (p.w, p.h)); t.paste(im.split()[3].point(lambda v: 255 if v > 90 else 0), (int(x), int(y))); s = np.asarray(t); u = (foot - p.yy) / -sh[1]; sx = np.round(p.xx - sh[0] * u).astype(int); sy = np.round(foot - u).astype(int)
        ok = (u >= 0) & (sx >= 0) & (sx < p.w) & (sy >= 0) & (sy < p.h); r = np.zeros_like(p.shad); r[ok] = s[sy[ok], sx[ok]]; p.shad = np.maximum(p.shad, r)
    def paste(p, im, x, y): t = Image.new('RGBA', (p.w, p.h)); t.paste(im, (int(x), int(y))); p.lay.alpha_composite(t)
    def put(p, n, x, y, sh=True, alpha=255, fx=None, flip=False, polish=True):
        a = A[n]; im = Image.open(f'{S}/act/{n}.png').convert('RGBA'); ax = a['ax']; key = a['keys']
        if flip: im = im.transpose(Image.FLIP_LEFT_RIGHT); ax = im.width - ax; key = {k: (-v[0], v[1]) for k, v in key.items()}
        if fx: im = fx(im)
        p._put(im, x - ax, y - a['ay'], y, sh, alpha, polish); return {k: (x + v[0], y + v[1]) for k, v in key.items()}
    def _put(p, im, x, y, foot, sh, alpha=255, polish=True):
        if polish and sh:      # (the polished floor gives her back, faint)
            m = im.transpose(Image.FLIP_TOP_BOTTOM); q = np.asarray(m).copy(); q[..., 3] = (q[..., 3] * (0.26 - 0.2 * np.linspace(0, 1, q.shape[0]))[:, None] * (np.arange(q.shape[0])[:, None] % 3 > 0)).clip(0, 255).astype(np.uint8); t = Image.new('RGBA', (p.w, p.h)); t.paste(Image.fromarray(q), (int(x), int(2 * foot - y - im.height))); p.flat(t)
        if sh: p._shadow(im, x, y, foot)
        if alpha < 255: im = im.copy(); im.putalpha(im.split()[3].point(lambda v: v * alpha // 255))
        p.paste(im, x, y)
    def hero(p, i, x, y, flip=False, sh=True, up=0):
        im, ax, ay = cut(HERO, i, flip); p._put(im, x - ax, y - ay - up, y, sh); p.light(x, y, 40, 0.3, CYAN)
    # --- the board ---
    def c(p, i, j): return (O0[0] - p.at[0] + (i - j) * TW, O0[1] - p.at[1] + (i + j) * TW / 2)
    def square(p, i, j, k=1.0, col=ICE, seed=0):
        """A square of her floor gone to ice: white rime at its edge, clear in the middle; `k`: how far."""
        x, y = p.c(i, j); u = (np.abs(p.xx + 0.5 - x) / TW + np.abs(p.yy + 0.5 - y) / (TW / 2)); n = sn(p.xx / 6 + i, p.yy / 3 + j, 4); rime = u + 0.22 * (n - 0.5); m = u < 0.985
        t = np.where(rime > 0.86, 4, np.where(rime > 0.66, 3, np.where((np.floor((p.xx + 2 * p.yy) / 6) % 4 < 1.5), 3, 2))); a = np.where(rime > 1 - k * 1.02, 0.94, 0) * m * np.where(t == 2, 0.78, 0.93); c = np.array(col, np.float32)[t]
        p.bg = p.bg * (1 - a[..., None]) + c * a[..., None]; p.lit += (a * 0.22)[..., None]
        if k > 0.9:
            for _ in range(5): s = p.R.choice([-1, 1]); v = p.R.random(); q = (x + s * TW * (1 - v), y + p.R.choice([-1, 1]) * TW / 2 * v); h = p.R.uniform(3, 8); p.d.polygon([(q[0] - 1.5, q[1]), (q[0] + p.R.uniform(-2, 2), q[1] - h), (q[0] + 1.5, q[1])], fill=ICE[4 if p.R.random() < 0.5 else 3] + (255,))
    # --- glass ---
    def shards(p, x, y, n, r, way=None, spread=math.pi, up=0.7, big=9, col=ICE):
        for _ in range(n):
            a = (way if way is not None else 0) + (p.R.random() * 2 - 1) * spread; d = r * p.R.random() ** 0.7; q = (x + math.cos(a) * d, y + math.sin(a) * d * up); t = p.R.random() * 6.3; L = p.R.uniform(0.3, 1) * big; w = L * p.R.uniform(0.2, 0.5); e = (math.cos(t) * L, math.sin(t) * L); g = (-math.sin(t) * w, math.cos(t) * w)
            P = [(q[0] + e[0], q[1] + e[1]), (q[0] + g[0], q[1] + g[1]), (q[0] - e[0] * 0.6, q[1] - e[1] * 0.6), (q[0] - g[0] * 0.5, q[1] - g[1] * 0.5)]; p.d.polygon(P, fill=col[p.R.choice([1, 2, 3])] + (235,)); p.d.line(P[:2], fill=col[4] + (255,)); p.d.line(P[2:], fill=ICE[0] + (255,))
    def glass(p, x, y, w=62, h=112, slope=0.5, show=(), broken=0, seed=1, lit=0.0, glow=None, whole=True):
        """One of her hall's tall glasses. `show`: (figure, x off its middle, flip, size): what is seen in it."""
        K = 3; W, H = w, h; m = Image.new('L', (W * K, H * K), 0); d = ImageDraw.Draw(m); r = W * K / 2; d.ellipse([0, 0, W * K, r * 1.5], fill=255); d.rectangle([0, r * 0.75, W * K, H * K], fill=255); m = m.resize((W, H), Image.BOX).point(lambda v: 255 if v > 127 else 0)
        yy, xx = np.mgrid[0:H, 0:W]; b = (xx * 1.0 + yy * 0.62 + 5 * seed) % 74; t = np.where((b > 18) & (b < 34), 2, np.where((b > 40) & (b < 44), 2, 1)); g = np.array([(18, 22, 52), (44, 56, 98), (92, 114, 164)], np.float32)[t]; g = g * (1 + lit * 0.8) + np.array([(64, 66, 74)]) * lit
        im = Image.fromarray(np.dstack([np.clip(g, 0, 255), np.full((H, W), 255)]).astype(np.uint8))
        for fig, ox, flip, size, fx in show:
            if isinstance(fig, int): q, ax, ay = cut(HERO, fig, flip)
            else: q = Image.open(f'{S}/act/{fig}.png').convert('RGBA'); ax, ay = A[fig]['ax'], A[fig]['ay']; ax = q.width - ax if flip else ax; q = q.transpose(Image.FLIP_LEFT_RIGHT) if flip else q
            q = q.resize((round(q.width * size), round(q.height * size)), 0); q = fx(q) if fx else q; z = Image.new('RGBA', (W, H)); z.paste(q, (round(W / 2 + ox - ax * size), round(H - 7 - ay * size))); im.alpha_composite(z)
        d = ImageDraw.Draw(im); R = random.Random(seed)
        if broken:
            c0 = (W * R.uniform(0.35, 0.65), H * R.uniform(0.35, 0.55)); n = 9
            for i in range(n):
                a = i / n * 6.283 + R.uniform(-0.2, 0.2); q = [c0]
                for _ in range(9): a += R.uniform(-0.25, 0.25); q.append((q[-1][0] + math.cos(a) * 11 * broken, q[-1][1] + math.sin(a) * 14 * broken))
                d.line([(u + 1, v) for u, v in q], fill=(8, 10, 34, 255)); d.line(q, fill=ICE[4] + (255,))
            if broken > 1:
                for i in range(7): a = R.random() * 6.28; b2 = a + R.uniform(0.35, 0.8); L = R.uniform(24, 90); d.polygon([c0, (c0[0] + math.cos(a) * L, c0[1] + math.sin(a) * L), (c0[0] + math.cos(b2) * L, c0[1] + math.sin(b2) * L)], fill=(9, 9, 26, 255))
        # the frame: old silver, a dark edge outside and in
        a = np.asarray(m) > 0; pad = np.pad(a, 7); e = lambda n: np.any([np.roll(np.roll(pad, i, 0), j, 1) for i in range(-n, n + 1) for j in range(-n, n + 1) if i * i + j * j <= n * n + 1], 0); full = np.zeros((H + 14, W + 14, 4), np.uint8); o1, o2, o3 = e(5), e(4), e(1)
        full[o1] = (14, 12, 34, 255); full[o2] = (146, 136, 142, 255); sh = np.roll(np.roll(o2, 2, 0), 2, 1); full[o2 & ~sh] = (232, 224, 214, 255); full[o2 & ~np.roll(np.roll(o2, -2, 0), -2, 1)] = (84, 76, 96, 255); full[o3] = (14, 12, 34, 255)
        full[7:-7, 7:-7][a] = np.asarray(im)[a]; full = full[:H + 9]
        z = np.zeros((full.shape[0] + int(abs(slope) * full.shape[1]) + 2, full.shape[1], 4), np.uint8); sl = lambda i: int(round((i - full.shape[1] / 2) * slope + abs(slope) * full.shape[1] / 2))
        for i in range(full.shape[1]): z[sl(i):sl(i) + full.shape[0], i] = full[:, i]
        img = Image.fromarray(z); X, Y = x - full.shape[1] / 2, y - full.shape[0] - abs(slope) * full.shape[1] / 2
        if glow: p.light(x, y, 90, glow, ICE)
        # (its shade on the floor)
        dd = ImageDraw.Draw(sg := Image.new('L', (p.w, p.h))); hw = W / 2 + 5; dd.polygon([(x - hw, y - hw * slope), (x + hw, y + hw * slope), (x + hw + 34, y + hw * slope - 15), (x - hw + 34, y - hw * slope - 15)], fill=255); p.shad = np.maximum(p.shad, np.asarray(sg)); p.paste(img, X, Y)
    # --- her light ---
    def ray(p, a, b, w=7, k=1.0):
        """The sun, thrown: broken bars of light, white in the middle, gold at its torn edge."""
        X, Y = np.floor(p.xx / 1), np.floor(p.yy / 1); ex, ey = b[0] - a[0], b[1] - a[1]; L = math.hypot(ex, ey); ex, ey = ex / L, ey / L; s = (X - a[0]) * ex + (Y - a[1]) * ey; d = np.abs((X - a[0]) * -ey + (Y - a[1]) * ex); on = (s > 0) & (s < L)
        r = w * (0.62 + 0.62 * nz(s / 7, np.sign((X - a[0]) * -ey + (Y - a[1]) * ex), 3)); q = np.zeros((p.h, p.w, 4), np.uint8); bar = nz((s + d * 1.5) / 5, 0, 8) < 0.2
        q[on & (d < r)] = SUN[2] + (int(150 * k),); q[on & (d < r * 0.68) & ~bar] = SUN[3] + (int(225 * k),); q[on & (d < r * 0.36)] = SUN[4] + (int(255 * k),); p.lay.alpha_composite(Image.fromarray(q))
        for u in np.arange(20, L, 46): p.light(a[0] + ex * u, a[1] + ey * u + 52, 62, 0.42 * k, SUN)
    def motes(p, a, b, n=60):
        """The path it will take: dust, beginning to shine."""
        for _ in range(n): u = p.R.random(); q = (a[0] + (b[0] - a[0]) * u + p.R.uniform(-3, 3), a[1] + (b[1] - a[1]) * u + p.R.uniform(-3, 3)); p.d.rectangle([q[0], q[1], q[0] + p.R.choice([0, 1, 1]), q[1] + p.R.choice([0, 1])], fill=SUN[p.R.choice([2, 3, 3, 4])] + (255,))
    def shaft(p, x0, x1, y1, lean=80, al=60):
        """Daylight off a window behind the picture's upper edge."""
        t = Image.new('RGBA', (p.w, p.h)); d = ImageDraw.Draw(t)
        for i in range(4): u0, u1 = x0 + (x1 - x0) * i / 4, x0 + (x1 - x0) * (i + 0.74) / 4; d.polygon([(u0 + lean, 0), (u1 + lean, 0), (u1, y1), (u0, y1)], fill=(255, 246, 214, al))
        p.lay.alpha_composite(t)
    def furrows(p, x, y, L, w=30, n=5, k=1.0):
        """What the comb's teeth leave: five torn grooves, poison standing in them."""
        for i in range(n):
            v = (i / (n - 1) - 0.5) * w; R = random.Random(i + 3); q = [(x, y + v * 0.6)]
            L2 = L * [0.8, 0.95, 1, 0.92, 0.74][i]
            for s in range(1, 9): q.append((x + L2 * s / 8, y + v * (0.6 + 0.5 * s / 8) + R.uniform(-1.6, 1.6)))
            t = Image.new('RGBA', (p.w, p.h)); d = ImageDraw.Draw(t); 
            for s in range(8):
                w3 = [2, 4, 5, 5, 5, 4, 3, 1][s]; a, b = q[s], q[s + 1]; d.line([(a[0], a[1] - 1), (b[0], b[1] - 1)], fill=(10, 4, 24, 255), width=w3)
                if w3 > 2: d.line([(a[0], a[1] + 1), (b[0], b[1] + 1)], fill=VENOM[1] + (255,), width=w3 - 2); d.line([(a[0], a[1] + 1), (b[0], b[1] + 1)], fill=VENOM[2] + (255,), width=max(1, w3 - 3))
            p.flat(t)
            for s in range(7): u = R.random(); j = min(7, int(u * 8)); a, b = q[j]; a += 6 * R.random(); p.d.rectangle([a, b, a + 1 + 5 * R.random(), b + 1], fill=VENOM[3 if R.random() < 0.7 else 4] + (255,))
        p.light(x + L * 0.5, y, L * 0.75, 0.42 * k, VENOM)
    def claw(p, c, r, a0, a1, w=26, col=VENOM, sq=1.0):
        """The five teeth's own way through the air: five thin torn streaks, not a ribbon."""
        for i in range(5):
            rr = r - w / 2 + w * i / 4; q = []; st = a0 + (a1 - a0) * (0.12 * abs(i - 2) + 0.05 * p.R.random())
            for s in range(25): a = math.radians(st + (a1 - st) * s / 24); q.append((c[0] + math.cos(a) * rr, c[1] + math.sin(a) * rr * sq))
            for s in range(24):
                if p.R.random() < 0.18 and s < 18: continue
                u = s / 23; p.d.line([q[s], q[s + 1]], fill=col[2 if u < 0.4 else 3 if u < 0.8 else 4] + (int(120 + 135 * u),), width=1 if u < 0.35 else 2)
    def dust(p, x, y, n, r):
        for _ in range(n): a = p.R.random() * 6.28; d = r * p.R.random() ** 0.6; p.d.rectangle([q := x + math.cos(a) * d, w := y + math.sin(a) * d * 0.4 - 5 * p.R.random(), q + 1, w], fill=(150, 150, 190, 230))
    def says(p, s, x, y):
        f = ImageFont.truetype('godot/assets/font/' + FONT, 16) if FONT else FN(11); w = p.d.textlength(s, font=f); x = max(4, min(p.w - w - 12, x - w / 2)); p.d.rectangle([x, y, x + w + 8, y + 19], fill=(26, 22, 36, 235)); p.d.fontmode = '1'; p.d.text((x + 4, y + 1), s, font=f, fill=(248, 220, 130, 255))
    def done(p, dim=1.0, flip=False):
        s = p.shad.astype(np.float32)[..., None] / 255; b = p.bg * np.clip(p.lit, 0, 2.6) * (1 - 0.46 * s) * dim; b = np.where(b > 150, 150 + 100 * (1 - np.exp(-(b - 150) / 110)), b)
        o = Image.fromarray(np.clip(b, 0, 255).astype(np.uint8)).convert('RGBA'); o.alpha_composite(p.lay); o = o.convert('RGB'); o = o.resize((p.w * p.k, p.h * p.k), 0).crop((0, 0) + p.size); return o.transpose(Image.FLIP_LEFT_RIGHT) if flip else o
import os
FONT = next((f for f in sorted(os.listdir('godot/assets/font')) if f.endswith('.ttf')), None)
three = (2384 - 14) // 3; four = (2384 - 21) // 4
def comb():
    a = Panel(three, (740, 170), seed=1); a.shaft(20, 90, 130); a.light(130, 160, 120, 0.4); k = a.put('comb1', 150, 172); pass
    for _ in range(26): t = a.R.random() * 6.28; r = 26 * a.R.random() ** 0.5; a.d.point((k['handR'][0] - 6 + math.cos(t) * r, k['handR'][1] - 10 + math.sin(t) * r), fill=VENOM[a.R.choice([3, 4])] + (255,))
    a.hero(1904, 296, 176)
    b = Panel(three, (740, 170), seed=2); b.shaft(20, 90, 130); b.furrows(196, 172, 150); k = b.put('comb2', 122, 164); c = (k['chest'][0] - 4, k['chest'][1]); b.claw(c, math.hypot(k['tip'][0] - c[0], k['tip'][1] - c[1]), -128, math.degrees(math.atan2(k['tip'][1] - c[1], k['tip'][0] - c[0])), 30); b.dust(k['tip'][0], k['tip'][1] + 8, 30, 34); b.hero(1099, 330, 150, up=8)
    c = Panel(three, (740, 170), seed=3); c.shaft(20, 90, 130); c.light(190, 160, 120, 0.3); k = c.put('comb3', 236, 172); c.hero(1386, 128, 168); c.shards(150, 164, 22, 46, up=0.35, big=5);
    return ('1', 'THE COMB', 'Up like a statue, then down at full length. Her everyday blow.', 'She drags a train of mirror. Get behind her and stand on it: the blow is jerked to a stop and she goes over backwards.', 'middling: two new body moves; the train, the furrows, a foot on her hem', [(a, 'Up on her toes, the comb thrown back behind her.'), (b, 'Down: its teeth tear five poisoned furrows, and they stay.'), (c, 'Stand on her train! Each time, a piece of it tears off.')])
def move():
    a = Panel(three, (462, 80), k=1, seed=4)
    for n in range(-3, 5): a.square(n, -n, [1, 1, 1, 1, 1, 0.8, 0.5, 0.25][n + 3])
    q0, q1 = a.c(-4, 4), a.c(3, -3); a.put('move1', *a.c(-4, 4)); a.hero(1904, *a.c(3, -3))
    b = Panel(three, (740, 170), seed=5)
    for n in range(-4, 5): b.square(n + 1, 1 - n)
    y = b.c(1, 1)[1]
    for i, al in ((0, 60), (1, 110)): b.put('move2', 60 + 66 * i, y + 4, sh=False, alpha=al, fx=glassy)
    k = b.put('move2', 214, y + 4); b.shards(170, y + 8, 40, 130, up=0.12, big=8); b.claw((k['tip'][0] - 120, k['tip'][1] + 6), 120, 6, 0, 24); b.hero(252, 338, y + 40, flip=True, up=12)
    c = Panel(three, (462, 80), k=1, seed=6); me = (0, 0)
    for i in range(-5, 6):
        for d in ((1, 0), (0, 1), (1, 1), (1, -1)):
            if i and abs(i) < 5: c.square(me[0] + i * d[0], me[1] + i * d[1], [0, 1, 0.95, 0.7, 0.45][abs(i)])
    c.put('move1', *c.c(0, 0)); c.light(*c.c(2, -1), 46, 0.8, CYAN); c.hero(1904, *c.c(2, -1)); return ('2', "THE QUEEN'S MOVE", 'She moves like the queen on the board: any distance, straight or slanting, in one blink.', "Stand a knight's leap away from her: no line of hers reaches you, and she must take one slow step first. Then it is your turn.", 'middling: the freezing squares, her flight along them; she already stands on a chequered floor', [(a, 'The squares on her line freeze white, one after another, up to you.'), (b, 'Gone, and there. The ice stays a while, and you slide on it.'), (c, "All her lines. A knight's leap off them she cannot touch you.")])
def pieces():
    row = [(-3, y) for y in range(-2, 3)]
    a = Panel(four, (560, 80), k=1, seed=7)
    B = lambda p, i, j: p.c(i, j)
    for j in range(-2, 3): a.put('pawn', *a.c(-2, j))
    a.put('point', *a.c(-4, 1)); a.hero(1904, *a.c(2, -1))
    b = Panel(four, (740, 170), seed=8); x, y = 96, 150
    b.put('pawn', 70, 118); k = b.put('pawn', 108, 156); b.hero(910, 164, 184); b.put('pawnfall', 222, 140); b.shards(258, 142, 16, 24, up=0.4, big=6)
    c = Panel(four, (740, 170), seed=9); c.light(120, 160, 130, 0.9)
    for i, j in ((0, 0),): pass
    c.put('point', 116, 172, fx=glassy); c.shards(116, 150, 60, 90, up=0.75, big=10); c.hero(1904, 238, 180)
    d = Panel(four, (740, 170), seed=10); y = 150
    for n in range(-5, 6): d.square(n + 1, -n)
    y = d.c(1, 0)[1]; k = d.put('move2', 124, y + 6); d.shards(190, y - 14, 90, 80, way=0, spread=1.0, up=0.75, big=13); d.put('pawnfall', 236, y - 10, sh=False); d.hero(1904, 262, y + 34)
    return ('3', 'HER PIECES', 'Five pawns of glass. Whenever she moves, each goes one square on; at the far edge one becomes a second queen.', 'Pawns strike only slantwise: stand straight before one, and it is stuck. Stand behind one, and she smashes it herself.', 'large: the pieces, their steps, a second queen of glass with one blow of hers', [(a, 'She points. The whole row slides one square.'), (b, 'It topples slantwise. Straight before it you are safe.'), (c, 'One got across: a second queen, with a comb of her own.'), (d, 'Her own line runs through her own pawn.')])
def ring():
    a = Panel(400, (740, 170), seed=11); a.glass(160, 130, 74, 124, 0.5, seed=3, lit=0.25, glow=0.6); 
    def half(im):      # (what of her is through the glass already is of the glass)
        q = np.asarray(im).copy(); g = np.asarray(glassy(im, 0.7)); xx = np.mgrid[0:q.shape[0], 0:q.shape[1]][1]; m = xx > A['into']['ax'] + 6; q[m] = g[m]; q[m, 3] = (q[m, 3] * 0.94).astype(np.uint8); return Image.fromarray(q)
    a.put('into', 130, 156, fx=half)
    for r0 in (16, 27, 40): a.d.arc([156 - r0 * 0.62, 76 - r0, 156 + r0 * 0.62, 76 + r0], 0, 360, fill=ICE[4 if r0 < 20 else 3] + (255,))
    a.hero(1386, 36, 112)
    b = Panel(510, (602, 60), k=1, seed=12); cx, cy = 255, 214; G = []
    for i in range(6): t = math.radians(-90 + 60 * i); G.append((cx + math.cos(t) * 205, cy + 40 + math.sin(t) * 104, i))
    for x, y, i in sorted(G, key=lambda g: g[1]):
        true = i == 5; sl = 0.5 if x < cx - 20 and y < cy + 40 or x > cx + 20 and y > cy + 40 else -0.5 if abs(x - cx) > 20 else 0.0
        show = [('image', 4, x > cx, 0.62, None if true else (lambda q: glassy(q, 0.55)))]
        if not true: show.append((2184 if x < cx else 1904, -17 if x > cx else 17, False, 0.6, None))
        if y > cy + 60 and not b.lay.info.get('h'): b.hero(1904, cx, cy + 50); b.lay.info['h'] = 1
        b.glass(x, y, 66, 104, sl, show, seed=i + 2, glow=0.25)
    e = Panel(480, (740, 170), seed=15); lone = [('image', 4, True, 0.8, None)]
    e.glass(66, 138, 82, 122, 0.5, [('image', -8, False, 0.8, lambda q: glassy(q, 0.6)), (1904, 20, False, 0.95, None)], seed=4, glow=0.3); e.glass(172, 138, 82, 122, -0.5, lone, seed=2, glow=0.8); e.hero(1015, 118, 190)
    c = Panel(490, (740, 170), seed=13); c.glass(196, 116, 74, 118, 0.5, seed=5, broken=2, glow=0.7); c.put('falls', 160, 156); c.shards(150, 146, 70, 100, up=0.45, big=11); c.hero(518, 46, 180)
    d = Panel(476, (740, 170), seed=14); d.glass(52, 130, 74, 118, -0.5, seed=6, glow=0.7, lit=0.3); k = d.put('comb2', 88, 168); d.claw((k['chest'][0], k['chest'][1]), 74, -110, 20, 28); d.shards(180, 90, 60, 120, up=0.7, big=9); d.hero(1099, 206, 178, up=2)
    return ('4', 'THE RING OF MIRRORS', "She walks into one glass, and the hall's glasses close round you. She stands in every one of them.", 'A mirror shows you as well. In one glass you are missing: that is no picture, that is she. Break it.', 'middling: the ring stands today; what is seen in the glasses and her fall out of one are new', [(a, 'Into the glass as if into water.'), (b, 'Six glasses, and she is in all of them.'), (e, 'Left you are in it too. Right she is alone!'), (c, 'Right: she comes out on her face, in splinters.'), (d, 'Too late: out behind you, and every glass bursts.')])
def sun():
    P = [(130, 60), (690, 150), (400, 330), (250, 250)]
    a = Panel(three, (740, 170), seed=15, amb=0.72); a.shaft(56, 190, 150, 60, 90); a.light(150, 150, 150, 1.0, SUN); k = a.put('sail', 158, 178); m = (150, 66); a.glass(346, 132, 60, 104, -0.5, seed=4, lit=0.2, glow=0.4); a.motes((140, 60), (344, 76), 150); a.hero(2324, 280, 184)
    b = Panel(three, (240, 60), k=1, seed=16, amb=0.6); g = [(660, 176, -0.5, 2), (470, 372, 0.5, 5), (300, 172, 0.5, 7)]
    b.shaft(60, 160, 210, 70, 80); b.light(150, 210, 150, 0.9, SUN)
    b.glass(*g[2][:2], 62, 112, g[2][2], seed=7, glow=0.4, lit=0.3); b.glass(*g[0][:2], 62, 112, g[0][2], seed=2, glow=0.4, lit=0.3); b.put('sail', 140, 262); b.hero(252, 560, 336, flip=True, up=10)
    h = lambda q: (q[0], q[1] - 58); b.glass(*g[1][:2], 62, 112, g[1][2], seed=5, glow=0.4, lit=0.3); b.ray((122, 143), h(g[0]), 9); b.ray(h(g[0]), h(g[1]), 9); b.ray(h(g[1]), h(g[2]), 9); 
    for q in g: b.light(q[0], q[1] - 20, 60, 0.8, SUN, 1.0)
    c = Panel(three, (740, 170), seed=17, amb=0.66); c.light(90, 150, 130, 1.0, SUN); c.glass(306, 140, 70, 116, 0.0, seed=4, lit=0.5, glow=0.7); k = c.put('burnt', 128, 168); c.ray((306, 76), (k['chest'][0] + 4, k['chest'][1] - 6), 11); c.hero(910, 360, 172); c.shards(k['mid'][0], k['mid'][1] - 6, 60, 60, up=0.45, big=9); c.shards(k['chest'][0], k['chest'][1], 24, 34, big=6, col=SUN)
    return ('5', 'SHE THROWS THE SUN', 'Her train goes up like a sail into the daylight, and throws it from glass to glass across the hall.', 'Every glass it touches can be struck, and swings round: send the light back to her.', 'large: the raised train, the beam and its corners, glasses that turn. It is the hall\'s one great light', [(a, 'The train goes up. Dust shines where the light will run.'), (b, 'Corner to corner. Where it strikes the floor it burns a while.'), (c, 'Strike the glass: it swings, and she has it in her eyes.')])
def splinter():
    a = Panel(four, (740, 170), seed=18); k = a.put('flick', 96, 170); q = k['handL']; a.ray((q[0] + 8, q[1]), (226, 116), 2, 0.6); a.shards(224, 116, 7, 12, big=8); a.hero(1904, 252, 176)
    def screen(sd, crack=False):
        p = Panel(four, (462, 80), k=1, seed=sd); p.glass(506, 170, 62, 112, 0.5, seed=3, glow=0.3); p.put('point', 200, 270); p.hero(1904, 390, 290); return p
    n = screen(19).done(); bi = screen(19).done(flip=True); d = ImageDraw.Draw(bi, 'RGBA'); R = random.Random(4)
    for _ in range(34):      # (splinters at the picture's own edge)
        s = R.choice('lrtb'); x, y = (0 if s == 'l' else four if s == 'r' else R.uniform(0, four)), (0 if s == 't' else 390 if s == 'b' else R.uniform(0, 390)); L, t = R.uniform(20, 74), R.uniform(-0.5, 0.5); w = {'l': 0, 'r': math.pi, 't': math.pi / 2, 'b': -math.pi / 2}[s] + t; e = (x + math.cos(w) * L, y + math.sin(w) * L); g = (-math.sin(w) * 11, math.cos(w) * 11); d.polygon([(x + g[0], y + g[1]), e, (x - g[0], y - g[1])], fill=ICE[3] + (120,)); d.line([(x + g[0], y + g[1]), e], fill=(255, 255, 255, 255), width=2); d.line([(x - g[0], y - g[1]), e], fill=ICE[1] + (255,), width=2)
    c = Panel(four, (740, 170), seed=20); c.glass(206, 134, 74, 118, 0.5, seed=3, broken=2, glow=0.8, lit=0.2); c.hero(518, 112, 168); c.shards(206, 90, 80, 110, up=0.75, big=12)
    return ('6', 'THE SPLINTER', 'TO ASK YOU. She flicks a splinter into your eye: for three seconds the whole picture is its own mirror image.', 'It is only the glass that lies. Strike any mirror in the hall, and the world turns round again.', 'small, but it must be tried on a phone first: some may hate it. The fight is whole without it', [(a, 'A flick of her fingers. It can be dodged.'), (n, 'This is the hall as it is.'), (bi, 'And this is what you see and steer: left is right.'), (c, 'Any glass will do: it breaks, and the world turns back.')])
def end():
    def great(p, x, y, **k): p.glass(x, y, 96, 150, 0.0, **k)
    a = Panel(three, (740, 170), seed=21, amb=0.62); great(a, 306, 176, seed=2, lit=0.15, glow=0.8, show=[('asks', 6, True, 1.0, lambda q: glassy(q, 0.35))]); a.put('asks', 150, 178); a.shards(110, 176, 30, 90, up=0.3, big=6); a.hero(1386, 44, 116)
    b = Panel(three, (740, 170), seed=22, amb=0.56); great(b, 306, 176, seed=2, lit=0.25, glow=0.8, broken=1.4); b.light(170, 176, 110, 0.6); b.put('die2', 172, 184); b.hero(1386, 44, 112)
    c = Panel(three, (740, 170), seed=23, amb=0.5); great(c, 306, 176, seed=2, lit=0.1, glow=0.5, broken=1.4); c.light(170, 176, 90, 0.4); c.put('die3', 172, 184); c.shards(166, 178, 60, 80, up=0.3, big=9); c.hero(1386, 44, 112); c.says('The king is dying. Something sits on his chest.', 270, 4)
    return ('', 'HER END', 'She kneels, as you passed it. New: the crack in her and the crack in her glass are one.', None, 'small: her end stands; her last glass and its crack are new', [(a, 'One glass is left whole. She asks it once more.'), (b, 'No answer. The same crack runs through both of them.'), (c, 'She falls from the top down. For once the mirror tells the truth.')])
def look(o, y):
    """Today's Queen and the new one, both sides, on her own floor."""
    d = ImageDraw.Draw(o); w = 1188
    for n, (t, u) in enumerate((('TODAY', 'as the game has her now'), ('NEW', 'taller, and with a train of broken mirror: it throws the light about, and you can stand on it'))):
        p = Panel(w, (560, 176), seed=30 + n, h=380); X = 8 + n * (w + 8)
        if n: p.shaft(30, 120, 150); p.light(190, 160, 130, 0.35); p.light(440, 160, 130, 0.35); p.put('look1', 214, 166); p.put('look2', 460, 154); p.hero(1386, 316, 178)
        else:
            j = OLD[0]
            for x, i in ((190, 0), (420, 50)): im, ax, ay = cut(OLD, i); p._put(im, x - ax, 172 - ay, 172, True)
            p.hero(1386, 300, 178)
        o.paste(p.done(), (X, y + 28)); d.text((X, y + 3), t, font=FN(20), fill=(168, 28, 80)); d.text((X + d.textlength(t, font=FN(20)) + 14, y + 6), u, font=FN(16, False), fill=(28, 24, 40))
    return y + 28 + 380 + 8
def shapes():
    N = [('1 the comb, up', [('comb1', 0, 0)]), ('1 and down', [('comb2', 0, 0)]), ('1 stand on her train', [('comb3', 0, 0), (1386, -108, 4)]), ("2 the queen's move", [('move2', 0, 0)]), ('3 her pieces', [('pawn', 60, -10), ('pawnfall', 130, 4), ('point', 0, 0)]), ('4 out of the mirror', [('falls', 0, 0)]), ('5 throws the sun', [('sail', 0, 0)]), ('5 sent back to her', [('burnt', 0, 0)]), ('6 the splinter', [('flick', 0, 0)]), ('her end', [('die1', 0, 0)])]
    o = Image.new('RGB', (2400, 372), (236, 235, 240)); d = ImageDraw.Draw(o); d.text((8, 6), 'THE QUEEN OF GLASS: HER MOVES AS BLACK SHAPES', font=FN(21), fill=(28, 24, 40)); w, hh = 2392 // len(N), 320
    for i, (t, L) in enumerate(N):
        c = Image.new('RGBA', (560, 420))
        for n, dx, dy in L:
            if isinstance(n, int): im, ax, ay = cut(HERO, n)
            else: im = Image.open(f'{S}/act/{n}.png').convert('RGBA'); ax, ay = A[n]['ax'], A[n]['ay']
            z = Image.new('RGBA', c.size); z.paste(im, (280 + dx - ax, 340 + dy - ay)); c.alpha_composite(z)
        m = c.crop(c.getbbox()).split()[3].point(lambda v: 255 if v > 90 else 0); k = min((w - 20) / m.width, (hh - 44) / m.height, 2.0); m = m.resize((round(m.width * k), round(m.height * k)), 0); x = 8 + i * w; d.rectangle([x, 40, x + w - 8, 40 + hh], fill=(196, 192, 206)); o.paste((14, 11, 20), (x + (w - 8 - m.width) // 2, 40 + hh - 36 - m.height), m); d.text((x + 8, 40 + hh - 27), t, font=FN(16), fill=(120, 20, 60))
    o.save(f'{OUT}/shapes.png', optimize=True)
def page(name, parts, no):
    o = Image.new('RGB', (2400, 4200), (236, 235, 240)); d = ImageDraw.Draw(o); d.text((8, 8), 'THE QUEEN OF GLASS: HER FIGHT, DRAWN', font=FN(28), fill=(28, 24, 40)); d.text((700, 17), f'Her floor is a chessboard, and her train is a mirror. Nothing of this is built.  {no} of 2.', font=FN(18, False), fill=(90, 86, 104)); y = 48
    for r in parts:
        if callable(r): y = r(o, y); continue
        if isinstance(r, str): d.rectangle([0, y, 2400, y + 31], fill=(28, 24, 40)); d.text((8, y + 5), r, font=FN(18), fill=(255, 224, 150)); y += 34; continue
        no_, nm, what, trick, cost, ps = r; t = (no_ + '  ' if no_ else '') + nm; d.text((8, y + 2), t, font=FN(21), fill=(168, 28, 80)); d.text((8 + d.textlength(t, font=FN(21)) + 18, y + 5), what, font=FN(18), fill=(28, 24, 40)); y += 29
        if trick: d.text((8, y), 'What you work out:', font=FN(17), fill=(20, 110, 124)); d.text((8 + d.textlength('What you work out:', font=FN(17)) + 8, y), trick, font=FN(17, False), fill=(28, 24, 40)); y += 23
        x = 8; [(X := x, o.paste(p if isinstance(p, Image.Image) else p.done(), (X, y)), d.text((X + 2, y + 392), cap, font=FN(17 if len(ps) < 4 else 16, False), fill=(28, 24, 40)), x := x + (p.width if isinstance(p, Image.Image) else p.size[0]) + 7) for p, cap in ps]; y += 415
        d.text((8, y), 'To build:', font=FN(15), fill=(110, 100, 120)); d.text((90, y), cost, font=FN(15, False), fill=(90, 86, 104)); y += 27
    o = o.crop((0, 0, 2400, y)); o.save(f'{OUT}/{name}', optimize=True); print(name, o.size)
if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True); shapes()
    if len(sys.argv) > 3:
        for n in sys.argv[3].split(','): page(f'_{n}.png', [look if n == 'look' else globals()[n]()], 0)
    else:
        page('fight_drawn.png', [look, comb(), move(), pieces(), ring()], 1)
        page('fight_drawn_2.png', ["Glass after glass breaks, your work or hers, and none is put back: the hall grows darker, and she has fewer ways through it.", sun(), splinter(), end()], 2)
