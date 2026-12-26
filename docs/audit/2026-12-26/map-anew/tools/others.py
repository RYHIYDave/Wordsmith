"""A on other levels: the same tool, nothing done by hand (whole, as if all of it had been walked). Three pieces for the page's strip."""
import numpy as np
from PIL import Image
from scipy import ndimage as nd
import level as L, model as M, a_world as A

PIECES = [('iron_anew', 'floor3v4', 9, (131, 40)), ('prison_anew', 'floor1v4', 8, None), ('canyon_anew', 'floor8v3', 11, None)]


def piece(q, W=410, H=330):
    folder, laying, k, mid = q
    im, night, x0, y0 = L.place(folder, laying)
    was, L.place = L.place, lambda *a: (im, night, x0, y0)
    n, c, _, _ = M.small(k)
    L.place = was
    d, tiles = L.layout(laying)
    lie = M.Lie(k, x0, y0, n.shape)
    op = lie.of(tiles == 1)
    # (what is nothing: the colour most of the picture's far corners are of)
    far = nd.distance_transform_edt(~op) > 60
    none = np.bincount(n[far]).argmax()
    m = nd.binary_opening(n != none, iterations=2) & (nd.distance_transform_edt(~op) < 34)
    lab = nd.label(m)[0]
    m = lab == 1 + np.argmax(np.bincount(lab.ravel())[1:])
    m = nd.binary_fill_holes(m)
    if mid:
        x, y = lie.at(*mid)
    else:  # (where most of it is in the window)
        s = nd.uniform_filter(op.astype(float), (H, W), mode='constant')
        # (not where it is fullest: where a third of the window is still bare stone)
        y, x = np.unravel_index(np.where(s < .42 * (s.max() > .42) + (s.max() <= .42), s, 0).argmax(), s.shape)
    pad = 420
    P, Q = np.pad(c[n], ((pad, pad), (pad, pad), (0, 0))), np.pad(m, pad)
    y, x = int(y) + pad - H // 2, int(x) + pad - W // 2
    P, Q = P[y:y + H, x:x + W], Q[y:y + H, x:x + W]
    o = M.stone(H, W, 86, 21 + k, A.SLAB, 0, 2)
    sh = np.zeros((H, W), bool)
    for i in range(1, 12):
        sh[i + 6:, i:] |= Q[:-i - 6, :-i]
    o[sh & ~Q] *= .5
    o[Q] = np.clip(P[Q] * 1.08 + 4, 0, 255)
    return np.clip(o, 0, 255).astype(np.uint8)


if __name__ == '__main__':
    o = np.concatenate([np.pad(piece(q), ((0, 0), (0, 18), (0, 0)), constant_values=17) for q in PIECES], 1)[:, :1266]
    Image.fromarray(o).save(L.TMP + '/strip.png')
