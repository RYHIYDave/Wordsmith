# HER DEAD COURT BESIDE THE GAME'S OWN SKELETONS: the pages one looks at. The enemy's and herself are read out of the game's own files, hers out of tools/necro_dead_court_look.ts.
#   python3 tools/necro_dead_court_page.py one <dir of hers> <out.png>        THE BLADE between the skeleton and the champion, four times; below, all at the game's true size on a floor of the game
#   python3 tools/necro_dead_court_page.py five <dir of hers> <out.png>       all five beside her from the front left, the front right and behind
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


def floor(w, h, z, mx=3778, my=2380):
    """a patch of a floor of the game: the court of the Gate Ward, floor 11 (the measure for places: docs/art/RULEBOOK.md), as it lies in the game, its middle at (mx, my)"""
    out, x0, y0 = Image.new('RGBA', (w, h), (10, 8, 22, 255)), mx - w // 2, my - h // 2
    for i in range(x0 // 512, (x0 + w) // 512 + 1):
        for j in range(y0 // 512, (y0 + h) // 512 + 1):
            f = f'{ROOT}/looks/floor11_g_{i - 5}_{j}.png'
            if os.path.exists(f):
                t = Image.open(f).convert('RGBA')
                out.paste(t, (i * 512 - x0, j * 512 - y0), t)
    return out.resize((w * z, h * z), Image.NEAREST)


def words(im, x, y, t, size=22, c=(214, 208, 196)):
    ImageDraw.Draw(im).text((x, y), t, font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', size), fill=c, anchor='ma')


def one(d, out):
    Z, H = 4, 98
    W = [70, 88, 70]
    top = Image.new('RGBA', (sum(W) * Z, H * Z + 34), SLATE + (255,))
    x = 0
    for w, p, t in zip(W, [dead('dead_skeleton_0', 2), hers(d, 'blade', 2), dead('dead_champion_0', 2)], ['the game\'s skeleton', 'HERS: the Blade', 'the game\'s champion']):
        put(top, p, (x + w // 2 + 2) * Z, (H - 14) * Z, Z)
        words(top, (x + w // 2) * Z, H * Z + 2, t, 18)
        x += w
    fw, z = top.width // 2, 2
    fl = floor(fw, 150, z)
    for p, fx, fy, sw in [(dead('dead_marksman_0', 2), 0.12, 96, 34), (dead('dead_skeleton_0', 2), 0.29, 122, 30), (hers(d, 'blade', 2), 0.485, 116, 40), (hero('necromancer_anew', 'frontL', 'stand'), 0.68, 104, 46), (dead('dead_champion_0', 2), 0.88, 118, 34)]:
        X, Y = int(fw * fx) * z, fy * z
        shade(fl, X, Y, sw, z)
        put(fl, p, X, Y, z)
    im = Image.new('RGBA', (top.width, top.height + fl.height), SLATE + (255,))
    im.paste(top, (0, 0))
    im.paste(fl, (0, top.height))
    im.convert('RGB').save(out, quality=95, subsampling=0)
    print(out, im.size)


if __name__ == '__main__':
    {'one': one}[sys.argv[1]](sys.argv[2], sys.argv[3])
