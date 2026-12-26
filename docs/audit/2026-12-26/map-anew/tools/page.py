"""THE PAGE: A, B and C, each in the corner of one real moment of the game and opened large over it.
     python3 page.py <a play picture> <the same without its small map> <out dir>"""
import sys
from multiprocessing import Pool
import numpy as np
from PIL import Image, ImageDraw, ImageFont
import level as L, a_world as A, b_stone as B, c_ring as C, figures as F, others as O

W, H = 1266, 584
FONT = '/usr/share/fonts/opentype/inter/InterDisplay-%s.otf'
NIGHT, CREAM, SOFT, HI = (17, 16, 44), (244, 238, 252), (176, 174, 226), (255, 206, 92)
f = lambda n, w='SemiBold': ImageFont.truetype(FONT % w, n)

TEXT = {
    'a': ('A', 'The Little World', 'The level itself, small, on a slab of stone. It grows as you walk. What you have not seen is bare stone.'),
    'b': ('B', 'Cut in Stone', 'A stone from the portal. Your way is cut into it as you walk, and the cut fills with light.'),
    'c': ('C', 'The Ring That Points', 'No map in the corner, only a ring. A stone lights up toward the boss, or toward a chest you left. The nearer it is, the larger the light.'),
}


def play(which, shot, bare):
    """The live picture, the new corner in place of the old, the pause button where it stands."""
    o = np.array(bare).astype(float)
    p = np.array(shot).astype(float)
    x = PAUSE[0]
    o[PAUSE[1]:PAUSE[3], x:PAUSE[2]] = p[PAUSE[1]:PAUSE[3], x:PAUSE[2]]
    right = x - 14
    if which == 'a':
        A.corner(o, right - 212, 12)
        box = (right - 226, 0, right + 14, 170)
    elif which == 'b':
        B.corner(o, right - 88, 12 + 86)
        box = (right - 200, 2, right + 24, 188)
    else:
        C.ring(o, right - 60, 12 + 60, lights=[(B.bearing(L.HERO, L.BOSS), .35, C.FIRE), (B.bearing(L.HERO, L.CHEST), 0., C.SUN)])
        box = (right - 150, 0, right + 30, 152)
    return np.clip(o, 0, 255).astype(np.uint8), box


PAUSE = (1156, 6, 1236, 90)


def opened(which, bare):
    """Opened: the game held under it, dark."""
    g = np.array(bare).astype(float)
    g = g * .20 + np.array([8, 8, 24]) * .55
    o = (A if which in 'ac' else B).large(W, H, 6, g)
    return np.clip(o, 0, 255).astype(np.uint8)


def job(q):
    if q[0] == 'other':
        return q[:2], O.piece(O.PIECES[q[1]])
    kind, which, shot, bare = q
    return (kind, which), (play if kind == 'play' else opened)(which, *((shot, bare) if kind == 'play' else (bare,)))


def wrap(d, s, font, wide):
    out, line = [], ''
    for w in s.split():
        if d.textlength((line + ' ' + w).strip(), font=font) > wide:
            out.append(line); line = w
        else:
            line = (line + ' ' + w).strip()
    return out + [line]


def section(which, play_, box, open_, strip=(), M=40):
    """One idea: its letter, its name, what it is, the corner twice as large; in play; opened."""
    letter, name, what = TEXT[which]
    head = 392
    P = Image.new('RGB', (W + 2 * M, head + 2 * H + 2 * 74 + 40), NIGHT)
    d = ImageDraw.Draw(P)
    crop = Image.fromarray(play_[box[1]:box[3], box[0]:box[2]])
    crop = crop.resize((crop.width * 2, crop.height * 2), 0)
    cx = W + M - crop.width
    P.paste(crop, (cx, head - 24 - crop.height if crop.height < head - 24 else 0))
    big = f(250, 'Black')
    l, t, r, b = d.textbbox((0, 0), letter, font=big)
    d.text((M - l, 40 - t), letter, font=big, fill=HI)
    x = M + (r - l) + 36
    wide = cx - 36 - x
    nf = f(58, 'ExtraBold')
    while d.textlength(name, font=nf) > wide:
        nf = f(nf.size - 1, 'ExtraBold')
    y = 34
    if which == 'a':
        d.text((x, y), 'OUR PICK', font=f(32, 'Bold'), fill=HI)
        y += 44
    d.text((x, y), name, font=nf, fill=CREAM)
    y += nf.size + 20
    for s in wrap(d, what, f(35, 'Medium'), wide):
        d.text((x, y), s, font=f(35, 'Medium'), fill=SOFT)
        y += 45
    y = head
    d.text((M, y), 'While you play', font=f(38, 'Bold'), fill=CREAM)
    P.paste(Image.fromarray(play_), (M, y + 58))
    y += 58 + H + 34
    d.text((M, y), {'a': 'When you tap it', 'b': 'When you tap it', 'c': 'When you tap it, the map of A opens'}[which], font=f(38, 'Bold'), fill=CREAM)
    P.paste(Image.fromarray(open_), (M, y + 58))
    y += 58 + H
    if which == 'a':
        y += 34
        Q = Image.new('RGB', (P.width, y + 58 + 330 + 46), NIGHT)
        Q.paste(P, (0, 0))
        ImageDraw.Draw(Q).text((M, y), 'Every level looks like itself: furnace, prison, canyon', font=f(38, 'Bold'), fill=CREAM)
        for i, q in enumerate(strip):
            Q.paste(Image.fromarray(q), (M + i * 428, y + 58))
        return Q
    return P.crop((0, 0, P.width, y + 46))


def key(M=40):
    """What stands for what, on all three."""
    P = Image.new('RGB', (W + 2 * M, 380), NIGHT)
    d = ImageDraw.Draw(P)
    d.text((M, 34), 'The map: which one?', font=f(84, 'ExtraBold'), fill=CREAM)
    a = np.array(P).astype(float)
    xs = [M + 46, M + 330, M + 700]
    for x, fig, edge, k in ((xs[0], F.hero(1.75), A.CYAN, 2), (xs[1], F.boss(3.3), A.PINK, 1), (xs[2], F.chest(), (255, 236, 160), 3)):
        z = np.zeros((120, 120, 3)) + NIGHT
        F.put(z, fig, 60, 100, edge)
        z = np.array(Image.fromarray(z.astype(np.uint8)).resize((120 * k, 120 * k), 0))
        ys, xx = np.nonzero((z != np.array(NIGHT)).any(2))
        z = z[ys.min():ys.max() + 1, xx.min():xx.max() + 1]
        a[270 - z.shape[0]:270, x - z.shape[1] // 2:x - z.shape[1] // 2 + z.shape[1]] = z
    P = Image.fromarray(a.astype(np.uint8))
    d = ImageDraw.Draw(P)
    for x, s in ((xs[0] + 62, 'You'), (xs[1] + 56, 'The boss'), (xs[2] + 48, 'A chest you left behind')):
        d.text((x, 206), s, font=f(38, 'SemiBold'), fill=CREAM)
    x = M
    for s, c in (('In the corner a ', SOFT), ('pink', (255, 92, 150)), (' stone points to the boss, a ', SOFT), ('gold', HI), (' one to the chest.', SOFT)):
        d.text((x, 308), s, font=f(38, 'SemiBold'), fill=c)
        x += d.textlength(s, font=f(38, 'SemiBold'))
    return P


if __name__ == '__main__':
    shot, bare = (Image.open(p).convert('RGB').crop((0, 0, W, H)) for p in sys.argv[1:3])
    out = sys.argv[3]
    with Pool(4) as pool:
        R = dict(pool.map(job, [(k, w, shot, bare) for k, w in (('open', 'a'), ('open', 'b'), ('play', 'a'), ('play', 'b'), ('play', 'c'))] + [('other', i) for i in range(3)], 1))
    R['open', 'c'] = R['open', 'a']
    parts = [key()]
    for w in 'abc':
        S = section(w, *R['play', w], R['open', w], [R['other', i] for i in range(3)])
        S.save(f'{out}/{w}.jpg', quality=93, subsampling=0)
        Image.fromarray(R['play', w][0]).save(f'{out}/{w}_play.png')
        Image.fromarray(R['open', w]).save(f'{out}/{w}_open.png')
        parts.append(S)
    P = Image.new('RGB', (parts[0].width, sum(p.height for p in parts)), NIGHT)
    y = 0
    for p in parts:
        P.paste(p, (0, y))
        y += p.height
    P.save(f'{out}/the_page.jpg', quality=93, subsampling=0)
    print(P.size)
