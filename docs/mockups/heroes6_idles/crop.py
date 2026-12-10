"""A close look at part of one frame while drawing.   python3 crop.py <class> <out.png> <frame> x0 y0 x1 y1 [zoom]"""
import importlib, os, sys
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from px import Frame
mod = importlib.import_module(sys.argv[1])
i, x0, y0, x1, y1 = (int(a) for a in sys.argv[3:8])
z = int(sys.argv[8]) if len(sys.argv) > 8 else 12
f = Frame(mod.W, mod.H)
mod.paint(f, i / mod.N)
im = f.render()
bg = Image.new("RGBA", im.size, (40, 37, 52, 255))
bg.alpha_composite(im)
bg.crop((x0, y0, x1, y1)).resize(((x1 - x0) * z, (y1 - y0) * z), Image.NEAREST).convert("RGB").save(sys.argv[2])
