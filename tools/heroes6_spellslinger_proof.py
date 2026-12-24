# THE GUNSLINGER READ BACK from his baked files as the game reads them (keys, packs, lists, inks): a sheet to look at, and what stands still while he stands.
#   python3 tools/heroes6_spellslinger_proof.py <out.png>
import json, sys
import numpy as np
from PIL import Image
D = 'godot/assets/heroes/'; J = json.load(open(D + 'spellslinger_anew.json'))
INK = np.array([[int(c[i:i + 2], 16) for i in (1, 3, 5)] + [0 if c.endswith('00') and len(c) == 9 else 255] for c in J['inks']], 'uint8')
SH = {}; AT = {}
for pi, p in enumerate(J['packs']):
    for i in range(0, len(p['at']), 5): AT[tuple(p['at'][i:i + 4])] = (pi, p['at'][i + 4])
for k, key in enumerate(J['keys']):
    miss = [(s, l, f) for s, ls in enumerate(key['lens']) for l, n in enumerate(ls) for f in range(n) if (k, s, l, f) not in AT]
    print(key['place'], 'pictures', sum(map(sum, key['lens'])), 'missing', len(miss), miss[:3])
def pic(k, s, name, f, ink=INK):
    pi, n = AT[(k, s, J['lists'][name]['at'], f)]; p = J['packs'][pi]
    if p['sheet'] not in SH: SH[p['sheet']] = np.asarray(Image.open(D + p['sheet']))
    x, y, w, h, part = p['frames'][n]; a = J['parts'][part]
    return Image.fromarray(ink[SH[p['sheet']][y:y + h, x:x + w]]), int(a['ax'] * 2), int(a['ay'] * 2)
def lamps(n, look=0):
    k = INK.copy()
    for i in range(6):
        for j in range(4): c = J['lamps']['on' if i < n else 'out'][j]; k[J['lamps']['inks'][i][j]][:3] = [int(c[q:q + 2], 16) for q in (1, 3, 5)]
    w = J['wands']['looks'][look]
    for part in ('bone', 'light'):
        for j, c in enumerate(w[part]): k[J['wands'][part][j]][:3] = [int(c[q:q + 2], 16) for q in (1, 3, 5)]
    return k
im = Image.new('RGB', (12 * 200, 8 * 170), '#45434f')
def lay(c, r, p, tip=None):
    q, ax, ay = p; x, y = c * 200 + 90 - ax, r * 170 + 135 - ay; im.paste(q, (x, y), q)
    if tip:
        for d in range(-4, 5):
            for X, Y in ((d, 0), (0, d)):
                if abs(d) > 2: im.putpixel((int(c * 200 + 90 + tip[0] * 2 + X), int(r * 170 + 135 + tip[1] * 2 + Y)), (255, 80, 80))
for c in range(7): lay(c, 0, pic(0, 2, 'stand', c * 3, lamps(6 - c)))
for c in range(4): lay(7 + c, 0, pic(0, 0, 'stand', 0, lamps(6, c)))
for s in range(8):
    for r, n in enumerate(('tap1', 'tap2', 'tap3')): i = round(J['lists'][n]['hit'] * 30); lay(s, 1 + r, pic(0, s, n, i), J['lists'][n]['tip'][s][i])
    lay(s, 4, pic(0, s, 'big_on', 0), J['lists']['big_on']['tip'][s][0]); lay(s, 5, pic(1, s, 'town_stand', 5)); lay(s, 6, pic(0, s, 'roll', 4)); lay(s, 7, pic(0, s, 'fall', 34))
for r, n in enumerate(('reload', 'hold_on', 'big_in', 'big_end', 'struck_f', 'struck_b', 'stand3')):
    for c in range(4): lay(8 + c, 1 + r, pic(0, 0, n, min(J['lists'][n]['n'] - 1, round(c * (J['lists'][n]['n'] - 1) / 3))))
im.save(sys.argv[1])
for s in (0, 1):
    F = []
    for f in range(24): q, ax, ay = pic(0, s, 'stand', f); a = np.zeros((176, 176, 4), 'uint8'); a[130 - ay:130 - ay + q.height, 84 - ax:84 - ax + q.width] = np.asarray(q); F.append(a)
    blink = sum(int(((F[i] != F[i - 1]).any(2) & (F[(i + 1) % 24] == F[i - 1]).all(2)).sum()) for i in range(24)); move = sum(int((F[i] != F[i - 1]).any(2).sum()) for i in range(24))
    print('standing, side', s, ': dots that change a picture', move // 24, ', that change and change straight back', blink // 24, 'of', int((F[0][..., 3] > 0).sum()))
# where the table says a wand's light is, is there light? (hidden behind him it is not)
G = set(J['wands']['light']); bad = seen = 0
for n, L in J['lists'].items():
    if n.startswith('town') or n in ('fall', 'roll', 'stand3'): continue
    for s in range(8):
        for i in range(L['n']):
            pi, m = AT[(0, s, L['at'], i)]; p = J['packs'][pi]; x, y, w, h, part = p['frames'][m]; a = J['parts'][part]; d = SH.setdefault(p['sheet'], np.asarray(Image.open(D + p['sheet'])))[y:y + h, x:x + w]
            X, Y = (a['ax'] + L['tip'][s][i][0]) * 2, (a['ay'] + L['tip'][s][i][1]) * 2; ys, xs = np.where(np.isin(d, list(G)))
            if len(xs): seen += 1; bad += np.hypot(xs + .5 - X, ys + .5 - Y).min() > 5
print('the light where the lists say it is:', seen - bad, 'of', seen, 'pictures; the rest have it hidden behind him')
