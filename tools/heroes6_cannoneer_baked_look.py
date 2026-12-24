# THE CANNONEER AS BAKED: put together again from godot/assets/heroes/cannoneer_anew.json and its sheets and nothing else, as the game will have to.
#   python3 tools/heroes6_cannoneer_baked_look.py <out.png>
import json, os, sys
import numpy as np
from PIL import Image
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/godot/assets/heroes'; J = json.load(open(f'{D}/cannoneer_anew.json')); SH = {}
def sheet(pk, s):
    f = J['packs'][pk][s]
    if f not in SH: SH[f] = np.asarray(Image.open(f'{D}/{f}'))
    return SH[f]
def colours(look): c = [[int(h[i:i + 2], 16) for i in (0, 2, 4, 6)] for h in J['colours']]; [c.__setitem__(int(k), [int(v[i:i + 2], 16) for i in (0, 2, 4, 6)]) for k, v in J['looks'][look].items()]; return np.array(c, np.uint8)
def lay(o, pk, r, x, y, cl):
    if not r: return
    s, sx, sy, w, h, ox, oy = r; p = Image.fromarray(cl[sheet(pk, s)[sy:sy + h, sx:sx + w]], 'RGBA'); o.paste(p, (x + ox, y + oy), p)
def him(o, l, sd, i, x, y, kegs=3, look='dockside'):
    L = J['lists'][l]; b, ks, m = L['sides'][sd][i]; cl = colours(look); pk = L['pack'] + (f'_{sd}' if L.get('by_side') else ''); lay(o, pk, b, x, y, cl)
    for k in ks[:kegs]: lay(o, pk, k, x, y, cl)
    return x + m[0], y + m[1]
def thing(o, n, i, x, y, look='dockside'): T = J['things'][n]; lay(o, T['pack'], T['pics'][i], round(x), round(y), colours(look))
if __name__ == '__main__':
    o = Image.new('RGB', (1280, 1330), (54, 50, 78)); y = 100
    for q, (l, i) in enumerate([('stand', 0), ('run', 4), ('tap1', J['lists']['tap1']['hit']), ('town_stand', 0)]):
        for n, sd in enumerate(J['order']):
            x = 70 + n * 155; mx, my = him(o, l, sd, i, x, y, 3 - q % 4 if l != 'tap1' else 3, list(J['looks'])[q])
            if l == 'tap1': thing(o, f'flash_{sd}', 2, mx, my)
        y += 130
    for n, i in enumerate((0, 6, 12, 18, 23)): thing(o, 'keg_lit', i, 60 + n * 45, y - 40)
    thing(o, 'keg', 0, 300, y - 40); thing(o, 'ball', 0, 340, y - 45); thing(o, 'ball_big', 1, 370, y - 45)
    for n, k in enumerate(J['looks']): thing(o, 'gun_icon', 0, 440 + n * 90, y - 50, k); thing(o, 'gun_floor', 0, 830 + n * 90, y - 40, k)
    y += 60
    for n, i in enumerate((0, 2, 4, 7, 10, 13)): thing(o, 'burst', i, 90 + n * 180, y + 20)
    y += 400
    for n, i in enumerate((1, 3, 5)): thing(o, f'burst_big_{n + 1}', i, 180 + n * 400, y - 40)
    for n, i in enumerate(range(0, 34, 4)): him(o, 'ready', 'front', i, 70 + n * 140, y + 170)
    o.save(sys.argv[1])
