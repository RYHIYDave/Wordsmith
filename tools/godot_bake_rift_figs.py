"""THE RIFT'S FIGURES (godot/scripts/rift.gd, behind its switch RIFT, off): monsters the game has, drawn again as INK ON PAPER: a snow-white
body, bold ink outline, ink shade, red eyes. Made from their own baked pictures, nothing painted anew:
    python3 tools/godot_bake_rift_figs.py            all of them
    python3 tools/godot_bake_rift_figs.py --look=<png>    a sheet to look at as well
Each is written as godot/assets/rift/<name>.json (as baked_figure.gd reads a figure's) and <name>_sheets.json.gz: NOT json, one byte a dot,
gzipped (named so because the game's export takes *.json.gz along). A dot is a tone: 0 nothing, 1 ink, 2 ink thinned, 3 the paper in
shade, 4 the paper, 5 the eyes; rift_figs.gd colours it. So a figure costs a quarter of what its own pictures cost.
THE WINTER WOLF is floor 9's Mist Wolf with only the moves it needs, its pictures thinned where nothing quick happens (KEEP)."""
import gzip, json, os, sys
import numpy as np
from PIL import Image, ImageDraw

GM = 'godot/assets/monsters/'
GD = 'godot/assets/dunefolk/'
OUT = 'godot/assets/rift/'
PAD = 4
SIDE = 2048
# name: (from, lists file, lists kept, outline in dots, how much fog is let go)
FIGS = {
    'riftwolf': ('mistwolf', 'lists.json', ['idle', 'walk', 'attack', 'die', 'reel'], 3, 0),
    'riftbones': ('skeleton', 'lists.json', ['idle', 'walk', 'attack', 'die'], 3, 0),
    'riftdeer': ('deer', 'lists.json', ['idle', 'walk', 'attack', 'die', 'reel'], 3, 0),
    'riftbrute': ('brute4', 'brute4_lists.json', None, 3, 0),
    # (the open dunes' six: assets/dunefolk, art/desert-monsters)
    'riftjackal': ('dune_jackal', 'lists.json', None, 3, 0),
    'riftdevil': ('dune_devil', 'lists.json', None, 3, 0),
    'riftgrub': ('dune_grub', 'lists.json', None, 3, 0),
    'riftraider': ('dune_raider', 'lists.json', None, 3, 0),
    'riftarcher': ('dune_archer', 'lists.json', None, 3, 0),
    'riftgiant': ('dune_giant', 'lists.json', None, 3, 0),
    'winterwolf': ('mistwolf', 'lists.json', ['idle', 'walk', 'attack', 'die', 'reel', 'howl', 'lunge'], 3, 0.42),
}
# (which of a list's pictures are kept, the ones between shown as the last kept: every `n`th, but all from frame a to b)
# (moves in which it is nearly all fog: how thin still counts as body)
THIN = {('winterwolf', 'lunge'): 0.2, ('winterwolf', 'die'): 0.36}
# (drawn smaller than it was: the horde's wolves are the great wolf's whelps, floor 9's fog wolf having no legs to draw)
SCALE = {'riftwolf': 0.42}
KEEP = {('riftwolf', 'attack'): (2, 17, 25), ('riftwolf', 'die'): (2, 0, 0), ('riftwolf', 'idle'): (2, 0, 0), ('winterwolf', 'howl'): (4, 0, 0), ('winterwolf', 'attack'): (3, 17, 25), ('winterwolf', 'lunge'): (3, 18, 28), ('winterwolf', 'die'): (3, 0, 0),
        ('winterwolf', 'idle'): (2, 0, 0), ('winterwolf', 'reel'): (2, 0, 0)}


def grow(m, n):
    """The mask `m` grown by a round of `n` dots."""
    o = m.copy()
    for dy in range(-n, n + 1):
        for dx in range(-n, n + 1):
            if dx * dx + dy * dy <= n * n + 1:
                o |= np.roll(np.roll(m, dy, 0), dx, 1)
    return o


def near(m, r):
    """How much of the square of `r` dots round each dot is in the mask."""
    c = np.pad(m.astype(np.float32), r).cumsum(0).cumsum(1)
    c = np.pad(c, ((1, 0), (1, 0)))
    k = 2 * r + 1
    return (c[k:, k:] - c[:-k, k:] - c[k:, :-k] + c[:-k, :-k]) / (k * k)


def lum(a):
    return a[..., 0] * 0.32 + a[..., 1] * 0.46 + a[..., 2] * 0.22


def ink(a, cuts, line, fog):
    """The picture `a` (RGBA) as tones, PAD dots wider each way."""
    a = np.pad(a, ((PAD, PAD), (PAD, PAD), (0, 0))).astype(np.float32)
    solid = a[..., 3] > 118
    if fog:
        # (fog is dots with gaps between: where they stand thick it is body, its gaps filled; where they are thin it is let go)
        thick = near(solid, 3)
        solid = grow(near(thick > fog, 2) > 0.55, 1) & (thick > fog * 0.8)
    else:
        # (loose dust round it let go: outlined, each grain would be a blot)
        solid &= near(solid, 2) > 0.26
    L = np.where(a[..., 3] > 118, lum(a), 1e3)
    t = np.zeros(L.shape, np.uint8)
    t[solid] = 4
    t[solid & (L < cuts[2])] = 3
    t[solid & (L < cuts[1])] = 2
    t[solid & (L < cuts[0])] = 1
    hot = (near(a[..., 3] > 118, 2) > 0.95) & solid & (a[..., 0] - np.maximum(a[..., 1], a[..., 2] * 0.8) > 95) & (a[..., 0] > 170)
    t[hot] = 5
    rim = solid & ~(np.roll(solid, 1, 0) & np.roll(solid, -1, 0) & np.roll(solid, 1, 1) & np.roll(solid, -1, 1))
    t[rim & (t != 5)] = 1
    t[grow(solid, line - 1) & ~solid] = 1
    return t


def bake(name):
    src, lists_file, keep, line, fog = FIGS[name]
    G = GD if src.startswith('dune_') else GM
    j = json.load(open(G + src + '.json'))
    info = json.load(open(G + lists_file))
    info = info.get(src, info)
    names = [l['name'] for l in info['lists']]
    fps = {l['name']: l['fps'] for l in info['lists']}
    keep = keep or names
    sheets = [np.array(Image.open(G + s).convert('RGBA')) for s in j['sheets']]
    K = SCALE.get(name, 1)

    def cut(f):
        a = sheets[f[0]][f[2]:f[2] + f[4], f[1]:f[1] + f[3]]
        if K == 1:
            return a
        b = a.astype(np.float32)
        b[..., :3] *= b[..., 3:] / 255
        eye = ((b[..., 0] - np.maximum(b[..., 1], b[..., 2] * 0.8) > 95) & (b[..., 0] > 170) & (near(b[..., 3] > 118, 2) > 0.95)).astype(np.float32)
        size = (max(1, round(a.shape[1] * K)), max(1, round(a.shape[0] * K)))
        c = np.stack([np.array(Image.fromarray(b[..., i]).resize(size, Image.BOX)) for i in range(4)], -1)
        c[..., :3] *= 255 / np.maximum(c[..., 3:], 1)
        c[..., 3] *= 1.15
        c = np.clip(c, 0, 255)
        # (its eyes kept, small as it is; and its specks of fog let go)
        c[..., 3] *= near(c[..., 3] > 118, 1) > 0.5
        c[np.array(Image.fromarray(eye).resize(size, Image.BOX)) > 0.2] = (255, 20, 20, 255)
        return c

    # (the figure's own dark and light, over its standing and walking pictures: so much of it ink, so much in shade)
    some = [cut(j['frames'][j['at'][i + 3]]) for i in range(0, len(j['at']), 4) if names[j['at'][i + 1]] in ('idle', 'walk')][::5]
    L = np.concatenate([lum(a[a[..., 3] > 118].astype(np.float32)) for a in some])
    cuts = np.percentile(L, CUTS.get(name, (20, 33, 55)))
    at, frames, parts, made, boxes = [], [], [], {}, []
    for i in range(0, len(j['at']), 4):
        side, li, k, fi = j['at'][i:i + 4]
        nm = names[li]
        if nm not in keep:
            continue
        n, a, b = KEEP.get((name, nm), (1, 0, 0))
        if n > 1 and not a <= k <= b and k % n:
            at.append([side, keep.index(nm), k, None])
            continue
        if fi not in made:
            f = j['frames'][fi]
            p = j['parts'][f[5]]
            t = ink(cut(f), cuts, line, THIN.get((name, nm), fog))
            ys, xs = np.nonzero(t)
            x0, y0, x1, y1 = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1) if len(xs) else (0, 0, 1, 1)
            d = p.get('density', 1)
            made[fi] = len(boxes)
            boxes.append(t[y0:y1, x0:x1])
            parts.append({'ax': p['ax'] * K + (PAD - int(x0)) / d, 'ay': p['ay'] * K + (PAD - int(y0)) / d, 'density': d})
        at.append([side, keep.index(nm), k, made[fi]])
    last = {}
    for q in at:
        if q[3] is None:
            q[3] = last[(q[0], q[1])]
        last[(q[0], q[1])] = q[3]
    # (laid on sheets, the tallest first, in rows)
    order = sorted(range(len(boxes)), key=lambda i: -boxes[i].shape[0])
    pages, x, y, row = [[]], 0, 0, 0
    frames = [None] * len(boxes)
    for i in order:
        h, w = boxes[i].shape
        if x + w > SIDE:
            x, y, row = 0, y + row + 1, 0
        if y + h > SIDE:
            pages.append([])
            x = y = row = 0
        pages[-1].append((i, x, y))
        frames[i] = [len(pages) - 1, x, y, w, h, i]
        x += w + 1
        row = max(row, h)
    raw, sizes = b'', []
    for pg in pages:
        H = max(y + boxes[i].shape[0] for i, _, y in pg)
        s = np.zeros((H, SIDE), np.uint8)
        for i, x, y in pg:
            s[y:y + boxes[i].shape[0], x:x + boxes[i].shape[1]] = boxes[i]
        sizes.append([SIDE, int(H)])
        raw += s.tobytes()
    lens = [[l[names.index(n)] if names.index(n) < len(l) else 0 for n in keep] for l in j['lens']]
    o = {'figure': name, 'from': src, 'sheets': ['%s:%d' % (name, i) for i in range(len(pages))], 'sizes': sizes, 'frames': frames, 'parts': parts, 'lens': lens,
         'at': [v for q in at for v in q], 'lists': {'sides': info.get('sides', len(lens)), 'lists': [{'name': n, 'fps': fps[n]} for n in keep]}}
    if 'trueBack' in j:
        o['trueBack'] = j['trueBack']
    json.dump(o, open(OUT + name + '.json', 'w'), separators=(',', ':'))
    with open(OUT + name + '_sheets.json.gz', 'wb') as f:
        f.write(gzip.compress(raw, 9, mtime=0))
    print('%-11s from %-9s %4d pictures, %2d sheets, %5.1f MB held, %4.1f MB on disk' % (name, src, len(boxes), len(pages), len(raw) / 1e6, os.path.getsize(OUT + name + '_sheets.json.gz') / 1e6))
    return o, boxes


# (how much of each is ink, thinned ink, paper in shade: of a hundred dots)
CUTS = {'riftwolf': (15, 30, 52), 'winterwolf': (13, 26, 48), 'riftbones': (24, 34, 50), 'riftdeer': (24, 36, 58), 'riftbrute': (23, 36, 58),
        'riftjackal': (20, 32, 54), 'riftdevil': (16, 30, 54), 'riftgrub': (20, 32, 54), 'riftraider': (24, 36, 56), 'riftarcher': (24, 36, 56), 'riftgiant': (18, 32, 56)}
TONE = np.array([[24, 36, 54], [11, 10, 20], [44, 46, 72], [176, 192, 218], [250, 249, 244], [255, 52, 44]], np.uint8)

if __name__ == '__main__':
    look = next((a.split('=', 1)[1] for a in sys.argv[1:] if a.startswith('--look=')), None)
    only = [a for a in sys.argv[1:] if not a.startswith('--')] or list(FIGS)
    sheet = Image.new('RGB', (1500, 1100), tuple(int(v) for v in TONE[0]))
    d = ImageDraw.Draw(sheet)
    x = y = row = 0
    for name in only:
        o, boxes = bake(name)
        by = {tuple(o['at'][i:i + 3]): o['at'][i + 3] for i in range(0, len(o['at']), 4)}
        for li, l in enumerate(o['lists']['lists']):
            for side in ((0, 1) if l['name'] == 'walk' else (0,)):
                n = o['lens'][side][li] if side < len(o['lens']) else 0
                if not n:
                    continue
                b = boxes[by[(side, li, int(n * (0.45 if l['name'] != 'die' else 0.3)))]]
                if x + b.shape[1] > 1500:
                    x, y, row = 0, y + row + 14, 0
                sheet.paste(Image.fromarray(TONE[b]), (x, y + 12))
                d.text((x, y), name[:8] + ' ' + l['name'], fill='white')
                x += b.shape[1] + 8
                row = max(row, b.shape[0])
    if look:
        sheet.crop((0, 0, 1500, min(1100, y + row + 20))).save(look)
