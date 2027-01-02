# THE GAME'S OWN FIGURES AND FLOORS, READ OUT OF THEIR FILES, for the pages that set a new enemy beside them (tools/folk_page.py). One dot of a sheet is one dot of the 1266 x 585 screen.
import json, os
import numpy as np
from PIL import Image
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'godot', 'assets') + '/'
SX, SY = 0.5, 0.14            # a shadow's way for each dot of height
SHADE = np.array([0.52, 0.54, 0.64])

def sheet(name):
    d = json.load(open(ROOT + name + '.json')); d['dir'] = ROOT + name.rsplit('/', 1)[0] + '/'; return d
def frame(d, side, clip, i, pal=None, at=None):
    """One picture of a figure: (its dots, where its foot is). `pal`: its colours' file, if not its ink."""
    at = at or d['at']; f = next(at[k + 3] for k in range(0, len(at), 4) if at[k:k + 3] == [side, clip, i]); s, x, y, w, h, p = d['frames'][f]; P = d['parts'][p]
    im = Image.open(d['dir'] + d['sheets'][s]).crop((x, y, x + w, y + h))
    if im.mode == 'L':
        q = np.array(Image.open(d['dir'] + (pal or d['figure'] + '_ink.png')).convert('RGBA'))[0]; im = Image.fromarray(q[np.minimum(np.array(im), len(q) - 1)])
    return np.array(im.convert('RGBA')), round(P['ax'] * 2), round(P['ay'] * 2)
def dark(bg, ys, xs, k):
    ok = (ys >= 0) & (ys < bg.shape[0]) & (xs >= 0) & (xs < bg.shape[1]); m = np.zeros(bg.shape[:2], bool); m[ys[ok], xs[ok]] = True; bg[m] *= k
def put(bg, a, x, y):
    H, W = bg.shape[:2]; h, w = a.shape[:2]; x0, y0, x1, y1 = max(0, x), max(0, y), min(W, x + w), min(H, y + h)
    if x0 >= x1 or y0 >= y1: return
    q = a[y0 - y:y1 - y, x0 - x:x1 - x].astype(float); k = q[..., 3:] / 255
    bg[y0:y1, x0:x1] = bg[y0:y1, x0:x1] * (1 - k) + q[..., :3] * k
def stand(bg, fr, x, y):
    """One of the game's own, his shadow his own picture laid over."""
    a, ax, ay = fr; ys, xs = np.nonzero(a[..., 3] > 120); pts = []
    for dy in (0, 0.5):
        for dx in (0, 0.5):
            up = np.maximum(0, ay - (ys + dy)); pts.append((np.floor(y + up * SY + (ys > ay) * (ys - ay)).astype(int), np.floor(x + xs + dx - ax + up * SX).astype(int)))
    dark(bg, np.concatenate([p[0] for p in pts]), np.concatenate([p[1] for p in pts]), SHADE); put(bg, a, x - ax, y - ay)
big = lambda a, k: np.repeat(np.repeat(a, k, 0), k, 1)

def _head(p):
    import gzip, struct
    b = open(p, 'rb').read(); n, _ = struct.unpack('<II', b[4:12]); return json.loads(gzip.decompress(b[12:12 + n])), 12 + n, b
def ground(place, laying, tx, ty, W, H, tones='night', pieces=True, root=ROOT):
    """A floor as it is baked (godot/scripts/solid_place.gd), round the tile (tx, ty), W by H dots: its ground and what stands on it, in its own colours."""
    import io
    Image.MAX_IMAGE_PIXELS = None
    num = lambda b, base, at: np.array(Image.open(io.BytesIO(b[base + at[0]:base + at[0] + at[1]])).convert('RGB'))[:, :, 0]
    sh, _, _ = _head(f'{root}{place}/shared.solid'); h, base, b = _head(f'{root}{place}/{laying}.solid')
    X0, Y0 = int((tx - ty) * 32) - W // 2, int((tx + ty) * 16) - H // 2; out = np.zeros((H, W), np.uint8)
    def lay(a, x, y):
        xa, ya, xb, yb = max(0, x - X0), max(0, y - Y0), min(W, x - X0 + a.shape[1]), min(H, y - Y0 + a.shape[0])
        if xa < xb and ya < yb:
            q = a[ya - (y - Y0):yb - (y - Y0), xa - (x - X0):xb - (x - X0)]; t = out[ya:yb, xa:xb]; t[q > 0] = q[q > 0]
    for x, y, *at in h['blocks']:
        if x + 512 > X0 and x < X0 + W and y + 512 > Y0 and y < Y0 + H: lay(num(b, base, at)[:512, :512], x, y)
    if pieces:
        S = num(b, base, h['sheet']['at'])
        for q in sorted(h['pieces'], key=lambda q: q[6]): lay(S[q[1]:q[1] + q[3], q[0]:q[0] + q[2]], q[4], q[5])
    t = np.array(sh[tones])[:, :3]; t = np.concatenate([t, np.repeat(t[1:2], 256 - len(t), 0)]); t[0] = (18, 15, 34); return t[out].astype(float)
