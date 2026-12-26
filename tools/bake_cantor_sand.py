# THE CANTOR'S SAND FOR THE GAME (act1/cantor_fight_fx.gd): what his voice throws up, as the drawn plan has it (cantor_fight_drawn_kit.py paints both), in few small pictures; and the
# patterns it runs together into are tools/bake_cantor_plates.py's.
#   python3 tools/bake_cantor_sand.py        writes godot/assets/act1/cantor_sand.png, .json
import json, math, random, sys, types
import numpy as np
from PIL import Image
sys.path.insert(0, 'tools'); src = open('tools/cantor_fight_drawn_kit.py').read()
# (the kit without the plan's own actors and hero)
src = src.replace("S = sys.argv[1]\nA = json.load(open(f'{S}/act/actors.json'))", 'A = {}'); kit = types.ModuleType('kit'); exec(compile(src, 'kit', 'exec'), kit.__dict__)
W, H = 220, 200
def panel(seed): p = kit.Panel.__new__(kit.Panel); p.k = 1; p.W, p.H, p.w, p.h = W, H, W, H; p.R = random.Random(seed); p.seed = seed; p.dusk = 0; p.yy, p.xx = np.mgrid[0:H, 0:W].astype(np.float32); p.floor = np.ones((H, W), np.float32); p.lit = np.ones((H, W, 3), np.float32); p.H_ = np.zeros((H, W), np.float32); p.shade = np.zeros((H, W), np.float32); p.items = []; return p
pics = {}
def keep(name, im, ax, ay, lit=False):
    a = np.asarray(im).copy(); r, g, b = (a[..., i].astype(int) for i in range(3)); pk = (r > 170) & (g < 150) & (b > g - 25) & (r - g > 90) & (not lit); lum = np.clip((r + g + b) / 3 / 150, 0, 1.15)[..., None]; a[..., :3] = np.where(pk[..., None], np.clip(np.array([206, 158, 104]) * lum, 0, 255), a[..., :3]).astype(np.uint8)  # (its feet are sand too: no pink)
    a[..., 3] = np.where(a[..., 3] > 200, 255, np.where(a[..., 3] > 90, 170, 0)); im = Image.fromarray(a); bb = im.getchannel('A').getbbox() or (0, 0, 2, 2); bb = (bb[0] // 2 * 2, bb[1] // 2 * 2, (bb[2] + 1) // 2 * 2, (bb[3] + 1) // 2 * 2); pics.setdefault(name, []).append((im.crop(bb), ax - bb[0], ay - bb[1]))
def dust(p): im = Image.new('RGBA', (W, H)); [im.alpha_composite(a[0]) for _, k, a in sorted(p.items, key=lambda q: q[0]) if k == 'im' and a[0].size == (W, H)]; return im
X, Y = 110, 170
# THE GROUND BURSTS (cantor_plumes.py): a root out of a lit ring, a head that rolls over, thrown toward or away from us, half across, across the picture (to the right; the game turns
# it over); three different ones, fourteen moments (18 a second). THE FRONT OF HIS VOICE, a piece of it, breaking the way it runs on the screen (to the left, neither, to the right); two of each, five moments
import cantor_sheets as sheets, cantor_plumes as plumes
for d in range(3):
    for v in range(3):
        for i in range(plumes.FRAMES): keep(f'burst{d}{v}', plumes.plume(d / 2, v, i), plumes.X, plumes.Y, True)
for li, lean in enumerate((-0.72, 0.14, 0.72)):
    for v in range(2):
        for i in range(5): keep(f'front{li}{v}', sheets.front(lean, v, i), sheets.X, sheets.Y)
        # (his shout's: as high as he is)
        for i in range(5): keep(f'crest{li}{v}', plumes.crest(lean, v, i), plumes.X, plumes.Y, True)
# WHAT IS LEFT OF HIM: slivers of his pipes, scraps of his robe
for i in range(6): keep('splinter', plumes.splinter(i), plumes.X, plumes.Y, True)
for i in range(5): keep('rag', plumes.rag(i), plumes.X, plumes.Y, True)
# THE CHORD'S WALL: three kinds, three ways it leans
for li, lean in enumerate((-0.8, 0.12, 0.8)):
    for v in range(3):
        for i in range(5): keep(f'wall{li}{v}', plumes.wall(lean, v, i), plumes.X, plumes.Y, True)
def stone(name, w, h, seed, lean=0.0):
    p = panel(seed); p.stone(X, Y, w, h, seed, lean, up=1); im = Image.new('RGBA', (W, H)); s, x, y = p.items[-1][2]; im.paste(s, (int(x), int(y) + 1), s); keep(name, im, X, Y)
for i, (w, h, s) in enumerate(((58, 44, 3), (52, 46, 8), (60, 38, 12), (50, 42, 21))): stone('stone', w, h, s, 0.05)
for i in range(4): stone('perch', 46, 20, 40 + i)
for i in range(6): stone('bit', 8 + i % 3 * 4, 7 + i % 3 * 3, 60 + i)
# laid on one sheet
allp = [(n, i, *q) for n, L in pics.items() for i, q in enumerate(L)]; allp.sort(key=lambda q: -q[2].height); SW = 1024; x = y = row = 0; at = {}; place = []
for n, i, im, ax, ay in allp:
    if x + im.width > SW: x, y, row = 0, y + row + 2, 0
    place.append((im, x, y)); at.setdefault(n, {})[i] = [x, y, im.width, im.height, ax, ay]; x += im.width + 2; row = max(row, im.height)
sheet = Image.new('RGBA', (SW, y + row)); [sheet.paste(im, (a, b)) for im, a, b in place]
# ---- (the drawings his voice makes: tools/bake_cantor_plates.py; kept as they are) ----
OLD = json.load(open('godot/assets/act1/cantor_sand.json')); SPAN, cells = OLD['span'], OLD['cells']
sheet.save('godot/assets/act1/cantor_sand.png', optimize=True)
# (floor 8 painted anew stands at sunset: there the stones he sings his choir up on and the ones he breaks out are of its rock, gold above and wine in the shade)
RAMP = [(44, 24, 62), (74, 34, 74), (112, 46, 74), (144, 62, 72), (178, 94, 74), (200, 132, 98), (224, 168, 124)]
b = np.asarray(sheet).copy(); r = np.asarray(RAMP, float)
for n in ('stone', 'perch', 'bit'):
    for X0, Y0, w0, h0, _, _ in at[n].values():
        q = b[Y0:Y0 + h0, X0:X0 + w0]; lum = (q[..., :3] @ np.array([0.35, 0.5, 0.15])) / 255; k = np.clip(np.round((lum - 0.1) / 0.66 * 6), 0, 6).astype(int); q[..., :3] = r[k]
Image.fromarray(b).save('godot/assets/act1/cantor_sand_dusk.png', optimize=True)
json.dump({'pics': {n: [L[i] for i in range(len(L))] for n, L in at.items()}, 'span': SPAN, 'cells': cells, 'floor': OLD.get('floor', 7.1)}, open('godot/assets/act1/cantor_sand.json', 'w'), separators=(',', ':')); print('sheet', sheet.size, len(allp), 'pictures')
