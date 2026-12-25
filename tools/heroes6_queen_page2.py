# THE NECROMANCER, FORWARD: her second page. python3 tools/heroes6_queen_page2.py <scratch> <out.jpg>   (the same scratch as tools/heroes6_queen_page.py, whose hands it borrows)
import json, os, sys
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'heroes6_queen_page.py')).read()
exec(src[:src.index("page = Image.new('RGB'")]); exec(src[src.index("def hero(f, who):"):src.index("at_one(); y +=")].split('def at_one')[0])
page = Image.new('RGB', (W, 9000), PAPER); d = ImageDraw.Draw(page); y = 18; DK = (34, 32, 46); BG = plate('4w'); fx, FY = 400, 400
def head(a, b=''):
    global y
    d.text((24, y), a, font=F(42), fill=TEAL); d.text((24 + d.textlength(a, font=F(42)) + 24, y + 10), b, font=F(29, False), fill=SOFT); y += 64
WAY = {'front': (.816, .408), 'toward': (0, .577), 'frontL': (-.816, .408), 'sideL': (-1.155, 0), 'backL': (-.816, -.408), 'away': (0, -.577), 'back': (.816, -.408), 'side': (1.155, 0)}
def arrow(im, x, yy, side, k, c=(255, 206, 92)):
    """On the floor under her, drawn at the page's own size: the way she faces."""
    q = ImageDraw.Draw(im); fxx, fy = WAY[side]; rx, ry = -fy * 2, fxx / 2
    P = lambda u, v: (round((x + fxx * u + rx * v) * k), round((yy + fy * u + ry * v) * k)); q.polygon([P(-11, -1.8), P(3, -1.8), P(3, -5.5), P(12, 0), P(3, 5.5), P(3, 1.8), P(-11, 1.8)], fill=c)
CJ = json.load(open('godot/assets/monsters/cultist.json')); CS = Image.open('godot/assets/monsters/cultist-0.png').convert('RGBA'); CA = {tuple(CJ['at'][i:i + 3]): CJ['at'][i + 3] for i in range(0, len(CJ['at']), 4)}
def foe(li, fr, side=0, hit=False):
    f = CJ['frames'][CA[(side, li, fr)]]; p = CJ['parts'][f[5]]; im = CS.crop((f[1], f[2], f[1] + f[3], f[2] + f[4]))
    if hit: q = np.asarray(im).astype(np.float32).copy(); q[..., :3] = q[..., :3] * 0.75 + np.array([235, 250, 255]) * 0.25; im = Image.fromarray(q.astype(np.uint8)).rotate(-24, Image.NEAREST, expand=True); return im, im.width // 2, im.height - 6
    return im, round(p['ax'] * p['density']), round(p['ay'] * p['density'])
def pane(things, lights, w, h, k, foot=0.76, dx=0, dy=0): x0, y0 = fx - w // 2 + dx, FY - int(h * foot) + dy; return up(lay(BG.crop((x0, y0, x0 + w, y0 + h)), things, lights), k)
def row(ims, words, n=27):
    global y
    x = 24; hh = max(i.height for i in ims); gap = (W - 48 - sum(i.width for i in ims)) // max(1, len(ims) - 1)
    for i, t in zip(ims, words): page.paste(i, (x, y)); d.text((x + 6, y + hh + 7), t, font=F(n), fill=INK); x += i.width + gap
    y += hh + 52
head('THE NECROMANCER: FORWARD', 'the arrow on the floor is where she faces; the scythe points the same way')
for i, s in enumerate(('front', 'toward', 'frontL', 'sideL', 'backL', 'away', 'back', 'side')):
    im, ax, ay = her(f'rest_{s}'); b = im.getbbox(); o = Image.new('RGBA', (98, 146), DK + (255,)); cx = round(49 - ((b[0] + b[2]) / 2 - ax)); t = Image.new('RGBA', o.size); t.paste(im, (cx - ax, 116 - ay)); o.alpha_composite(t); o = up(o.convert('RGB'), 3); arrow(o, cx, 134, s, 3); page.paste(o, (8 + i * 298, y))
y += 146 * 3 + 22
head('SHE GLIDES', 'the scythe upright before her, the gown behind')
row([pane([(her(f'run_5_{s}'), x, 116)], [(x, 116, 46, 0.25)], 146, 134, 4) for s, x in (('front', 66), ('frontL', 82), ('side', 58), ('back', 60))], ['', '', '', '']); y -= 34
head('THREE REAPS', 'drawn back, then landing in front of her, the point first')
def reap(n, x=96, yy=128, hit=False): fxx, fyy = x + 58, yy + 29; return pane([(her(n), x, yy, {'z': 60}), (foe(2, 8, 0, True) if hit else foe(0, 0, 0), fxx + (12 if hit else 0), fyy + (4 if hit else 0))], [(x + (40 if hit else 0), yy + (16 if hit else 0), 56, 0.3)], 259, 180, 3)
row([reap('tap1_6_front'), reap('tap2_7_front'), reap('tap3_7_front')], ['1: from behind her right shoulder', '2: the same way back', '3: up over her head'])
row([reap('tap1_8_front', hit=True), reap('tap2_9_front', hit=True), reap('tap3_9_front', hit=True)], ['lands in front', 'lands in front', 'lands in front, from above'])
head('HER DEAD, AND THE HARVEST')
row([pane([(her('hold_7_front_3_1.6'), 44, 92), (act('dead1'), 116, 96), (act('dead2'), 168, 112), (act('dead3'), 96, 128)], [(64, 96, 50, 0.35), (116, 96, 26, 0.2), (168, 112, 26, 0.2), (96, 128, 26, 0.2)], 194, 146, 4),
     pane([(her('big_3_0_front'), 122, 164)], [(130, 160, 80, 0.3)], 259, 195, 3),
     pane([(her('big_go3_11_front'), 34, 82), (her('wheel_20_front'), 150, 164)], [(150, 164, 80, 0.4)], 259, 195, 3)],
    ['Her hand flung forward: they run where she points.', 'Wound up over her and behind her.', 'Thrown forward: one whole scythe, turning.'], 25)
head('THE ROLL', 'gown and crown gathered, the haft along her, once round like a raven')
row([pane([(her(f'roll_{f}_side'), 60, 96)], [(66, 98, 50, 0.22)], 146, 118, 4, 0.8) for f in (1, 4, 7, 11)], ['she drops forward', 'over', 'and round', 'up again']) 
head('ON THE PHONE, TRUE SIZE', 'the Brawler, she, the Mage')
for i, (f, w, cx, fy) in enumerate(((2, 'floor 2', 610, 384), ('4w', 'floor 4 (its new hall)', 330, 378), (18, 'floor 18', 590, 372))):
    bg = plate(f); p = lay(bg, [(hero(2, 'brawler'), cx - 84, fy), (her('rest_front'), cx, fy), (hero(2, 'mage'), cx + 92, fy)], [(cx + 8, fy, 44, 0.2)]); x0 = max(0, min(bg.width - 778, cx - 389)); page.paste(p.crop((x0, fy - 196, x0 + 778, fy + 124)), (24 + i * 787, y)); d.text((32 + i * 787, y + 326), w, font=F(27), fill=INK)
y += 380
page.crop((0, 0, W, y)).save(OUT, quality=92, subsampling=0); print(OUT, W, y)
