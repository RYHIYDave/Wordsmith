#!/usr/bin/env python3
"""THE NECROMANCER PAINTED LIKE THE REST: her stills laid out, everything read back from what is baked for the game (godot/assets/heroes/necromancer_raven*, the others' own files)
and from pictures out of the running game (tools/raven_stills.sh).
  python3 tools/heroes6_raven_page.py <out dir> sides|row|shapes|face|dead            from the baked files
  python3 tools/heroes6_raven_page.py <out dir> game <name> <dir of a floor's pictures> <picture:what is said of it@where its middle is>...
  python3 tools/heroes6_raven_page.py <out dir> crowd <name> <picture file:what is said of it>...
  python3 tools/heroes6_raven_page.py <out dir> whole <name> <picture file@where its middle is> <picture file@...>       one page to look at on a phone: her in the row, from four sides, her dead, two
                                                                                                              pictures out of the game
The heroes' sheets may be one byte a dot, a place in the list of colours of the same file (`inks`; hers for none to five of her dead `inks_by_dead`)."""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
H = os.path.join(HERE, 'godot/assets/heroes/')
SIDES = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side']


def ramp(L): return np.array([[int(c.lstrip('#')[k:k + 2] or '0', 16) if len(c.lstrip('#')) > k else 255 for k in (0, 2, 4, 6)] for c in L], np.uint8)


class Baked:
    def __init__(s, path):
        s.dir, s.img = os.path.dirname(path), {}
        s.j = j = json.load(open(path))
        s.inks = ramp(j['inks']) if isinstance(j.get('inks'), list) and j['inks'] and isinstance(j['inks'][0], str) else None
        p = path[:-5] + '-inks.png'
        if s.inks is None and os.path.exists(p): s.inks = np.array(Image.open(p).convert('RGBA')).reshape(-1, 4)
        s.by_dead = [ramp(L) for L in j.get('inks_by_dead', [])]
        key = ([k for k in j['keys'] if k['place'] == 'dungeon' and not k.get('vet')] or j['keys'])[0]; ki = j['keys'].index(key); s.at = {}
        a = key.get('at') or []
        for i in range(0, len(a), 4): s.at[(a[i], a[i + 1], a[i + 2])] = (None, a[i + 3])
        for p in j.get('packs', []):
            a = p['at']
            for i in range(0, len(a), 5):
                if a[i] == ki: s.at[(a[i + 1], a[i + 2], a[i + 3])] = (p, a[i + 4])

    def frame(s, side, l, i=0, dead=None):
        L = s.j.get('lists')
        if isinstance(l, str): l = L[l]['at'] if isinstance(L, dict) else [x['name'] if isinstance(x, dict) else x for x in L].index(l)
        p, k = s.at[(SIDES.index(side), l, i)]
        if p is None: sh, x, y, w, h, part = s.j['frames'][k]; name = s.j['sheets'][sh]
        else: x, y, w, h, part = p['frames'][k]; name = p['sheet']
        if name not in s.img:
            im = Image.open(os.path.join(s.dir, name))
            s.img[name] = np.array(im if im.mode == 'L' and s.inks is not None else im.convert('RGBA'))
        q = s.img[name][y:y + h, x:x + w]
        if q.ndim == 2: q = (s.by_dead[dead] if dead is not None else s.inks)[q]
        P = s.j['parts'][part]; d = P.get('density', 2)
        return q.copy(), round(P['ax'] * d), round(P['ay'] * d)


def paste(can, a, x, y):
    h, w = a.shape[:2]; x0, y0, x1, y1 = max(0, x), max(0, y), min(can.shape[1], x + w), min(can.shape[0], y + h)
    if x1 <= x0 or y1 <= y0: return
    s = a[y0 - y:y1 - y, x0 - x:x1 - x].astype(float); al = s[..., 3:4] / 255; c = can[y0:y1, x0:x1]; c[:] = c * (1 - al) + s[..., :3] * al


def ground(w, h, bg): c = np.zeros((h, w, 3), float); c[:] = bg; return c
def big(can, k): return Image.fromarray(can.round().astype(np.uint8)).resize((can.shape[1] * k, can.shape[0] * k), 0)
def font(n): return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', n)
def stacked(ims, bg=(28, 26, 36), gap=0):
    w = max(i.width for i in ims); o = Image.new('RGB', (w, sum(i.height for i in ims) + gap * (len(ims) - 1)), bg); y = 0
    for i in ims: o.paste(i, ((w - i.width) // 2, y)); y += i.height + gap
    return o
def saved(im, out, name): p = os.path.join(out, name); im.save(p, quality=92, subsampling=0) if name.endswith('.jpg') else im.save(p, optimize=True); print(p, im.size, f'{os.path.getsize(p) / 1024:.0f} KB')


MID, DARK, PALE = (112, 104, 110), (44, 42, 58), (186, 178, 168)
def raven(n='anew'): return Baked(H + f'necromancer_raven_{n}.json')
def others():
    o = [(n, Baked(H + f), l) for n, f, l in [('Cannoneer', 'cannoneer_anew.json', 'stand'), ('Assassin', 'assassin_anew.json', 'stand'), ('Gladiator', 'gladiator_anew.json', 'stand'), ('NECROMANCER', 'necromancer_raven_anew.json', 'stand'),
                                              ('Cleric', 'cleric_anew.json', 'stand'), ('Gunslinger', 'spellslinger_anew.json', 'stand'), ('Warrior', 'warrior-anew.json', 0)]]
    return o + [('Mage', Baked(os.path.join(HERE, 'godot/assets/heroes_anew/mage.json')), 0)]


def sides(out):
    b = raven(); W, HH, K = 100, 118, 5; can = ground(W * 4, HH * 2, MID)
    for i, (s, dx) in enumerate([('toward', 0), ('frontL', 6), ('sideL', 12), ('backL', 10), ('away', 0), ('back', -10), ('side', -12), ('front', -6)]):
        a, ax, ay = b.frame(s, 'stand', 0, 3); paste(can, a, i % 4 * W + W // 2 + dx - ax, i // 4 * HH + HH - 14 - ay)
    saved(big(can, K), out, 'a_from_eight_sides.png')


def shape(a):
    """Which dots are the figure's own: not the thin edge of light the game lays round every friend (its colour, and it touches the ground behind)."""
    on = a[..., 3] > 0; r, g, b = (a[..., i].astype(int) for i in range(3)); q = np.pad(on, 1); by = ~(q[:-2, 1:-1] & q[2:, 1:-1] & q[1:-1, :-2] & q[1:-1, 2:])
    return on & ~(by & (g - r > 40) & (b - r > 60) & (abs(b - g) < 60))


def row(out, flat=False):
    O = others(); W, HH, K = 92, 116, 3; ims = []
    for s, bg in ([('front', PALE), ('sideL', PALE), ('back', PALE)] if flat else [('front', MID), ('frontL', DARK), ('back', PALE)]):
        can = ground(W * len(O), HH, bg)
        for i, (n, b, l) in enumerate(O):
            a, ax, ay = b.frame(s, l, 0, 2 if n[0] == 'N' and n[1] == 'E' else None)
            if flat: m = shape(a); a[m] = (30, 26, 42, 255); a[~m] = 0
            paste(can, a, i * W + W // 2 - ax, HH - 14 - ay)
        ims.append(big(can, K))
        if not flat and s == 'front': small = big(can, 1)
    head = Image.new('RGB', (ims[0].width, 46), (28, 26, 36)); d = ImageDraw.Draw(head)
    for i, (n, _, _) in enumerate(O): d.text((i * W * K + W * K // 2, 23), n, font=font(24), fill=(240, 230, 210), anchor='mm')
    if not flat:
        foot = Image.new('RGB', (ims[0].width, small.height), MID); foot.paste(small, ((foot.width - small.width) // 2, 0)); ims.append(foot)
    saved(stacked([head] + ims), out, 'f_as_dark_shapes.png' if flat else 'b_in_a_row.png')


def face(out):
    b = raven(); W, HH, K = 54, 58, 8; can = ground(W * 4, HH, MID)
    for i, (s, x, y) in enumerate([('front', -4, 0), ('toward', 4, 0), ('frontL', 4, 0), ('sideL', 4, 0)]):
        a, ax, ay = b.frame(s, 'stand', 0, 2); cell = ground(W, HH, MID if i % 2 else (100, 92, 100)); paste(cell, a, W // 2 + x - ax, HH - 9 + 45 + y - ay); can[:, i * W:(i + 1) * W] = cell
    saved(big(can, K), out, 'e_her_face.png')


NAMES = [('guard', 'The guard'), ('lady', 'The lady-in-waiting'), ('cook', 'The cook'), ('jester', 'The jester'), ('digger', 'The gravedigger'), ('champion', 'Her old champion')]
def dead(out):
    W, HH, K = 104, 84, 5; can = ground(W * 3, HH * 2, MID)
    for i, (w, _) in enumerate(NAMES):
        big_ = w == 'champion'; a, ax, ay = raven(w).frame('front' if big_ else 'frontL', 'giant_stand' if big_ else 'dead_stand', 0); paste(can, a, i % 3 * W + W // 2 + (-8 if big_ else 4) - ax, i // 3 * HH + HH - (18 if big_ else 15) - ay)
    top = big(can, K); d = ImageDraw.Draw(top)
    for i, (_, n) in enumerate(NAMES): d.text((i % 3 * W * K + W * K // 2, i // 3 * HH * K + HH * K - 22), n, font=font(28), fill=(250, 240, 220), anchor='mm', stroke_width=3, stroke_fill=(30, 26, 40))
    w3, rows = W * 3 * K // 3, []
    for bg, him, L in [(DARK, ('back', 'stand', 0), [('back', None, 0)] * 6), (PALE, ('front', 'tap1', 8), [('front', 'dead_strike', 8)] * 5 + [('frontL', 'giant_strike', 8)]),
                       (MID, ('toward', 'run', 4), [('toward', 'dead_run', 3), ('toward', 'dead_run', 8), ('toward', 'dead_run', 0), ('toward', 'dead_run', 11), ('toward', 'dead_run', 5), ('toward', 'giant_run', 6)])]:
        can = ground(w3, 100, bg); a, ax, ay = raven().frame(*him, 5); paste(can, a, 48 - ax, 86 - ay); x = 118
        for (w, _), (s, l, i) in zip(NAMES, L):
            big_ = w == 'champion'; a, ax, ay = raven(w).frame(s, l or ('giant_stand' if big_ else 'dead_stand'), i); paste(can, a, x + (34 if big_ else 0) - ax, 86 - ay); x += 61
        rows.append(big(can, 3))
    saved(stacked([top] + rows), out, 'd_her_dead.png')


def game(out, name, src, *what):
    """The first picture whole, as the phone shows it; the others cut out round her, twice enlarged, two beside each other."""
    pics = [w.split(':', 1) for w in what]; whole = Image.open(os.path.join(src, pics[0][0] + '.png')).convert('RGB'); W, HH = whole.width // 2, 350; ims = []
    def said(im, t): d = ImageDraw.Draw(im); d.text((12, im.height - 14), t, font=font(20), fill=(255, 244, 214), anchor='ls', stroke_width=3, stroke_fill=(16, 12, 24)); return im
    ims.append(said(whole.copy(), pics[0][1])); cells = []
    for f, t in pics[1:]:
        t, *at = t.split('@'); cx, cy = map(int, at[0].split(',')) if at else (633, 285); im = Image.open(os.path.join(src, f + '.png')).convert('RGB'); w, h = W // 2, HH // 2
        cells.append(said(im.crop((cx - w // 2, cy - h // 2, cx - w // 2 + w, cy - h // 2 + h)).resize((w * 2, h * 2), 0), t))
    for i in range(0, len(cells), 2):
        r = Image.new('RGB', (whole.width, HH), (28, 26, 36))
        for k, c in enumerate(cells[i:i + 2]): r.paste(c, (k * (W + 0), 0))
        ims.append(r)
    saved(stacked(ims, gap=0), out, name)


def crowd(out, name, *what):
    """Pictures whole, as the phone shows them, and the middle of the first under it, three times enlarged: <file:what is said of it>..."""
    ims = []
    for i, w in enumerate(what):
        f, t = w.split(':', 1); im = Image.open(f).convert('RGB'); whole = im.copy(); d = ImageDraw.Draw(whole); d.text((12, im.height - 14), t, font=font(20), fill=(255, 244, 214), anchor='ls', stroke_width=3, stroke_fill=(16, 12, 24)); ims.append(whole)
        if i == 0: w3, h3 = im.width // 3, 230; ims.append(im.crop((640 - w3 // 2, 168, 640 - w3 // 2 + w3, 168 + h3)).resize((w3 * 3, h3 * 3), 0))
    saved(stacked(ims), out, name)


def whole(out, name, walks, lifts):
    """One page, 2400 wide, few words, large: in the row with the seven others; from four sides; her five and the champion; two pictures out of the running game, three times enlarged."""
    INK, WARM = (28, 26, 36), (250, 238, 214)
    def told(t, h=104): im = Image.new('RGB', (2400, h), INK); ImageDraw.Draw(im).text((1200, h // 2 + 2), t, font=font(68), fill=WARM, anchor='mm'); return im
    O = others(); W, HH = 100, 116; can = ground(W * 8, HH, MID)
    for i, (n, b, l) in enumerate(O): a, ax, ay = b.frame('front', l, 0, 5 if n == 'NECROMANCER' else None); paste(can, a, i * W + W // 2 - (6 if n == 'NECROMANCER' else 0) - ax, HH - 13 - ay)
    ims = [told('The Necromancer', 130), big(can, 3), told('From four sides')]; can = ground(400, 116, MID); b = raven()
    for i, (s, dx) in enumerate([('toward', 4), ('sideL', 14), ('away', -4), ('front', -8)]): a, ax, ay = b.frame(s, 'stand', 0, 5); paste(can, a, i * 100 + 50 + dx - ax, 104 - ay)
    ims += [big(can, 6), told('Her dead')]; best = {'guard': 'frontL', 'lady': 'front', 'cook': 'front', 'jester': 'toward', 'digger': 'toward', 'champion': 'front'}
    for r in range(2):
        can = ground(400, 88, MID); foot = Image.new('RGB', (2400, 84), MID); d = ImageDraw.Draw(foot)
        for i, (w, n) in enumerate(NAMES[r * 3:r * 3 + 3]): c = w == 'champion'; a, ax, ay = raven(w).frame(best[w], 'giant_stand' if c else 'dead_stand', 0); paste(can, a, 66 + i * 134 - (8 if c else 0) - ax, 76 - (4 if c else 0) - ay); d.text((400 + i * 800, 34), n, font=font(60), fill=WARM, anchor='mm', stroke_width=5, stroke_fill=(30, 26, 40))
        ims += [big(can, 6), foot]
    ims += [told('In the game')]; two = Image.new('RGB', (2400, 768), INK)
    for i, w in enumerate((walks, lifts)): f, at = w.rsplit('@', 1); x, y = map(int, at.split(',')); two.paste(Image.open(f).convert('RGB').crop((x - 199, y - 128, x + 199, y + 128)).resize((1194, 768), 0), (i * 1206, 0))
    saved(stacked(ims + [two]), out, name)


if __name__ == '__main__':
    out, what, *more = sys.argv[1:]; os.makedirs(out, exist_ok=True)
    {'sides': sides, 'row': row, 'shapes': lambda o: row(o, True), 'face': face, 'dead': dead, 'game': game, 'crowd': crowd, 'whole': whole}[what](out, *more)
