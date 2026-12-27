# THE TROLL CHIEFTAIN AS THE GAME HAS HIM, UNCHANGED BY HIS REDRAW: every frame of every list from both his sides, as
# tools/godot_bake_chieftain.ts `today` paints them now, set beside the game's own (godot/assets/monsters/warchief.*), pixel by
# pixel, and each frame's size, anchor, lights and pool of light. (The game's were baked through a browser's canvas, which holds a
# colour multiplied by how opaque it is and gives it back so: a see-through pixel's colour a step off. The pictures painted now
# are taken through the same before they are set beside them.)
#   python3 tools/godot_chieftain_same.py <folder of the bake's `today`> [godot/assets/monsters]
import json
import sys

import numpy as np
from PIL import Image

new_dir = sys.argv[1]
old_dir = sys.argv[2] if len(sys.argv) > 2 else 'godot/assets/monsters'


def load(d):
    f = json.load(open(f'{d}/warchief.json'))
    at = f['at']
    where = {(at[i], at[i + 1], at[i + 2]): at[i + 3] for i in range(0, len(at), 4)}
    return f, where, {}


def pixels(d, f, sheets, fi, canvas=False):
    s, x, y, w, h, p = f['frames'][fi]
    if s not in sheets:
        sheets[s] = np.array(Image.open(f"{d}/{f['sheets'][s]}").convert('RGBA')).astype(np.int64)
    px = sheets[s][y:y + h, x:x + w].copy()
    if canvas:
        # (through a canvas: each colour multiplied by its alpha and rounded, then divided by it again and rounded)
        a = px[:, :, 3:4]
        c = px[:, :, :3]
        pm = np.floor(c * a / 255 + 0.5)
        px[:, :, :3] = np.where(a > 0, np.floor(pm * 255 / np.maximum(a, 1) + 0.5), c)
    return px.tobytes(), f['parts'][p]


a, wa, sa = load(old_dir)
b, wb, sb = load(new_dir)
bad = []
if a['lens'] != b['lens']:
    bad.append(f"lists' lengths: {a['lens']} / {b['lens']}")
for k in sorted(wa):
    if k not in wb:
        bad.append(f'{k}: not painted now')
        continue
    pa, qa = pixels(old_dir, a, sa, wa[k])
    pb, qb = pixels(new_dir, b, sb, wb[k], True)
    if pa != pb:
        bad.append(f'{k}: its pixels differ')
    if qa != qb:
        bad.append(f'{k}: its size, anchor or lights differ: {qa} / {qb}')
print(f"{len(wa)} frames of the game's Troll Chieftain set beside his pictures as painted now: {len(bad)} differ")
for line in bad[:20]:
    print('  ' + line)
sys.exit(1 if bad else 0)
