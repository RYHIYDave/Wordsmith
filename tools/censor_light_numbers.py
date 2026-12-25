"""HOW WELL ONE SEES HIM, in numbers: python3 tools/censor_light_numbers.py <before dir> <after dir>   (the pictures of godot/scripts/check_censor_light.gd)
For each moment <name>.png with <name>_x.png (the same without the Censor) and <name>_h.png (without the hero): along each one's outline, every dot just inside it against the
ground just outside; how much of the outline differs by 35 of 255 or more in grey ("stands out"); and of the whole picture its middle lightness and how much is under 40."""
import glob, os, sys
import numpy as np
from PIL import Image
G = np.array([0.299, 0.587, 0.114])
def grey(p): return np.asarray(Image.open(p).convert('RGB')).astype(float) @ G
def out(a, b):
    """the share of the outline of what is in `a` and not in `b` that stands out by 35: the middle lightness of the figure just inside each dot of the edge, of the ground just outside"""
    m = np.abs(np.asarray(Image.open(a).convert('RGB')).astype(int) - np.asarray(Image.open(b).convert('RGB')).astype(int)).max(2) > 10
    # (only the figure itself: the largest piece of what differs, loose dots of the air left out)
    from scipy import ndimage as N
    m = N.binary_opening(m, iterations=1); lab, n = N.label(m)
    if not n: return None
    m = lab == 1 + np.argmax(N.sum(m, lab, range(1, n + 1))); m = N.binary_fill_holes(m)
    if m.sum() < 200: return None
    g = grey(a); m1 = N.binary_erosion(m); inner = m1 & ~N.binary_erosion(m, iterations=8); edge = m & ~m1
    outer = N.binary_dilation(m, iterations=9) & ~N.binary_dilation(m, iterations=1)
    # (the one dot of pink edge is neither; the MIDDLE value of each side, so that one white line of shine does not count for the black cloth it runs over)
    d = []
    for y, x in np.argwhere(edge)[::3]:
        w = (slice(max(0, y - 9), y + 10), slice(max(0, x - 9), x + 10)); i, o = g[w][inner[w]], g[w][outer[w]]
        if len(i) > 8 and len(o) > 8: d.append(abs(np.median(i) - np.median(o)))
    return 100 * (np.array(d) >= 35).mean(), np.median(g[m1]), np.median(g[outer])
rows = {}
for k, d in enumerate(sys.argv[1:3]):
    for f in sorted(glob.glob(d + '/*_x.png')):
        n = os.path.basename(f)[:-6]; p = f'{d}/{n}.png'; g = grey(p); h = f'{d}/{n}_h.png'
        rows.setdefault(n, {})[k] = (out(p, f), out(p, h) if os.path.exists(h) else None, np.median(g), 100 * (g < 40).mean())
s = lambda q: '   -   ' if q is None else f'{q[0]:3.0f}% ({q[1]:3.0f} on {q[2]:3.0f})'
print('moment   | the Censor stands out: before | after | the hero: before | after | middle of the picture | darker than 40')
for n, r in rows.items():
    a, b = r.get(0), r.get(1); z = lambda t, i: s(t[i]) if t else '-'; v = lambda t, i, u='': f'{t[i]:.0f}{u}' if t else '-'
    print(f'{n:8} | {z(a, 0)} | {z(b, 0)} | {z(a, 1)} | {z(b, 1)} | {v(a, 2)} | {v(b, 2)} | {v(a, 3, "%")} | {v(b, 3, "%")}')
