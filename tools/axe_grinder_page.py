# THE AXE GRINDER, ONE PICTURE: above, four times enlarged, from front left and from behind right on the yard's own floor; below, the Headsman's Yard at the game's size with him, the new Warrior and the Headsman in it.
#   RAW=<dir>/raw_ npx tsx tools/axe_grinder_look.ts <dir>/any.png 1 frontL,back     then     python3 tools/axe_grinder_page.py <dir>/raw_ <out.png> [check.png: beside the Headsman and the Stoker, enlarged]
import gzip, io, json, os, struct, sys
import numpy as np
from PIL import Image
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'godot', 'assets') + '/'
AX, AY = 150, 165            # his foot on his own canvas (axe_grinder.ts AG_CANVAS)
SX, SY = 0.5, 0.14           # a shadow's way for each dot of height
SHADE = np.array([0.52, 0.54, 0.64])

def yard(tx, ty, W, H):
    def head(p):
        b = open(p, 'rb').read(); n, _ = struct.unpack('<II', b[4:12]); return json.loads(gzip.decompress(b[12:12 + n])), 12 + n, b
    num = lambda b, base, at: np.array(Image.open(io.BytesIO(b[base + at[0]:base + at[0] + at[1]])).convert('RGB'))[:, :, 0]
    sh, _, _ = head(ROOT + 'yard_anew/shared.solid'); h, base, b = head(ROOT + 'yard_anew/floor2v3.solid')
    X0, Y0 = int((tx - ty) * 32) - W // 2, int((tx + ty) * 16) - H // 2; out = np.zeros((H, W), np.uint8)
    def lay(a, x, y):
        xa, ya, xb, yb = max(0, x - X0), max(0, y - Y0), min(W, x - X0 + a.shape[1]), min(H, y - Y0 + a.shape[0])
        if xa < xb and ya < yb:
            q = a[ya - (y - Y0):yb - (y - Y0), xa - (x - X0):xb - (x - X0)]; t = out[ya:yb, xa:xb]; t[q > 0] = q[q > 0]
    for x, y, *at in h['blocks']:
        if x + 512 > X0 and x < X0 + W and y + 512 > Y0 and y < Y0 + H: lay(num(b, base, at), x, y)
    S = num(b, base, h['sheet']['at'])
    for q in sorted(h['pieces'], key=lambda q: q[6]): lay(S[q[1]:q[1] + q[3], q[0]:q[0] + q[2]], q[4], q[5])
    return np.array(sh['night'])[:, :3][out].astype(float)

def sheet(name):
    d = json.load(open(ROOT + name + '.json')); d['dir'] = ROOT + name.rsplit('/', 1)[0] + '/'; return d
def frame(d, side, clip, i, at=None):
    at = at or d['at']; f = next(at[k + 3] for k in range(0, len(at), 4) if at[k:k + 3] == [side, clip, i]); s, x, y, w, h, p = d['frames'][f]; P = d['parts'][p]
    im = Image.open(d['dir'] + d['sheets'][s]).crop((x, y, x + w, y + h))
    if im.mode == 'L': im = Image.fromarray(np.array(Image.open(d['dir'] + d['figure'] + '_ink.png').convert('RGBA'))[0][np.array(im)])
    return np.array(im.convert('RGBA')), round(P['ax'] * 2), round(P['ay'] * 2)

def dark(bg, ys, xs, k):
    ok = (ys >= 0) & (ys < bg.shape[0]) & (xs >= 0) & (xs < bg.shape[1]); m = np.zeros(bg.shape[:2], bool); m[ys[ok], xs[ok]] = True; bg[m] *= k
def put(bg, a, x, y):
    H, W = bg.shape[:2]; h, w = a.shape[:2]; x0, y0, x1, y1 = max(0, x), max(0, y), min(W, x + w), min(H, y + h); q = a[y0 - y:y1 - y, x0 - x:x1 - x].astype(float); k = q[..., 3:] / 255
    bg[y0:y1, x0:x1] = bg[y0:y1, x0:x1] * (1 - k) + q[..., :3] * k
def stand(bg, fr, x, y):             # one of the game's own, his shadow his own picture laid over
    a, ax, ay = fr; ys, xs = np.nonzero(a[..., 3] > 120); pts = []
    for dy in (0, 0.5):
        for dx in (0, 0.5):
            up = np.maximum(0, ay - (ys + dy)); pts.append((np.floor(y + up * SY + (ys > ay) * (ys - ay)).astype(int), np.floor(x + xs + dx - ax + up * SX).astype(int)))
    dark(bg, np.concatenate([p[0] for p in pts]), np.concatenate([p[1] for p in pts]), SHADE); put(bg, a, x - ax, y - ay)
def him(bg, raw, side, x, y):
    f = np.array(Image.open(raw + side + '_floor.png').convert('RGBA'))[..., 0]
    for v, k in ((1, SHADE), (2, np.array([0.55, 0.55, 0.62]))):
        ys, xs = np.nonzero(f >= v * 100); dark(bg, ys + y - AY, xs + x - AX, k)
    put(bg, np.array(Image.open(raw + side + '.png').convert('RGBA')), x - AX, y - AY)
big = lambda a, k: np.repeat(np.repeat(a, k, 0), k, 1)

if __name__ == '__main__':
    raw, out = sys.argv[1:3]
    W = sheet('heroes/warrior-anew'); war = lambda s: frame(W, s, 0, 0, W['keys'][0]['at'])
    HM = sheet('monsters/headsman_fight'); ST = sheet('monsters/stoker_anew')
    # (the yard at the game's size: the middle of his yard)
    Y = yard(118.5, 97.5, 1266, 585); near = Y.copy()
    stand(Y, frame(HM, 0, 0, 0), 590, 300); him(Y, raw, 'frontL', 800, 300); him(Y, raw, 'back', 395, 375); stand(Y, war(int(os.environ.get('WAR', 3))), 640, 415)
    F = yard(118, 99, 318, 180)
    him(F, raw, 'frontL', 104, 118); him(F, raw, 'back', 205, 120)
    page = np.concatenate([big(F, 4)[:, 3:1269], np.full((8, 1266, 3), 12.0), Y]); Image.fromarray(page.clip(0, 255).astype(np.uint8)).save(out)
    if len(sys.argv) > 3:
        C = yard(118, 99, 420, 190); stand(C, frame(HM, 2, 0, 0), 75, 165); him(C, raw, 'frontL', 205, 150); stand(C, frame(ST, 2, 0, 0), 335, 160); Image.fromarray(big(C, 4).clip(0, 255).astype(np.uint8)).save(sys.argv[3])
