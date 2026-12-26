# THE DEMON'S PAGES: what they are laid out with (from the Cannoneer's, tools/heroes6_cannoneer_kit.py): the game's own monsters out of their baked sheets, its letters, floors healed where a figure stood.
import json, os
import numpy as np
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = os.path.join(ROOT, 'godot/assets')
_m = {}
def foe(kind, face, lst, f):
    """One picture of a monster: (picture, its foot's place in it). face 0..3, lst: 0 stand 1 walk 2 strike 3 struck 4 fall"""
    if kind not in _m:
        d = json.load(open(f'{A}/monsters/{kind}.json')); _m[kind] = (d, {}, {tuple(d['at'][i:i + 3]): d['at'][i + 3] for i in range(0, len(d['at']), 4)})
    d, sh, at = _m[kind]; n = 1 + max(k[2] for k in at if k[:2] == (face, lst)); fr = at[(face, lst, f % n)]; s, x, y, w, h, p = d['frames'][fr]
    if s not in sh: sh[s] = Image.open(f"{A}/monsters/{d['sheets'][s]}").convert('RGBA')
    P = d['parts'][p]; k = P.get('density', 2)
    return sh[s].crop((x, y, x + w, y + h)), (round(P['ax'] * k), round(P['ay'] * k))
def heal(img, box, look=((-420, 420), (-230, 230)), avoid=(), step=2, b=8):
    """The floor put back where a figure stood: the piece of the same picture whose edge fits best."""
    a = np.asarray(img.convert('RGB')).astype(np.int32); H, W, _ = a.shape; x0, y0, x1, y1 = box
    X0, Y0, X1, Y1 = x0 - b, y0 - b, x1 + b, y1 + b; ring = np.ones((Y1 - Y0, X1 - X0), bool); ring[b:-b, b:-b] = False
    want = a[Y0:Y1, X0:X1][ring]; best = None
    for dy in range(look[1][0], look[1][1], step):
        for dx in range(look[0][0], look[0][1], step):
            if abs(dx) < x1 - x0 and abs(dy) < y1 - y0: continue
            u0, v0, u1, v1 = X0 + dx, Y0 + dy, X1 + dx, Y1 + dy
            if u0 < 0 or v0 < 0 or u1 > W or v1 > H: continue
            if any(u0 < q[2] and u1 > q[0] and v0 < q[3] and v1 > q[1] for q in avoid): continue
            e = np.abs(a[v0:v1, u0:u1][ring] - want).sum()
            if best is None or e < best[0]: best = (e, dx, dy)
    _, dx, dy = best; out = img.copy(); out.paste(img.crop((x0 + dx, y0 + dy, x1 + dx, y1 + dy)), (x0, y0)); return out
def put(img, pic, foot, at, dark=0):
    if dark: 
        p = np.asarray(pic).astype(float); p[..., :3] *= 1 - dark; pic = Image.fromarray(p.astype('uint8'), 'RGBA')
    img.paste(pic, (round(at[0] - foot[0]), round(at[1] - foot[1])), pic)
