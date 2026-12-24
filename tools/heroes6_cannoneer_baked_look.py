# THE CANNONEER AS BAKED: put together again from godot/assets/heroes/cannoneer_anew*.json and the sheets and nothing else, as the game will have to.
#   python3 tools/heroes6_cannoneer_baked_look.py <out.png>
import json, os, sys
import numpy as np
from PIL import Image
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/godot/assets/heroes'; SH = {}
ORDER = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side']
def sheet(f):
    if f not in SH: SH[f] = np.asarray(Image.open(f'{D}/{f}'))
    return SH[f]
class Group:
    """One file as the game reads it (godot/scripts/baked_hero.gd): picture by place, side, list, number."""
    def __init__(s, name):
        J = s.J = json.load(open(f'{D}/{name}.json')); s.at = {}; s.names = J['names']; s.lists = J['lists']
        for k in J['keys']:
            a = k['at']
            for i in range(0, len(a), 4): f = J['frames'][a[i + 3]]; s.at[(k['place'], *a[i:i + 3])] = (J['sheets'][f[0]], *f[1:])
        for P in J['packs']:
            a = P['at']
            for i in range(0, len(a), 5): s.at[(J['keys'][a[i]]['place'], *a[i + 1:i + 4])] = (P['sheet'], *P['frames'][a[i + 4]])
    def lay(s, o, place, side, name, i, x, y, inks):
        f, sx, sy, w, h, p = s.at[place, side, s.names[name], i]; q = s.J['parts'][p]; c = Image.fromarray(inks[sheet(f)[sy:sy + h, sx:sx + w]], 'RGBA'); o.paste(c, (round(x - 2 * q['ax']), round(y - 2 * q['ay'])), c)
BODY = Group('cannoneer_anew'); KEGS = [Group(f'cannoneer_anew-keg{k}') for k in (1, 2, 3)]; THINGS = Group('cannoneer_anew-things')
INKS = {k: np.array([[int(h[i:i + 2], 16) for i in (1, 3, 5, 7)] for h in v], np.uint8) for k, v in BODY.J['looks'].items()}
def him(o, l, sd, i, x, y, kegs=3, look='dockside', place='dungeon'):
    si = ORDER.index(sd)
    for g in [BODY, *KEGS[:kegs]]: g.lay(o, place, si, l, i, x, y, INKS[look])
    t = BODY.lists[l]['tip'][si][i]; return x + 2 * t[0], y + 2 * t[1]
def thing(o, n, i, x, y, look='dockside'): THINGS.lay(o, 'things', 0, n, i, x, y, INKS[look])
if __name__ == '__main__':
    o = Image.new('RGB', (1280, 1560), (54, 50, 78)); y = 100; L = BODY.lists
    for q, (l, i) in enumerate([('stand', 0), ('run', 4), ('tap1', round(L['tap1']['hit'] * 30)), ('town_stand', 0), ('big_go', 7)]):
        for n, sd in enumerate(ORDER):
            x = 70 + n * 155; mx, my = him(o, l, sd, i, x, y, 3 - q % 4 if l != 'tap1' else 3, list(INKS)[q % 4], 'town' if l == 'town_stand' else 'dungeon')
            if l == 'tap1': thing(o, f'flash_{sd}', 2, mx, my)
        y += 130
    for n, i in enumerate((0, 6, 12, 18, 23)): thing(o, 'keg_lit', i, 60 + n * 45, y - 40)
    thing(o, 'keg', 0, 300, y - 40); thing(o, 'ball', 0, 340, y - 45); thing(o, 'ball_big', 1, 370, y - 45)
    for n, k in enumerate(INKS): thing(o, 'gun_icon', 0, 440 + n * 90, y - 50, k); thing(o, 'gun_floor', 0, 830 + n * 90, y - 40, k)
    y += 90
    for n, i in enumerate((0, 1, 2, 4, 7, 10)):
        x = 110 + n * 210; thing(o, 'burst_floor', i, x, y + 20); him(o, 'struck_f', 'front', 3, x + 50, y, 0); thing(o, 'burst', i, x, y + 20)
    y += 330
    for n, i in enumerate((1, 3, 6)): thing(o, f'burst_big_{n + 1}_floor', i, 180 + n * 430, y); thing(o, f'burst_big_{n + 1}', i, 180 + n * 430, y)
    for n, i in enumerate(range(0, 34, 4)): him(o, 'ready', 'front', i, 70 + n * 140, y + 330, place='card')
    o.save(sys.argv[1])
