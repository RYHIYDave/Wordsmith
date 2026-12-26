# THE CANTOR'S SAND FOR THE GAME (act1/cantor_fight_fx.gd), painted by tools/cantor_thrown.py: what is thrown up of it, in pictures; the waves that run out over the ground are a shader (act1/cantor_wave.gd).
#   python3 tools/bake_cantor_sand.py        writes godot/assets/act1/cantor_sand.png, .json
#   crownB, crownF  the crown under his bell, what is behind it and what is before it (18 pictures, 30 a second); fan0a.. thrown one way (0 across the picture to the right, 1 half away, 2 away,
#   3 half toward us, 4 toward us; the game turns the first two and the fourth over for the left), two of each; perch the stones his singers stand on; bit clods and splinters of rock that fly;
#   splinter bits of his pipes that fly; length, cloth what is left of him: great lengths of them, broken off, and three pieces of his robe, flies the same in the air, two of each; old old pipes of
#   his, half buried, at the rim of his yard; half a singer's pipe, broken in two; grave where a wave went over him (in the light, in the shade)
import json, sys
from multiprocessing import Pool
from PIL import Image
sys.path.insert(0, 'tools')
import cantor_thrown as C

def cut(a, ax, ay):
    im = Image.fromarray(a); bb = im.getchannel('A').getbbox() or (0, 0, 2, 2); bb = (bb[0] // 2 * 2, bb[1] // 2 * 2, (bb[2] + 1) // 2 * 2, (bb[3] + 1) // 2 * 2)
    return im.crop(bb), ax - bb[0], ay - bb[1]
WAYS = [0.0, -0.80, -1.57, 0.80, 1.57]
def one(q):
    kind, i, j = q
    if kind.startswith('crown'):
        P = C.crown((i + 1) / 30.0, seed=3, half=-1 if kind == 'crownB' else 1); return (kind, i, *cut(P.rgba(), P.ax, P.ay))
    if kind.startswith('fan'):
        P = C.fan((i + 1) / 30.0, WAYS[int(kind[3])], seed=4 + 9 * j + int(kind[3])); return (kind, i, *cut(P.rgba(), P.ax, P.ay))
    if kind == 'perch': return (kind, i, *cut(*C.rock(11 + i * 7)))
    if kind == 'old': return (kind, i, *cut(*C.old(i)))
    if kind == 'half': return (kind, i, *cut(*C.pipe(12 + i)))
    if kind == 'grave': return (kind, i, *cut(*C.grave(i)))
    if kind == 'cloth': return (kind, i, *cut(*C.cloth(i)))
    if kind == 'flies': return (kind, i, *cut(*C.cloth(i // 2, 1 + i % 2)))
    if kind == 'bit': return (kind, i, *cut(*C.chunk(5 + i, [3.0, 4.2, 5.6][i % 3])))
    return (kind, i, *cut(*C.pipe(i if kind == 'splinter' else 6 + i)))
JOBS = [(k, i, 0) for k in ('crownB', 'crownF') for i in range(18)] + [(f'fan{d}{"ab"[v]}', i, v) for d in range(5) for v in range(2) for i in range(15)] + [('perch', i, 0) for i in range(4)] + [('bit', i, 0) for i in range(6)] + [('splinter', i, 0) for i in range(6)] + [('cloth', i, 0) for i in range(3)] + [('flies', i, 0) for i in range(6)] + [(k, i, 0) for k in ('half', 'grave') for i in range(2)] + [('old', i, 0) for i in range(4)] + [('length', i, 0) for i in range(6)]
if __name__ == '__main__':
    with Pool(4) as p: got = p.map(one, JOBS, chunksize=4)
    got.sort(key=lambda q: -q[2].height); SW = 1024; x = y = row = 0; at = {}; place = []
    for n, i, im, ax, ay in got:
        if x + im.width > SW: x, y, row = 0, y + row + 2, 0
        place.append((im, x, y)); at.setdefault(n, {})[i] = [x, y, im.width, im.height, ax, ay]; x += im.width + 2; row = max(row, im.height)
    sheet = Image.new('RGBA', (SW, y + row)); [sheet.paste(im, (a, b)) for im, a, b in place]
    sheet.save('godot/assets/act1/cantor_sand.png', optimize=True)
    json.dump({'pics': {n: [L[i] for i in range(len(L))] for n, L in at.items()}}, open('godot/assets/act1/cantor_sand.json', 'w'), separators=(',', ':'))
    print(sheet.size, f'{sheet.size[0] * sheet.size[1] * 4 / 1e6:.1f} MB', {n: len(L) for n, L in at.items()})
