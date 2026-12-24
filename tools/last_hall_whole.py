#!/usr/bin/env python3
"""The last hall as ONE PICTURE IN COLOURS, where today's lies (1440 by 788 dots from (-720, -180)): his entrance lifts the floor's own stones out of it
   (godot/scripts/boss_cines/wsboss.gd, by last_hall.gd small_pics). Out of what tools/godot_solid.ts baked:  python3 tools/last_hall_whole.py"""
import gzip, io, json, struct
import numpy as np
from PIL import Image
D = 'godot/assets/last_anew/'
b = open(D + 'shared.solid', 'rb').read()
n = struct.unpack('<I', b[4:8])[0]
head, base = json.loads(gzip.decompress(b[12:12 + n])), 12 + n
def pic(k):
    a, l = head[k]['at']
    return np.asarray(Image.open(io.BytesIO(b[base + a:base + a + l])))[:, :, 0].astype(int)
tones, more = np.array(head['night'], dtype=np.uint8), head['sky_more']
X, Y, W, H = -720, -180, 1440, 788
out = np.zeros((H, W), dtype=int)
for k in ('wall', 'floor'):
    a, (x, y) = pic(k), more[k][:2]
    x0, y0, x1, y1 = max(X, x), max(Y, y), min(X + W, x + a.shape[1]), min(Y + H, y + a.shape[0])
    q = a[y0 - y:y1 - y, x0 - x:x1 - x]
    to = out[y0 - Y:y1 - Y, x0 - X:x1 - X]
    to[q > 0] = q[q > 0]
Image.fromarray(tones[out]).save(D + 'whole.solid', 'WEBP', lossless=True, quality=100, method=6)
print('whole', W, H)
