# What the game read (tools/warrior_moves_big_read.gd) against what was painted (tools/warrior_moves_big_bake.ts join), dot for dot.
#   python3 tools/warrior_moves_big_read.py <read dir> <proof dir> <group> [...]
import sys, zlib
R, P, gs = sys.argv[1], sys.argv[2], sys.argv[3:]; wrong = n = 0
for g in gs:
    want = {}
    for l in open(f'{P}/{g}.txt'): w = l.split(); want[tuple(w[:4])] = (int(w[4]), int(w[5]), int(w[6]), float(w[7]), float(w[8]))
    b = open(f'{R}/{g}.bin', 'rb'); seen = 0
    for l in open(f'{R}/{g}.idx'):
        w = l.split(); q = want.get(tuple(w[:4])); a = b.read(int(w[4]) * int(w[5])); seen += 1; n += 1
        if q is None or (int(w[4]), int(w[5])) != q[:2] or zlib.crc32(a) != q[2] or abs(float(w[6]) - q[3]) > .01 or abs(float(w[7]) - q[4]) > .01: wrong += 1
    if seen != len(want): wrong += abs(len(want) - seen); print(g, 'read', seen, 'painted', len(want))
print(f'READ BACK: {len(gs)} weapons, {n} pictures, {wrong} wrong')
