# HOW MUCH OF WHAT A BLOW STRIKES ITS SIGN COVERS: python3 tools/sign_covers.py <dir>. For every <name>_in.json (places on the picture that are struck) it lays <name>_room.png (the room, the sign
# in it) over <name>_none.png (the same without the sign): a place counts as covered if anything changed within a hero's foot of it (`--foot=14` dots of the picture).
import glob, json, sys
import numpy as np
from PIL import Image
d = sys.argv[1]
foot = int(next((a[7:] for a in sys.argv if a.startswith('--foot=')), 14))
for f in sorted(glob.glob(d + '/*_in.json')):
    n = f[:-8]
    a, b = (np.asarray(Image.open(n + q).convert('RGB')).astype(int) for q in ('_room.png', '_none.png'))
    on = (np.abs(a - b).sum(2) > 36).astype(np.int64)
    s = np.pad(on.cumsum(0).cumsum(1), ((1, 0), (1, 0)))
    H, W = on.shape
    big = W / 1266  # (the places are told in the phone's own 1266 dots)
    P = [(round(x * big), round(y * big)) for x, y in json.load(open(f))]
    P = [p for p in P if foot <= p[0] < W - foot and foot <= p[1] < H - foot]
    if not P:
        print(n.split('/')[-1], 'nothing struck in the picture'); continue
    got = [s[y + foot, x + foot] - s[y - foot, x + foot] - s[y + foot, x - foot] + s[y - foot, x - foot] for x, y in P]
    print('%-14s covered %3d of 100; changed where it covers %2d of 100 dots' % (n.split('/')[-1], 100 * np.mean([g > 0.04 * (2 * foot) ** 2 for g in got]), 100 * np.mean(got) / (2 * foot) ** 2))
