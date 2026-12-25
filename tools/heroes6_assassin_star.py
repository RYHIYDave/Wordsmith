"""tools/heroes6_assassin_star.ts's pictures laid on godot/assets/heroes/assassin_anew-things.png and told in assassin_anew.json: python3 tools/heroes6_assassin_star.py <raw file>"""
import json, sys, numpy as np
from PIL import Image
D, W, H, N, AX, AY = 'godot/assets/heroes/', 240, 176, 7, 120, 88
raw = np.fromfile(sys.argv[1], np.uint8).reshape(N, H, W, 4)
doc = json.load(open(D + 'assassin_anew.json')); T = doc['things']
old = np.array(Image.open(D + T['sheet']).convert('RGBA')); sheet = old.copy()
for k in ('paid_behind', 'paid_before'):
    for x, y, w, h, *_ in T.pop(k, {'at': []})['at']: sheet[y:y + h, x:x + w] = 0
def boxes(o):
    if isinstance(o, list) and len(o) == 6 and all(isinstance(v, (int, float)) for v in o): yield o
    elif isinstance(o, (list, dict)):
        for v in (o.values() if isinstance(o, dict) else o): yield from boxes(v)
low = max(b[1] + b[3] for b in boxes(T)); keep = [tuple(b[:4]) for b in boxes(T)]
cuts, x, y, row, at = [], 0, low, 0, []
for p in raw:
    ys, xs = np.nonzero(p[..., 3]); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    c = p[y0:y1, x0:x1]
    if x + c.shape[1] > sheet.shape[1]: x, y, row = 0, y + row, 0
    at.append([x, y, c.shape[1], c.shape[0], int(AX - x0), int(AY - y0)]); cuts.append(c); x += c.shape[1]; row = max(row, c.shape[0])
new = np.zeros((y + row, sheet.shape[1], 4), np.uint8); new[:low] = sheet[:low]
for (a, b, w, h, *_), c in zip(at, cuts): new[b:b + h, a:a + w] = c
T['paid_behind'] = {'what': 'the eight cuts paid, all of them behind both; their middle on the middle of the struck', 'fps': 30, 'at': at}
wrong = sum(int((new[b:b + h, a:a + w] != old[b:b + h, a:a + w]).any(-1).sum()) for a, b, w, h in keep)
Image.fromarray(new, 'RGBA').save(D + T['sheet'], optimize=True)
open(D + 'assassin_anew.json', 'w').write(json.dumps(doc, separators=(',', ':'), ensure_ascii=False))
print(f'the star: {N} pictures; {len(keep)} other pictures on the sheet, {wrong} of their dots differ; sheet {old.shape[1]} x {old.shape[0]} -> {new.shape[1]} x {new.shape[0]}')
