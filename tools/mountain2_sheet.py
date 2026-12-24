# THE MOUNTAIN'S SECOND HALF, their sheets of stills: python3 tools/mountain2_sheet.py <scratch folder> <outline|lineup|look|crowd|three>
# (out of the baked pictures themselves; the game's own stills, check_mountain_two.gd --part=look, are in <scratch>/shots)
import json, os, sys
from PIL import Image, ImageDraw, ImageFont
S, WHAT = sys.argv[1], sys.argv[2]
OUT = 'docs/audit/2026-12-24/small'
os.makedirs(OUT, exist_ok=True)
FT = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
F = ImageFont.truetype(FT, 20)
# (its kind; whom it is painted as; the figure of today; its name; a ground of its floor's; the moments shown as outlines)
ALL = [('qgolem', 'golem', 'qgolem4', 'QUARRY GOLEM', '8a8290', [('idle', 0), ('walk', 4), ('attack', 14), ('attack', 28), ('throw', 30)]),
       ('crawler', 'crawler', 'centipede', 'CLIFF CRAWLER', '6c6474', [('idle', 0), ('walk', 5), ('attack', 8), ('leap', 18), ('doze', 0)]),
       ('scorpion', 'scorpion', 'scorpion', 'CANYON SCORPION', '8c6a58', [('idle', 0), ('walk', 3), ('attack', 12), ('attack', 17), ('spit', 20)]),
       ('deer', 'deer', 'deer', 'TWISTED DEER', '4a5648', [('idle', 0), ('walk', 3), ('attack', 12), ('attack', 19), ('charge', 33)]),
       ('spawn', 'spawn', 'spawn4', 'EYESPAWN', '46504c', [('idle', 0), ('walk', 4), ('attack', 12), ('attack', 16), ('gaze', 40)]),
       ('drowned', 'drowned', 'drowned', 'THE DROWNED', '46504c', [('idle', 0), ('walk', 4), ('attack', 18), ('attack', 22), ('retch', 30)])]
FACES4, FACES8 = [0, 1, 2, 3], [0, 1, 3, 5]


class Fig:
    def __init__(s, d, name, lists, pal=None):
        s.j = json.load(open(f'{d}/{name}.json'))
        s.pal = None
        if pal:
            p = Image.open(f'{d}/{pal}').convert('RGBA')
            s.pal = [p.getpixel((i, 0)) if i < p.width else (0, 0, 0, 0) for i in range(256)]
        s.sh = [Image.open(f'{d}/{f}').convert('L' if pal else 'RGBA') for f in s.j['sheets']]
        a = s.j['at']
        s.ix = {tuple(a[i:i + 3]): a[i + 3] for i in range(0, len(a), 4)}
        s.names = lists

    def pic(s, side, name, f):
        fr = s.j['frames'][s.ix[(side, s.names.index(name) if s.names else 0, f)]]
        q = s.j['parts'][fr[5]] if isinstance(fr[5], int) else fr[5]
        im = s.sh[fr[0]].crop((fr[1], fr[2], fr[1] + fr[3], fr[2] + fr[4]))
        if s.pal:
            o = Image.new('RGBA', im.size)
            o.putdata([s.pal[v] for v in im.getdata()])
            im = o
        d = q.get('density', 1)
        ax, ay = q['ax'] * d, q['ay'] * d
        if d == 1:
            im, ax, ay = im.resize((im.width * 2, im.height * 2), 0), ax * 2, ay * 2
        return im, round(ax), round(ay)


def new(who, look=0):
    return Fig('godot/assets/mountain2', f'two_{who}', [l['name'] for l in json.load(open('godot/assets/mountain2/lists.json'))[f'two_{who}']['lists']], f'pal_{who}_{look}.png')


def lay(im, p, x, y, z=1, flat=None):
    q, ax, ay = p
    if flat:
        a = q.split()[3].point(lambda v: 255 if v == 255 else 0)
        q = Image.new('RGBA', q.size, flat)
        q.putalpha(a)
    if z != 1:
        q = q.resize((q.width * z, q.height * z), 0)
    im.paste(q, (x - ax * z, y - ay * z), q)


def words(im, at, t, f=F, fill=(255, 240, 214)):
    ImageDraw.Draw(im).text(at, t, font=f, fill=fill, stroke_width=2 if fill[0] > 128 else 0, stroke_fill=(20, 16, 28))


def knight():
    d = json.load(open('godot/assets/heroes/warrior-axe.json'))
    q = d['frames'][0]
    return Image.open('godot/assets/heroes/' + d['sheets'][q[0]]).convert('RGBA').crop((q[1], q[2], q[1] + q[3], q[2] + q[4]))


def faces(fig):
    return FACES8 if len(fig.j['lens']) == 8 else FACES4


if WHAT == 'outline':
    # each: today's from two sides, the new from four; its moments; ten of them at one times as the crowd stands
    CW, CH = 170, 178
    im = Image.new('RGB', (CW * 11 + 260, CH * len(ALL)), '#a8a2ac')
    for i, (k, w, old, name, g, M) in enumerate(ALL):
        a, b, y = Fig('godot/assets/monsters', old, None), new(w), i * CH + 142
        for n, s in enumerate([0, 2 if len(a.j['lens']) > 2 else 1]):
            lay(im, a.pic(s, '', 0), 80 + n * CW, y, flat=(90, 70, 96, 255))
        for n, s in enumerate(faces(b)):
            lay(im, b.pic(s, 'idle', 0), 100 + (2 + n) * CW, y, flat=(16, 14, 20, 255))
        for n, (l, f) in enumerate(M):
            lay(im, b.pic(faces(b)[0 if n % 2 == 0 else 2], l, f), 100 + (6 + n) * CW, y, flat=(16, 14, 20, 255))
        words(im, (CW * 11 + 40, i * CH + 60), name, ImageFont.truetype(FT, 16), (60, 40, 70))
        words(im, (10, i * CH + 4), 'TODAY', ImageFont.truetype(FT, 12), (60, 40, 70))
        words(im, (CW * 2 + 20, i * CH + 4), 'NEW', ImageFont.truetype(FT, 12), (60, 40, 70))
    im.save(f'{OUT}/mountain_two_outline.png', optimize=True)

if WHAT == 'look':
    Z, CW, CH = 4, 150, 140
    BW, H = 960, CH * 2 * Z + 10
    im = Image.new('RGB', (CW * Z * 4 + BW + 1266, H * len(ALL)), (20, 17, 28))
    for i, (k, w, old, name, g, M) in enumerate(ALL):
        a, y = Fig('godot/assets/monsters', old, None), i * H
        ImageDraw.Draw(im).rectangle((0, y, CW * Z * 4 + BW - 1, y + H - 11), fill='#' + g)
        b = [new(w, n) for n in range(3)]
        for n in range(4):
            lay(im, a.pic(n if len(a.j['lens']) >= 4 else n % 2, '', 0), (n * CW + 74) * Z, y + 112 * Z, Z)
            lay(im, b[0].pic(faces(b[0])[n], 'idle', 0), (n * CW + 74) * Z, y + (CH + 112) * Z, Z)
        # (large; its three lists of colours under it)
        lay(im, b[0].pic(0, 'idle', 0), CW * Z * 4 + {'deer': 330, 'crawler': 470}.get(k, 440), y + (690 if k == 'golem' or k == 'qgolem' else 660), {'qgolem': 6, 'crawler': 6, 'deer': 6}.get(k, 7))
        for n in range(3):
            lay(im, b[n].pic(0, 'walk', 2), CW * Z * 4 + 150 + n * 310, y + H - 60, 2)
        words(im, (10, y + 8), f'{name}: TODAY'); words(im, (10, y + CH * Z + 8), 'NEW'); words(im, (CW * Z * 4 + 10, y + 8), 'NEW, large; under it its three colourings')
        for n, t in enumerate(['today', 'new']):
            f = f'{S}/shots/{k}_5_{t}.png'
            if os.path.exists(f):
                p = Image.open(f).convert('RGB').resize((1200, 554), 1).quantize(96, dither=0).convert('RGB')
                im.paste(p, (CW * Z * 4 + BW + 30, y + n * 562)); words(im, (CW * Z * 4 + BW + 40, y + n * 562 + 524), 'AS THE PHONE SHOWS IT: ' + t.upper())
    im.save(f'{OUT}/mountain_two_look.png', optimize=True)

if WHAT == 'crowd':
    im = Image.new('RGB', (1266 * 2 + 10, 595 * 3), (20, 17, 28))
    for i, (k, *_r) in enumerate(ALL):
        im.paste(Image.open(f'{S}/shots/{k}_15_new.png').convert('RGB'), ((i % 2) * 1276, (i // 2) * 595))
    im.save(f'{OUT}/mountain_two_crowd.png', optimize=True)  # (one list of 256 colours for all six floors made the crawler blue)

if WHAT == 'lineup':
    # (the Stoker and the Warden with the owner's yes; four of the painted small ones; these six: one size, one ground)
    im = Image.new('RGB', (2400, 1500), '#3c384c')
    D = json.load(open('godot/assets/city_small/lists.json')), json.load(open('godot/assets/palace_small/lists.json')), json.load(open('godot/assets/small/lists.json'))
    lists = lambda d, n: [l['name'] for l in d[n]['lists']]
    n8 = {l: [q['name'] for q in json.load(open(f'godot/assets/monsters/{l}_lists.json')).get('lists', [])] for l in ('stoker_anew', 'warden_anew')}
    def coloured(d, key, L, pal):
        return Fig(d, key, lists(L, key), pal)
    small = [('RUBBLING', coloured('godot/assets/small', 'small_rubbling', D[2], 'pal_rubbling_0.png')), ('FOG WOLF', coloured('godot/assets/small', 'small_wolf', D[2], 'pal_wolf_0.png')),
             ('GARDENER', coloured('godot/assets/palace_small', 'palace_gardener', D[1], 'palace_gardener-c0-pal.png')), ('WILD SWAN', coloured('godot/assets/palace_small', 'palace_swan', D[1], 'palace_swan-c0-pal.png'))]
    ys = 0
    for n, (nm, l) in enumerate([('THE STOKER', 'stoker_anew'), ('THE WARDEN', 'warden_anew')]):
        f = Fig('godot/assets/monsters', l, n8[l] or None, f'{l}_ink.png' if os.path.exists(f'godot/assets/monsters/{l}_ink.png') else None)
        lay(im, f.pic(0, 'idle' if n8[l] else '', 0), 260 + n * 470, 620, 3); words(im, (150 + n * 470, 660), nm)
    for n, (nm, f) in enumerate(small):
        lay(im, f.pic(0, 'idle', 0), 1080 + n * 370, 620, 3); words(im, (1010 + n * 370, 660), nm)
    for n, (k, w, old, name, g, M) in enumerate(ALL):
        lay(im, new(w).pic(0, 'idle', 0), 230 + n * 400, 1340, 3); words(im, (110 + n * 400, 1400), name)
    im.save(f'{OUT}/mountain_two_lineup.png', optimize=True)

if WHAT == 'three':
    # (the three painted once more after the stills' answer: today, new, large; its three colourings; five of them in the game)
    Z, CW, H = 4, 165, 640
    im = Image.new('RGB', (CW * Z * 3 + 420 + 1266, H * 3), (20, 17, 28))
    for i, k in enumerate(['crawler', 'scorpion', 'qgolem']):
        _, w, old, name, g, M = next(a for a in ALL if a[0] == k)
        a, b, y = Fig('godot/assets/monsters', old, None), [new(w, n) for n in range(3)], i * H
        ImageDraw.Draw(im).rectangle((0, y, CW * Z * 3 + 419, y + H - 11), fill='#' + g)
        lay(im, a.pic(0, '', 0), 95 * Z, y + 500, Z)
        lay(im, b[0].pic(0, 'idle', 0), (CW + 90) * Z, y + 500, Z)
        lay(im, b[0].pic(1, 'idle', 0), (CW * 2 + 76) * Z, y + 540, Z)
        for n in range(3):
            lay(im, b[n].pic(faces(b[n])[2], 'walk', 2), CW * Z * 3 + (110 + n % 2 * 190 if k == 'qgolem' else 200), y + (270 + n * 150 if k == 'qgolem' else 170 + n * 200), 2)
        words(im, (10, y + 8), f'{name}: TODAY'); words(im, (CW * Z + 10, y + 8), 'NEW, at the same size'); words(im, (CW * Z * 3 + 60, y + 8), 'its three colourings')
        im.paste(Image.open(f'{S}/shots/{k}_5_new.png').convert('RGB'), (CW * Z * 3 + 420, y + 22))
    im.save(f'{OUT}/mountain_two_three.png', optimize=True)
