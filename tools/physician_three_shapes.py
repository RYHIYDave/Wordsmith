"""The operation as flat dark shapes: python3 tools/physician_three_shapes.py <dir of the stills, --masks=1> <moment> <out.jpg>: the picture, and man, bed and hero as three
flat shapes; how much of the bed he covers, and how far the hero is from him (dots of the phone's picture)."""
import sys
import numpy as np
from PIL import Image
D, N, OUT = sys.argv[1:4]
A = lambda s: np.asarray(Image.open(f'{D}/{N}{s}.png').convert('RGB')).astype(int)
a = A('')
def shape(s, box=None):
    m = np.abs(a - A(s)).sum(2) > 60
    if box: k = np.zeros_like(m); x0, y0, x1, y1 = box; k[y0:y1, x0:x1] = m[y0:y1, x0:x1]; m = k
    # (single dots of feathers and dust, that went on meanwhile, are none of it)
    p = np.pad(m.astype(int), 2); n = sum(np.roll(np.roll(p, i, 0), j, 1) for i in range(-2, 3) for j in range(-2, 3))[2:-2, 2:-2]
    return m & (n >= 13)
him, hero, bed = shape('_him'), shape('_hero'), shape('_bed')
o = np.full(a.shape, 236, np.uint8); o[bed] = (120, 128, 120); o[him] = (24, 18, 40); o[hero] = (176, 40, 36)
ys, xs = np.nonzero(bed); print(f'{N}: he covers {100 * (him & bed).sum() / max(1, bed.sum()):.0f} % of the bed; his shape {him.sum()}, the bed {bed.sum()}, the hero {hero.sum()} dots')
hx, ex = np.nonzero(him.any(0))[0], np.nonzero(hero.any(0))[0]
print(f'  he from {hx.min()} to {hx.max()}, the bed from {xs.min()} to {xs.max()}, the hero from {ex.min()} to {ex.max()} across')
T = Image.new('RGB', (a.shape[1], 2 * a.shape[0] + 6), (20, 18, 28)); T.paste(Image.fromarray(a.astype(np.uint8)), (0, 0)); T.paste(Image.fromarray(o), (0, a.shape[0] + 6)); T.save(OUT, quality=90)
