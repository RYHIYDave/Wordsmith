# THREE NEW GOLEMS, the owner's page: golem_three.png.   python3 tools/tinkerer_golem_three_page.py <scratch>       (<scratch>: as tools/tinkerer_moves_page.py)
import sys; SC = sys.argv[1]; sys.argv = [sys.argv[0], SC, 'none']
from tinkerer_moves_page import *
NEED = ['bull|bull|stand|front', 'ape|ape|stand|front', 'boil|boiler|stand|front', 'toss|bull|toss|side', 'swing|ape|swing|side', 'third|boiler|third|front']
bundle('tools/tinkerer_golem_three_pics.ts', f'{S}/three.mjs')
ps = [subprocess.Popen(['node', f'{S}/three.mjs', f'{S}/pgt'] + NEED[k::3]) for k in range(3)]; assert all(p.wait() == 0 for p in ps)
G3 = {n.split('|')[0]: (Image.open(f"{S}/pgt/{n.split('|')[0]}.png").convert('RGBA'), (180, 220)) for n in NEED}
paint(['tap1:0:front'], [])
light, dark = floor('c6_1'), floor('c3_1'); PW, PH = 234, 164
def one(n, dx=0):
    """Him standing beside her, on the light floor: the same place, the same scale, for all three."""
    s = Scene(light, (400, 186, 400 + PW, 186 + PH)); x, y = 400 + 98 + dx, 186 + 124
    return s.pic(*G3[n], x, y, 42).she('tap1:0:front', 400 + 203, 186 + 137).big(5)
def crowd(n, x, y, turrets, foes, more):
    s = Scene(dark, (706, 226, 706 + PW, 226 + PH)); g = lambda a, b: (706 + a, 226 + b); s.cool(*g(x + 14, y), 124, 1.7).cool(*g(x + 20, y), 70, 1.5)
    for t, a, b in turrets: s.pic(*hers(t), *g(a, b), 16)
    for k, f, p, a, b, u, t in [q for q in foes if q[4] <= y]: s.foe(k, f, 3, p, *g(a, b), u, t)
    s.pic(*G3[n], *g(x, y), 40)
    for k, f, p, a, b, u, t in [q for q in foes if q[4] > y]: s.foe(k, f, 3, p, *g(a, b), u, t)
    more(s, g); return s.big(5)
def stones(*L): return lambda s, g: s.slabs([(*g(a, b), z, q, tn) for a, b, z, q, tn in L])
P = Page(9000, "THREE NEW GOLEMS", 'Point at one.')
top = Scene(light, (400, 236, 400 + 196, 236 + 104)); top.pic(*wheel('front'), 462, 322, 22).she('tap1:0:front', 540, 324)
P.i.paste(top.big(2), (1984, 16)); P.d.text((1984 - 24 - P.d.textlength('Today, beside her', F(27)), 196), 'Today, beside her', INK, F(27)); P.y = 238
T1, T2 = ('turret_bombs_front', 'turret_bolts_front'), ('turret_bombs_back', 'turret_bolts_back')
ROWS = [('THE IRON BULL', 'He tosses them over his back, into her turrets.', 'bull', 4,
         ('toss', 138, 144, ((T1[0], 21, 122), (T1[1], 40, 149)), (('skeleton', 0, 6, 116, 122, 71, 40), ('archer', 0, 6, 76, 122, 64, 100), ('skeleton', 0, 6, 38, 125, 43, 150)), stones((207, 149, 10, 5, .4), (215, 143, 26, 6, 1.7), (199, 152, 5, 4, 2.6), (222, 149, 14, 4, 4)))),
        ('THE GREAT APE', 'His fist flies out on its chain and is reeled back in.', 'ape', 0,
         ('swing', 81, 146, ((T2[0], 220, 126), (T2[1], 206, 154)), (('skeleton', 2, 6, 156, 130, 80, -36), ('archer', 2, 6, 207, 128, 56, -110), ('skeleton', 2, 6, 159, 152, 20, -60)), stones((120, 147, 12, 5, .4), (133, 141, 28, 6, 1.7), (112, 152, 5, 4, 2.6)))),
        ('THE BOILER', 'He has no head. He has two pistons.', 'boil', 0,
         ('third', 75, 143, ((T2[0], 220, 128), (T2[1], 204, 156)), (('skeleton', 2, 6, 165, 130, 80, -30), ('archer', 2, 6, 209, 131, 49, -110), ('skeleton', 2, 6, 149, 154, 28, -60)), stones((113, 152, 10, 5, .4), (123, 146, 26, 6, 1.7), (104, 156, 5, 4, 2.6), (134, 152, 40, 4, 4))))]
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
