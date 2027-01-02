# ONE SHEET, no words: the pick, then her from front left and front right, four times enlarged; under each the same figure at the game's own size (on a phone one dot is about two): python3 tools/first/raven_beside_sheet.py <folder of raven_beside.ts> <out.jpg> [names] [--large]: with --large without the small ones
import sys
large = '--large' in sys.argv; sys.argv = [a for a in sys.argv if a != '--large']
from PIL import Image
d, out, names, k = sys.argv[1], sys.argv[2], (sys.argv[3:] + ['pick_front,her_frontL,her_front'])[0].split(','), 4
fs = [Image.open(f'{d}/{n}.png').convert('RGBA') for n in names]; bs = [f.getbbox() for f in fs]; top, foot, pad = min(b[1] for b in bs), max(b[3] for b in bs), 8
ws = [b[2] - b[0] + 2 * pad for b in bs]; h = foot - top + 2 * pad; W, x = sum(ws) * k, 0
s = Image.new('RGB', (W, h * k + (0 if large else h + 20)), (92, 90, 100))
for f, b, w in zip(fs, bs, ws):
    c = f.crop((b[0] - pad, top - pad, b[2] + pad, foot + pad)); g = c.resize((w * k, h * k), Image.NEAREST); s.paste(g, (x, 0), g); large or s.paste(c, (x + (w * k - w) // 2, h * k + 10), c); x += w * k
s.save(out, quality=95, subsampling=0); print(s.size)
