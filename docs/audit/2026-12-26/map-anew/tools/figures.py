"""The three pieces on every map: he himself, the boss, what was left behind. The first two are the game's own standing pictures, made small by rule."""
import json
import numpy as np
from PIL import Image
import level as L

hexs = lambda s: np.array([[int(c[i:i + 2], 16) for i in (0, 2, 4)] for c in s.split()], float)


def fewer(rgb, a, k, least=.46):
    """A figure at one dot for k by k (k may be broken): each dot the colour most of its block is of; an empty block stays empty."""
    h, w = a.shape
    H, W = int(np.ceil(h / k)), int(np.ceil(w / k))
    o, q = np.zeros((H, W, 3)), np.zeros((H, W), bool)
    for j in range(H):
        for i in range(W):
            s = np.s_[int(j * k):max(int(j * k) + 1, int((j + 1) * k)), int(i * k):max(int(i * k) + 1, int((i + 1) * k))]
            m = a[s] > 0
            if m.mean() < least:
                continue
            p = rgb[s][m]
            c, n = np.unique(p, axis=0, return_counts=True)
            # (not the darkest where there is a colour: the seams of a large figure would eat a small one)
            n = n * np.where(c.sum(1) < 130, .45, 1)
            o[j, i], q[j, i] = c[n.argmax()], True
    return o, q


def hero(k=2):
    A = L.A + 'heroes/'
    d = json.load(open(A + 'warrior-moves.json'))
    key = [q for q in d['keys'] if q['place'] != 'town'][0]
    at = np.array(key['at']).reshape(-1, 4)
    i = [q[3] for q in at if q[0] == 0 and q[1] == 0 and q[2] == 0][0]
    s, x, y, w, h, p = d['frames'][i]
    f = np.array(Image.open(A + d['sheets'][s]).convert('RGBA').crop((x, y, x + w, y + h)))
    a = (f[:, :, 3] > 200) * 1
    return fewer(f[:, :, :3].astype(int), a, k)


def boss(k=3.4, side=2, ramp='150a22 2e1238 571d50 8f3568'):
    """His own shape and light, in the dark of a carved piece: three calm tones, his antlers and his eyes the only bright of him."""
    from scipy import ndimage as nd
    A = L.A + 'monsters/'
    d = json.load(open(A + 'chief_anew.json'))
    ink = np.array(Image.open(A + 'chief_anew_ink.png').convert('RGBA')).reshape(-1, 4)
    at = np.array(d['at']).reshape(-1, 4)
    i = [q[3] for q in at if q[0] == side and q[1] == 0 and q[2] == 0][0]
    s, x, y, w, h, p = d['frames'][i]
    f = ink[np.array(Image.open(A + d['sheets'][s]))[y:y + h, x:x + w]].astype(float)
    m, c = f[:, :, 3] > 200, f[:, :, :3]
    # (what is thin and pale on top of him, his antlers, is kept whole however small he gets)
    horn = m & (c.min(2) > 120) & (c[:, :, 0] >= c[:, :, 2]) & (c[:, :, 0] - c[:, :, 2] < 78) & (np.mgrid[0:h, 0:w][0] < h * .42)
    horn = nd.binary_dilation(horn, iterations=1) & m
    eye = m & (c[:, :, 0] > 225) & (c[:, :, 1] > 150) & (c[:, :, 2] < 90) & (np.abs(np.mgrid[0:h, 0:w][0] - h * .47) < h * .07) & (np.abs(np.mgrid[0:h, 0:w][1] - w * .52) < w * .17)
    H, W = int(h / k), int(w / k)
    box = lambda g: np.array([[g[int(j * k):int((j + 1) * k), int(i * k):int((i + 1) * k)].mean() for i in range(W)] for j in range(H)])
    q = box(m * 1.) > .42
    v = box(nd.gaussian_filter(np.where(m, c @ np.array([.3, .59, .11]), 0), 2.2)) / np.maximum(box(nd.gaussian_filter(m * 1., 2.2)), .2)
    t = np.digitize(v, np.quantile(v[q], [.42, .80]))
    for _ in range(2):
        n = np.stack([nd.uniform_filter((t == a) * 1., 3) + .13 * (t == a) for a in range(3)])
        t = n.argmax(0)
    a = box(horn * 1.) > .30
    a = nd.label(a)[0]
    if a.max():
        z = np.bincount(a.ravel())[1:]
        a = np.isin(a, 1 + np.nonzero(z >= 5)[0])
    R = hexs(ramp)
    o = R[np.clip(t, 0, 2)]
    o[a > 0] = R[3]
    q |= a > 0
    e = box(eye * 1.) > .22
    o[e & q] = (255, 214, 120)
    return o, q


CHEST = [
    '...xxxxxxxxxxxx...',
    '..xLLbLLLLLLbGGx..',
    '.xLLLbLLLLLGbGGGx.',
    '.xLLGbLLGGGGbGGOx.',
    '.xGGGbGGGGGGbGOOx.',
    'xDDDDbDWWWWDbDDDDx',
    'xGGGGbGWDDWGbOOOOx',
    'xGLGGbGWDDWGbOOOOx',
    'xGLGGbGGWWGGbOOODx',
    'xGGGGbGGGGGObOOODx',
    'xGGGObOOOOOObODDDx',
    '.xxxxxxxxxxxxxxxx.']
GOLD = {'b': (120, 62, 30), 'x': (58, 28, 24), 'G': (242, 178, 52), 'L': (255, 224, 112), 'W': (255, 250, 214), 'D': (150, 82, 30), 'O': (198, 120, 38)}


def chest():
    o = np.zeros((len(CHEST), 18, 3))
    q = np.zeros((len(CHEST), 18), bool)
    for j, r in enumerate(CHEST):
        for i, c in enumerate(r):
            if c != '.':
                o[j, i], q[j, i] = GOLD[c], True
    return o, q


def put(pic, fig, x, y, edge=None, foot=0.5):
    """A figure set down, its feet's middle at (x, y); `edge`: one dot of light round it."""
    c, m = fig
    h, w = m.shape
    X, Y = int(round(x - w * foot)), int(round(y - h + 1))
    H, W = pic.shape[:2]
    if edge is not None:
        g = np.pad(m, 1)
        e = (np.roll(g, 1, 0) | np.roll(g, -1, 0) | np.roll(g, 1, 1) | np.roll(g, -1, 1)) & ~g
        for j, i in zip(*np.nonzero(e)):
            a, b = Y + j - 1, X + i - 1
            if 0 <= a < H and 0 <= b < W:
                pic[a, b] = edge
    for j, i in zip(*np.nonzero(m)):
        a, b = Y + j, X + i
        if 0 <= a < H and 0 <= b < W:
            pic[a, b] = c[j, i]


def pool(pic, x, y, r, col, steps=((1.0, .16), (.66, .22), (.34, .34)), keep=None):
    """Light on what lies there, in a few clear steps with a torn edge: it lights the stuff, it does not cover it."""
    H, W = pic.shape[:2]
    Y, X = np.mgrid[0:H, 0:W]
    d = np.hypot((X - x) / r, (Y - y) / (r * .5))
    d = d + .10 * np.sin(np.arctan2((Y - y) * 2, X - x) * 5 + r) + .05 * np.sin(np.arctan2((Y - y) * 2, X - x) * 11)
    for q, a in steps:
        m = d < q
        if keep is not None:
            m &= keep
        pic[m] = pic[m] * (1 - a) + np.array(col) * a * (.45 + .9 * (pic[m] @ np.array([.3, .59, .11]))[:, None] / 255 + .25)
    np.clip(pic, 0, 255, out=pic)
