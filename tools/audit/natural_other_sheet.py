"""Contact sheets of the game's other figures as baked: `lensat` (foreman, companions: lens[side][list], at = side, list, frame,
index), `town` (townsfolk: named lists of frame indices, one side), `golem` (pics "side:clip:i" -> x, y, w, h, ax, ay, sheet).
Rows: sides (or, for the townsfolk, each person); each move's first, middle and last frame at K times the game's size.
  python3 other_sheet.py <kind> <json> <out prefix> [names json] [moves per sheet]"""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont

KIND, J, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
NAMES = sys.argv[4] if len(sys.argv) > 4 and sys.argv[4] != '-' else None
PER = int(sys.argv[5]) if len(sys.argv) > 5 else 3
K = 3
CW, CH = int(os.environ.get('CELLW', '130')), int(os.environ.get('CELLH', '170'))
D = os.path.dirname(J)
F = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 12)
B = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 15)
SIDES8 = ["front (down-right)", "back (up-right)", "toward (down)", "front-left (down-left)", "side-left (left)", "back-left (up-left)", "away (up)", "side (right)"]
d = json.load(open(J))
cache = {}
def img(name):
    if name not in cache:
        cache[name] = Image.open(os.path.join(D, name)).convert('RGBA')
    return cache[name]
def picks(c):
    if c <= 0: return []
    if c <= 3: return list(range(c))
    return [0, c // 2, c - 1]
rows = []  # (label, [(cell label, (im, ax, ay, density))])
if KIND == 'lensat':
    lens, at = d['lens'], d['at']
    names = None
    if NAMES:
        nj = json.load(open(NAMES))
        names = [l['name'] for l in list(nj.values())[0]['lists']] if 'lists' not in nj else None
    idx = {}
    for i in range(0, len(at), 4):
        idx[(at[i], at[i + 1], at[i + 2])] = at[i + 3]
    def fr(s, l, i):
        f = d['frames'][idx[(s, l, i)]]
        p = d['parts'][f[5]]
        return img(d['sheets'][f[0]]).crop((f[1], f[2], f[1] + f[3], f[2] + f[4])), p['ax'], p['ay'], p.get('density', 1)
    nl = len(lens[0])
    groups = [list(range(nl))[k:k + PER] for k in range(0, nl, PER)]
    sides = SIDES8 if len(lens) == 8 else ['front', 'back'][:len(lens)]
    for gi, g in enumerate(groups):
        rows = []
        for s in range(len(lens)):
            cells = []
            for l in g:
                for i in picks(lens[s][l]):
                    nm = names[l] if names and l < len(names) else f'list{l}'
                    cells.append((f'{nm} {i}/{lens[s][l]}', fr(s, l, i)))
            rows.append((sides[s], cells))
        globals().setdefault('ALL', []).append((f'{OUT}_{gi}.png', rows, ', '.join((names[l] if names and l < len(names) else f'list{l}') for l in g)))
elif KIND == 'town':
    def fr(n):
        f = d['frames'][n]
        p = d['parts'][f[5]]
        return img(d['sheets'][f[0]]).crop((f[1], f[2], f[1] + f[3], f[2] + f[4])), p['ax'], p['ay'], p.get('density', 1)
    rows = []
    for L in d['lists']:
        a = L['at']
        rows.append((L['name'], [(f'{i}/{len(a)}', fr(a[i])) for i in sorted(set([0, len(a) // 4, len(a) // 2, (3 * len(a)) // 4, len(a) - 1]))]))
    ALL = [(f'{OUT}_{k // 8}.png', rows[k:k + 8], 'townsfolk') for k in range(0, len(rows), 8)]
elif KIND == 'golem':
    pics = d['pics']
    pics = {k: v for k, v in pics.items() if len(v) == 7}
    base = os.path.basename(J)[:-5]
    def fr(key):
        x, y, w, h, ax, ay, s = pics[key]
        return img(f'{base}-{s}.png').crop((x, y, x + w, y + h)), ax / 2, ay / 2, 2
    clips = [c for c in sorted(set(k.split(':')[1] for k in pics if k.split(':')[0] in ('front', 'back'))) if c not in ('atBehind', 'atFloor', 'atOver', 'landAir', 'landFloor', 'launchAir', 'launchFloor')]
    rows = []
    for side in ('front', 'back'):
        cells = []
        for c in clips:
            have = sorted(int(k.split(':')[2]) for k in pics if k.startswith(f'{side}:{c}:'))
            n = len(have)
            for i in picks(n):
                cells.append((f'{c} {have[i]}/{n}', fr(f'{side}:{c}:{have[i]}')))
        rows.append((side, cells))
    ALL = [(f'{OUT}_0.png', rows, ', '.join(clips))]
for path, rows, title in ALL:
    ncol = max(len(c) for _, c in rows)
    im = Image.new('RGBA', (170 + ncol * (CW + 4), 30 + len(rows) * (CH + 22)), (28, 28, 38, 255))
    dr = ImageDraw.Draw(im)
    dr.text((8, 6), f'{os.path.basename(J)}: {title}', font=B, fill=(235, 235, 245, 255))
    for r, (lab, cells) in enumerate(rows):
        y = 30 + r * (CH + 22)
        dr.text((6, y + CH // 2), lab, font=F, fill=(160, 230, 240, 255))
        for c, (cl, (fim, ax, ay, dd)) in enumerate(cells):
            x = 170 + c * (CW + 4)
            dr.text((x, y), cl, font=F, fill=(200, 200, 210, 255))
            box = Image.new('RGBA', (CW, CH), (44, 44, 58, 255))
            big = fim.resize((max(1, int(fim.width / dd * K)), max(1, int(fim.height / dd * K))), Image.NEAREST)
            tmp = Image.new('RGBA', (CW, CH), (0, 0, 0, 0))
            tmp.paste(big, (int(CW // 2 - ax * K), int(CH - 14 - ay * K)), big)
            box.alpha_composite(tmp)
            im.alpha_composite(box, (x, y + 16))
    im.save(path)
    print(path, im.size)
