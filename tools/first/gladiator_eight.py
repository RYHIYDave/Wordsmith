# HIS EIGHT SIDES, standing, running, in town, twice as large: python3 tools/first/gladiator_eight.py <folder of gladiator_cut.ts --all> <out.png>
import json, sys
from PIL import Image
S, out = sys.argv[1:3]; f = json.load(open(S + '/foot.json')); K = 2; w, h = 150, 136
names = ['front', 'toward', 'frontL', 'sideL', 'backL', 'away', 'back', 'side']; o = Image.new('RGB', (w * 8 * K, h * 3 * K), (88, 86, 96))
for r, m in enumerate(['stand', 'run', 'town']):
    for c, n in enumerate(names):
        im = Image.open(f'{S}/{m}_{n}.png').convert('RGBA'); fx, fy = f[f'{m}_{n}']; im = im.resize((im.width * K, im.height * K), 0); o.paste(im, (int((c * w + 75 - fx) * K), int((r * h + 116 - fy) * K)), im)
o.save(out); print(o.size)
