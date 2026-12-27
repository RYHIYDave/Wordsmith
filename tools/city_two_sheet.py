# THE CITY'S SECOND HALF ANEW, their sheets of stills: python3 tools/city_two_sheet.py <scratch folder> <outline|look|crowd|lineup|parts>
# (the game's own stills of check_city_two.gd --part=stand, crowd, doze in <scratch>/shots; the figures from their bakes, not painted again)
import json, sys
from PIL import Image, ImageDraw, ImageFont
S, WHAT = sys.argv[1], sys.argv[2]
OUT = 'docs/audit/2026-12-24/small'
FF = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
F = ImageFont.truetype(FF, 20)
ALL = [('hound', 'hound', 'MUTE HOUND (11)', '4a4c62'), ('watchman', 'watch', 'HUSHED WATCHMAN (11)', '4a4c62'), ('sergeant', 'watch_1', 'HUSHED SERGEANT (11)', '4a4c62'), ('dredger', 'dredger', 'DREDGER (12)', '3e4a50'),
       ('carter', 'carter', 'CARTER (13)', '5a6048'), ('orderly', 'orderly', 'ORDERLY (14)', '56646c'), ('keeper', 'bookwarden', 'BOOKWARDEN (15): THE KEEPER OF THE HEADS', '6a6470')]

class Fig:
    """A baked figure: its lists, and its pictures with their colours."""
    kept = {}
    def __init__(self, d, k, info, pal=''):
        self.j = json.load(open(f'{d}/{k}.json')); self.lists = [l['name'] for l in json.load(open(info))[k]['lists']]
        self.sh = []
        for x in self.j['sheets']:
            im = Image.open(f'{d}/{x}')
            if pal:
                q = Image.open(f'{d}/{k}-{pal}-pal.png').convert('RGBA'); pa = [q.getpixel((i, 0)) for i in range(256)]
                g = im.convert('L'); im = Image.merge('RGBA', [g.point([p[c] for p in pa]) for c in range(4)])
            self.sh.append(im.convert('RGBA'))
        a = self.j['at']; self.at = {(a[i], a[i + 1], a[i + 2]): a[i + 3] for i in range(0, len(a), 4)}
    def get(self, side, name, f):
        l = self.lists.index(name); fr = self.j['frames'][self.at[(side, l, f)]]; p = self.j['parts'][fr[5]]; d = p['density']
        im = self.sh[fr[0]].crop((fr[1], fr[2], fr[1] + fr[3], fr[2] + fr[4]))
        if d == 1: im = im.resize((im.width * 2, im.height * 2), 0)
        return im, round(p['ax'] * 2), round(p['ay'] * 2)
def new(w, pal='c0'): return Fig.kept.setdefault((w, pal), None) or Fig.kept.update({(w, pal): Fig('godot/assets/city_two', 'city2_' + w, 'godot/assets/city_two/lists.json', pal)}) or Fig.kept[(w, pal)]
def old(k): return Fig.kept.setdefault(k, None) or Fig.kept.update({k: Fig('godot/assets/monsters', k, 'godot/assets/monsters/lists.json')}) or Fig.kept[k]

def put(im, pic, x, y, z=1, flat=False):
    p, ax, ay = pic
    if flat: q = Image.new('RGBA', p.size, (20, 18, 24, 0)); q.putalpha(p.split()[3].point(lambda v: 255 if v == 255 else 0)); p = q
    if z != 1: p = p.resize((round(p.width * z), round(p.height * z)), 0)
    im.paste(p, (round(x - ax * z), round(y - ay * z)), p)
def words(im, at, t, f=F): ImageDraw.Draw(im).text(at, t, font=f, fill=(255, 240, 214), stroke_width=2, stroke_fill=(20, 16, 28))
SECOND = {'hound': None, 'watchman': ('lantern', 23), 'sergeant': ('lantern', 23), 'dredger': ('net', 24), 'carter': ('lashes', 27), 'orderly': ('gurney', 28), 'keeper': ('barrage', 28)}
HIT = {'hound': (16, 18), 'watchman': (20, 26), 'sergeant': (20, 26), 'dredger': (20, 22), 'carter': (20, 27), 'orderly': (20, 26), 'keeper': (24, 26)}

if WHAT == 'outline':
    im = Image.new('RGB', (2300, len(ALL) * 190), '#a8a2ac')
    d = json.load(open('godot/assets/heroes/warrior-axe.json')); q = d['frames'][0]
    K = Image.open('godot/assets/heroes/' + d['sheets'][q[0]]).convert('RGBA').crop((q[1], q[2], q[1] + q[3], q[2] + q[4]))
    f13 = ImageFont.truetype(FF, 13)
    for i, (w, o, name, _) in enumerate(ALL):
        y = i * 190 + 150
        put(im, (K, K.width // 2, K.height), 50, y + 6, 1, True)
        put(im, old(o).get(0, 'idle', 0), 150, y, 1, True)
        n = new(w); a, b = HIT[w]
        ps = [(s, 'idle', 0) for s in range(4)] + [(0, 'walk', 6), (2, 'attack', a), (0, 'attack', a), (0, 'attack', b), (3, 'attack', b)] + ([(0, *SECOND[w])] if SECOND[w] else []) + [(0, 'die', 12), (0, 'fly', 23)]
        for k, (s, l, f) in enumerate(ps): put(im, n.get(s, l, min(f, sum(1 for t in n.at if t[0] == 0 and t[1] == n.lists.index(l)) - 1)), 290 + k * 158, y, 1, True)
        t = ImageDraw.Draw(im); t.text((2, i * 190 + 4), name, font=f13, fill=(60, 40, 70)); t.text((20, y + 14), 'the hero', font=f13, fill=(90, 70, 100)); t.text((130, y + 14), 'today', font=f13, fill=(90, 70, 100)); t.text((270, y + 14), 'new', font=f13, fill=(90, 70, 100))
    im.save(f'{OUT}/c_outline.png', optimize=True)

if WHAT == 'look':
    W4, H4 = 420, 520
    im = Image.new('RGB', (W4 * 4 + 900 + 1266, (H4 * 2 + 10) * len(ALL)), (20, 17, 28))
    for i, (w, o, name, g) in enumerate(ALL):
        y = i * (H4 * 2 + 10)
        cell = Image.new('RGB', (W4 * 4 + 900, H4 * 2), '#' + g)
        for s in range(4):
            put(cell, old(o).get(s, 'idle', 0), s * W4 + 200, H4 - 80, 4)
            put(cell, new(w).get(s, 'idle', 0), s * W4 + 200, 2 * H4 - 80, 4)
        put(cell, new(w).get(0 if w in ('hound', 'orderly') else 2, 'idle', 0), W4 * 4 + 470, 2 * H4 - 130, 9)
        im.paste(cell, (0, y))
        words(im, (10, y + 8), name + ': TODAY'); words(im, (10, y + H4 + 8), 'NEW'); words(im, (W4 * 4 + 10, y + 8), 'NEW, nine times')
        for j, t in enumerate(['today', 'new']):
            im.paste(Image.open(f'{S}/shots/stand_{o}_{t}.png').convert('RGB'), (W4 * 4 + 900, y + j * 520)); words(im, (W4 * 4 + 910, y + j * 520 + 480), 'AS THE PHONE SHOWS IT, ' + t.upper())
    im.save(f'{OUT}/c_look.png', optimize=True)

if WHAT == 'crowd':
    ks = ['hound', 'watch', 'dredger', 'carter', 'orderly', 'bookwarden']
    im = Image.new('RGB', (1266 * 2, 590 * 6), (20, 17, 28))
    for i, k in enumerate(ks):
        for j, n in enumerate(['doze', 'crowd']): im.paste(Image.open(f'{S}/shots/{n}_{k}_new.png').convert('RGB'), (j * 1266, i * 590))
    im.save(f'{OUT}/c_crowd.png', optimize=True)

if WHAT == 'lineup':
    im = Image.new('RGB', (2600, 470), '#4a4658'); x = 20
    for n in (1, 2):
        p = Image.open(f'{S}/line_{n}.png').convert('RGBA'); im.paste(p, (x, 400 - p.height), p); x += p.width + 20
    def small(d, key, side=0):
        return Fig(f'godot/assets/{d}', key, f'godot/assets/{d}/lists.json', 'c0').get(side, 'idle', 0)
    x += 60
    for w, *_ in ALL: put(im, new(w).get(2 if w not in ('hound', 'orderly') else 0, 'idle', 0), x, 400, 2); x += 190 if w != 'keeper' else 200
    for d, k in [('city_small', 'city_porter'), ('city_small', 'city_reaper'), ('palace_small', 'palace_groom'), ('palace_small', 'palace_armed')]: put(im, small(d, k), x, 400, 2); x += 150
    words(im, (14, 10), 'THE STOKER, THE WARDEN   |   THE SEVEN NEW ONES   |   FOUR OF THE PAINTED SMALL ONES (small ones at two times their size, the two bosses at 1.4)')
    im.crop((0, 0, min(2600, x), 470)).save(f'{OUT}/c_lineup.png', optimize=True)
