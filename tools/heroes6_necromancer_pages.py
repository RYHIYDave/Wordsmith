# THE NECROMANCER'S TWO PAGES FOR THE OWNER, and the line-up beside them. Every figure is out of her live painter (tools/heroes6_necromancer_actors.ts), over the new
# floor 4 as the phone shows it, at the phone's own dots.   python3 tools/heroes6_necromancer_pages.py <scratch: act/, mon/, plate.png, lineup.png> <out dir>
import json, math, random, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
S, OUT = sys.argv[1:3]
A = json.load(open(f'{S}/act/actors.json')); PLATE = Image.open(f'{S}/plate.png').convert('RGB')
FN = lambda n, b=True: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans' + ('-Bold' if b else '') + '.ttf', n)
INK, RED, SOFT, PAPER = (28, 24, 40), (12, 110, 130), (84, 80, 98), (236, 234, 240)
# the enemies: the prison's dead and cult as painted anew (feat/prison-whole godot/assets/dead, cult: sheets of numbers, a list of colours beside them); each: its lists standing, walking, striking, struck, dying
FOES = {'skeleton': ('dead_skeleton_0', 'pal', 0, 1, 3, 2, 5, 40), 'archer': ('dead_archer_0', 'pal', 0, 1, 3, 2, 5, 40), 'guardian': ('dead_champion_0', 'pal', 0, 1, 2, 5, 4, 40), 'cultist': ('cult_cultist0', 'cult_cultist0-pal', 0, 1, 2, 4, 3, 24), 'dagger': ('cult_dagger0', 'cult_dagger0-pal', 0, 1, 2, 4, 3, 30), 'priest': ('cult_priest0', 'cult_priest0-pal', 0, 1, 2, 5, 3, 34)}
MON = {}
def sheets(k):
    if k not in MON:
        n, pal = FOES[k][:2]; j = json.load(open(f'{S}/mon2/{n}.json')); c = np.asarray(Image.open(f'{S}/mon2/{pal}.png').convert('RGBA')).reshape(-1, 4); at = j['at']
        MON[k] = (j, [Image.fromarray(c[np.minimum(np.asarray(Image.open(f'{S}/mon2/{f}')), len(c) - 1)]) for f in j['sheets']], {(at[i], at[i + 1], at[i + 2]): at[i + 3] for i in range(0, len(at), 4)})
    return MON[k]
def mon(k, side, li, fr):
    """`li`: 0 standing, 1 walking, 2 at the height of its blow, 3 struck (its first four pictures), then dying (to the sixteenth)."""
    j, sh, at = sheets(k); _, _, st, wa, bl, hu, di, dn = FOES[k]; L = {0: st, 1: wa, 2: bl}.get(li, hu if fr < 5 else di); n = j['lens'][side][L]
    i = fr % n if li < 2 else int(n * 0.45) if li == 2 else min(n - 1, 2 + fr) if fr < 5 else min(n - 1, int((fr - 4) / 12 * dn)); f = j['frames'][at[(side, L, i)]]; p = j['parts'][f[5]]
    return sh[f[0]].crop((f[1], f[2], f[1] + f[3], f[2] + f[4])), round(p['ax'] * p['density']), round(p['ay'] * p['density'])
def act(n): a = A[n]; return Image.open(f'{S}/act/{n}.png').convert('RGBA'), a['ax'], a['ay']
def nz(x, y, s=0): v = np.sin(np.floor(x) * 12.9898 + np.floor(y) * 78.233 + s * 37.7) * 43758.5453; return v - np.floor(v)
def white(im, k=0.26): q = np.asarray(im).astype(np.float32).copy(); q[..., :3] = q[..., :3] * (1 - k) + np.array([225, 250, 255]) * k; return Image.fromarray(q.astype(np.uint8))
class Scene:
    """One moment in the phone's own dots, shown `k` times as large; `at`: its upper left corner in the hall."""
    def __init__(p, w, h, k, at): p.W, p.H, p.k = math.ceil(w / k), math.ceil(h / k), k; p.size = (w, h); p.at = at; p.bg = np.asarray(PLATE.crop((at[0], at[1], at[0] + p.W, at[1] + p.H))).astype(np.float32).copy(); p.things = []; p.lights = []; p.over = Image.new('RGBA', (p.W, p.H)); p.yy, p.xx = np.mgrid[0:p.H, 0:p.W]
    def put(p, fig, x, y, lift=0, shade=True, alpha=1.0, z=0): p.things.append((y + z, fig, x, y, lift, shade, alpha))
    def her(p, n, x, y, glow=1.0, **o): p.put(act(n), x, y, **o); p.lights.append((x, y - 4, 74, 0.30 * glow))
    def dead(p, n, x, y, **o): p.put(act(n), x, y, **o); p.lights.append((x, y - 2, 34, 0.16))
    def foe(p, k, side, li, fr, x, y, hit=False, turn=0, **o):
        im, ax, ay = mon(k, side, li, fr)
        if turn: c = Image.new('RGBA', (170, 170)); c.paste(im, (85 - ax, 110 - ay)); c = c.rotate(turn, Image.NEAREST, center=(85, 85)); im, ax, ay = c, 85, 110
        p.put((white(im) if hit else im, ax, ay), x, y, **o)
    def light(p, x, y, r, k): p.lights.append((x, y, r, k))
    def ring(p, x, y, r, seed=1, wide=5.0):
        """The floor rings: a torn ring of light in it, and dust thrown up along it."""
        d = np.hypot(p.xx - x, (p.yy - y) * 2); a = np.arctan2((p.yy - y) * 2, p.xx - x); t = nz(a * 14, 0, seed)
        for rr, c, kk in ((r, (130, 240, 244), 0.85), (r * 0.72, (40, 170, 196), 0.6), (r * 0.42, (26, 120, 150), 0.5)):
            m = (np.abs(d - rr - 5 * (t - 0.5)) < wide * (0.3 + 0.5 * nz(a * 23, 1, seed))) & (nz(a * 9, rr, seed) > 0.22); p.bg[m] = p.bg[m] * (1 - kk) + np.array(c) * kk
    def furrow(p, x0, y0, x1, y1, w=9, seed=2, hot=170, left=None):
        """What the wheel leaves in the floor: a thin ragged gash, the slabs along it tipped up on both sides; `left(s)`: how much of it is still there so many dots along (1 to 0)."""
        im = Image.fromarray(np.clip(p.bg, 0, 255).astype(np.uint8)); d = ImageDraw.Draw(im); R = random.Random(seed); L = math.hypot(x1 - x0, y1 - y0); ux, uy = (x1 - x0) / L, (y1 - y0) / L; s = 0.0; jag = 0.0; pts = []
        while s < L:
            k = 1.0 if left is None else left(s); jag = max(-4, min(4, jag + R.uniform(-3, 3))); pts.append((s, jag, k)); step = R.uniform(5, 13)
            for side in (-1, 1):
                a, b, z, y = R.uniform(4, 11), R.uniform(3, 7), R.uniform(2, 6), R.random()
                if k < 0.12 or y < 0.22: continue
                z *= k; cx, cy = x0 + ux * s - uy * (jag + side * 2.2), y0 + uy * s + ux * (jag + side * 2.2) * 0.6; ox, oy = -uy * side * b, ux * side * b * 0.55
                g = np.asarray(im.getpixel((int(max(0, min(p.W - 1, cx + ox * 1.6))), int(max(0, min(p.H - 1, cy + oy * 1.6))))), np.float32); lo, hi = tuple((g * 0.42 + np.array([10, 4, 26])).astype(int)), tuple(np.minimum(255, g * 1.22 + 14).astype(int))
                Q = [(cx - ux * a / 2, cy - uy * a / 2 - z), (cx + ux * a / 2, cy + uy * a / 2 - z * 0.8), (cx + ux * a * 0.4 + ox, cy + uy * a * 0.4 + oy), (cx - ux * a * 0.55 + ox, cy - uy * a * 0.55 + oy)]
                d.polygon([Q[0], Q[1], (Q[1][0], Q[1][1] + z + 1), (Q[0][0], Q[0][1] + z + 1)], fill=lo); d.polygon(Q, fill=hi)
            s += step
        for (s0, j0, k0), (s1, j1, k1) in zip(pts, pts[1:]):
            if k0 < 0.06: continue
            A, B = (x0 + ux * s0 - uy * j0, y0 + uy * s0 + ux * j0 * 0.6), (x0 + ux * s1 - uy * j1, y0 + uy * s1 + ux * j1 * 0.6); d.line((A, B), fill=(24, 14, 38), width=3 if k0 > 0.6 and R.random() < 0.6 else 2 if k0 > 0.3 else 1)
            h = 1 - (L - s0) / hot
            if h > 0.1 and k0 > 0.5: d.line((A, B), fill=(58, 206, 222) if h > 0.6 else (28, 120, 150), width=1)
        p.bg = np.asarray(im).astype(np.float32)
    def bones(p, x, y, n, rx, ry, up=0, seed=1):
        R = random.Random(seed)
        for i in range(n): im, ax, ay = act(f'bone{R.randrange(12)}'); g = R.random() * 6.28; r = R.random() ** 0.5; fx, fy = x + math.cos(g) * r * rx, y + math.sin(g) * r * ry; p.put((im, ax, ay), fx, fy, lift=R.random() * up, shade=True)
    def dust(p, x, y, n, rx, ry, seed=1):
        R = random.Random(seed); d = ImageDraw.Draw(p.over)
        for i in range(n): a, b = x + R.gauss(0, rx), y - abs(R.gauss(0, ry)); s = R.choice((1, 1, 2, 3)); d.line((a, b, a + s * R.choice((-1, 1)), b - s // 2), fill=R.choice(((150, 128, 104, 255), (108, 92, 92, 255), (72, 60, 78, 255))))
    def wisp(p, x0, y0, x1, y1, seed=1):
        """What leaves the bones: torn strands of light on their way to the blade."""
        d = ImageDraw.Draw(p.over)
        for j in range(3):
            for i in range(60):
                t = i / 59; w = (1 - abs(2 * t - 1)) * 3; x = x0 + (x1 - x0) * t + math.sin(t * 7 + j * 2 + seed) * (9 - 6 * t); y = y0 + (y1 - y0) * t ** 0.8 + math.cos(t * 5 + j) * 5
                if nz(i / 4, j, seed) < 0.24: continue
                d.rectangle((x, y, x + w * 0.6, y + w), fill=((36, 160, 186, 255), (120, 238, 240, 255), (226, 255, 255, 255))[j])
    def done(p):
        sh = np.zeros((p.H, p.W), np.float32)
        for y0, (im, ax, ay), x, y, lift, shade, alpha in p.things:
            if not shade: continue
            t = Image.new('L', (p.W, p.H)); t.paste(im.split()[3].point(lambda v: 255 if v > 200 else 0), (round(x - ax), round(y - ay))); s = np.asarray(t) > 0; u = (y - p.yy) / 0.22; sx = np.round(p.xx - u * 0.62).astype(int); sy = np.round(y - u).astype(int); ok = (u >= -14) & (sx >= 0) & (sx < p.W) & (sy >= 0) & (sy < p.H); q = np.zeros_like(s); q[ok] = s[sy[ok], sx[ok]]; sh = np.maximum(sh, q)
        g = p.bg * (1 - 0.5 * sh[..., None]) + np.array([26, 18, 58]) * 0.22 * sh[..., None]
        for x, y, r, k in p.lights: d = np.hypot((p.xx - x) / r, (p.yy - y) / r * 2) + 0.14 * (nz(p.xx / 4, p.yy / 2, 3) - 0.5); n = np.clip(np.floor((1.05 - d) * 5), 0, 5) / 5 * k; g = g * (1 - 0.35 * n[..., None]) + np.array([50, 200, 220]) * n[..., None] * 0.7
        out = Image.fromarray(np.clip(g, 0, 255).astype(np.uint8)).convert('RGBA')
        for y0, (im, ax, ay), x, y, lift, shade, alpha in sorted(p.things, key=lambda t: t[0]):
            if alpha < 1: im = im.copy(); im.putalpha(im.split()[3].point(lambda v: int(v * alpha)))
            t = Image.new('RGBA', (p.W, p.H)); t.paste(im, (round(x - ax), round(y - ay - lift))); out.alpha_composite(t)
        out.alpha_composite(p.over); return out.convert('RGB').resize((p.W * p.k, p.H * p.k), Image.NEAREST).crop((0, 0) + p.size)
class Page:
    def __init__(p, h): p.im = Image.new('RGB', (2400, h), PAPER); p.d = ImageDraw.Draw(p.im); p.y = 20
    def text(p, x, y, t, n=30, c=INK, b=True): p.d.text((x, y), t, font=FN(n, b), fill=c); return x + p.d.textlength(t, font=FN(n, b))
    def head(p, a, b): x = p.text(20, p.y, a, 50); p.text(x + 26, p.y + 17, b, 30, SOFT, False); p.y += 78
    def bar(p, a, b): x = p.text(20, p.y, a, 40, RED); p.text(x + 22, p.y + 8, b, 31); p.y += 56
    def row(p, pics, words, n=29):
        x = 20; h = max(i.size[1] for i in pics)
        for i, w in zip(pics, words): p.im.paste(i, (x, p.y)); p.text(x + 2, p.y + h + 8, w, n, INK, False); x += i.size[0] + 14
        p.y += h + 56
    def save(p, n): p.im.crop((0, 0, 2400, p.y)).save(f'{OUT}/{n}', optimize=True); print(n, p.y)

def phone():
    s = Scene(1266, 584, 1, (0, 0))
    s.her('tap1_9_front', 420, 318); s.dead('dhit_front', 508, 268); s.dead('dhit_frontL', 300, 372); s.dead('drun_side', 332, 250)
    s.foe('skeleton', 0, 3, 8, 520, 372, hit=True, lift=8); s.foe('cultist', 2, 0, 0, 640, 262); s.foe('dagger', 2, 3, 8, 470, 402, hit=True, lift=6); s.foe('archer', 2, 2, 8, 566, 226); s.foe('dagger', 0, 1, 2, 206, 356); s.foe('guardian', 0, 1, 8, 196, 262)
    s.bones(470, 392, 9, 60, 16, up=18, seed=4)
    im = s.done(); real = Image.open(f'{S}/plate.png').convert('RGB')
    for b in ((0, 0, 222, 160), (1120, 0, 1266, 134), (518, 516, 812, 584), (1200, 510, 1266, 584)): im.paste(real.crop(b), b[:2])
    d = ImageDraw.Draw(im)
    for x0, x1, t in ((566, 645, 'REAP'), (698, 807, 'THE DEAD')): d.rectangle((x0, 534, x1, 573), fill=(43, 34, 99)); letters(im, x0 + 6, 546, t)
    return im
import glob
GL = json.load(open('godot/assets/font/font.json'))['normal']; GS = Image.open('godot/assets/font/normal.png').convert('RGBA')
def letters(im, x, y, t, c=(255, 255, 255)):
    for ch in t:
        gx, w, adv = GL['glyphs'][str(ord(ch))]; g = GS.crop((gx * 2, 0, (gx + w) * 2, 16)); im.paste(Image.new('RGB', g.size, (12, 10, 40)), (x + 2, y + 2), g); im.paste(Image.new('RGB', g.size, c), (x, y), g); x += (w + 1) * 2
CROP = (230, 150)
def big(n, w, h, k, foot, at=(250, 200), dead=()):
    s = Scene(w, h, k, at); s.her(n, s.W * foot[0], s.H * foot[1], glow=1.4)
    for d, x, y in dead: s.dead(d, s.W * x, s.H * y)
    return s.done()

def lineup():
    t = Image.open('docs/audit/2026-12-23/heroes/all_on.png').convert('RGB').crop((1266, 0, 1900, 584)); a = np.asarray(t).copy()
    x0, x1, y0, y1 = 184, 230, 262, 350; q = a[y0 + 88:y1 + 88, x0:x1].astype(np.float32); u = np.linspace(0, 1, y1 - y0)[:, None, None]; want = np.array([118, 108, 86]) * (1 - u) + np.array([84, 80, 74]) * u; q = q[:, :, :].mean(-1, keepdims=True); a[y0:y1, x0:x1] = np.clip(want * np.clip(q / np.percentile(q, 50, axis=1, keepdims=True), 0.55, 1.2), 0, 255)
    s = Scene(634, 584, 1, (0, 0)); s.bg = a.astype(np.float32); s.W, s.H = 634, 584; s.yy, s.xx = np.mgrid[0:584, 0:634]; s.over = Image.new('RGBA', (634, 584)); s.put(act('stand'), 212, 340, shade=False); s.lights.append((210, 338, 34, 0.12)); im = s.done()
    row = im.crop((8, 232, 480, 352)); big_ = row.resize((2360, 600), Image.NEAREST); c = Image.new('RGB', (2360, 600 + 140), PAPER); c.paste(big_, (0, 0)); c.paste(row, (0, 614)); c.save(f'{OUT}/line_up.png', optimize=True)
def page1():
    p = Page(4000); p.head('THE NECROMANCER', 'A cold queen who glides. She reaps, and what falls gets up again as hers.')
    p.row([big('stand', 1173, 960, 10, (0.6, 0.87), (250, 300)), big('behind', 1173, 960, 10, (0.38, 0.87), (300, 340)), ], ['From the front: a pale face, cyan eyes, a gown of black feathers.', 'From behind. The hem is loose feathers; she never touches the floor.'])
    p.bar('IN A FIGHT', 'the whole phone, on the new floor 4, at its true size')
    y = p.y; p.im.paste(phone(), (20, y)); x = 1306
    p.text(x, y, 'WHAT SHE WEARS THAT COUNTS', 34, RED)
    p.text(x, y + 48, 'Each of her dead who stands lights one bone of the ring.', 30, INK, False)
    for i, (n, w) in enumerate((('stand0', 'none'), ('stand', 'three'), ('stand5', 'five: all'))):
        s = Scene(350, 440, 7, (260 + i * 90, 320)); s.her(n, 26, 80); im = s.done(); p.im.paste(im, (x + i * 362, y + 100)); p.text(x + i * 362 + 4, y + 546, w, 29, INK, False)
    p.y += 584 + 34
    lineup(); line = Image.open(f'{OUT}/line_up.png').crop((0, 0, 2360, 600)); p.bar('BESIDE THE OTHERS', 'the heroes painted anew, and she'); p.im.paste(line.crop((0, 0, 2360, line.size[1])), (20, p.y)); p.y += line.size[1] + 24
    p.save('page_1.png')

def page2():
    p = Page(6400); p.head('THE NECROMANCER: WHAT SHE DOES', 'Four gestures of the thumb.')
    W3, H = 777, 480
    p.bar('TAP: THE SCYTHE', 'Three reaps, each its own. Her dead strike whenever she strikes.')
    a = Scene(W3, H, 3, (60, 200)); a.her('tap1_8_side', 84, 108); a.foe('skeleton', 2, 3, 3, 172, 112, hit=True); a.foe('dagger', 2, 3, 8, 200, 92, hit=True); a.dead('dhit_side', 132, 62)
    b = Scene(W3, H, 3, (240, 250)); b.her('tap2_9_side', 118, 102); b.foe('cultist', 2, 3, 3, 206, 106, hit=True); b.foe('skeleton', 0, 3, 8, 30, 92, hit=True); b.foe('dagger', 2, 3, 3, 178, 146, hit=True); b.dead('dhit_frontL', 60, 142)
    c = Scene(W3, H, 3, (60, 280)); c.her('tap3_9_side', 84, 122); c.foe('guardian', 0, 3, 3, 176, 124, hit=True, z=-6); c.dead('dhit_front', 134, 76)
    p.row([a.done(), b.done(), c.done()], ['One: low across, from her right.', 'Two: she turns whole round, and it comes back.', 'Three: over the shoulder; the hook pulls him in.'])
    p.bar('HER DEAD', 'Whoever dies by her gets up again, out of his own bones. Five at most.')
    for_ = []
    for n, foe in (('rise_0', 0), ('rise_9', 0), ('rise_14', 0), ('d_front0', 0)): s = Scene(579, 330, 4, (330, 330)); s.dead(n, 72, 62); for_.append(s.done())
    p.row(for_, ['The bones of a fallen enemy.', 'They slide together.', 'The skull looks up.', 'Hers: a cyan spark in both eyes.'])
    p.bar('HOLD: THE DEAD COME DOWN', 'The haft rings once on the floor, and all her dead throw themselves at the spot.')
    a = Scene(W3, H, 3, (60, 200)); a.ring(74, 116, 46); a.her('hold_6_side', 70, 112); a.dead('dleap1_side', 118, 70); a.dead('dleap1_front', 134, 130); a.foe('skeleton', 2, 0, 0, 216, 98); a.foe('dagger', 2, 0, 0, 232, 126)
    b = Scene(W3, H, 3, (120, 200)); b.foe('skeleton', 2, 0, 0, 168, 98); b.foe('dagger', 2, 0, 0, 198, 122); b.foe('cultist', 2, 0, 0, 218, 88); b.dead('dleap_side', 92, 92, lift=20); b.dead('dleap_front', 128, 66, lift=26); b.dead('dleap_side', 112, 134, lift=14); b.light(180, 104, 70, 0.3)
    c = Scene(W3, H, 3, (180, 200)); c.ring(140, 104, 84, 3, 7); c.light(140, 100, 100, 0.8); c.foe('skeleton', 2, 3, 8, 96, 84, hit=True, lift=26); c.foe('dagger', 2, 3, 16, 194, 100, hit=True, lift=30); c.foe('cultist', 2, 3, 3, 152, 138, hit=True, lift=10); c.put(act('burst_1'), 140, 104); c.put(act('burst_3'), 128, 96); c.bones(140, 98, 34, 88, 34, up=54, seed=6); c.dust(140, 104, 70, 50, 22)
    p.row([a.done(), b.done(), c.done()], ['The haft rings; they crouch and leap.', 'All of them at one spot.', 'They burst into splinters.'])
    p.bar('SWIPE: THE ROLL', 'The gown shuts round her like a wing; she goes over, low, and stands again.')
    s = Scene(2360, 420, 4, (0, 236))
    for i, f in enumerate((1, 2, 4, 5, 7, 9, 11)): s.put(act(f'roll_{f}_side'), 44 + i * 82, 78 if i < 7 else 0); s.lights.append((44 + i * 82, 74, 44, 0.2))
    p.row([s.done()], ['Quick as a blink, and nothing touches her on the way.'])
    p.bar('SWIPE AND HOLD: THE HARVEST', 'Keep the thumb down: her dead crumble and climb the blade. She has not moved a foot.')
    out = []
    for k, dd in ((1, [('d_side0', 0.8, 0.86), ('d_front1', 0.2, 0.92), ('crum_8', 0.62, 0.95)]), (2, [('d_front1', 0.14, 0.93), ('crum_8', 0.86, 0.88)]), (3, [])):
        s = Scene(W3, 560, 3, (120, 200)); s.her(f'big{k}_side', 128, 160, glow=1 + k * 0.4)
        for d, x, y in dd: s.dead(d, s.W * x, s.H * y)
        s.bones(70, 140, 5 + k * 2, 50, 20, up=80 + 10 * k, seed=k); out.append(s.done())
    p.row(out, ['One: the first bones climb the blade.', 'Two: heavier. She leans against it.', 'Three: longer than three men. Let go!'])
    s = Scene(2360, 1000, 3, (0, 162)); HX, HY = 70, 172; WX, WY = 392, 178; s.furrow(HX + 46, HY + 2, WX + 6, WY - 4, 13); s.her('go_side', HX, HY, glow=1.7)
    for x, y, k, sd, li, fr, lf, tu in ((206, 118, 'skeleton', 0, 3, 8, 22, 16), (262, 238, 'dagger', 2, 3, 8, 30, -44), (330, 128, 'cultist', 2, 3, 3, 40, 28), (338, 246, 'skeleton', 2, 3, 8, 34, 10), (462, 132, 'dagger', 0, 3, 16, 58, 30), (474, 226, 'guardian', 0, 3, 8, 26, -18)): s.foe(k, sd, li, fr, x, y, hit=True, lift=lf, turn=tu)
    for x, y, k, sd in ((552, 176, 'skeleton', 2), (590, 148, 'dagger', 2), (606, 196, 'cultist', 2), (536, 120, 'skeleton', 2), (170, 244, 'dagger', 1), (120, 84, 'skeleton', 0)): s.foe(k, sd, 0, 0, x, y)
    s.put(act('wheel1_side'), WX, WY, z=16); s.light(WX, WY, 150, 0.8); s.bones(WX - 40, WY + 6, 44, 150, 62, up=80, seed=11); s.dust(WX - 56, WY + 4, 260, 80, 24, 5)
    p.row([s.done()], ['She throws all of it: a saw of bone mows a lane through the crowd.'])
    a = Scene(1173, 480, 3, (180, 200)); a.furrow(120, 74, 391, 205, 10); a.her('wait_front', 70, 72); a.put(act('wheel3_front'), 226, 146, z=30); a.light(236, 146, 100, 0.6); a.foe('skeleton', 2, 3, 16, 300, 110, hit=True, lift=30); a.foe('dagger', 2, 3, 8, 176, 150, hit=True, lift=26); a.bones(230, 140, 16, 90, 40, up=40, seed=8); a.dust(236, 150, 60, 50, 18)
    b = Scene(1173, 480, 3, (180, 200)); b.furrow(130, 76, 391, 205, 10); b.her('catch_front', 110, 100, glow=1.6); b.bones(170, 116, 14, 80, 24, up=36, seed=9)
    p.row([a.done(), b.done()], ['It turns, and cuts everything a second time.', 'And it comes back into her open hand.'])
    p.bar('LATER: THREE WAYS TO PLAY HER', '')
    a = Scene(W3, 460, 3, (60, 220)); a.her('stand5', 128, 92)
    for i, (x, y) in enumerate(((52, 76), (84, 58), (182, 60), (216, 84), (58, 118), (98, 128), (166, 126), (206, 124))): a.dead(f'small{i}', x, y)
    b = Scene(W3, 460, 3, (240, 220)); b.her('stand', 60, 128); b.dead('giantw', 176, 136); b.light(176, 136, 80, 0.3)
    c = Scene(W3, 460, 3, (60, 290)); c.her('souls', 140, 126, glow=2); c.dead('crum_11', 56, 122); c.dead('crum_8', 222, 118); c.bones(90, 104, 5, 40, 14, up=60, seed=3); c.wisp(56, 118, 122, 40, 1); c.wisp(222, 112, 126, 34, 2)
    p.row([a.done(), b.done(), c.done()], ['BONES: many small dead.', 'FLESH: they grow together into one giant.', 'SOULS: the dead feed the scythe.'])
    p.save('page_2.png')
if __name__ == '__main__':
    which = sys.argv[3] if len(sys.argv) > 3 else '12'
    if '1' in which: page1()
    if '2' in which: page2()
