"""What stands behind each of the six icons and what flies over it, dot by dot: over.py <which> <icon.raw> <out 1024.png>   (128 x 128 dots, each 8 x 8 of the 1024's)
Flat tones in hard steps, their borders torn a little; nothing by chance: the same every time."""
import sys, os
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'title_anew'))
from raw import take
from PIL import Image
N = 128; Y, X = np.mgrid[0:N, 0:N].astype(float) + .5
rgb = lambda h: np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], float)
def noise(s, seed):
    g = np.random.default_rng(seed).random((N // s + 3, N // s + 3)); y, x = Y / s, X / s; i, j = y.astype(int), x.astype(int); fy, fx = y - i, x - j; fy = fy * fy * (3 - 2 * fy); fx = fx * fx * (3 - 2 * fx)
    return (g[i, j] * (1 - fx) + g[i, j + 1] * fx) * (1 - fy) + (g[i + 1, j] * (1 - fx) + g[i + 1, j + 1] * fx) * fy
class Icon:
    def __init__(s, raw): r = take(raw); s.fig = r['rgba'][..., :3].astype(float); s.on = r['rgba'][..., 3] > 0; s.who = r['who']; s.im = np.zeros((N, N, 3)); s.top = np.zeros((N, N), bool)
    def ground(s, c): s.im[:] = rgb(c)
    def glow(s, cx, cy, rx, ry, tones, torn=.16, seed=1, where=None):
        """Light round a place, in whole steps from the rim in: the first of `tones` is the outermost."""
        d = np.hypot((X - cx) / rx, (Y - cy) / ry) + torn * (noise(13, seed) - .5) * 2 + torn * .4 * (noise(5, seed + 1) - .5) * 2
        for k, c in enumerate(tones): m = d < 1 - k / len(tones); m = m if where is None else m & where; s.im[m] = rgb(c)
    def figure(s): s.im[s.on] = s.fig[s.on]
    def rim(s, c, k=1., who=None, only=None, dirs=((0, 1), (0, -1), (1, 0), (-1, 0))):
        """One dot of light outside the figure, before what stands behind it."""
        w = s.on if who is None else s.who == who; n = np.zeros_like(w)
        q = np.pad(w, 1)
        for a, b in dirs: n |= np.roll(q, (a, b), (0, 1))[1:-1, 1:-1]
        n &= ~w; m = n if only is None else n & only; s.im[m] = s.im[m] * (1 - k) + rgb(c) * k
    def dot(s, x, y, c, w=1, h=1):
        x, y = int(round(x)), int(round(y)); s.im[max(0, y):max(0, y + h), max(0, x):max(0, x + w)] = rgb(c)
    def spark(s, x, y, ang, l, tones, thick=1):
        """A spark on its way: white hot before, dying behind."""
        a = np.radians(ang); n = max(2, int(l * 1.4))
        for i in range(n):
            t = i / (n - 1); px, py = x - np.cos(a) * l * t, y + np.sin(a) * l * t - .012 * (l * t) ** 2 * np.cos(a) * np.sign(np.cos(a)); s.dot(px, py, tones[min(len(tones) - 1, int(t * len(tones)))], thick if t < .55 else 1, thick if t < .55 else 1)
    def out(s, f): Image.fromarray(np.clip(s.im + .5, 0, 255).astype(np.uint8)).resize((1024, 1024), Image.NEAREST).quantize(256, dither=Image.Dither.NONE).convert("RGB").save(f, optimize=True)
HOT = ['fffbe4', 'ffe88c', 'ffc04c', 'fb7a1c', 'b83418']; CY = ['ffffff', 'c8fcfa', '5ce8ee', '1cacc0', '0f5a80']
def w(I):
    I.ground('0b0a20'); I.glow(64, 52, 78, 66, ['0f1434', '12204c', '153064', '19457c'], .12, 3); I.glow(64, 132, 74, 46, ['24102c', '43162c', '6e2228', 'a03a22'], .16, 7); I.figure()
    for x, y, a, l in ((24, 92, 110, 9), (62, 88, 80, 8), (107, 84, 66, 10), (70, 66, 95, 4), (17, 70, 100, 5), (113, 62, 80, 4), (59, 104, 92, 6), (98, 118, 60, 5), (30, 118, 120, 5)): I.spark(x, y, a, l, HOT[1:])
def hammer(I):
    I.ground('0c0b22'); I.glow(64, 66, 82, 78, ['11173e', '132656', '174272', '1b6290', '1f7ea6'], .11, 5); I.figure()
    # (the blow: light bursts out flat between the iron and the stone)
    cx, cy = 65, 89
    for ang, l, b in ((187, 50, 5), (168, 30, 6), (205, 21, 4), (-3, 57, 5), (14, 33, 6), (-17, 24, 4)):
        a = np.radians(ang); u, v = (X - cx) * np.cos(a) - (Y - cy) * np.sin(a), (X - cx) * np.sin(a) + (Y - cy) * np.cos(a)
        for k, c in ((1., '1c9cb8'), (.80, '6ce8ec'), (.55, 'f4fffe')): m = (u > 0) & (u < l * k) & (np.abs(v) < b * k * np.clip(1 - u / (l * k), 0, 1) ** .8); I.im[m] = rgb(c)
    d = np.hypot((X - cx) / 1.9, Y - cy)
    for r, c in ((8.5, '6ce8ec'), (6.5, 'c8fcfa'), (4.6, 'ffffff')): I.im[d + 2.2 * (noise(4, 9) - .5) < r] = rgb(c)
    for x, y, a, l, t in ((7, 70, 155, 10, 2), (27, 50, 128, 10, 2), (13, 55, 146, 5, 1), (19, 82, 168, 6, 1), (36, 66, 120, 4, 1), (122, 62, 34, 12, 2), (104, 72, 20, 6, 1), (113, 47, 52, 6, 1), (117, 84, 2, 5, 1), (97, 58, 64, 5, 1)): I.spark(x, y, a, l, HOT, t)
def anvil(I):
    I.ground('110a20'); I.glow(66, 118, 104, 86, ['220e26', '3c1428', '6a222a', '9c361e', 'cc5a1c', 'f08a2c'], .07, 11); I.glow(69, 34, 46, 36, ['141a40', '173864', '1b6084'], .08, 15); I.figure()
    for x, y, a, l in ((12, 46, 100, 5), (20, 76, 78, 8), (118, 66, 95, 7), (8, 64, 90, 4), (122, 90, 100, 5), (24, 98, 84, 4), (108, 92, 80, 4)): I.spark(x, y, a, l, HOT[1:])
def helm(I):
    I.ground('0c0c24'); I.glow(70, 50, 84, 72, ['0f1634', '112448', '13365e', '164c74'], .13, 21); I.figure(); I.rim('3cdce8')
def hood(I):
    I.ground('0e1030'); I.glow(66, 54, 84, 76, ['121c46', '15305e', '194a78', '1d6a90'], .13, 31); I.figure(); I.rim('3cdce8', 1.)
    for x, y, z in ((34, 14, 2), (101, 20, 2), (112, 44, 1), (20, 40, 1), (16, 68, 2), (114, 72, 2), (28, 22, 1), (92, 8, 1), (106, 88, 1)): I.dot(x, y, '8af4f4', z, z); I.dot(x, y + z + 1, '1c9cb8', z, 1)
def wheel(I):
    I.ground('0c0b22'); I.glow(64, 58, 90, 84, ['12102e', '1a1c38', '26323c', '3a4c3e'], .10, 41)
    d = np.hypot(X - 64, Y - 58.5); disc = d < 38.5
    I.glow(50, 78, 66, 62, ['b4a84a', 'd8c456', 'ecd868', 'f8e88c', 'fcf4bc', 'fffce4'], .10, 43, disc)
    # (the land beyond: a mountain's shoulders in the haze)
    for base, c, sd in ((70, 'b4a850', 3), (80, '7e8844', 8)):
        h = base - 20 * np.interp(X[0], [22, 36, 48, 58, 74, 88, 104], [.1, .75, .35, .5, .2, .95, .2] if sd == 3 else [.7, .2, .5, .1, .4, .2, .8]) + 4 * (noise(4, sd)[0] - .5); I.im[disc & (Y > h[None, :])] = rgb(c)
    I.figure(); I.rim('3cdce8', .9, who=1)
    for x, y, a, l in ((22, 104, 60, 4), (104, 98, 120, 4), (96, 108, 100, 3), (34, 96, 80, 3)): I.spark(x, y, a, l, ['fff8cc', 'f4e070', 'b0a43e'])
if __name__ == '__main__':
    k, raw, out = int(sys.argv[1]), sys.argv[2], sys.argv[3]; I = Icon(raw); [w, hammer, anvil, helm, hood, wheel][k - 1](I); I.out(out)
