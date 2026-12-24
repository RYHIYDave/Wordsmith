# HER HALL, EMPTY, OUT OF FOUR PHOTOGRAPHS OF IT (docs/audit/2026-12-23/gqueen-fight/hall_empty.gd.txt), what still hangs about the hero cut out, and where the squares of her floor lie in it:
#   python3 tools/gqueen_fight_plate.py <the four's dir> <out dir>
import json, sys
import numpy as np
from PIL import Image
D, OUT = sys.argv[1:3]; big = np.zeros((584 + 128, 1266 + 256, 3), np.float32); got = np.zeros(big.shape[:2], bool)
for i, (dx, dy) in enumerate(((0, 0), (128, 64), (-128, 64), (-128, -64))):
    a = np.asarray(Image.open(f'{D}/hall{i}.png').convert('RGB')).astype(np.float32); m = np.ones(a.shape[:2], bool); m[190:390, 560:710] = 0
    x, y = 128 - dx, 64 - dy; r = big[y:y + 584, x:x + 1266]; g = got[y:y + 584, x:x + 1266]; q = m & ~g; r[q] = a[q]; g |= m
# (his signs and the ring at his feet stay in all four: the floor and the carpet beside them laid over, two squares off, so the chequer runs on)
src = big.copy(); yy, xx = np.mgrid[0:big.shape[0], 0:big.shape[1]]; ring = (xx > 698) & (xx < 824) & (yy > 376) & (yy < 442); sign = (xx > 730) & (xx < 792) & (yy > 278) & (yy < 314); rug = yy < 163 + 90 + (xx - 490) * 0.5 - 0
for m, dx, dy in ((sign, -128, -64), (ring & rug, -128, -64), (ring & ~rug, 0, 64)): Y, X = np.nonzero(m); big[Y, X] = src[Y + dy, X + dx]
Image.fromarray(big.astype(np.uint8)).save(f'{OUT}/hall0.png'); print('left empty:', int((~got).sum()))
L = big.mean(-1); yy, xx = np.mgrid[0:L.shape[0], 0:L.shape[1]]; m = ((xx > 850) & (xx < 1250) & (yy > 230) & (yy < 420)); best = (-1e9, 0, 0)
for ox in range(0, 64, 1):
    for oy in range(0, 32, 1):
        u = (xx[m] + .5 - ox) / 32; v = (yy[m] + .5 - oy) / 16; i = np.floor((u + v) / 2 + 0.5); j = np.floor((v - u) / 2 + 0.5); par = (i + j) % 2; s = L[m][par == 0].mean() - L[m][par == 1].mean(); best = max(best, (s, ox, oy))
print('the board:', best); json.dump([[best[1] + 64 * 15, best[2] + 32 * 10], 32], open(f'{OUT}/board.json', 'w'))
