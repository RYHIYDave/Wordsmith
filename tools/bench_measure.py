# HOW MUCH OF THE PICTURE AN ATTACK TAKES (godot/scripts/bench_attacks.gd --bare=1 --step=1): for each material and case, at its largest: its dots in hundredths of a square
# twice as wide as the hero is high (136 dots); how much of its own outline is filled (the outline: every gap under 24 dots closed); and how many seconds it is there
# with more than a quarter of its largest, and with more than a hundredth of that square: what lies on the floor goes last, and faint).
#   python3 tools/bench_measure.py <dir with one folder a material> <case,case> [name,name]
import sys, os, glob
import numpy as np
from PIL import Image
from scipy import ndimage as nd
root, cases = sys.argv[1], sys.argv[2].split(','); names = sys.argv[3].split(',') if len(sys.argv) > 3 else sorted(d for d in os.listdir(root) if os.path.isdir(f'{root}/{d}'))
BG = np.array([13, 10, 26]); SQ = 136 * 136 / 100; Y, X = np.ogrid[-12:13, -12:13]; disc = X * X + Y * Y <= 144
for c in cases:
    print(f'{c:8} {"":10} cover  filled  seconds, till gone')
    for n in names:
        cover, fill, at = [], [], []
        for f in sorted(glob.glob(f'{root}/{n}/{c}_*.png')):
            a = np.asarray(Image.open(f).convert('RGB')).astype(int)[:, :600]; on = (np.abs(a - BG).sum(-1) > 14); cover.append(on.sum() / SQ); at.append(on)
        k = int(np.argmax(cover)); p = np.pad(at[k], 16); out = nd.binary_fill_holes(nd.binary_closing(p, disc)); there = [i for i, v in enumerate(cover) if v > cover[k] / 4]; gone = [i for i, v in enumerate(cover) if v > 1.0]
        print(f'{"":8} {n:10} {cover[k]:5.1f}  {100 * p.sum() / max(1, out.sum()):5.0f}%  {(there[-1] - there[0] + 1) / 30 if there else 0:6.2f} {(gone[-1] - gone[0] + 1) / 30 if gone else 0:6.2f}   (largest at {k})')
