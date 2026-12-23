#!/usr/bin/env python3
"""Her pictures in the mirrors (tools/gallery_she.ts) packed for godot: godot/assets/gallery_anew/she.solid, made as every *.solid is
(tools/godot_solid_pack.py): 'SOLD', the head, one sheet, a byte a dot.   gallery_she_pack.py <in.json> [look.png]"""
import base64, gzip, io, json, struct, sys
import numpy as np
from PIL import Image

F = json.load(open(sys.argv[1]))
COLD = [(15, 20, 54), (20, 28, 68), (27, 38, 84), (36, 52, 102), (47, 68, 120), (60, 86, 138), (76, 106, 156), (96, 128, 174), (120, 152, 192), (146, 176, 208), (172, 198, 222), (196, 216, 232)]
PLUM = [(24, 18, 56), (34, 24, 72), (46, 32, 88), (60, 42, 104), (76, 56, 122), (94, 74, 140), (114, 94, 158), (136, 118, 176), (160, 144, 194), (180, 168, 208), (198, 190, 220), (212, 208, 230)]
W, x, y, row, at = 1024, 0, 0, 0, {}
for f in sorted(F, key=lambda f: -f['h']):
    if x + f['w'] > W: x, y, row = 0, y + row + 1, 0
    at[(f['way'], f['i'])] = (x, y); x += f['w'] + 1; row = max(row, f['h'])
S = np.zeros((y + row, W), np.uint8)
for f in F:
    a, b = at[(f['way'], f['i'])]
    S[b:b + f['h'], a:a + f['w']] = np.frombuffer(base64.b64decode(f['c']), np.uint8).reshape(f['h'], f['w'])
pic = io.BytesIO(); Image.fromarray(S).convert('RGB').save(pic, 'WEBP', lossless=True, quality=100, method=6); pic = pic.getvalue()
frames = [[[*at[(w, i)], f['w'], f['h'], f['ax'], f['ay']] for i in range(22) for f in F if f['way'] == w and f['i'] == i] for w in range(4)]
raw = json.dumps({'sheet': [0, len(pic)], 'frames': frames, 'tones': [[0, 0, 0]] + COLD + PLUM}, separators=(',', ':')).encode()
head = gzip.compress(raw, 9)
open('godot/assets/gallery_anew/she.solid', 'wb').write(b'SOLD' + struct.pack('<II', len(head), len(raw)) + head + pic)
print('she: sheet', S.shape[1], 'x', S.shape[0], 'packed', len(pic), 'bytes; tallest', max(f['ay'] for f in F))
if len(sys.argv) > 2:
    T = np.array([[70, 104, 150]] + COLD + PLUM, np.uint8); o = Image.new('RGB', (1500, 700), (70, 104, 150))
    for w in range(4):
        for k, i in enumerate([0, 16, 18, 21]):
            a, b, c, d, ax, ay = frames[w][i]; o.paste(Image.fromarray(T[S[b:b + d, a:a + c]]).resize((c * 2, d * 2), 0).crop((0, 0, c * 2, d * 2)), (20 + k * 180 + (w % 2) * 740, 20 + (w // 2) * 340))
    o.save(sys.argv[2])
