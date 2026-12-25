import numpy as np, struct
from PIL import Image
def load(p):
    b=open(p,'rb').read(); w,h=struct.unpack('<II',b[:8]); return Image.fromarray(np.frombuffer(b[8:8+w*h*4],np.uint8).reshape(h,w,4).copy(),'RGBA')
