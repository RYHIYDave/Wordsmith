# THE PALACE'S SOLDIERS ANEW, their sheets of stills, from what is baked (godot/assets/palace_guards) and from the game's own stills
# (check_palace_guards.gd --part=stand and --part=crowd in <scratch>/shots): python3 tools/palace_guards_sheet.py <scratch> <outline|look|crowd|lineup>
import json, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
S, WHAT = sys.argv[1], sys.argv[2]
OUT = 'docs/audit/2026-12-24/small'
FP = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
F = ImageFont.truetype(FP, 20)
# (whom; today's figure; the name; the ground of a floor of his)
ALL = [('partisan', 'pguard', 'PALACE GUARD, HIS PARTISAN', '46583c'), ('sworder', 'pguard_1', 'PALACE GUARD, SWORD AND JAVELIN', '46583c'), ('drawn', 'pguard_2', 'PALACE GUARD, HIS PARTISAN THROWN', '46583c'), ('bare', 'pguard_3', 'PALACE GUARD, HIS JAVELIN THROWN', '46583c'),
       ('footman', 'footman', 'FOOTMAN', '4c4a5c'), ('mirror', 'qguard', "QUEEN'S GUARD", '6c6480'), ('bowman', 'xbow', 'CROSSBOWMAN', '3a4458'), ('knight', 'kknight', "KING'S KNIGHT", '3a4458')]

class New:
    """One of the baked ones, its pictures in its first list of colours."""
    def __init__(self, dir, key, pal=None):
        self.j = json.load(open(f'{dir}/{key}.json'))
        self.names = [l['name'] for l in json.load(open(f'{dir}/lists.json'))[key]['lists']]
        p = np.array(Image.open(f'{dir}/{pal or key + "-c0"}-pal.png').convert('RGBA'))[0]
        self.sh = [p[np.array(Image.open(f'{dir}/{s}'))] for s in self.j['sheets']]
        a = self.j['at']
        self.at = {(a[i], self.names[a[i + 1]], a[i + 2]): a[i + 3] for i in range(0, len(a), 4)}
    def get(self, side, l, f):
        fr = self.j['frames'][self.at[(side, l, f)]]; p = self.j['parts'][fr[5]]
        return Image.fromarray(self.sh[fr[0]][fr[2]:fr[2] + fr[4], fr[1]:fr[1] + fr[3]]), p['ax'] * 2, p['ay'] * 2

def old(k, side, dir='godot/assets/monsters', lst=0, frame=0):
    d = json.load(open(f'{dir}/{k}.json')); a = d['at']
    fr = d['frames'][next(a[j + 3] for j in range(0, len(a), 4) if a[j:j + 3] == [side, lst, frame])]; p = d['parts'][fr[5]]
    im = Image.open(f"{dir}/{d['sheets'][fr[0]]}")
    q = p.get('density', 1)
    return im.convert('RGBA').crop((fr[1], fr[2], fr[1] + fr[3], fr[2] + fr[4])), p['ax'] * q, p['ay'] * q

def put(im, pic, x, y, z=1, flat=None):
    p, ax, ay = pic
    if flat: q = Image.new('RGBA', p.size, flat); q.putalpha(p.split()[3].point(lambda v: 255 if v == 255 else 0)); p = q
    p = p.resize((p.width * z, p.height * z), 0)
    im.paste(p, (round(x - ax * z), round(y - ay * z)), p)

def words(im, at, t, s=20): ImageDraw.Draw(im).text(at, t, font=ImageFont.truetype(FP, s), fill=(255, 240, 214), stroke_width=2, stroke_fill=(20, 16, 28))

G = 'godot/assets/palace_guards'
if WHAT == 'outline':
    M = {'partisan': ['walk/3', 'attack/15', 'attack/20', 'javelin/24', 'die/30'], 'sworder': ['walk/3', 'attack/15', 'attack/20', 'javelin/31', 'die/25'], 'footman': ['walk/3', 'attack/15', 'attack/26', 'candelabrum/28', 'die/20'],
         'mirror': ['walk/3', 'attack/21', 'attack/29', 'fan/26', 'die/15'], 'bowman': ['attack/30', 'attack/43', 'reload/12', 'die/8', 'die/52'], 'knight': ['walk/3', 'attack/30', 'attack/34', 'banner/36', 'die/24']}
    rows = [a for a in ALL if a[0] in M]
    hs = [190 if w != 'knight' else 330 for w, *_ in rows]
    im = Image.new('RGB', (2320, sum(hs) + 260), '#a8a2ac'); y = 0; K = (20, 20, 20, 255)
    for (w, o, name, _), h in zip(rows, hs):
        n = New(G, 'guard_' + w); by = y + h - 46; big = w == 'knight'
        words(im, (10, y + 6), name, 15)
        for s in range(4): put(im, old(o, s), 60 + s * 95, by, 1, K)
        ImageDraw.Draw(im).text((20, by + 26), 'today', font=ImageFont.truetype(FP, 13), fill=(60, 40, 70)); ImageDraw.Draw(im).text((470, by + 26), 'new', font=ImageFont.truetype(FP, 13), fill=(60, 40, 70))
        x = 520
        for s in range(4): put(im, n.get(s, 'idle', 0), x + s * 130, by, 1, K)
        x += 4 * 130 + 40
        for i, m in enumerate(M[w]): l, f = m.split('/'); put(im, n.get([0, 2 if not big else 3][i % 2], l, int(f)), x + i * (200 if not big else 240), by, 1, K)
        y += h
    words(im, (10, y + 6), 'ALL FIVE, ONE COLOUR, AT ONE TIMES', 15)
    for i, (w, *_) in enumerate([rows[k] for k in (0, 2, 3, 4, 5, 1, 2, 3, 4, 0)]): put(im, New(G, 'guard_' + w).get(i % 4 if w != 'knight' else 3, 'idle', 0), 130 + i * 215, y + 215, 1, K)
    im.save(f'{OUT}/guards_outline.png', optimize=True)

if WHAT == 'look':
    CW, CH, Z = 150, 150, 3
    H = [CH * Z * 2 if w != 'knight' else 280 * 2 * 2 for w, *_ in ALL]
    im = Image.new('RGB', (CW * Z * 4 + 1000 + 1266, max(sum(H) + 8 * len(ALL), 590 * 10)), (20, 17, 28)); y = 0
    for (w, o, name, g), h in zip(ALL, H):
        n = New(G, 'guard_' + w); big = w == 'knight'; z, hh = (2, 560) if big else (Z, CH * Z)
        im.paste(Image.new('RGB', (CW * Z * 4, h), '#' + g), (0, y)); im.paste(Image.new('RGB', (1000, h), '#' + g), (CW * Z * 4, y))
        for s in range(4):
            x = s * CW * Z + CW * Z // 2
            put(im, old(o, s), x, y + hh - (90 if big else 100), z); put(im, n.get(s if not big else [0, 1, 3, 5][s], 'idle', 0), x, y + 2 * hh - (90 if big else 100), z)
        put(im, n.get(2 if not big else 3, 'idle', 0), CW * Z * 4 + 500, y + h - (170 if not big else 200), 7 if not big else 5)
        words(im, (10, y + 8), name + ': TODAY'); words(im, (10, y + hh + 8), 'NEW'); words(im, (CW * Z * 4 + 10, y + 8), 'NEW, seven times' if not big else 'NEW, five times')
        y += h + 8
    ys = 0
    for k in ['guards', 'footman', 'qguard', 'xbow', 'kknight']:
        for t in ['today', 'new']:
            p = Image.open(f'{S}/shots/stand_{k}_{t}.png').convert('RGB'); im.paste(p, (CW * Z * 4 + 1000, ys)); words(im, (CW * Z * 4 + 1010, ys + 552), f'AS THE PHONE SHOWS IT: {k.upper()}, {t.upper()}'); ys += 590
    im.save(f'{OUT}/guards_look.png', optimize=True)

if WHAT == 'crowd':
    im = Image.new('RGB', (1266 * 2, 590 * 5), (20, 17, 28))
    for i, k in enumerate(['guards', 'footman', 'qguard', 'xbow', 'keep']):
        for j, n in enumerate(['asleep', 'crowd']): im.paste(Image.open(f'{S}/shots/{n}_{k}_new.png').convert('RGB'), (j * 1266, i * 590))
    im.save(f'{OUT}/guards_crowd.png', optimize=True)

if WHAT == 'lineup':
    # (one hand drew them all: the five beside the Stoker, the Warden and four of the small ones painted before them, each at its own size)
    def boss(k, side, f=0):
        D = 'godot/assets/monsters'
        d = json.load(open(f'{D}/{k}.json')); a = d['at']
        fr = d['frames'][next(a[j + 3] for j in range(0, len(a), 4) if a[j:j + 3] == [side, 0, f])]; p = d['parts'][fr[5]]
        im = Image.open(f"{D}/{d['sheets'][fr[0]]}")
        im = Image.fromarray(np.array(Image.open(f'{D}/{k}_ink.png').convert('RGBA')).reshape(-1, 4)[np.array(im.convert('L') if im.mode != 'L' else im)])
        q = p.get('density', 1); z = 2 // q if q < 2 else 1
        im = im.convert('RGBA').crop((fr[1], fr[2], fr[1] + fr[3], fr[2] + fr[4]))
        return im.resize((im.width * z, im.height * z), 0), p['ax'] * 2, p['ay'] * 2
    C, P = 'godot/assets/city_small', 'godot/assets/palace_small'
    row = [boss('stoker_anew', 0), New(G, 'guard_partisan').get(2, 'idle', 0), New(C, 'city_reaper').get(0, 'idle', 0), New(G, 'guard_footman').get(2, 'idle', 0), New(P, 'palace_gardener').get(2, 'idle', 0), New(G, 'guard_knight').get(3, 'idle', 0),
           New(P, 'palace_groom').get(0, 'idle', 0), New(G, 'guard_mirror').get(2, 'idle', 0), New(P, 'palace_lady').get(2, 'idle', 0), New(G, 'guard_bowman').get(2, 'idle', 0), boss('warden_anew', 0)]
    gap = 26; xs, x = [], gap
    for p, ax, ay in row: xs.append(x + ax); x += p.width + gap
    up = max(ay for _, _, ay in row) + 24
    im = Image.new('RGB', (x, up + 70), '#4a4658')
    for r, X in zip(row, xs): put(im, r, X, up)
    im = im.resize((im.width * 2, im.height * 2), 0)
    im.save(f'{OUT}/guards_lineup.png', optimize=True)
    for n, (p, _, _) in zip(['STOKER', 'guard', 'reaper', 'footman', 'gardener', 'knight', 'groom', "queen's guard", 'lady', 'crossbowman', 'WARDEN'], row):
        a = np.array(p).astype(float); c = a[a[..., 3] > 250][:, :3] / 255; s = c.max(1) - c.min(1); print(f'{n}: strength of colour {s.mean():.3f}, over 0.45 {100 * (s > .45).mean():.1f} in 100')

if WHAT == 'face':
    # (THE FOOTMAN'S MASK: his head large from his four sides; himself at one times; and in the Black Room as the phone shows it)
    n = New(G, 'guard_footman'); im = Image.new('RGB', (1600, 1290), '#2a2630')
    for s in range(4):
        c = Image.new('RGB', (40, 40), '#2a2630'); put(c, n.get(s, 'idle', 0), 20, 82); im.paste(c.resize((400, 400), 0), (s * 400, 0))
        for j, (l, f) in enumerate([('idle', 0), ('walk', 4), ('candelabrum', 15), ('attack', 15)]): put(im, n.get(s, l, f), 60 + s * 400 + j * 95, 535)
    im.paste(Image.open(f'{S}/shots/stand_footman_new.png').convert('RGB'), (0, 600)); room = Image.open(f'{S}/shots/stand_footman_new.png').convert('RGB').crop((533, 140, 733, 440)); im.paste(room.resize((334, 501), 0), (1266, 640))
    words(im, (10, 370), 'HIS HEAD, ten times, from his four sides'); words(im, (10, 568), 'AT ONE TIMES', 15); words(im, (10, 1160), 'IN THE BLACK ROOM, as the phone shows it')
    im.save(f'{OUT}/guards_face.png', optimize=True)

if WHAT == 'all':
    # (THE FOOTMAN, EVERY PICTURE OF EVERY LIST, from his four sides, at one times on the Black Room's dark; under each list four of it at four times)
    n = New(G, 'guard_footman'); lens = {nm: n.j['lens'][0][i] for i, nm in enumerate(n.names)}
    CW, CH, per = 104, 112, 24
    rows = []
    for nm, k in lens.items():
        seen, fs = set(), []
        for f in range(k):
            i = n.at[(0, nm, f)]
            if i not in seen: seen.add(i); fs.append(f)
        rows.append((nm, fs))
    H = sum(26 + 4 * CH + 4 * 116 for _ in rows)
    im = Image.new('RGB', (per * CW, H), '#1c1922'); y = 0
    for nm, fs in rows:
        words(im, (8, y + 3), f'{nm.upper()}: {len(fs)} pictures a side', 15); y += 26
        for s in range(4):
            for j, f in enumerate(fs): put(im, n.get(s, nm, f), j * CW + 52, y + 92)
            y += CH
        w = per * CW // 8
        for q in range(8):
            f = fs[(q // 4) * (len(fs) - 1) if len(fs) < 4 else [len(fs) // 3, 2 * len(fs) // 3][q // 4]]
            c = Image.new('RGB', (w // 4, 116), '#1c1922'); put(c, n.get(q % 4, nm, f), w // 8, 96); im.paste(c.resize((w // 4 * 4, 464), 0), (q * w, y))
        y += 464
    im.save(f'{OUT}/footman_all.png', optimize=True); print(im.size)
