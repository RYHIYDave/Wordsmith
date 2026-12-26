# HER DEAD COURT BESIDE THE GAME'S OWN SKELETONS: the pages one looks at. The enemy's and herself are read out of the game's own files, hers out of tools/necro_dead_court_look.ts.
#   python3 tools/necro_dead_court_page.py one <dir of hers> <out.png>        THE BLADE between the game's skeleton and its archer, four times; below, all at the game's true size on a light floor and a dark one
#   python3 tools/necro_dead_court_page.py sides <dir of hers> <out.png>      THE BLADE from his four sides, four times; below, the other three sides at the game's true size on the two floors
#   python3 tools/necro_dead_court_page.py abc <dir of hers> <out.png>        THREE GUARDS TO CHOOSE FROM, A, B, C, four times, the game's skeleton beside them for size; below, all at the game's true size on the two floors
#   python3 tools/necro_dead_court_page.py abc_sides <dir of hers> <out.png>  the three from their four sides; below, their flat shapes among those of the game's own dead
#   python3 tools/necro_dead_court_page.py abc_large <dir of hers> <out.png>  each of the three alone, eight times, from the front left
#   python3 tools/necro_dead_court_page.py five <dir of hers> <out.png>       all five beside her from the front left, the front right and behind
#   python3 tools/necro_dead_court_page.py pairs <dir of hers> <out.png>      each of them beside the one of the game's own he will be held against
#   python3 tools/necro_dead_court_page.py ground <dir of hers> <out.png>     all at the game's true size on a floor of the game; their black shapes
#   python3 tools/necro_dead_court_page.py eight <dir of hers> <out.png>      each of them from all eight sides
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


def one(d, out):
    Z, H = 4, 98
    W = [70, 88, 70]
    top = Image.new('RGBA', (sum(W) * Z, H * Z + 34), SLATE + (255,))
    x = 0
    for w, p, t in zip(W, [dead('dead_skeleton_0', 2), hers(d, 'blade', 2), dead('dead_marksman_0', 2)], ['the game\'s skeleton', 'hers', '']):
        put(top, p, (x + w // 2 + 2) * Z, (H - 14) * Z, Z)
        words(top, (x + w // 2) * Z, H * Z + 2, t, 18)
        x += w
    who = [(dead('dead_marksman_0', 2), 0.12, 96, 34), (dead('dead_skeleton_0', 2), 0.33, 112, 30), (hers(d, 'blade', 2), 0.57, 108, 40), (hero('necromancer_anew', 'frontL', 'stand'), 0.82, 112, 46)]
    pile([top] + [on_floor(q, top.width // 2, 132, 2, who) for q in (LIGHT, DARK)], out)


def sides(d, out):
    """him alone, from his four sides; and the three sides `one` does not show at the game's true size on the two floors"""
    W = {2: 80, 0: 58, 3: 60, 1: 90}
    top = row([(hers(d, 'blade', v), W[v], {2: 8, 0: 6, 3: -4, 1: -10}[v]) for v in W], 4, 104, 20, ['from the front left', 'from the front right', 'from behind, left', 'from behind, right'])
    pile([top] + [on_floor(q, top.width // 2, 120, 2, [(dead('dead_skeleton_0', 0), 0.1, 88, 30), (hers(d, 'blade', 0), 0.33, 90, 40), (hers(d, 'blade', 3), 0.58, 92, 40), (hers(d, 'blade', 1), 0.8, 92, 40)]) for q in (LIGHT, DARK)], out)


def abc(d, out):
    """three to choose from: their letters large, no other word"""
    Z, H, W = 4, 112, [58, 78, 78, 78]
    top, x = Image.new('RGBA', (sum(W) * Z, H * Z + 66), SLATE + (255,)), 0
    for w, p, t, off in zip(W, [dead('dead_skeleton_0', 2)] + [hers(d, k, 2) for k in 'abc'], ['', 'A', 'B', 'C'], (2, 10, 10, 9)):
        put(top, p, (x + w // 2 + off) * Z, (H - 16) * Z, Z)
        words(top, (x + w // 2 + off) * Z, H * Z + 2, t, 46, (236, 230, 216))
        x += w
    who = [(dead('dead_skeleton_0', 2), 0.075, 104, 30)] + [(hers(d, k, 2), q, 104, 34) for k, q in (('a', 0.25), ('b', 0.43), ('c', 0.61))] + [(hero('necromancer_anew', 'frontL', 'stand'), 0.84, 108, 46)]
    pile([top] + [on_floor(q, top.width // 2, 128, 2, who) for q in (LIGHT, DARK)], out)


def abc_large(d, out):
    im = row([(hers(d, k, 2), 74, off) for k, off in (('a', 13), ('b', 13), ('c', 12))], 8, 108, 18)
    for i, k in enumerate('ABC'):
        words(im, i * 74 * 8 + 60, 24, k, 64, (236, 230, 216))
    pile([im], out)


def abc_sides(d, out):
    W = {2: (78, 13), 0: (62, -4), 3: (62, 4), 1: (74, -13)}
    rows = []
    for k, high in (('a', 104), ('b', 108), ('c', 112)):
        r = row([(hers(d, k, v), W[v][0], W[v][1]) for v in W], 5, high, 22)
        words(r, 40, r.height // 2 - 24, k.upper(), 46, (236, 230, 216))
        rows.append(r)
    names, wide = ['dead_skeleton_0', 'dead_archer_0', 'a', 'b', 'c', 'dead_marksman_0', 'dead_champion_0', 'dead_boneward_0'], {'dead_skeleton_0': 56, 'dead_archer_0': 40, 'dead_marksman_0': 52, 'dead_champion_0': 44, 'dead_boneward_0': 68}
    for v in (2, 0):
        rows.append(row([(black(dead(n, v) if n.startswith('dead') else hers(d, n, v)), wide.get(n, 66), 2 if n == 'dead_skeleton_0' else 0 if n.startswith('dead') else (12 if v == 2 else 0)) for n in names], 3, 112, 22))
    pile(rows, out)


COURT = [('claws', 'the Claws', 78), ('blade', 'the Blade', 84), (None, 'the Necromancer', 108), ('spear', 'the Spear', 70), ('guard', 'the Guard', 66), ('giant', 'the Giant', 106)]


def whom(d, k, side):
    return hero('necromancer_anew', AS_HERO[side], 'stand') if k is None else hers(d, k, side)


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


def five(d, out):
    """all five beside her: from the front left, the front right and behind"""
    pile([row([(whom(d, k, side), w, -14 if k is None and side == 0 else 0) for k, _, w in COURT], 4, high, foot, [n for _, n, _ in COURT] if side == 1 else None, pad) for side, high, foot, pad in ((2, 126, 20, 3), (0, 128, 22, -4), (1, 142, 18, 0))], out)


def pairs(d, out):
    """each of hers beside the one of the game's own he will be held against"""
    P = [('dead_skeleton_2', 'claws', 66, 80), ('dead_skeleton_0', 'blade', 62, 84), ('dead_marksman_0', 'spear', 66, 68), ('dead_champion_0', 'guard', 66, 64), ('dead_golem_0', 'giant', 88, 104)]
    names = [n for a, b, _, _ in P for n in ('the game\'s ' + a.split('_')[1], dict((k, t) for k, t, _ in COURT)[b])]
    rows = []
    for side, high, foot, pad in ((2, 128, 24, 3), (0, 126, 22, -4)):
        rows.append(row([q for a, b, u, v in P for q in ((dead(a, side), u), (hers(d, b, side), v))], 3, high, foot, names if side == 0 else None, pad))
    pile(rows, out)


def ground(d, out):
    """all of them at the game's true size (a dot two dots, as on a phone 2532 wide) on the Gate Ward's court; under it their black shapes"""
    z, w = 2, 560
    fl = floor(w, 210, z, 3740, 2370)
    for p, x, y, sw in sorted([(whom(d, 'giant', 2), 432, 116, 74), (whom(d, 'guard', 2), 350, 112, 36), (whom(d, None, 2), 262, 112, 52), (whom(d, 'spear', 2), 306, 150, 34), (whom(d, 'blade', 2), 206, 146, 40), (whom(d, 'claws', 2), 252, 182, 44),
                                (dead('dead_golem_0', 0), 52, 112, 60), (dead('dead_champion_0', 0), 110, 116, 32), (dead('dead_skeleton_0', 0), 92, 158, 28), (dead('dead_marksman_0', 0), 140, 156, 32)], key=lambda q: q[2]):
        shade(fl, x * z, y * z, sw, z)
        put(fl, p, x * z, y * z, z)
    sh = row([(black(whom(d, k, 2)), w2) for k, _, w2 in COURT if k], 2, 118, 20, [n for k, n, _ in COURT if k], 3)
    pile([fl, sh], out)


def eight(d, out):
    """each of them turned once round, as the game shows her dead: from the front, and so on to his left hand's side"""
    pile([row([(hers(d, k, v), w) for v in (4, 0, 7, 1, 6, 3, 5, 2)], 2, high, foot, None, 0) for k, w, high, foot in (('claws', 72, 86, 18), ('blade', 86, 102, 24), ('spear', 76, 116, 18), ('guard', 60, 142, 16), ('giant', 108, 130, 18))], out)


if __name__ == '__main__':
    {'one': one, 'sides': sides, 'abc': abc, 'abc_large': abc_large, 'abc_sides': abc_sides, 'five': five, 'pairs': pairs, 'ground': ground, 'eight': eight}[sys.argv[1]](sys.argv[2], sys.argv[3])
