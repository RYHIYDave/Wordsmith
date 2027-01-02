#!/usr/bin/env python3
"""A lever's two pictures, as tools/lever_seen.ts painted them (stdin), put into a baked place: on its sheet, where nothing else lies
   (rows more under it only if there is no such room); the mover told where it stands now. Everything else stays byte for byte.
   lever_seen.py <place.solid>"""
import gzip, io, json, os, struct, sys
import numpy as np
from PIL import Image
f = sys.argv[1]
M = json.load(sys.stdin)
b = open(f, 'rb').read()
n = struct.unpack('<I', b[4:8])[0]
head, blob = json.loads(gzip.decompress(b[12:12 + n])), bytearray(b[12 + n:])
at = head['sheet']['at']
sheet = np.asarray(Image.open(io.BytesIO(bytes(blob[at[0]:at[0] + at[1]]))).convert('RGB'))[:, :, 0].copy()
m = next(q for q in head['movers'] if q['kind'] == 'prop' and q['i'] == M['i'])
used = np.zeros(sheet.shape, dtype=np.int32)
for p in head['pieces'] + [p for q in head['movers'] if q is not m for s in q['steps'] for p in s['pics']]:
    used[max(0, p[1] - 1):p[1] + p[3] + 1, max(0, p[0] - 1):p[0] + p[2] + 1] = 1
grown = 0
steps = []
for s, k in zip(M['steps'], m['steps']):
    pics = []
    for q in s:
        d = np.array(q['p']).reshape(-1, 3)
        x0, y0, x1, y1 = d[:, 0].min(), d[:, 1].min(), d[:, 0].max(), d[:, 1].max()
        a = np.zeros((y1 - y0 + 1, x1 - x0 + 1), dtype=np.uint8)
        a[d[:, 1] - y0, d[:, 0] - x0] = d[:, 2]
        h, w = a.shape
        c = np.pad(used, ((1, 0), (1, 0))).cumsum(0).cumsum(1)
        room = c[h:, w:] - c[:-h, w:] - c[h:, :-w] + c[:-h, :-w]
        free = np.argwhere(room == 0)
        if len(free):
            Y, X = map(int, free[0])
        else:
            X, Y = 0, sheet.shape[0] + 1
            sheet, used = (np.pad(q2, ((0, h + 1), (0, 0))) for q2 in (sheet, used))
            grown += h + 1
        sheet[Y:Y + h, X:X + w] = a
        used[max(0, Y - 1):Y + h + 1, max(0, X - 1):X + w + 1] = 1
        pics.append([X, Y, w, h, int(x0), int(y0), round(q['d'], 3)])
    steps.append({'stand': k['stand'], 'pics': pics})
m.update(x=M['x'], y=M['y'], steps=steps)
if sheet.shape[0] > 4096:
    sys.exit(f"{f}: its sheet would be {sheet.shape[0]} high")
o = io.BytesIO()
Image.fromarray(np.dstack([sheet] * 3)).save(o, 'WEBP', lossless=True, quality=100, method=6)
w = o.getvalue()
# (the old sheet goes out of the file: what lay after it moves up)
gone = len(w) - at[1]
blob[at[0]:at[0] + at[1]] = w
def shift(q):
    if isinstance(q, dict):
        for k, v in q.items():
            if k == 'at' and isinstance(v, list) and len(v) == 2 and v[0] > at[0]:
                v[0] += gone
            else:
                shift(v)
old = at[0]
head['sheet'].update(w=sheet.shape[1], h=sheet.shape[0])
for t in head['blocks']:
    if t[2] > old:
        t[2] += gone
for k in head:
    if k not in ('blocks', 'pieces', 'movers', 'sheet', 'lamps', 'more'):
        shift(head[k])
head['sheet']['at'] = [old, len(w)]
j = json.dumps(head, separators=(',', ':')).encode()
z = gzip.compress(j, 9)
open(f + '.new', 'wb').write(b'SOLD' + struct.pack('<II', len(z), len(j)) + z + bytes(blob))
os.replace(f + '.new', f)
print(f"{f}: its lever at {M['x']},{M['y']}, pictures {[p[2:4] for s in steps for p in s['pics']]}, the sheet {grown} rows higher")
