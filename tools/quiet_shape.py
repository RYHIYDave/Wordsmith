#!/usr/bin/env python3
"""THE SHAPE OF THE TOWER'S TOP AS FLOOR 20 ANEW HAS IT, for the Moth's entrance (godot/scripts/boss_cines/moth.gd `tower`; today's is made by
tools/moth_tower_shape.py): white where the tower is, so that the scene can put the grey, and then her, behind it. Read from the baked place itself;
run it again whenever the top is baked anew. godot/assets/quiet_anew/top.solid (a WebP), the stand's foot at (550, 430), a dot to a dot.
  python3 tools/quiet_shape.py"""
import gzip, io, json, struct
import numpy as np
from PIL import Image, ImageDraw
D = 'godot/assets/quiet_anew/'
b = open(D + 'floor20.solid', 'rb').read(); n = struct.unpack('<I', b[4:8])[0]; h = json.loads(gzip.decompress(b[12:12 + n]))
pic = lambda at: np.asarray(Image.open(io.BytesIO(b[12 + n + at[0]:12 + n + at[0] + at[1]])).convert('RGB'))[:, :, 0]
cx, cy, _ = h['more']['top']; W, H = 1100, 800; ox, oy = round((cx - cy) * 32) - 550, round((cx + cy) * 16) - 430
m = np.zeros((H, W), bool)
def put(a, x, y):
    x0, y0, x1, y1 = max(0, x - ox), max(0, y - oy), min(W, x - ox + a.shape[1]), min(H, y - oy + a.shape[0])
    if x1 > x0 and y1 > y0: m[y0:y1, x0:x1] |= a[y0 + oy - y:y1 + oy - y, x0 + ox - x:x1 + ox - x] > 0
for x, y, *at in h['blocks']:
    if x < ox + W and x + 512 > ox and y < oy + H and y + 512 > oy: put(pic(at), x, y)
s = pic(h['sheet']['at'])
for p in h['pieces']: put(s[p[1]:p[1] + p[3], p[0]:p[0] + p[2]], p[4], p[5])
# (what hangs together with the stand, its holes filled: flooded from the middle, then from outside)
def flood(a, x, y):
    i = Image.fromarray(a.astype('uint8') * 255).copy(); ImageDraw.floodfill(i, (x, y), 128); return np.array(i) == 128
m = ~flood(flood(np.pad(m, 1), 551, 431), 0, 0)[1:-1, 1:-1]
Image.fromarray(np.dstack([(m * 255).astype('uint8')] * 3)).save(D + 'top.solid', 'WEBP', lossless=True, quality=100, method=6)
print('the top: %d x %d dots' % (m.any(0).sum(), m.any(1).sum()))
