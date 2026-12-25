# The Stoker painted anew, his still pictures: python3 tools/stoker_anew_sheets.py outline|look|poses ...
#   outline <flat 1x strip pairs .png ...> <out>      look <today's dir> <new dir> <new4x.png> <new12x.png> <out>      poses <dir> <arrival dir> <out>
import json, sys
from PIL import Image, ImageDraw, ImageFont
F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
BG, INK = (30, 28, 38), (240, 232, 214)
B = 'godot/assets/monsters/'
def today(side, lst, i, K, size=(230, 240), at=(115, 180), cache={}):
    if not cache: cache.update(json.load(open(B + 'stoker.json'))); a = cache['at']; cache['ix'] = {(a[q], a[q + 1], a[q + 2]): a[q + 3] for q in range(0, len(a), 4)}
    f = cache['frames'][cache['ix'][(side, lst, i)]]; p = cache['parts'][f[5]]; d = p.get('density', 1)
    im = Image.open(B + cache['sheets'][f[0]]).convert('RGBA').crop((f[1], f[2], f[1] + f[3], f[2] + f[4]))
    c = Image.new('RGBA', (size[0] + 900, size[1] + 900)); c.paste(im, (450 + at[0] - round(p['ax'] * d), 450 + at[1] - round(p['ay'] * d)))
    o = Image.new('RGBA', size, (*BG, 255)); o.alpha_composite(c.crop((450, 450, 450 + size[0], 450 + size[1]))); return o.convert('RGB').resize((size[0] * K, size[1] * K), 0)
ORDER = [0, 2, 3, 4, 5, 6, 1, 7]  # front, toward, frontL, sideL, backL, away, back, side
if sys.argv[1] == 'outline':
    rows, out = sys.argv[2:-1], sys.argv[-1]; ims = [Image.open(r).convert('RGB') for r in rows]; words = ['standing, eight sides', 'walking', 'the rake lands', 'the coals flung', 'he tears himself open']
    hero = Image.open('/tmp/hero_flat.png').convert('RGBA') if False else None
    W = max(i.width for i in ims); o = Image.new('RGB', (W, sum(i.height + 26 for i in ims) + 10), BG); t = ImageDraw.Draw(o); y = 6
    for im, w in zip(ims, words): t.text((8, y), w, font=F(15), fill=INK); o.paste(im, (0, y + 22)); y += im.height + 26
    o.save(out, optimize=True); print(o.size)
if sys.argv[1] == 'look':
    a, b, n4, n12, out = sys.argv[2:]
    W = 1880; w4 = Image.open(n4).convert('RGB'); w12 = Image.open(n12).convert('RGB'); CW, CH = 230, 240
    t4 = Image.new('RGB', (CW * 4 * 4, CH * 4 * 2), BG)
    for k, s in enumerate(ORDER): t4.paste(today(s, 0, 0, 4), ((k % 4) * CW * 4, (k // 4) * CH * 4))
    t12 = today(0, 0, 0, 12)
    W = t4.width; H = 40 + t4.height + 40 + w4.height + 40 + max(t12.height, w12.height) + 40 + 460 * 2 + 20
    o = Image.new('RGB', (W, H), BG); t = ImageDraw.Draw(o); y = 0
    for word, im in (('TODAY, four times', t4), ('NEW, four times', w4)): t.text((12, y + 6), word, font=F(24), fill=INK); o.paste(im, (0, y + 40)); y += 40 + im.height
    t.text((12, y + 6), 'TODAY, twelve times (his upper half)', font=F(24), fill=INK); t.text((W // 2 + 12, y + 6), 'NEW, twelve times', font=F(24), fill=INK)
    k = W // 2; o.paste(t12.crop((500, 200, 500 + k, 200 + 1900)), (0, y + 40)); o.paste(w12.crop((500, 200, 500 + k, 200 + 1900)), (k, y + 40)); y += 40 + 1900
    o = o.crop((0, 0, W, y + 40 + 460 * 2 + 10)); t = ImageDraw.Draw(o); t.text((12, y + 6), 'IN THE GAME, one time, beside the hero: today above, new below', font=F(24), fill=INK); y += 40
    for r, d in enumerate((a, b)):
        for i in range(4): m = Image.open(f'{d}/look{i}.png').convert('RGB').crop((180, 60, 1090, 510)); o.paste(m, (i * 920, y + r * 460))
    o.save(out, optimize=True); print(o.size)
if sys.argv[1] == 'poses':
    d, e, out = sys.argv[2:]
    P = [('coals_0', "THE COALS: scooped out of his own chest"), ('coals_1', 'the floor heats where they will fall'), ('coals_2', 'flung with the whole back'), ('coals_5', 'they burn'),
         ('rake_0', 'THE RAKE: heaved up'), ('rake_1', 'the edge comes down'), ('rake_2', 'dragged round, the sheet of fire behind it'), ('burst_0', 'THE BURST: his own two doors by the bars'),
         ('burst_1', 'torn open; three ways stay cold'), ('burst_2', 'after his own fire'), ('burst_3', 'the ring rolls out'), ('die_60', 'HIS DEATH: the shovel falls'),
         ('die_135', 'every seam white'), ('die_160', 'he bursts'), ('die_185', 'the furnace explodes'), ('die_260', 'he comes down in pieces')] + [(x, w) for x, w in zip(e.split(',')[1:], ('HIS ARRIVAL: the coals go in', 'the mouth bursts', 'his shadow on the wall', 'he comes round, his doors open'))]
    W, H = 640, 440; o = Image.new('RGB', ((W + 10) * 4, (H + 40) * 5), BG); t = ImageDraw.Draw(o)
    for n, (name, word) in enumerate(P):
        x, y = (n % 4) * (W + 10), (n // 4) * (H + 40); t.text((x + 8, y + 8), word, font=F(19), fill=INK)
        im = Image.open(f'{d}/{name}.png' if n < 16 else f'{e.split(",")[0]}/{name}.png').convert('RGB'); o.paste(im.crop((300, 60, 940, 500)) if n < 16 else im.resize((953, 440)).crop((156, 0, 796, 440)), (x, y + 34))
    o.save(out, optimize=True); print(o.size)
#   moves <new.png: 18 cells of 270, six a move> <out>: each attack, today's keys above the new
if sys.argv[1] == 'moves':
    new, out = Image.open(sys.argv[2]).convert('RGB'), sys.argv[3]
    M = [('THE SHOVEL OF COALS', 2, [15, 26, 45, 55, 60, 67]), ('THE FIRE RAKE', 5, [9, 21, 31, 37, 45, 52]), ('THE FURNACE BURSTS', 6, [8, 24, 36, 44, 51, 78])]
    o = Image.new('RGB', (270 * 6, (540 + 34) * 3), BG); t = ImageDraw.Draw(o)
    for r, (w, lst, fr) in enumerate(M):
        y = r * 574; t.text((8, y + 7), w + ': today above, new below, at the same moments', font=F(17), fill=INK)
        for i, f in enumerate(fr): o.paste(today(0, lst, f, 1, (270, 270), (135, 200)), (i * 270, y + 34))
        o.paste(new.crop((0, r * 270, 1620, r * 270 + 270)), (0, y + 304))
    o.save(out, optimize=True); print(o.size)
#   keys <dir of `--what=keys`> <out> [times]: each move eight keys, from in front and from behind, as the game shows them
if sys.argv[1] == 'keys':
    import glob
    d, out, K = sys.argv[2], sys.argv[3], int(sys.argv[4]) if len(sys.argv) > 4 else 2
    CW, CH = 246, 232; M = [('shovel', 'THE SHOVEL: into his own belly, left, right, and all the way round; it sticks, he hangs on it'), ('engine', 'THE RUNAWAY ENGINE: the doors slam, the rails of light, the run, the wall, down he sits'), ('blowout', 'THE BLOWOUT: his own doors in his fists, he swells, is turned once round by his fire; a cough')]
    o = Image.new('RGB', (CW * K * 8, (CH * K * 2 + 34) * 3), BG); t = ImageDraw.Draw(o); y = 0
    for m, w in M:
        t.text((10, y + 5), w, font=F(20), fill=INK); y += 34
        for v in ('front', 'back'):
            for i in range(8):
                f = glob.glob(f'{d}/{m}_{v}_{i}_*.png')[0]; ax, ay = [int(q) for q in f[:-4].split('_')[-2:]]; im = Image.open(f).convert('RGB')
                x0, y0 = ax - CW // 2, ay - 150; o.paste(im.crop((x0, y0, x0 + CW, y0 + CH)).resize((CW * K, CH * K), 0), (i * CW * K, y))
            y += CH * K
    o.save(out, optimize=True); print(o.size)
#   slam <dir of `--what=keys --pose=slam`> <out>: the slam from four sides, eight moments of it, as the game shows it
if sys.argv[1] == 'slam':
    import glob
    d, out = sys.argv[2:4]; CW, CH, K = 240, 250, 2
    o = Image.new('RGB', (CW * K * 8, CH * K * 4 + 34), BG); t = ImageDraw.Draw(o)
    for i, w in enumerate(['down under it', 'up', 'on his toes', 'it hangs', 'over', 'all of him behind it', 'the flat of it; the slabs jump', 'he hauls it free']): t.text((i * CW * K + 10, 6), w, font=F(18), fill=INK)
    for r, v in enumerate(('front', 'left', 'back', 'right')):
        for i in range(8):
            f = glob.glob(f'{d}/slam_{v}_{i}_*.png')[0]; ax, ay = [int(q) for q in f[:-4].split('_')[-2:]]; x0, y0 = ax - CW // 2 + {'front': 24, 'left': -52, 'back': 24, 'right': 52}[v], ay - 186
            o.paste(Image.open(f).convert('RGB').crop((x0, y0, x0 + CW, y0 + CH)).resize((CW * K, CH * K), 0), (i * CW * K, 34 + r * CH * K))
    o.save(out, optimize=True); print(o.size)
