# The pick and her on one sheet: python3 tools/first/raven_beside.py <folder of raven_beside.ts> <out.png> [scale] [x0,y0,x1,y1] [names,...]: each figure so many times enlarged, dot for dot, on the grey the pick was shown on.
import sys
from PIL import Image
d, out, k, box, names = sys.argv[1], sys.argv[2], int((sys.argv[3:] + ['4'])[0]), [int(v) for v in (sys.argv[4:] + ['60,40,290,262'])[0].split(',')], (sys.argv[5:] + ['pick_front,her_frontL,her_front'])[0].split(',')
w, h = box[2] - box[0], box[3] - box[1]
s = Image.new('RGB', (w * len(names), h), (92, 90, 100))
for i, n in enumerate(names):
    f = Image.open(f'{d}/{n}.png').convert('RGBA').crop(box); s.paste(f, (i * w, 0), f)
s.resize((s.width * k, s.height * k), Image.NEAREST).save(out)
