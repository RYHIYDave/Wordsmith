# The tables of docs/audit/2026-12-24/heroes6/cleric/BAKED.md, read from the baked files themselves:   python3 tools/heroes6_cleric_baked.py
import glob, json, os
D = 'godot/assets/heroes/'
SIDES = ['front', 'back', 'toward', 'frontL', 'sideL', 'backL', 'away', 'side']
WHAT = {
    'stand': 'stands and breathes', 'stand2': 'a habit: she looks into her coals', 'stand3': 'a habit: she runs the chain through her hand', 'run': 'runs',
    'tap1': 'first swing', 'tap2': 'second, back across', 'tap3': 'third, down', 'hold': 'the ward goes up', 'hold_on': 'the ward held (its first 8 are the raising)',
    'hold_end': 'the ward let go, as a blow', 'roll': 'the roll', 'big_in': 'Judgement begins', 'big_1': 'first circle', 'big_2': 'second (first 12: the change to it)',
    'big_3': 'third (first 12: the change to it)', 'big_go': 'Judgement comes down', 'big_end': 'gets up from it', 'struck_f': 'struck from the front',
    'struck_b': 'struck from behind', 'fall': 'falls', 'town_stand': 'stands in town', 'town_walk': 'walks in town', 'card': 'the card: stands, a look at the coals, stands'}
d = json.load(open(D + 'cleric_anew.json'))
L = d['lists']
print('| list | what | pictures | seconds | the blow lands in picture (counted from 0) | seconds | goes round from picture |\n|---|---|---|---|---|---|---|')
for n, l in L.items():
    print('| `%s` | %s | %d | %.3f | %s | %s | %s |' % (n, WHAT[n], l['n'], l['secs'], l.get('hit_picture', ''), l.get('hit', ''), round(l['loop'] * 30) if 'loop' in l else ''))
print('\nWhere the iron is in the picture the blow lands in (game pixels from her foot, x to the right, y down):\n')
print('| list | ' + ' | '.join('%d %s' % (i, s) for i, s in enumerate(SIDES)) + ' |\n|---' * 1 + '|---' * 8 + '|')
for n, l in L.items():
    if 'hit_picture' in l:
        print('| `%s` | ' % n + ' | '.join('%g, %g' % tuple(l['tip'][s][l['hit_picture']]) for s in range(8)) + ' |')
print('\n| file | pictures | sheets held | dots held | packs, all eight sides together (one side is an eighth) | files | json |\n|---|---|---|---|---|---|---|')
import struct
def dots(f):
    with open(f, 'rb') as h: b = h.read(24)
    w, t = struct.unpack('>II', b[16:24]); return w * t
total = 0
for g in ['cleric_anew', 'cleric_anew-star', 'cleric_anew-flanges', 'cleric_anew-bones']:
    j = json.load(open(D + g + '.json'))
    files = set(j['sheets']) | {p['sheet'] for p in j['packs']}
    size = sum(os.path.getsize(D + f) for f in files); js = os.path.getsize(D + g + '.json'); total += size + js
    kinds = {}
    for p in j['packs']: kinds[p['name'].split(':')[0]] = kinds.get(p['name'].split(':')[0], 0) + dots(D + p['sheet'])
    print('| `%s` | %d | %d | %.2f MB | %s | %.2f MB | %.2f MB |' % (g, len(j['frames']) + sum(len(p['frames']) for p in j['packs']), len(j['sheets']), sum(dots(D + f) for f in j['sheets']) / 1048576,
          ', '.join('%s %.2f MB' % (k, v / 1048576) for k, v in kinds.items()), size / 1048576, js / 1048576))
fx = sum(os.path.getsize(f) for f in glob.glob(D + 'cleric_anew_fx*') if not f.endswith('.import')); total += fx
print('| `cleric_anew_fx`, `_frost`, `_storm` | | 1 each | %s | | %.2f MB (all three, json and all) | |' % (', '.join('%.2f MB' % (dots(D + 'cleric_anew_fx%s-0.png' % e) / 1048576) for e in ('', '_frost', '_storm')), fx / 1048576))
print('\nAll of it on disk: %.2f MB.' % (total / 1048576))
