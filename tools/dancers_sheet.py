# THE DANCERS AND THE SHADES ANEW, their sheets of stills: python3 tools/dancers_sheet.py <scratch folder> <look|outline|crowd|lineup>
# (the baked figures themselves; the game's own stills of check_dancers_anew.gd --part=stand and --part=crowd in <scratch>/shots)
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
S, WHAT = sys.argv[1], sys.argv[2]
OUT = 'docs/audit/2026-12-24/small'
os.makedirs(OUT, exist_ok=True)
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
F = ImageFont.truetype(FONT, 20)
A = 'godot/assets/'

class Fig:
    """A baked figure: colours, or one byte a dot with its list of colours beside it (`pal`)."""
    def __init__(s, folder, name, pal=None):
        s.d = json.load(open(f'{A}{folder}/{name}.json'))
        a = s.d['at']
        s.m = {(a[j], a[j + 1], a[j + 2]): a[j + 3] for j in range(0, len(a), 4)}
        s.dir, s.im, s.pal = f'{A}{folder}/', {}, None
        if pal:
            s.pal = np.array(Image.open(s.dir + pal).convert('RGBA')).reshape(-1, 4)
    def pic(s, side, l, f):
        q = s.d['frames'][s.m.get((side, l, f), s.m.get((0, l, f), 0))]
        p = s.d['parts'][q[5]]
        if q[0] not in s.im:
            s.im[q[0]] = Image.open(s.dir + s.d['sheets'][q[0]])
        im = s.im[q[0]].crop((q[1], q[2], q[1] + q[3], q[2] + q[4]))
        if s.pal is not None:
            v = np.array(im)
            im = Image.fromarray(s.pal[v if v.ndim == 2 else v[..., 0]].astype('uint8'), 'RGBA')
        return im.convert('RGBA'), (p['ax'] * 2, p['ay'] * 2)

LISTS = json.load(open(A + 'dancers_small/lists.json'))
def new(w, c):
    f = Fig('dancers_small', 'dance_' + w, f'dance_{w}-c{c}-pal.png')
    f.names = [q['name'] for q in LISTS['dance_' + w]['lists']]
    return f

def cell(f, side, l, i, z, w, h, ax, ay, bg):
    im, (x, y) = f.pic(side, l, i)
    c = Image.new('RGBA', (w, h), '#' + bg)
    t = Image.new('RGBA', (w, h))
    t.paste(im, (int(ax - x), int(ay - y)))
    c.alpha_composite(t)
    return c.resize((w * z, h * z), 0).convert('RGB')

def words(im, at, t, f=F):
    ImageDraw.Draw(im).text(at, t, font=f, fill=(255, 240, 214), stroke_width=2, stroke_fill=(20, 16, 28))

# (whom it is painted as; its list of colours; today's figure; its name; its floor's ground)
DANCERS = [('hare', 0, 'dancer', 'THE HARE'), ('heron', 0, 'dancer_1', 'THE HERON'), ('moon', 0, 'dancer_2', 'THE MOON'), ('bull', 0, 'dancer_3', 'THE BULL')]
REFL = [('refl0', 0, 'reflection', 'REFLECTION: THE WARRIOR'), ('refl1', 1, 'reflection_1', 'THE RANGER'), ('refl2', 2, 'reflection_2', 'THE MAGE'), ('refl3', 0, 'reflection_3', 'THE WARLOCK'),
        ('refl4', 1, 'reflection_4', 'THE TINKERER'), ('refl5', 2, 'reflection_5', 'THE BRAWLER'), ('refl6', 0, 'reflection_6', 'THE WARRIOR, HIS AXE'), ('refl7', 1, 'reflection_7', 'THE WARRIOR, HIS HAMMER')]
SHADES = [('shape', 0, 'hshape', 'THE HUSHED SHAPE'), ('rime', 0, 'rshade', 'THE RIME SHADE')]
ALL = [(*q, '4c4a5c') for q in DANCERS] + [(*q, '4a4462') for q in REFL] + [(*q, '6c6c70') for q in SHADES]
MOVES = {'d': [('idle', 0), ('walk', 6), ('spin', 24), ('attack', 36), ('die', 60)], 'r': [('idle', 0), ('walk', 4), ('attack', 10), ('heavy', 14), ('fly', 12)], 's': [('doze', 0), ('walk', 3), ('attack', 17), ('attack', 23), ('die', 20)]}

if WHAT == 'look':
    W, H, z = 112, 116, 3
    im = Image.new('RGB', (W * z * 4 + W * 14 + 1266, max(len(ALL) * (H * z * 2 + 8), 590 * 8)), (20, 17, 28))
    for i, (w, c, old, name, g) in enumerate(ALL):
        y = i * (H * z * 2 + 8)
        o, n = Fig('monsters', old), new(w, c)
        for s in range(4):
            # (of eight sides: the four of the corners)
            v = [0, 1, 3, 5][s] if w.startswith('refl') else s
            im.paste(cell(o, v, 0, 0, z, W, H, W // 2, 96, g), (s * W * z, y))
            im.paste(cell(n, v, 0, 0, z, W, H, W // 2, 96, g), (s * W * z, y + H * z))
        im.paste(cell(n, 0, 0, 0, 6, W, H, W // 2, 96, g).crop((0, 0, W * 6, H * 6)), (W * z * 4, y))
        for k, (l, f) in enumerate(MOVES['r' if w.startswith('refl') else 's' if w in ('shape', 'rime') else 'd'][:4]):
            im.paste(cell(n, 0, n.names.index(l), f, 2, 2 * W, H + 32, W, 110, g), (W * z * 4 + W * 6 + (k % 2) * W * 4, y + (k // 2) * (H * 2 + 70)))
        words(im, (10, y + 6), name + ': TODAY')
        words(im, (10, y + H * z + 6), 'NEW')
        words(im, (W * z * 4 + 10, y + 6), 'NEW, SIX TIMES')
    y = 0
    for k in ['dancer', 'reflection', 'hshape', 'rshade']:
        for t in ['today', 'new']:
            p = f'{S}/shots/stand_{k}_{t}.png'
            if os.path.exists(p):
                im.paste(Image.open(p).convert('RGB'), (W * z * 4 + W * 14, y))
                words(im, (W * z * 4 + W * 14 + 10, y + 556), f'AS THE PHONE SHOWS IT: {k.upper()}, {t.upper()}')
            y += 590
    im.save(f'{OUT}/dancers_look.png', optimize=True)

def flat(im):
    a = np.array(im.split()[3])
    o = np.zeros((*a.shape, 4), 'uint8')
    o[a == 255] = (20, 20, 20, 255)
    return Image.fromarray(o, 'RGBA')

if WHAT == 'outline':
    W, H = 150, 150
    im = Image.new('RGB', (W * 13 + 230, H * len(ALL)), '#a8a2ac')
    for i, (w, c, old, name, g) in enumerate(ALL):
        o, n = Fig('monsters', old), new(w, c)
        def put(f, s, l, k, x, dx=0, dy=0):
            p, (ax, ay) = f.pic(s, l, k)
            p = flat(p)
            im.paste(p, (int(x + W // 2 - ax + dx), int(i * H + 118 - ay + dy)), p)
        put(o, 0, 0, 0, 0)
        for s in range(4):
            put(n, [0, 1, 3, 5][s] if w.startswith('refl') else s, 0, 0, W * (1 + s))
        for k, (l, f) in enumerate(MOVES['r' if w.startswith('refl') else 's' if w in ('shape', 'rime') else 'd'][1:]):
            put(n, 0, n.names.index(l), f, W * (5.2 + k))
        for k, (x, y) in enumerate([(0, -8), (44, -14), (92, -4), (140, -12), (22, 14), (70, 18), (118, 12), (164, 10)]):
            put(n, k % 4, 0, 0, W * 9.6, x, y)
        ImageDraw.Draw(im).text((W * 13 - 100, i * H + 60), name, font=ImageFont.truetype(FONT, 14), fill=(60, 40, 70))
        if i == 0:
            for x, t in ((8, 'TODAY'), (W + 8, 'NEW, FOUR SIDES'), (W * 5.2 + 8, 'MOVING'), (W * 9.6 + 8, 'EIGHT OF THEM')):
                ImageDraw.Draw(im).text((x, 4), t, font=ImageFont.truetype(FONT, 14), fill=(60, 40, 70))
    im.save(f'{OUT}/dancers_outline.png', optimize=True)

if WHAT == 'crowd':
    im = Image.new('RGB', (1266 * 2, 590 * 2), (20, 17, 28))
    for i, k in enumerate(['dancer', 'reflections', 'hshape', 'rshade']):
        im.paste(Image.open(f'{S}/shots/crowd_{k}_new.png').convert('RGB'), ((i % 2) * 1266, (i // 2) * 590))
    im.save(f'{OUT}/dancers_crowd.png', optimize=True)

if WHAT == 'lineup':
    P = lambda d, n: Fig(d, n, f'{n}-c0-pal.png')
    row = [(Fig('monsters', 'stoker_anew', 'stoker_anew_ink.png'), 'THE STOKER', 160), (new('hare', 1), 'THE HARE', 86), (new('heron', 3), 'THE HERON', 80), (new('moon', 0), 'THE MOON', 80), (new('bull', 3), 'THE BULL', 84),
           (P('palace_small', 'palace_lady'), 'LADY-IN-WAITING', 90), (P('palace_small', 'palace_guest'), 'THE ORDER', 84), (new('refl0', 0), 'A REFLECTION', 104), (new('refl2', 1), 'A REFLECTION', 96),
           (P('city_small', 'city_scribe'), 'THE SCRIBE', 84), (P('city_small', 'city_reaper'), 'THE REAPER', 90), (new('shape', 0), 'THE SHAPE', 110), (new('rime', 0), 'THE RIME SHADE', 100), (Fig('monsters', 'warden_anew', 'warden_anew_ink.png'), 'THE WARDEN', 150)]
    z, H = 2, 250
    im = Image.new('RGB', (sum(w for *_, w in row) * z, H * z), '#55505f')
    x = 0
    for f, name, w in row:
        p, (ax, ay) = f.pic(0, 0, 0)
        t = Image.new('RGBA', (w, H))
        t.paste(p, (int(w * 0.5 - ax), int(H - 62 - ay)))
        t = t.resize((w * z, H * z), 0)
        im.paste(t, (x, 0), t)
        words(im, (x + 6, H * z - 28), name, ImageFont.truetype(FONT, 13))
        x += w * z
    im.save(f'{OUT}/dancers_lineup.png', optimize=True)
