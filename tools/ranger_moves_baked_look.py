# THE RANGER'S NEW MOVES OUT OF HIS BAKED FILES, a row to each bow (no feather: the game hangs it on).   python3 tools/ranger_moves_baked_look.py <out.png>
import json, sys
from PIL import Image, ImageDraw
A = 'godot/assets/heroes/'; G = ['ranger_moves'] + ['ranger_moves-' + b for b in ('fledgling', 'longshot', 'poachers', 'rainwalker', 'runnersbow', 'threefold')]
SHOW = [('tap1', 9, 7), ('tap1', 10, 7), ('tap2', 9, 0), ('tap3', 12, 7), ('hold', 5, 0), ('hold', 11, 7), ('roll', 3, 7), ('roll', 9, 0), ('big_in', 4, 7), ('big_1', 0, 0), ('big_2', 0, 7), ('big_3', 2, 7), ('big_3', 2, 4), ('big_go', 1, 7), ('bar_on', 0, 7), ('bar_on', 5, 0), ('struck_f', 3, 0), ('fall', 17, 0), ('fall', 48, 4)]
o = Image.new('RGB', (len(SHOW) * 124, len(G) * 116), (62, 58, 84)); d = ImageDraw.Draw(o)
for r, g in enumerate(G):
    j = json.load(open(f'{A}{g}.json')); at = {}
    k = j['keys'][0]['at']
    for i in range(0, len(k), 4): at[(k[i + 1], k[i + 2], k[i])] = (j['sheets'][0], j['frames'][k[i + 3]][1:])
    for p in j['packs']:
        for i in range(0, len(p['at']), 5): _, s, l, f, n = p['at'][i:i + 5]; at[(l, f, s)] = (p['sheet'], p['frames'][n])
    im = {}
    for c, (l, f, s) in enumerate(SHOW):
        sh, (x, y, w, h, pt) = at[(j['names'][l], f, s)]; im.setdefault(sh, Image.open(A + sh).convert('RGBA')); P = j['parts'][pt]; q = im[sh].crop((x, y, x + w, y + h))
        o.paste(q, (round(c * 124 + 62 - P['ax'] * 2), round(r * 116 + 96 - P['ay'] * 2)), q)
    d.text((4, r * 116 + 2), g, '#e8e4f0')
o.save(sys.argv[1], optimize=True); print(o.size)
