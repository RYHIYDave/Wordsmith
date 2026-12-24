# THE TROLLS AND THE CULT'S TWO ANEW, their sheets of stills: python3 tools/troll_sheet.py <scratch folder> <outline|look|crowd|lineup>
# (the game's own stills of check_small_trolls.gd --part=stand and --part=crowd in <scratch>/shots)
import json, sys
from PIL import Image, ImageDraw, ImageFont
S, WHAT = sys.argv[1], sys.argv[2]
OUT = 'docs/audit/2026-12-24/small'
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 20)
A = 'godot/assets/'
# (who; today's figure; its name; its floor's own ground; how much room it wants)
ALL = [('brute', 'brute4', 'TROLL BRUTE (floors 3, 4)', '4a4652'), ('guard', 'guardian4', 'RED TROLL (a lair\'s guardian)', '4a4652'), ('chief', 'chief4', 'TROLL BANNERMAN (3, 4)', '4a4652'),
       ('firepot', 'firepot', 'FIRE POT THROWER (6 to 10)', '5a5248'), ('chanter', 'chanter', 'CHANTER (6 to 10)', '5a5248')]
CROP = (-70, -140, 140, 164)
cache = {}

def fig(path, pal=None):
    if (path, pal) not in cache:
        d = json.load(open(A + path + '.json'))
        cache[(path, pal)] = (d, {}, Image.open(A + pal + '.png').convert('RGBA').load() if pal else None)
    return cache[(path, pal)]

def pic(path, pal, side, li, f):
    """a picture of a baked figure and where its floor point is on it"""
    d, sh, P = fig(path, pal)
    a = d['at']
    fr = d['frames'][next(a[j + 3] for j in range(0, len(a), 4) if a[j] == side and a[j + 1] == li and a[j + 2] == f)]
    if fr[0] not in sh:
        i = Image.open(A + path.rsplit('/', 1)[0] + '/' + d['sheets'][fr[0]])
        sh[fr[0]] = i
    im = sh[fr[0]].crop((fr[1], fr[2], fr[1] + fr[3], fr[2] + fr[4]))
    if P:
        g = im.convert('L').load()
        o = Image.new('RGBA', im.size)
        q = o.load()
        for y in range(im.height):
            for x in range(im.width):
                q[x, y] = P[g[x, y], 0]
        im = o
    p = d['parts'][fr[5]]
    return im.convert('RGBA'), round(p['ax'] * 2), round(p['ay'] * 2)

def lists(path):
    return [l['name'] for l in json.load(open(A + 'small_trolls/lists.json'))[path]['lists']]

def new(w, side, l, f, c=0, down=''):
    n = 'troll_' + w
    return pic(f'small_trolls/{n}', f'small_trolls/{n}-c{c}{down}-pal', side, lists(n).index(l), f)

def put(im, got, x, y, z=1, flat=None):
    p, ax, ay = got
    if flat:
        k = Image.new('RGBA', p.size, flat)
        k.putalpha(p.split()[3].point(lambda v: 255 if v > 200 else 0))
        p = k
    p = p.resize((p.width * z, p.height * z), 0)
    im.paste(p, (round(x - ax * z), round(y - ay * z)), p)

def words(im, at, t, f=F):
    ImageDraw.Draw(im).text(at, t, font=f, fill=(255, 240, 214), stroke_width=2, stroke_fill=(20, 16, 28))

def knight():
    d = json.load(open(A + 'heroes/warrior-axe.json'))
    q = d['frames'][0]
    return Image.open(A + 'heroes/' + d['sheets'][q[0]]).convert('RGBA').crop((q[1], q[2], q[1] + q[3], q[2] + q[4])), q[3] // 2, q[4] - 8

T8 = [0, 1, 3, 5]  # (of the eight, the four today's has: front, back, front facing left, back facing left)
def side(w, s): return T8[s] if w in ('brute', 'guard', 'chief') else s

if WHAT == 'look':
    z, cw, ch = 3, CROP[2] * 3, CROP[3] * 3
    im = Image.new('RGB', (cw * 5 + 1266, 0 + (ch * 2 + 10) * len(ALL)), (20, 17, 28))
    for i, (w, old, name, g) in enumerate(ALL):
        y = i * (ch * 2 + 10)
        im.paste(Image.new('RGB', (cw * 5, ch * 2), '#' + g), (0, y))
        put(im, knight(), cw * 4 + cw // 2, y + ch - 80, z)
        for s in range(4):
            put(im, pic('monsters/' + old, None, s, 0, 0), s * cw + cw // 2, y + ch - 80, z)
            put(im, new(w, side(w, s), 'idle', 0), s * cw + cw // 2, y + ch * 2 - 80, z)
        put(im, new(w, 0, 'attack', {'brute': 18, 'guard': 25, 'chief': 31, 'firepot': 27, 'chanter': 27}[w], 1), cw * 4 + cw // 2 - 50, y + ch * 2 - 80 - (60 if w in ('brute', 'guard', 'chief') else 0), z)
        words(im, (10, y + 8), f'{name}: TODAY'); words(im, (10, y + ch + 8), 'NEW'); words(im, (cw * 4 + 10, y + 8), 'THE HERO, FOR SIZE')
        for k, t in enumerate(['today', 'new']):
            im.paste(Image.open(f'{S}/shots/stand_{w}_{t}.png').convert('RGB').crop((0, 50, 1266, 50 + min(585 - 50, ch))), (cw * 5, y + k * ch))
            words(im, (cw * 5 + 10, y + k * ch + 8), f'AS THE PHONE SHOWS IT: {t.upper()}')
    im.save(f'{OUT}/trolls_look.png', optimize=True)

if WHAT == 'outline':
    M = {'brute': [('idle', 0), ('walk', 3), ('attack', 14), ('attack', 18), ('attack', 69), ('doze', 0)], 'guard': [('idle', 0), ('walk', 3), ('swing', 18), ('attack', 22), ('charge', 2), ('doze', 0)], 'chief': [('idle', 0), ('walk', 3), ('attack', 27), ('attack', 31), ('fly', 21), ('doze', 0)],
         'firepot': [('idle', 0), ('walk', 3), ('attack', 18), ('attack', 27), ('attack', 30), ('doze', 0)], 'chanter': [('idle', 0), ('walk', 3), ('attack', 12), ('attack', 27), ('attack', 29), ('doze', 0)]}
    H = 210
    im = Image.new('RGB', (13 * 150 + 90, H * len(ALL)), '#a8a2ac')
    for i, (w, old, name, _g) in enumerate(ALL):
        y = i * H + 170
        put(im, knight(), 45, y, 1, '#141414')
        put(im, pic('monsters/' + old, None, 0, 0, 0), 160, y, 1, '#8a2030')
        for k, (l, f) in enumerate(M[w]):
            for n, s in enumerate([0, side(w, 3)]):
                put(im, new(w, s, l, f), 330 + (k * 2 + n) * 145, y, 1, '#141414')
        ImageDraw.Draw(im).text((8, i * H + 6), f'{name}: the hero, TODAY (red), new', font=ImageFont.truetype(F.path, 14), fill=(60, 40, 70))
    im.save(f'{OUT}/trolls_outline.png', optimize=True)

if WHAT == 'crowd':
    im = Image.new('RGB', (1266 * 2, 585 * 3), (20, 17, 28))
    for i, k in enumerate(['crowd_brute', 'crowd_firepot', 'crowd_chanter', 'asleep_brute', 'crowd_chief', 'crowd_guard']):
        im.paste(Image.open(f'{S}/shots/{k}_new.png').convert('RGB'), ((i % 2) * 1266, (i // 2) * 585))
    im.save(f'{OUT}/trolls_crowd.png', optimize=True)

if WHAT == 'lineup':
    z = 3
    im = Image.new('RGB', (3700, 900), '#4a4652')
    x = 200
    row = [('THE STOKER', 'monsters/stoker_anew', 'monsters/stoker_anew_ink', 170), ('THE WARDEN', 'monsters/warden_anew', 'monsters/warden_anew_ink', 230)]
    items = [(n, pic(p, q, 0, 0, 0), r) for n, p, q, r in row] + [(n.split(' (')[0], new(w, 0, 'idle', 0), 200 if w in ('guard', 'chief') else 150) for w, _o, n, _g in ALL] + \
            [('PORTER', pic('city_small/city_porter', 'city_small/city_porter-c0-pal', 0, 0, 0), 120), ('CULTIST', pic('cult/cult_cultist0', 'cult/cult_cultist0-pal', 0, 0, 0), 120), ('GROOM', pic('palace_small/palace_groom', 'palace_small/palace_groom-c0-pal', 0, 0, 0), 120), ('GUEST', pic('palace_small/palace_guest', 'palace_small/palace_guest-c0-pal', 0, 0, 0), 120)]
    for n, p, r in items:
        put(im, p, x + r * z // 2 - 150, 760, z)
        words(im, (x - 150 + r * z // 2 - 60, 830), n)
        x += r * z // 2 + 70
    im = im.crop((0, 0, min(im.width, x), 900))
    im.save(f'{OUT}/trolls_lineup.png', optimize=True)
    # (how strong its colours are: the largest part of a dot less its smallest)
    for n, (p, _a, _b), _r in items:
        v = [(max(c[:3]) - min(c[:3])) / 255 for c in list(p.getdata()) if c[3] > 200]
        print(f'{n}: strength {sum(v) / len(v):.3f}, over 0.45 {100 * sum(q > 0.45 for q in v) / len(v):.1f}%')
