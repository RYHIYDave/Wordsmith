# A list of the new Necromancer's as a film without any effect, thirty pictures a second, then a short rest: python3 tools/necro_new_b_gif.py <dir of frames (tools/necro_new_b_sheet.ts --frames)> <out.gif> [times]
import glob, sys
from PIL import Image
fs = sorted(glob.glob(sys.argv[1] + '/*.png')); k = int(sys.argv[3]) if len(sys.argv) > 3 else 3
ims = [Image.open(f).convert('RGB') for f in fs]; w, h = ims[0].size
ims = [i.resize((w * k, h * k), Image.NEAREST).quantize(64) for i in ims]
ims[0].save(sys.argv[2], save_all=True, append_images=ims[1:] + [ims[-1]] * 12, duration=33, loop=0, optimize=False)
print(sys.argv[2], len(fs), (w * k, h * k))
