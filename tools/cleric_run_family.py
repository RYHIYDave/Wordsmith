"""HER RUN BESIDE THE OTHERS': every picture of a run, one under the other, on the ground line.   python3 tools/cleric_run_family.py <out.png> <dir>=<group>:<side>[:<list>] ..."""
import os, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__))
from heroes6_cleric_same import load
SD = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side']; W, H = 88, 92; rows = []
for q in sys.argv[2:]:
    a, side, *l = q.split(':'); d, g = a.split('='); j, o, get = load(d, g); L = l[0] if l else 'run'; place = next(i for i, k in enumerate(j['keys']) if k['place'] == ('town' if L.startswith('town') else 'dungeon')); r = []
    for i in range(16):
        c = np.full((H, W, 3), (58, 56, 78), float); c[72:73] = (80, 78, 104)
        if (place, SD.index(side), L, i) in o:
            p, ax, ay = get((place, SD.index(side), L, i)); y0, x0 = 72 - ay, 44 - ax; p = p[max(0, -y0):, max(0, -x0):]; y0, x0 = max(0, y0), max(0, x0); p = p[:H - y0, :W - x0]; al = p[..., 3:] / 255
            c[y0:y0 + p.shape[0], x0:x0 + p.shape[1]] = c[y0:y0 + p.shape[0], x0:x0 + p.shape[1]] * (1 - al) + p[..., :3] * al
        r.append(c.astype(np.uint8))
    rows += [np.concatenate(r[:8], 1), np.concatenate(r[8:], 1)]
im = Image.fromarray(np.concatenate(rows, 0)); im.resize((im.width * 3, im.height * 3), 0).save(sys.argv[1])
