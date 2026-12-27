# WHAT THE PAINTERS OF THE ATTACKS SHARE (fire_paint.py, materials_paint.py): noise whose edges meet, shreds taken out, tones cut flat, and the pictures laid out in a sheet.
import json, os
import numpy as np
from PIL import Image

HERE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'godot', 'assets', 'attacks')
def noise(w, h, cx, cy, seed, octaves=2):
    """Soft noise 0..1, w x h dots, cx by cy cells, its edges meeting."""
    r = np.random.default_rng(seed); out = np.zeros((h, w)); amp = 1.0; tot = 0
    for o in range(octaves):
        a, b = cx * 2 ** o, cy * 2 ** o
        g = r.random((b, a))
        x = np.arange(w) / w * a; y = np.arange(h) / h * b
        x0 = np.floor(x).astype(int); y0 = np.floor(y).astype(int); fx = x - x0; fy = y - y0
        fx = fx * fx * (3 - 2 * fx); fy = (fy * fy * (3 - 2 * fy))[:, None]
        g00 = g[np.ix_(y0 % b, x0 % a)]; g01 = g[np.ix_(y0 % b, (x0 + 1) % a)]; g10 = g[np.ix_((y0 + 1) % b, x0 % a)]; g11 = g[np.ix_((y0 + 1) % b, (x0 + 1) % a)]
        out += amp * ((g00 * (1 - fx) + g01 * fx) * (1 - fy) + (g10 * (1 - fx) + g11 * fx) * fy); tot += amp; amp *= 0.5
    out /= tot; return np.clip((out - 0.5) * 1.7 + 0.5, 0, 1)
def scrolled(n, up, w, h):
    """The noise as it has risen `up` dots (its height is its period)."""
    return n[(np.arange(h) + int(round(up))) % n.shape[0]][:, :w]
def clean(p, least):
    """Shreds of a few dots go."""
    p = p.copy(); seen = np.zeros(p.shape, bool); H, W = p.shape
    for y in range(H):
        for x in range(W):
            if p[y, x] and not seen[y, x]:
                own = [(y, x)]; seen[y, x] = True
                for a, b in own:
                    for c, d in ((a + 1, b), (a - 1, b), (a, b + 1), (a, b - 1)):
                        if 0 <= c < H and 0 <= d < W and p[c, d] and not seen[c, d]: seen[c, d] = True; own.append((c, d))
                if len(own) < least:
                    for a, b in own: p[a, b] = 0
    return p
def toned(f, heat, cuts=(0.96, 0.76, 0.56, 0.36, 0.17)):
    t = np.full(f.shape, 6, np.uint8)
    for i, c in reversed(list(enumerate(cuts))): t[heat > c] = i + 1
    t[f <= 0] = 0; return t

def lay(pics, name, W=2048):
    """Each picture's frames in one row, broken over rows of W: <name>.png (one byte a dot, the tone times 25) and <name>.json."""
    x = y = tall = 0; at = {}; put = []
    for n, (fr, ax, ay, fps) in pics.items():
        h, w = fr[0].shape; cells = []
        for f in fr:
            if x + w + 1 > W: x = 0; y += tall + 1; tall = 0
            put.append((x, y, f)); cells += [x, y]; x += w + 1; tall = max(tall, h)
        at[n] = {'w': w, 'h': h, 'ax': ax, 'ay': ay, 'fps': fps, 'at': cells}
    H = y + tall + 1; sheet = np.zeros((H, W), np.uint8)
    for a, b, f in put: sheet[b:b + f.shape[0], a:a + f.shape[1]] = f * 25
    Image.fromarray(sheet, 'L').save(os.path.join(HERE, name + '.png'), optimize=True)
    json.dump({'size': [W, H], 'pics': at}, open(os.path.join(HERE, name + '.json'), 'w'), separators=(',', ':'))
    print(name + '.png', W, H, 'one byte a dot:', W * H, 'bytes'); return sheet
def burn_map(life, on, name):
    """A sheet's burn map: how long each place lasts, and how much further on in the colours it is."""
    Image.fromarray(np.dstack([np.clip(life, 0, 1) * 255, np.clip(0.5 + on, 0, 1) * 255, np.zeros_like(life), np.full_like(life, 255)]).astype(np.uint8), 'RGBA').save(os.path.join(HERE, name + '.png'), optimize=True)
