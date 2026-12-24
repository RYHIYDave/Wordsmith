# HER NEW MOVES READ BACK FROM THE FILES THE GAME READS, a row to a staff, over the new floor 1; and how two pictures are laid together, in ten lines.
#   python3 tools/mage_moves_baked.py <bg: floor1_first.png> <out.png>
import json, sys
from PIL import Image
D = 'godot/assets/heroes/'
class Moves:
    def __init__(s, g):
        s.j = json.load(open(f'{D}{g}_moves.json')); s.at = {}; s.im = {}
        a = s.j['keys'][0]['at']; [s.at.__setitem__(tuple(a[i:i + 3]), s.j['frames'][a[i + 3]]) for i in range(0, len(a), 4)]; s.sheet = lambda n: s.im.setdefault(n, Image.open(D + n).convert('RGBA'))
        s.names = s.j['names']; s.packs = {(p['at'][i + 1], p['at'][i + 2], p['at'][i + 3]): (p['sheet'], p['frames'][p['at'][i + 4]]) for p in s.j['packs'] for i in range(0, len(p['at']), 5) if p['at'][i] == 0}
    def lay(s, on, side, name, pic, x, y):
        k = (side, s.names[name], pic)
        if k in s.packs: n, (a, b, w, h, p) = s.packs[k]
        else: q, a, b, w, h, p = s.at[k]; n = s.j['sheets'][q]
        t = s.sheet(n).crop((a, b, a + w, b + h)); q = s.j['parts'][p]; on.alpha_composite(t, (round(x - q['ax'] * 2), round(y - q['ay'] * 2)))
if __name__ == '__main__':
    bg = Image.open(sys.argv[1]).convert('RGBA'); own, bare = Moves('mage'), Moves('mage-bare'); STAFFS = ['', 'crook', 'ebb', 'icicle', 'resonance', 'rod', 'walkingstick']
    SHOW = [('tap1', 5, 7), ('tap2', 5, 0), ('tap3', 5, 3), ('hold', 6, 7), ('hold', 8, 0), ('roll', 4, 0), ('big_on', 6, 7), ('big_on', 43, 1), ('big_walk', 4, 4), ('struck_f', 3, 2), ('fall', 30, 0)]
    W, H = 132, 116; out = Image.new('RGBA', (len(SHOW) * W, len(STAFFS) * H)); floor = bg.crop((880, 250, 880 + W, 250 + H))
    for r, st in enumerate(STAFFS):
        for c, (n, i, side) in enumerate(SHOW):
            cell = Image.new('RGBA', (W + 160, H + 160)); cell.paste(floor, (80, 80)); x, y = 80 + W // 2 + (-12 if side in (0, 1, 7) else 12 if side in (3, 4, 5) else 0), 80 + 92
            if not st: own.lay(cell, side, n, i, x, y)
            else: bare.lay(cell, side, n, i, x, y); Moves.lay(L := globals().setdefault('S_' + st, Moves('mage-' + st)), cell, side, n, i, x, y)
            out.paste(cell.crop((80, 80, 80 + W, 80 + H)), (c * W, r * H))
    out.convert('RGB').resize((out.width * 2, out.height * 2), 0).save(sys.argv[2], optimize=True)
