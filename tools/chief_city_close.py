#!/usr/bin/env python3
"""THE TROLLS' CITY, ENLARGED: python3 tools/chief_city_close.py <picture of the running game> <out dir> <name>=<x>,<y>,<wide>,<high> ...
Each piece of the phone's screen three times as large, dot for dot: <out>/<name>.png."""
import sys
from PIL import Image
im = Image.open(sys.argv[1]).convert('RGB')
for q in sys.argv[3:]:
    n, b = q.split('='); x, y, w, h = map(int, b.split(','))
    im.crop((x, y, x + w, y + h)).resize((w * 3, h * 3), Image.NEAREST).save(f'{sys.argv[2]}/{n}.png', optimize=True)
