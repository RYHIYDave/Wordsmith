"""What is drawn by hand over the solid things: dots out of letters, lines, the friend's and the enemy's edge."""
import numpy as np
from raw import take, big
from PIL import Image
def rgb(h): h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))
SKIN = dict(zip('abcdefgh', map(rgb, ['ffe6bc', 'ffd0a0', 'f2b488', 'dc926c', 'c0705a', '96504e', '6c3446', '42203c'])))
HAIR = dict(zip('1234567', map(rgb, ['d8a874', 'b88456', '946044', '704438', '4e2c38', '361e34', '241428'])))
GOLD = dict(zip('opqstuv', map(rgb, ['54202e', '84382a', 'c0742a', 'f0a838', 'ffd060', 'fff0a4', 'fffdea'])))
BASE = {**SKIN, **HAIR, 'k': rgb('140c1e'), 'w': rgb('fff6e6'), 'n': rgb('1e1230')}
class Page:
    """The whole picture, 704 x 512; places are told in the phone's own dots (633 x 292), which begin at (35, 132)."""
    def __init__(s, raw, back=(10, 8, 24)):
        r = take(raw); s.r = r; a = r['rgba']; s.im = np.zeros((*a.shape[:2], 3), np.float32); s.im[:] = back; m = a[..., 3] > 0; s.im[m] = a[..., :3][m]; s.ox, s.oy = 35 - r['x0'], 132 - r['y0']
    def at(s, x, y): return int(x) + s.ox, int(y) + s.oy
    def dot(s, x, y, c, k=1.0):
        X, Y = s.at(x, y)
        if 0 <= X < s.im.shape[1] and 0 <= Y < s.im.shape[0]: s.im[Y, X] = s.im[Y, X] * (1 - k) + np.array(c if not isinstance(c, str) else rgb(c), np.float32) * k
    def stamp(s, x, y, rows, pal, k=1.0):
        for j, row in enumerate(rows):
            for i, ch in enumerate(row):
                if ch not in '. ': s.dot(x + i, y + j, pal[ch], k)
    def line(s, pts, c, k=1.0):
        for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
            n = max(abs(x1 - x0), abs(y1 - y0), 1)
            for i in range(int(n) + 1): s.dot(round(x0 + (x1 - x0) * i / n), round(y0 + (y1 - y0) * i / n), c, k)
    def rim(s, who, c, k, over=None):
        """One dot of light outside whoever it is, where nothing nearer stands."""
        w = s.r['who'] == who; z = s.r['z']; n = np.zeros_like(w); near = np.full(z.shape, 1e9, np.float32)
        for a, b in ((0, 1), (0, -1), (1, 0), (-1, 0)):
            q = np.roll(w, (a, b), (0, 1)); n |= q; near = np.where(q, np.minimum(near, np.roll(z, (a, b), (0, 1))), near)
        m = n & ~w & (z > near + .02); 
        if over is not None: m &= over
        s.im[m] = s.im[m] * (1 - k) + np.array(rgb(c), np.float32) * k
    def out(s): return Image.fromarray(np.clip(s.im + .5, 0, 255).astype(np.uint8))
def phone(im): return im.crop((35, 132, 35 + 633, 132 + 292))
