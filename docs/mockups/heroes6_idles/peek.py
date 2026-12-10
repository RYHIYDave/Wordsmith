"""A quick look while drawing: some frames of a hero's idle side by side, enlarged.   python3 peek.py <class> <out.png> [frames...]"""
import importlib
import os
import sys

from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from px import Frame  # noqa: E402

mod = importlib.import_module(sys.argv[1])
out = sys.argv[2]
idx = [int(a) for a in sys.argv[3:]] or [0, mod.N // 4, mod.N // 2, 3 * mod.N // 4]
z = 5
tiles = []
for i in idx:
    f = Frame(mod.W, mod.H)
    mod.paint(f, i / mod.N)
    im = f.render()
    bg = Image.new("RGBA", im.size, (40, 37, 52, 255))
    bg.alpha_composite(im)
    tiles.append(bg.resize((mod.W * z, mod.H * z), Image.NEAREST))
sheet = Image.new("RGB", (len(tiles) * (mod.W * z + 6), mod.H * z), (0, 0, 0))
for k, tl in enumerate(tiles):
    sheet.paste(tl.convert("RGB"), (k * (mod.W * z + 6), 0))
sheet.save(out)
