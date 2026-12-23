# THE DROWNED EYE'S NEW BODY ON THE GAME'S OWN PICTURE: `python3 tools/eye_giant_sheet.py <layers> <pictures> <out> <name>...`
# <pictures>: a.png (the running game without him, its bars and buttons on it) and a_bare.png (the same moment without them), and so on; the layers are
# tools/eye_giant_sheet.ts's. He is laid at exactly the size the game draws a dot at there.
import json, sys
import numpy as np
from PIL import Image

lay, bgs, out = sys.argv[1:4]
for name in sys.argv[4:]:
    look = json.load(open(f'{lay}/{name}.json'))
    ui = np.asarray(Image.open(f'{bgs}/{look["bg"]}.png').convert('RGB')).astype(np.float32)
    bare = np.asarray(Image.open(f'{bgs}/{look["bg"]}_bare.png').convert('RGB')).astype(np.float32)
    h, w = bare.shape[:2]
    k = w / 952

    def layer(f):
        a = Image.open(f).convert('RGBA')
        a = a.resize((w, round(a.height * k)), 0).crop((0, 0, w, h))
        return np.asarray(a).astype(np.float32)

    def over(c, a):
        al = a[..., 3:] / 255
        return c * (1 - al) + a[..., :3] * al

    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    xx, yy = (xx // (w / 952)), (yy // k)
    glow = np.zeros_like(bare)
    for l in look['lights']:
        r = ((xx - l['x']) / l['rx']) ** 2 + ((yy - l['y']) / l['ry']) ** 2
        s = np.floor(np.exp(-r * 1.6) * 8) / 8
        glow += s[..., None] * l['k'] * np.array(l['c'], np.float32) / 255
    c = over(bare, layer(f'{lay}/{name}.back.png'))
    c = c * look['dark'] * np.array(look['tint'], np.float32) * (1 + glow * 1.1) + glow * 26
    him = layer(f'{lay}/{name}.png')
    body = him.copy()
    body[..., :3] = him[..., :3] * (0.55 + 0.45 * look['dark']) * (1 + glow * 0.18)
    c = over(c, body)
    f = layer(f'{lay}/{name}.front.png')
    f[..., :3] *= 0.6 + 0.4 * look['dark']
    c = over(c, f)
    # (its bars and buttons over all; the dark it lays round the picture's rim over the rest)
    d = np.abs(ui - bare).sum(2) > 6
    u, v = xx * k / w, yy * k / h
    keep = ((u < 0.17) & (v < 0.24)) | ((u > 0.885) & (v < 0.23)) | ((u > 0.3) & (u < 0.7) & (v < 0.075)) | ((u > 0.4) & (u < 0.65) & (v > 0.87)) | ((u > 0.94) & (v > 0.87))
    ring = np.hypot(u - 0.5, v - 0.5)
    lit = bare.mean(2) > 24
    step = np.linspace(0, 0.72, 40)
    was = [np.median((ui.mean(2) / np.maximum(1, bare.mean(2)))[~keep & lit & (np.abs(ring - q) < 0.012)]) if (~keep & lit & (np.abs(ring - q) < 0.012)).sum() > 50 else np.nan for q in step]
    good = ~np.isnan(was)
    rim = np.clip(np.interp(ring, step[good], np.array(was)[good]), 0.3, 1)
    c = c * rim[..., None]
    d &= keep & (np.abs(ui - bare * rim[..., None]).sum(2) > 30)
    c[d] = ui[d]
    # (his name and his bar, where the picture was taken before they came)
    if look['bg'] != 'b':
        u2 = np.asarray(Image.open(f'{bgs}/b.png').convert('RGB')).astype(np.float32)
        b2 = np.asarray(Image.open(f'{bgs}/b_bare.png').convert('RGB')).astype(np.float32)
        d = np.abs(u2 - b2 * rim[..., None]).sum(2) > 60
        d[round(h * 0.075):] = False
        d[:, :round(w * 0.3)] = False
        d[:, round(w * 0.7):] = False
        c[d] = u2[d]
    Image.fromarray(np.clip(c, 0, 255).astype(np.uint8)).save(f'{out}/{name}.png')
