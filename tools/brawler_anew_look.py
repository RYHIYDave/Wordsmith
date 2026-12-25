#!/usr/bin/env python3
# (for looking while painting) brawler_anew_look.py <out.png> <scale> <ground colour> <picture> ... : in a row, cut to what is painted
import sys
from PIL import Image
out, k, bg = sys.argv[1], int(sys.argv[2]), sys.argv[3]
ims = [Image.open(f).convert('RGBA') for f in sys.argv[4:]]
ims = [i.crop(i.getbbox()) for i in ims]
ims = [i.resize((i.width * k, i.height * k), 0) for i in ims]
W = sum(i.width + 6 for i in ims); H = max(i.height for i in ims)
o = Image.new('RGBA', (W, H + 8), bg); x = 0
for i in ims: o.alpha_composite(i, (x, H - i.height + 4)); x += i.width + 6
o.convert('RGB').save(out); print(o.size)
