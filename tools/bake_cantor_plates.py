# THE DRAWINGS HIS VOICE MAKES IN THE SAND (act1/cantor_fight_fx.gd PLATE): three, each one closed figure that fits the round floor of his gorge, its middle in the middle, the same on the left as on the
# right; no line ends anywhere, and none lies in the entry. A small map each of how high the sand lies; the rules read the same maps.
#   python3 tools/bake_cantor_plates.py        writes godot/assets/act1/cantor_plates.png and the `cells`, `span` and `floor` of cantor_sand.json
# (bake_cantor_sand.py paints everything else of his sand and leaves these be.)
import json, math
import numpy as np
from PIL import Image
N, SPAN = 256, 21.0
FLOOR = 7.1    # the round of his floor, tiles (check_cantor_fight.gd --what=ground)
REACH = 9.2    # as far as the sand answers him (cantor_fight_fx.gd SINGS)
yy, xx = np.mgrid[0:N, 0:N]; tx, ty = (xx + 0.5) / N * SPAN - SPAN / 2, (yy + 0.5) / N * SPAN - SPAN / 2
# (as one sees it: x across, y down, 1 the floor's rim)
SX, SY = (tx - ty) / math.sqrt(2) / FLOOR, (tx + ty) / math.sqrt(2) / FLOOR
T = np.linspace(0, 2 * np.pi, 120, endpoint=False)
ring = lambda x, y, a, b: [(x + a * math.cos(t), y + b * math.sin(t)) for t in T]
turned = lambda f: [(f(t) * math.cos(t), f(t) * math.sin(t)) for t in T]
def petal(turn, r0, r1, w):
    P = []
    for t in T: u = (1 - math.cos(t)) / 2; x = r0 + (r1 - r0) * u; y = w * math.sin(t) * (0.62 + 0.55 * u); P.append((x * math.cos(turn) - y * math.sin(turn), x * math.sin(turn) + y * math.cos(turn)))
    return P
# (each: how broad its ridges are, tiles; its closed lines)
PLATES = [
    # the drawn plan's: a ring like a rounded square, in it a loop with four lobes, in that a small eye
    (0.39, [turned(lambda t: 0.73 / (abs(math.cos(t)) ** 5 + abs(math.sin(t)) ** 5) ** 0.2), turned(lambda t: 0.455 - 0.135 * math.cos(4 * t)), ring(0, 0, 0.17, 0.12)]),
    # a flower of six petals round a ring
    (0.32, [ring(0, 0, 0.21, 0.21)] + [petal(i * math.pi / 3, 0.31, 0.95, 0.215) for i in range(6)]),
    # two rings that cross, and an eye where they meet
    (0.37, [ring(-0.29, 0, 0.63, 0.63), ring(0.29, 0, 0.63, 0.63), ring(0, 0, 0.15, 0.15)]),
]
def far(lines):
    d = np.full((N, N), 99.0)
    for P in lines:
        for (ax, ay), (bx, by) in zip(P, P[1:] + P[:1]):
            ux, uy = bx - ax, by - ay; t = np.clip(((SX - ax) * ux + (SY - ay) * uy) / (ux * ux + uy * uy or 1e-9), 0, 1); d = np.minimum(d, np.hypot(SX - ax - ux * t, SY - ay - uy * t))
    return d * FLOOR
out, cells, st = [], [], SPAN / N
for k, (wide, lines) in enumerate(PLATES):
    d = far(lines); h = np.clip(1.3 - d / wide, 0, 1) ** 0.8; out.append(Image.fromarray((h * 255).astype(np.uint8)))
    # the bare fields' middles: [x, y, how far to the nearest ridge], tiles from the middle
    away = np.maximum(d - wide * 1.2, 0); E = np.where(np.hypot(tx, ty) < REACH - 0.3, away, 0); L = []
    while True:
        i, j = np.unravel_index(np.argmax(E), E.shape)
        if E[i, j] < 0.3: break
        L.append([round(float(tx[i, j]), 2), round(float(ty[i, j]), 2), round(float(min(1.4, E[i, j] + 0.3)), 2)]); E[np.hypot(tx - tx[i, j], ty - ty[i, j]) < 1.7] = 0
    cells.append(L); print('plate', k, len(L), 'fields; on the floor quiet', round(100 * float((h >= 0.2)[np.hypot(tx, ty) < FLOOR].mean())), 'of 100; the farthest from a ridge there', round(float(away[np.hypot(tx, ty) < FLOOR].max()), 2), 'tiles')
Image.merge('RGB', out).save('godot/assets/act1/cantor_plates.png')
p = 'godot/assets/act1/cantor_sand.json'; D = json.load(open(p)); D.update(span=SPAN, cells=cells, floor=FLOOR); json.dump(D, open(p, 'w'), separators=(',', ':'))
