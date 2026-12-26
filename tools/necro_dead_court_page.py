# HER DEAD COURT (src/art/necro_dead_court.ts), the pages one looks at. The enemy's and herself are read out of the game's own files, hers out of tools/necro_dead_court_look.ts.
#   python3 tools/necro_dead_court_page.py five <dir of hers> <out.jpg>     all five from before, from the side and from behind, four times; below, she among nine of them at the game's true size on a light floor and a dark one
#   python3 tools/necro_dead_court_page.py eight <dir of hers> <out.jpg>    each of them turned once round, twice as large as in the game's own dots
#   python3 tools/necro_dead_court_page.py shapes <dir of hers> <out.jpg>   their flat shapes among those of the game's own dead
#   python3 tools/necro_dead_court_page.py moves - <out.jpg>                what each of them does, read out of the finished pictures the game shows (assets/necro_new)
import json
import os
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'godot', 'assets')
SLATE = (58, 57, 70)
SIDES8 = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side']
# (the four sides as the dead count them, and as the heroes do)
AS_HERO = {0: 'front', 1: 'back', 2: 'frontL', 3: 'backL'}


def js(f):
    return json.load(open(f))


def dead(name, side, lst='idle', i=0):
    """a picture of the enemy's own, as it lies in the game: its dots, and where the floor's point under him is"""
    j, at = js(f'{ROOT}/dead/{name}.json'), None
    n = [k['name'] for k in js(f'{ROOT}/dead/lists.json')[name]['lists']].index(lst)
    for k in range(0, len(j['at']), 4):
        if j['at'][k:k + 3] == [side, n, i]:
            at = j['at'][k + 3]
            break
    s, x, y, w, h, p = j['frames'][at]
    pal = np.array(Image.open(f'{ROOT}/dead/pal.png').convert('RGBA'))[0]
    dots = np.array(Image.open(f'{ROOT}/dead/{j["sheets"][s]}').convert('L'))[y:y + h, x:x + w]
    return pal[dots], int(j['parts'][p]['ax'] * 2), int(j['parts'][p]['ay'] * 2)


def hero(name, side, lst, i=0, where='necro_new'):
    """a picture of one of the heroes, as it lies in the game (she as he said yes to her: assets/necro_new)"""
    j = js(f'{ROOT}/{where}/{name}.json')
    s, n = SIDES8.index(side), j['names'][lst]
    inks = np.array([[int(c[q:q + 2], 16) for q in (1, 3, 5)] + [int(c[7:9], 16) if len(c) > 7 else 255] for c in j['inks']], dtype=np.uint8)
    for pk in j['packs']:
        for k in range(0, len(pk['at']), 5):
            if pk['at'][k:k + 4] == [0, s, n, i]:
                x, y, w, h, p = pk['frames'][pk['at'][k + 4]]
                P, dots = j['parts'][p], np.array(Image.open(f'{ROOT}/{where}/{pk["sheet"]}').convert('L'))[y:y + h, x:x + w]
                return inks[dots], round(P['ax'] * 2), round(P['ay'] * 2)
    raise KeyError((name, side, lst, i))


def hers(d, kind, side):
    at = js(f'{d}/court.json')[f'{kind}_{side}']
    return np.array(Image.open(f'{d}/{kind}_{side}.png').convert('RGBA')), at[0], at[1]


def put(im, pic, x, y, z):
    """`pic` with its floor's point at (x, y), `z` times larger"""
    a, ax, ay = pic
    p = Image.fromarray(a, 'RGBA').resize((a.shape[1] * z, a.shape[0] * z), Image.NEAREST)
    im.paste(p, (x - ax * z, y - ay * z), p)


def shade(im, x, y, w, z):
    """the soft dark oval under whoever stands"""
    W, H = int(w * z), int(w * z * 0.5)
    yy, xx = np.mgrid[-1:1:H * 1j, -1:1:W * 1j]
    k = np.clip(1 - (xx ** 2 + yy ** 2), 0, 1) ** 0.6 * 0.62
    o = np.zeros((H, W, 4), np.uint8)
    o[..., :3] = (8, 6, 20)
    o[..., 3] = (np.floor(k * 6) / 6 * 255).astype(np.uint8)
    p = Image.fromarray(o, 'RGBA')
    im.paste(p, (x - W // 2, y - H // 2), p)


# (the floors one looks at them on: its pieces' name, the number of its first piece across and down, a good place on it)
COURTYARD, LIGHT, DARK = ('floor11', -5, 0, 3778, 2380), ('floor6v3', -8, 2, 4200, 1780), ('floor19v2', -8, 0, 4830, 1280)


def floor(w, h, z, mx=None, my=None, which=COURTYARD):
    """a patch of a floor of the game, as it lies in the game, its middle at (mx, my): the court of the Gate Ward, floor 11 (the measure for places: docs/art/RULEBOOK.md), or another"""
    name, i0, j0 = which[:3]
    mx, my = mx or which[3], my or which[4]
    out, x0, y0 = Image.new('RGBA', (w, h), (10, 8, 22, 255)), mx - w // 2, my - h // 2
    for i in range(x0 // 512, (x0 + w) // 512 + 1):
        for j in range(y0 // 512, (y0 + h) // 512 + 1):
            f = f'{ROOT}/looks/{name}_g_{i + i0}_{j + j0}.png'
            if os.path.exists(f):
                t = Image.open(f).convert('RGBA')
                out.paste(t, (i * 512 - x0, j * 512 - y0), t)
    return out.resize((w * z, h * z), Image.NEAREST)


def words(im, x, y, t, size=22, c=(214, 208, 196)):
    ImageDraw.Draw(im).text((x, y), t, font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', size), fill=c, anchor='ma')


def on_floor(which, w, h, z, who):
    """a patch of a floor, `who` on it: (picture, how far across, 0 to 1, how far down, how wide the shade under him)"""
    fl = floor(w, h, z, which=which)
    for p, fx, fy, sw in who:
        X, Y = int(w * fx) * z, fy * z
        shade(fl, X, Y, sw, z)
        put(fl, p, X, Y, z)
    return fl


def black(pic):
    """only the shape of it"""
    a = pic[0].copy()
    a[..., :3] = (8, 7, 16)
    a[..., 3] = np.where(a[..., 3] > 200, 255, 0)
    return a, pic[1], pic[2]


def row(ps, z, high, foot, names=None, pad=0):
    """one row on the slate: (picture, width) side by side, their feet on one line"""
    im, x = Image.new('RGBA', (sum(q[1] for q in ps) * z, high * z + (30 if names else 0)), SLATE + (255,)), 0
    for i, (p, w, *off) in enumerate(ps):
        put(im, p, (x + w // 2 + pad + (off[0] if off else 0)) * z, (high - foot) * z, z)
        if names:
            words(im, (x + w // 2) * z, high * z + 2, names[i], 19)
        x += w
    return im


def pile(ims, out):
    im, y = Image.new('RGBA', (max(i.width for i in ims), sum(i.height for i in ims)), SLATE + (255,)), 0
    for i in ims:
        im.paste(i, ((im.width - i.width) // 2, y))
        y += i.height
    im.convert('RGB').save(out, quality=94, subsampling=0)
    print(out, im.size)


FIVE = ['blade', 'claws', 'spear', 'guard', 'giant']


def five(d, out):
    """the five from before, from the side, from behind; then she among nine of them, at the game's true size, on the two floors"""
    W = {2: [(80, 14), (62, 3), (64, 8), (80, 12), (152, 26)], 7: [(74, 6), (66, 0), (62, 2), (76, 0), (158, -14)], 1: [(80, -12), (62, 0), (66, -4), (78, -12), (150, -26)]}
    rows = [row([(hers(d, k, v), w, off) for k, (w, off) in zip(FIVE, W[v])], 4, high, foot) for v, high, foot in ((2, 156, 18), (7, 188, 46), (1, 152, 14))]
    w = max(r.width for r in rows)
    # (as they stand about her when she has raised them: in two flanks and behind; whoever is further off is drawn first)
    who = [('giant', 2, 128, 112, 62), ('spear', 2, 208, 92, 30), ('claws', 2, 178, 136, 36), ('blade', 2, 226, 168, 32), (None, 2, 300, 138, 46), ('guard', 0, 372, 104, 36), ('blade', 0, 420, 146, 32), ('spear', 0, 474, 112, 30), ('claws', 0, 366, 184, 36), ('blade', 2, 530, 150, 32)]
    grounds = []
    for q in (LIGHT, DARK):
        W2, H2 = w // 2, 236
        g = floor(W2, H2, 2, which=q)
        for k, v, x, y, sw in sorted(who, key=lambda e: e[3]):
            X, Y = (x + (W2 - 620) // 2) * 2, (y + 26) * 2
            shade(g, X, Y, sw, 2)
            put(g, hero('necromancer_anew', AS_HERO[v], 'stand') if k is None else hers(d, k, v), X, Y, 2)
        grounds.append(g)
    pile(rows + grounds, out)


def eight(d, out):
    """each of them turned once round, as the game shows her dead: from before, and so on to his left hand's side"""
    P = {'blade': (72, 112, 22), 'claws': (62, 104, 18), 'spear': (62, 142, 18), 'guard': (84, 116, 18), 'giant': (148, 186, 46)}
    pile([row([(hers(d, k, v), P[k][0], {2: 10, 3: 2, 1: -10, 4: 8, 6: -8}.get(v, 0) * (3 if k == 'giant' else 1)) for v in (4, 0, 7, 1, 6, 3, 5, 2)], 2, P[k][1], P[k][2]) for k in FIVE], out)


def shapes(d, out):
    names = ['dead_skeleton_0', 'dead_archer_0'] + FIVE + ['dead_marksman_0', 'dead_champion_0', 'dead_boneward_0', 'dead_golem_0']
    W = dict(zip(names, (50, 44, 70, 62, 60, 78, 160, 54, 46, 64, 90)))
    OFF = {'blade': (12, -4), 'claws': (2, -2), 'spear': (6, 0), 'guard': (10, -6), 'giant': (38, -24)}
    pile([row([(black(dead(n, v) if n.startswith('dead') else hers(d, n, v)), W[n], OFF.get(n, (0, 0))[i]) for n in names], 2, 186, 46) for i, v in enumerate((2, 0))], out)


def moves(d, out):
    """what each of the five does, a few pictures of every move, front left; every box as wide as what stands in it, so that no point is cut off"""
    A = [('rise', 9, 'he climbs out'), ('rise', 19, 'bone by bone'), ('rise', 30, 'the helmet last'), ('walk', 6, 'walks'), ('run', 3, 'runs'), ('strike', 6, 'first blow'), ('strike', 8, 'it lands')]
    B = [('strike2', 6, 'second blow'), ('strike2', 8, 'it lands'), ('struck', 3, 'is struck'), ('crumble', 9, 'falls'), ('crumble2', 8, 'another way'), ('crumble3', 9, 'a third'), ('burst', 3, 'bursts'), ('climb', 9, 'up her blade')]
    LAST, rows = {'claws': 'the skull last'}, []
    for k in FIVE:
        g, z, gap = k == 'giant', 2 if k == 'giant' else 3, 6 if k == 'giant' else 7
        for cells in (A, B):
            ps, over = [], (26 if cells is A else 10) * 3 // z
            for l, i, t in cells:
                if g and l == 'crumble3':
                    continue
                # (the giant climbs out towards you, whatever way he goes then: those are the only pictures of it)
                a, ax, ay = hero(f'necromancer_anew_{k}', 'toward' if g and l == 'rise' else 'frontL', f'{"giant" if g else "dead"}_{l}', 5 if g and l == 'run' else i)
                ps.append((a, ax, ay, LAST.get(k, t) if t == 'the helmet last' else t))
            # (a box is never narrower than its words)
            w = [max(a.shape[1] + 2 * gap, int(len(t) * 17.5 / z) + 8) for a, _, _, t in ps]
            up, down = max(ay for _, _, ay, _ in ps), max(a.shape[0] - ay for a, _, ay, _ in ps)
            im, x = Image.new('RGBA', (sum(w) * z, (over + up + down + 4) * z + 44), SLATE + (255,)), 0
            ImageDraw.Draw(im).line((0, (over + up) * z, im.width, (over + up) * z), fill=(84, 82, 100, 255), width=2)
            for (a, ax, ay, t), wi in zip(ps, w):
                put(im, (a, ax, ay), (x + (wi - a.shape[1]) // 2 + ax) * z, (over + up) * z, z)
                words(im, (x + wi // 2) * z, (over + up + down + 4) * z, t, 32)
                x += wi
            rows.append(im)
    pile(rows, out)


if __name__ == '__main__':
    {'five': five, 'eight': eight, 'shapes': shapes, 'moves': moves}[sys.argv[1]](sys.argv[2], sys.argv[3])
