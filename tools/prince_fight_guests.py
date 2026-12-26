# THE GUESTS OF THE PRINCE'S NEW FIGHT, and his mask on another's face, in one small sheet of one byte a dot (godot/assets/monsters/prince_fight_fx.*): four of the palace's
# guests as they are painted anew, turning, on guard, thrusting, falling (tools/prince_fight_thrust.ts).
#   npx tsx tools/prince_fight_masks.ts <dir>;  npx tsx tools/prince_fight_thrust.ts <dir>;  python3 tools/prince_fight_guests.py <dir>
import json, sys
import numpy as np
from PIL import Image
D = 'godot/assets/monsters/'; pics = []; names = {}
T = json.load(open(f'{sys.argv[1]}/at.json'))
for q, a in T.items():
    n, what, side, _ = q.split('-'); names.setdefault(f'{n}:{what}:{side}', []).append(len(pics)); pics.append((np.asarray(Image.open(f'{sys.argv[1]}/{q}.png').convert('RGBA')).copy(), *a))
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
