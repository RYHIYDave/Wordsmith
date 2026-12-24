# THREE NEW GOLEMS, the owner's page: golem_three.png.   python3 tools/tinkerer_golem_three_page.py <scratch>       (<scratch>: as tools/tinkerer_moves_page.py)
import sys; SC = sys.argv[1]; sys.argv = [sys.argv[0], SC, 'none']
from tinkerer_moves_page import *
NEED = ['bull|bull|stand|front', 'ape|ape|stand|front', 'boil|boiler|stand|front', 'toss|bull|toss|front', 'swing|ape|swing|side', 'third|boiler|third|front']
bundle('tools/tinkerer_golem_three_pics.ts', f'{S}/three.mjs')
ps = [subprocess.Popen(['node', f'{S}/three.mjs', f'{S}/pgt'] + NEED[k::3]) for k in range(3)]; assert all(p.wait() == 0 for p in ps)
G3 = {n.split('|')[0]: (Image.open(f"{S}/pgt/{n.split('|')[0]}.png").convert('RGBA'), (180, 220)) for n in NEED}
paint(['tap1:0:front'], [])
light, dark = floor('c6_1'), floor('c3_1'); PW, PH = 234, 164
def one(n, dx=0):
    """Him standing beside her, on the light floor: the same place, the same scale, for all three."""
    s = Scene(light, (400, 186, 400 + PW, 186 + PH)); x, y = 400 + 98 + dx, 186 + 124
    return s.pic(*G3[n], x, y, 42).she('tap1:0:front', 400 + 203, 186 + 137).big(5)
def crowd(n, x, y, turrets, foes, more, first=None):
    s = Scene(dark, (706, 226, 706 + PW, 226 + PH)); g = lambda a, b: (706 + a, 226 + b); s.cool(*g(x + 14, y), 124, 1.7).cool(*g(x + 20, y), 70, 1.5)
    for t, a, b in turrets: s.pic(*hers(t), *g(a, b), 16)
    if first: first(s, g)
    for k, f, p, a, b, u, t in [q for q in foes if q[4] <= y]: s.foe(k, f, 3, p, *g(a, b), u, t)
    s.pic(*G3[n], *g(x, y), 40)
    for k, f, p, a, b, u, t in [q for q in foes if q[4] > y]: s.foe(k, f, 3, p, *g(a, b), u, t)
    more(s, g); return s.big(5)
def furrow(s, g, a, b, seed):
    """What a heel tore into the paving, from where it stood to where it stopped: a dark trench, broken at its lips."""
    a, b = s.at(*g(*a)), s.at(*g(*b)); m = np.asarray(s.img).astype(float); H, W, _ = m.shape; X, Y = np.meshgrid(np.arange(W) + .5, np.arange(H) + .5); n = math.hypot(b[0] - a[0], b[1] - a[1]); u = ((b[0] - a[0]) / n, (b[1] - a[1]) / n)
    k = ((X - a[0]) * u[0] + (Y - a[1]) * u[1]) / n; c = -(X - a[0]) * u[1] + (Y - a[1]) * u[0] + (noise(X / 5, Y / 5, seed) - .5) * 3.4; w = 4.6 * np.clip(k * 5, 0, 1) * np.clip((1.04 - k) * 9, 0, 1) * (.75 + noise(X / 9, Y / 9, seed + 1) * .5); on = (k > 0) & (k < 1.04); d = np.abs(c)
    lip = on & (d < w + 2.2) & (noise(X / 4, Y / 4, seed + 2) > .42); m[lip] = m[lip] * .75 + np.array([112, 104, 124]) * .55; m[on & (d < w)] = (20, 16, 30); m[on & (d < w) & (c > w * .35)] = (44, 38, 58)
    s.img = Image.fromarray(np.clip(m, 0, 255).astype('uint8')); return s
STEAM = ((120, 128, 154, 170), (176, 184, 204, 200), (230, 235, 242, 225))
def steam(s, g, at, way, long, wide, seed):
    """A jet of steam: out thin and hard, then in rolling heaps, lighter where they turn up. No points, no tongues."""
    x, y = s.at(*g(*at)); H, W = s.img.height, s.img.width; X, Y = np.meshgrid(np.arange(W) + .5, np.arange(H) + .5); r = np.random.default_rng(seed); top = np.full((H, W), -9.0); c, q = math.cos(way), math.sin(way)
    for i in range(12):
        k = i / 11; R = 2.2 + wide * k * r.uniform(.75, 1.05); off = (.55 if i % 2 else -.55) * wide * k; go = long * k; cx, cy = x + c * go - q * off, y - q * go - c * off - 8 * k * k; f = 1 - np.hypot(X - cx, (Y - cy) * 1.1) / R; v = np.where(f > 0, (cy - Y) / R * .85 + (cx - X) / R * .3, -9); top = np.where(f > 0, v, top)
    o = np.zeros((H, W, 4), np.uint8)
    for lim, t in zip((-8, -.1, .4), STEAM): o[top > lim] = t
    im = Image.fromarray(o, 'RGBA'); s.img = s.img.convert('RGBA'); s.img.alpha_composite(im); s.img = s.img.convert('RGB'); return s
def folded(s, g, k, f, p, at, R):
    """A foe folded round the iron: its picture bent on the far side of it, head and feet hanging past it on both sides."""
    im, ft = foe(k, f, 3, p); a = np.asarray(im); b = im.getbbox(); mx, my = (b[0] + b[2]) / 2, (b[1] + b[3]) / 2; cx, cy = s.at(*g(*at)); o = np.zeros((s.img.height, s.img.width, 4), np.uint8); Y, X = np.mgrid[0:s.img.height, 0:s.img.width]
    dx, dy = X + .5 - cx, Y + .5 - cy; r = np.hypot(dx, dy); w = np.arctan2(dy, dx) - .05; u, v = np.round(mx + r - R).astype(int), np.round(my + w * R).astype(int); ok = (np.abs(w) < 2.9) & (u >= b[0]) & (u < b[2]) & (v >= b[1]) & (v < b[3]) & (r > R - 11); o[ok] = a[v[ok], u[ok]]; put(s.img, Image.fromarray(o, 'RGBA'), (0, 0), (0, 0)); return s
def stones(*L): return lambda s, g: s.slabs([(*g(a, b), z, q, tn) for a, b, z, q, tn in L])
P = Page(9000, "THREE NEW GOLEMS", 'Which one?')
top = Scene(light, (400, 236, 400 + 196, 236 + 104)); top.pic(*wheel('front'), 462, 322, 22).she('tap1:0:front', 540, 324)
P.i.paste(top.big(4), (2378 - 196 * 4, 16)); P.d.text((2378 - 196 * 4 - 24 - P.d.textlength('Today, beside her', F(27)), 398), 'Today, beside her', INK, F(27)); P.y = 452
T1, T2 = ('turret_bombs_front', 'turret_bolts_front'), ('turret_bombs_back', 'turret_bolts_back')
ROWS = [('THE IRON BULL', 'He tosses them over his back, into her turrets.', 'bull', 4,
         ('toss', 132, 150, ((T1[0], 26, 104), (T1[1], 48, 146)), (('skeleton', 0, 6, 180, 146, 80, 60), ('archer', 0, 6, 100, 122, 78, 120), ('skeleton', 0, 6, 44, 120, 54, 170)), stones((196, 153, 10, 5, .4), (210, 146, 24, 6, 1.7), (184, 158, 5, 4, 2.6), (216, 156, 12, 4, 4)))),
        ('THE GREAT APE', 'His fist flies out on its chain and is reeled back in.', 'ape', 0,
         ('swing', 78, 146, ((T2[0], 219, 150), (T2[1], 188, 162)), (('archer', 2, 6, 200, 118, 72, -130), ('skeleton', 2, 6, 152, 112, 66, -40)), lambda s, g: folded(s, g, 'skeleton', 2, 5, (187, 100), 15))),
        ('THE BOILER', 'He has no head. He has two pistons.', 'boil', 0,
         ('third', 100, 138, ((T2[0], 224, 122), (T2[1], 214, 160)), (('skeleton', 2, 6, 186, 134, 60, -30), ('archer', 2, 6, 214, 120, 74, -110), ('skeleton', 2, 6, 180, 156, 22, -60)), stones((160, 160, 6, 5, .4), (168, 150, 20, 5, 1.7)), lambda s, g: (furrow(s, g, (134, 164), (82, 138), 3), furrow(s, g, (166, 156), (114, 130), 8), steam(s, g, (104, 56), 2.5, 92, 13, 4), steam(s, g, (32, 96), 2.75, 42, 11, 9))))]
for name, line, n, dx, hit in ROWS: P.head(name, line); P.row([one(n, dx), crowd(*hit)], ['', '']); P.y -= 34
P.save('golem_three')

# (for us: the three beside today's and beside her, each filled with one flat colour, at their true size and at twice it)
o = Image.new('RGB', (2700, 560), (226, 222, 214)); x = 20
for im in [wheel('front')[0], TOLD['tap1_0_front'][0]] + [G3[k][0] for k in ('bull', 'toss', 'ape', 'swing', 'boil', 'third')]:
    q = im.crop(im.getbbox()); a = np.asarray(q).copy(); a[..., :3] = (24, 20, 40); f = Image.fromarray(a, 'RGBA'); o.paste(f, (x, 180 - q.height), f); f2 = f.resize((q.width * 2, q.height * 2), 0); o.paste(f2, (x, 550 - f2.height), f2); x += q.width * 2 + 12
o.crop((0, 0, x, 560)).save(f'{OUT}/golem_three_outline.png', optimize=True); print(x)
# (section 20's measure: the strength of colour, inside him)
for k in ('bull', 'ape', 'boil', 'toss', 'swing', 'third'):
    a = np.asarray(G3[k][0]).astype(float); m = a[..., 3] > 0; c = a[m][:, :3]; q = (c.max(1) - c.min(1)) / 255; print(k, 'colour mean %.2f, over 0.45: %.1f in a hundred' % (q.mean(), 100 * (q > .45).mean()))
