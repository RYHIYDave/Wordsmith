#!/usr/bin/env python3
"""How light a dark fight is, and how far its boss stands off its floor: python3 tools/wind_count.py <picture.png> ...
Beside each picture <name>.png lies m_<name>.png, the same moment without the boss (check_wind_anew.gd --masks=1). Told of each: the middle value of the picture's middle
half (as dark.py's `mid`), how much of the whole is under 40; of the boss's dots and of the ground round her: their middle colours, how far apart those are (all three
colours together, and in lightness alone), and how light her lightest tenth is."""
import sys, os
import numpy as np
from PIL import Image, ImageFilter
W = np.array([.299, .587, .114])
for f in sys.argv[1:]:
    a = np.asarray(Image.open(f).convert('RGB')).astype(float)
    L = a @ W
    h, w = L.shape
    mid = np.median(L[h // 4:3 * h // 4, w // 4:3 * w // 4])
    line = f"{os.path.basename(f):22s} middle {mid:4.0f}  under 40: {100 * (L[int(.12 * h):int(.84 * h)] < 40).mean():3.0f}%"
    m = os.path.join(os.path.dirname(f), 'm_' + os.path.basename(f))
    if os.path.exists(m):
        b = np.asarray(Image.open(m).convert('RGB')).astype(float)
        on = np.abs(a - b).max(axis=2) > 10
        on = np.asarray(Image.fromarray((on * 255).astype('uint8')).filter(ImageFilter.MedianFilter(5))) > 0
        if on.sum() > 500:
            far = np.asarray(Image.fromarray((on * 255).astype('uint8')).filter(ImageFilter.MaxFilter(41))) > 0
            ring = far & ~on
            me, it = np.median(a[on], axis=0), np.median(b[ring], axis=0)
            line += f"  boss {me.astype(int)} ground {it.astype(int)}: apart {np.linalg.norm(me - it):3.0f}, in light {abs(me @ W - it @ W):3.0f}; half her dots are {np.median(np.linalg.norm(a[on] - it, axis=1)):.0f} or more from the ground; her lightest tenth over {np.percentile(L[on], 90):3.0f}; dots {int(on.sum())}"
    print(line)
