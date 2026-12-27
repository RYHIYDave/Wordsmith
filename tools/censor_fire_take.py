# THE NEW FIRE, FOR THE CENSOR'S INK:  python3 tools/censor_fire_take.py <fire.png> <fire.json>     -> godot/assets/fx/censor_anew_flames.png
# <fire.*>: godot/assets/attacks/fire.png and .json of art/attacks-anew (5cd55080; tools/fire_paint.py there paints them, one byte a dot: which tone of eight). Its five
# standing flames, twelve pictures each, a row a flame; above in fire's own tones (swipe_true.gd TONES "blaze"), below in greys, to be coloured by any other word.
import json, sys
from PIL import Image, ImageColor
im = Image.open(sys.argv[1]); J = json.load(open(sys.argv[2]))['pics']; W, H = 48, 68
BLAZE = ['#fffbe6', '#ffe98a', '#ffc23a', '#ff8a1e', '#e84a14', '#96221a', '#2c1a26', '#d8481a']
GREY = ['#ffffff', '#f4f4f4', '#dcdcdc', '#b8b8b8', '#8c8c8c', '#585858', '#201c26', '#808080']
out = Image.new('RGBA', (12 * W, 10 * H)); px = im.load(); o = out.load()
for half, tones in enumerate((BLAZE, GREY)):
    T = [ImageColor.getrgb(t) + (255,) for t in tones]
    for f in range(5):
        at = J[f'flame{f}']['at']
        for n in range(12):
            for y in range(H):
                for x in range(W):
                    v = int(px[at[2 * n] + x, at[2 * n + 1] + y] / 25 + 0.5)
                    if v: o[n * W + x, (half * 5 + f) * H + y] = T[min(8, v) - 1]
out.save('godot/assets/fx/censor_anew_flames.png', optimize=True); print(out.size)
