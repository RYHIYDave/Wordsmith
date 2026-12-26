# The bench's pictures laid out (godot/scripts/bench_attacks.gd).   python3 tools/bench_sheet.py <dir> <out.png> <case:every,first,last> ...
import sys
from PIL import Image
src, out, rows = sys.argv[1], sys.argv[2], []
for q in sys.argv[3:]:
    c, _, ks = q.partition(':')
    rows.append([Image.open(f'{src}/{c}_{int(k):03d}.png').convert('RGB') for k in ks.split(',')])
W, H = rows[0][0].size
crop = [(W // 2 - 350 - 150, 60, W // 2 - 350 + 250, 440), (W // 2 + 210 - 150, 60, W // 2 + 210 + 250, 440)]
n = max(len(r) for r in rows); o = Image.new('RGB', (n * 404, len(rows) * 2 * 384), (14, 12, 36))
for y, r in enumerate(rows):
    for x, p in enumerate(r):
        for z in range(2): o.paste(p.crop(crop[z]), (x * 404, (y * 2 + z) * 384))
o.save(out); print(out, o.size)
