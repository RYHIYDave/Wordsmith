# THE GUESTS OF THE PRINCE'S NEW FIGHT, and his mask on another's face, in one small sheet of one byte a dot (godot/assets/monsters/prince_fight_fx.*): four of the
# Masque's own dancers (their pictures in godot/assets/monsters/dancer*.png), turning, thrusting and falling: a third of a megabyte where their whole sheets are thirty.
#   npx tsx tools/prince_fight_masks.ts <dir>;  npx tsx tools/prince_fight_thrust.ts <dir>;  python3 tools/prince_fight_guests.py <dir>
import json, sys
import numpy as np
from PIL import Image
D = 'godot/assets/monsters/'; LOOKS = ['dancer_4', 'dancer_1', 'dancer_8', 'dancer_3']; pics = []; names = {}
for n in LOOKS:
    j = json.load(open(D + n + '.json')); sh = [Image.open(D + s).convert('RGBA') for s in j['sheets']]; at = np.array(j['at']).reshape(-1, 4); lists = [q['name'] for q in json.load(open(D + 'lists.json'))['dancer']['lists']]
    def get(l, side, i):
        f = [q[3] for q in at if q[0] == side and q[1] == lists.index(l) and q[2] == i][0]; q = j['frames'][f]; p = j['parts'][q[5]]; return np.asarray(sh[q[0]].crop((q[1], q[2], q[1] + q[3], q[2] + q[4]))).copy(), round(p['ax'] * 2), round(p['ay'] * 2)
    ln = j['lens'][0]; print(n, dict(zip(lists, ln)))
    for key, l, sides, count in (('turn', 'waltz', [0], 12), ('stand', 'idle', range(4), 1), ('fall', 'die', [0], 8)):
        m = ln[lists.index(l)]
        for s in sides:
            idx = [round(k * m / count) for k in range(count)] if key == 'turn' else [0] if key == 'stand' else [min(m - 1, round(4 + k * (m - 5) / (count - 1))) for k in range(count)]
            for i in idx: names.setdefault(f'{n}:{key}:{s}', []).append(len(pics)); pics.append(get(l, s, min(i, m - 1)))
T = json.load(open(f'{sys.argv[1]}/at.json'))
for n in LOOKS:
    for s in range(8):
        for k in range(3): q = f'{n}-{k}-{s}'; names.setdefault(f'{n}:thrust:{s}', []).append(len(pics)); pics.append((np.asarray(Image.open(f'{sys.argv[1]}/{q}.png').convert('RGBA')).copy(), *T[q]))
for s in range(8): im = Image.open(f'{sys.argv[1]}/m{s}.png').convert('RGBA'); names.setdefault('mask', []).append(len(pics)); pics.append((np.asarray(im).copy(), im.width // 2, im.height // 2))
allc = np.concatenate([p[0].reshape(-1, 4) for p in pics]); allc = allc[allc[:, 3] > 60]; allc[:, 3] = np.where(allc[:, 3] > 200, 255, 150)
u, c = np.unique(allc, axis=0, return_counts=True); o = np.argsort(-c); u = u[o]; ink = u[:255].astype(int); print(len(u), 'colours')
def index(p):
    h, w, _ = p.shape; q = p.reshape(-1, 4).astype(int); out = np.zeros(len(q), np.uint8); on = q[:, 3] > 60; v = q[on]; v[:, 3] = np.where(v[:, 3] > 200, 255, 150); uu, inv = np.unique(v, axis=0, return_inverse=True); d = ((uu[:, None, :] - ink[None]) ** 2 * [2, 3, 2, 1]).sum(-1); out[on] = d.argmin(1)[inv.ravel()] + 1; return out.reshape(h, w)
W = 1024; x = y = row = 0; pos = []; order = sorted(range(len(pics)), key=lambda i: -pics[i][0].shape[0]); place = {}
for i in order:
    h, w, _ = pics[i][0].shape
    if x + w + 1 > W: x = 0; y += row + 1; row = 0
    place[i] = (x, y); x += w + 1; row = max(row, h)
S = np.zeros((y + row, W), np.uint8); fr = []
for i, (p, ax, ay) in enumerate(pics): X, Y = place[i]; h, w, _ = p.shape; S[Y:Y + h, X:X + w] = index(p); fr.append([X, Y, w, h, ax, ay])
Image.fromarray(S, 'L').save(D + 'prince_fight_fx-0.png', optimize=True); I = np.zeros((1, 256, 4), np.uint8); I[0, 1:len(ink) + 1] = ink; Image.fromarray(I, 'RGBA').save(D + 'prince_fight_fx_ink.png')
json.dump({'pics': names, 'frames': fr}, open(D + 'prince_fight_fx.json', 'w'), separators=(',', ':')); print(len(pics), 'pictures', S.shape)
