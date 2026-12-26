#!/usr/bin/env python3
# THE BEASTS' LISTS TO LOOK AT, out of what tools/troll_way_beasts_bake.ts has painted:  troll_way_clips_sheet.py <out.png> <painted dir> <beast>:<list>:<side>[:<every>] ...  [scale=1.0] [cols=12]
# A row or more to a list, every frame on one ground line (the tile's middle is marked); her back laid under the turtle as the game does.
import base64, json, os, sys
import numpy as np
from PIL import Image, ImageDraw
A = [a for a in sys.argv[1:] if '=' not in a]; O = dict(a.split('=') for a in sys.argv[1:] if '=' in a)
out, TMP, want = A[0], A[1], A[2:]; K = float(O.get('scale', 1)); COLS = int(O.get('cols', 12))
pal = np.array(Image.open('godot/assets/junglefolk/jungle-pal.png').convert('RGBA'))[0]
def pic(m, l, v, f):
    while f >= 0 and not os.path.exists(f'{TMP}/{m}_{l}_{v}_{f}.json'): f -= 1
    g = json.load(open(f'{TMP}/{m}_{l}_{v}_{f}.json')); c = np.frombuffer(base64.b64decode(g['c']), np.uint8).reshape(g['h'], g['w'])
    return Image.fromarray(pal[c], 'RGBA'), g['ax'], g['ay']
L = json.load(open('godot/assets/junglefolk/lists.json')) if os.path.exists('godot/assets/junglefolk/lists.json') else {}
rows = []
for q in want:
    p = q.split(':'); m, l, v = p[0], p[1], int(p[2]); every = int(p[3]) if len(p) > 3 else 1
    top = os.path.exists(f'{TMP}/{m}_{l}_{v}_0.json'); n = 1 + max(int(f.split('_')[-1][:-5]) for f in os.listdir(TMP) if f.startswith(f'{m}_{l}_{v}_'))
    fr = []
    for f in range(0, n, every):
        a, ax, ay = pic(m, l, v, f); P = [(a, ax, ay)]
        t = L.get('jungle_turtle', {}).get('top', {}).get(l) if m == 'turtle' else None
        if t: x, y, k = t[v][f]; b, bx, by = pic('turtle_top', 'still', v, k); P.insert(0, (b, bx - x, by - y))
        fr.append((f, P))
    l0 = max(q[1] for _, P in fr for q in P); r0 = max(q[0].width - q[1] for _, P in fr for q in P); t0 = max(q[2] for _, P in fr for q in P); b0 = max(q[0].height - q[2] for _, P in fr for q in P)
    w, h = l0 + r0 + 6, t0 + b0 + 12
    for i in range(0, len(fr), COLS):
        R = Image.new('RGB', (w * min(COLS, len(fr)), h), (112, 134, 66)); D = ImageDraw.Draw(R)
        for j, (f, P) in enumerate(fr[i:i + COLS]):
            cx, cy = j * w + l0 + 3, t0 + 8; D.ellipse([cx - 16, cy - 8, cx + 16, cy + 8], outline=(92, 112, 56))
            for a, ax, ay in P: R.paste(a, (cx - ax, cy - ay), a)
            D.text((j * w + 3, 1), f'{f}' + (f' {m} {l} {v}' if j == 0 else ''), fill=(20, 26, 20))
        rows.append(R.resize((round(R.width * K), round(R.height * K)), Image.NEAREST if K >= 1 else Image.LANCZOS))
W = max(r.width for r in rows); im = Image.new('RGB', (W, sum(r.height for r in rows)), (112, 134, 66)); y = 0
for r in rows: im.paste(r, (0, y)); y += r.height
im.save(out); print(im.size)
