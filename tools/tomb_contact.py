"""Stills side by side on the pyramid's dark floor: python3 tools/tomb_contact.py <dir> <out.png> <zoom> <per row> name name ..."""
import json, sys
from PIL import Image
d, out, z, per, *names = sys.argv[1:]
z = int(z); per = int(per)
J = json.load(open(d + '/stills.json'))
im = [Image.open(f'{d}/{n}.png').convert('RGBA') for n in names]
w = max(i.width for i in im) + 8; h = max(i.height for i in im) + 8
rows = (len(im) + per - 1) // per
S = Image.new('RGBA', (w * per, h * rows), '#3a2c38')
for k, i in enumerate(im):
    S.alpha_composite(i, (w * (k % per) + (w - i.width) // 2, h * (k // per) + h - i.height - 4))
S.resize((S.width * z, S.height * z), 0).convert('RGB').save(out)
