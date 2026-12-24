# DOES SHE SHIMMER AS SHE STANDS? In her baked loops: dots that go to another colour and back again within three pictures shown, a picture, of all her dots.
#   python3 tools/heroes6_necromancer_flicker.py [group]
import json, sys
import numpy as np
from PIL import Image
g = sys.argv[1] if len(sys.argv) > 1 else 'necromancer_anew'; D = 'godot/assets/heroes/'; j = json.load(open(f'{D}{g}.json')); names = list(j['lists']); C = np.array([[int(c[i:i + 2], 16) for i in (1, 3, 5)] for c in j['inks']])
for name in ('stand', 'town_stand', 'run', 'big_1', 'big_3'):
    if name not in names: continue
    L = names.index(name); out = []
    for pk in j['packs']:
        a = pk['at']; at = {a[i + 3]: a[i + 4] for i in range(0, len(a), 5) if a[i + 2] == L}
        if not at: continue
        sh = np.asarray(Image.open(D + pk['sheet'])); seq = [at[i] for i in sorted(at)]; lp = round(j['lists'][name].get('loop', 0) * 30); seq = seq[lp:]; seq = [s for i, s in enumerate(seq) if i == 0 or s != seq[i - 1]]; pics = []
        for s in seq:
            x, y, w, h, p = pk['frames'][s]; q = j['parts'][p]; c = np.zeros((420, 560), np.uint8); X, Y = 280 - round(q['ax'] * 2), 310 - round(q['ay'] * 2); c[Y:Y + h, X:X + w] = sh[y:y + h, x:x + w]; pics.append(c)
        n = len(pics); b = 0; t = 0
        for i in range(n):
            A, B, E = pics[i - 1], pics[i], pics[(i + 1) % n]; m = (A == E) & (A != B) & (A > 0) & (B > 0) & (np.abs(C[A].sum(-1) - C[B].sum(-1)) > 60); b += m.sum(); t += (B > 0).sum()
        out.append(100 * b / t)
    print(name, 'dots that blink, in a hundred, side by side:', ' '.join(f'{v:.1f}' for v in out))
