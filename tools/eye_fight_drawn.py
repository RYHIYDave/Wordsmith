# THE DROWNED EYE: HE EATS THE FLOOR, DRAWN, as two pages, and his black shapes. Nothing of it is built.
#   (the hall's plates: floor 10 anew's own boss hall, without figures, once with no light under its water and once with all of it)
#   python3 tools/eye_fight_drawn.py prep <dir>;  node --import tsx tools/eye_fight_drawn.ts <dir>;  python3 tools/eye_fight_drawn.py page <dir> <out dir>
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
what, D = sys.argv[1:3]
HERO = 'godot/assets/heroes/'
# (which of the Warrior's pictures: standing, struck out, leaping, flung, running, looking up)
POSE = {'stand': 2340, 'stand2': 1960, 'back': 400, 'side': 435, 'lunge': 1340, 'lungeL': 540, 'leap': 1140, 'fly': 1040, 'flyL': 1080, 'run': 2160, 'runL': 1920, 'high': 545, 'highL': 285, 'chop': 270, 'low': 1200, 'up': 120, 'kneel': 1600, 'strikeL': 1914, 'cut': 255, 'away': 590, 'rollL': 1280}
def prep():
    os.makedirs(f'{D}/prep', exist_ok=True)
    J = json.load(open(HERO + 'warrior.json')); HS = [Image.open(HERO + n).convert('RGBA') for n in J['sheets']]; o = {'hero': {}}
    for n, i in POSE.items():
        f = J['frames'][i]; q = J['parts'][f[5]]; im = HS[f[0]].crop((f[1], f[2], f[1] + f[3], f[2] + f[4])); open(f'{D}/prep/hero_{n}.rgba', 'wb').write(im.tobytes()); o['hero'][n] = {'w': im.width, 'h': im.height, 'ax': round(q['ax'] * 2), 'ay': round(q['ay'] * 2)}
    if os.path.exists(f'{D}/plate/plate_c_0_bare.png'):
        a, b = (clean(Image.open(f'{D}/plate/plate_c_{k}_bare.png').convert('RGB')) for k in (0, 1)); open(f'{D}/prep/dark.rgb', 'wb').write(a.tobytes()); open(f'{D}/prep/lit.rgb', 'wb').write(b.tobytes())
        o['plate'] = {'w': a.width, 'h': a.height, **PLACE}
    json.dump(o, open(f'{D}/prep/prep.json', 'w'))
def clean(im):
    # (what stands or lies there today and is not the place: his own shadow and its ring, the hero's shade, the front stone and its kerbs, a long shade)
    g = np.asarray(im).copy(); rng = np.random.RandomState(3)
    def patch(x, y, w, h, dx, dy=0, rag=10):
        for j in range(y, min(y + h, g.shape[0])):
            l, r = rng.randint(0, rag + 1), rng.randint(0, rag + 1); g[j, x + l:x + w - r] = g[j + dy, x + l + dx:x + w - r + dx]
    patch(428, 74, 412, 212, 420, 0, 14); patch(604, 384, 120, 46, 195, 0, 0); patch(588, 432, 168, 100, 195, 0, 0); patch(313, 434, 182, 58, 163, 0, 0)
    return Image.fromarray(g)
PLACE = {'x': 633, 'y': 428, 'k': 1.0}
if what == 'prep': prep()
