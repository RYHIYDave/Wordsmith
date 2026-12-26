# HOW FAR THE WOLF'S LIGHTNESS IS FROM THE FLOOR'S on his lake: the pictures of `--only=wolfseen --what=light` (godot/scripts/check_wolf_seen.gd), each with him and without.
#   python3 tools/wolf_seen_light.py <dir of the shots>
# His body: every dot that is another without him. The floor round him: the 40 dots about that. The middle (median) lightness of each, 0 to 255; they are to be 50 apart.
import glob, os, sys
import numpy as np
from PIL import Image, ImageFilter
L = lambda im: np.asarray(im, float) @ np.array([0.299, 0.587, 0.114])
for f in sorted(glob.glob(f'{sys.argv[1]}/*_with.png')):
    a, b = (Image.open(q).convert('RGB') for q in (f, f.replace('_with', '_without')))
    d = np.abs(np.asarray(a, int) - np.asarray(b, int)).max(2) > 14
    # (what else moved between the two pictures is small: only the largest patch is he)
    m = Image.fromarray((d * 255).astype('uint8')).filter(ImageFilter.MedianFilter(5)); ys, xs = np.nonzero(np.asarray(m)); cx, cy = np.median(xs), np.median(ys)
    yy, xx = np.mgrid[0:d.shape[0], 0:d.shape[1]]; near = (np.abs(xx - cx) < 190) & (np.abs(yy - cy) < 130); he = (np.asarray(m) > 0) & near
    wide = np.asarray(Image.fromarray((he * 255).astype('uint8')).filter(ImageFilter.MaxFilter(41))) > 0; floor = wide & ~he
    p, q = np.median(L(a)[he]), np.median(L(b)[floor]); print(f'{os.path.basename(f)[:-9]:14s} he {p:5.0f} ({he.sum()} dots)   the floor {q:5.0f}   apart {q - p:5.0f}')
