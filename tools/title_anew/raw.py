"""What eng.h `keep` wrote, taken in: a picture (RGBA), whose part each dot is, whose, how far."""
import numpy as np, struct
from PIL import Image
def take(f):
    b = open(f, 'rb').read(); w, h, x0, y0 = struct.unpack('4i', b[:16]); n = w * h; o = 16
    rgba = np.frombuffer(b, np.uint8, n * 4, o).reshape(h, w, 4).copy(); o += n * 4
    part = np.frombuffer(b, np.int16, n, o).reshape(h, w).copy(); o += n * 2
    who = np.frombuffer(b, np.uint8, n, o).reshape(h, w).copy(); o += n
    z = np.frombuffer(b, np.float32, n, o).reshape(h, w).copy()
    return dict(rgba=rgba, part=part, who=who, z=z, x0=x0, y0=y0)
def big(im, k): return im.resize((im.width * k, im.height * k), Image.NEAREST)
