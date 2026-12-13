#!/usr/bin/env python3
"""Audit (art-places): how light each place is as played. For every play picture of the tour (not the map, the whole
floor or the name card), the play area (the screen less 150 px at the sides and 60 at top and bottom, where the HUD is):
mean luma (0-255) and the share of pixels darker than luma 14 (bare black). One line a place, averaged.
Usage: python3 tools/audit/places_light.py <shots dir>..."""
import sys, glob, os, collections
from PIL import Image, ImageStat
R = collections.defaultdict(list)
for d in sys.argv[1:]:
    for f in glob.glob(d + '/*__*.png'):
        nm, tag = os.path.basename(f)[:-4].split('__', 1)
        if tag.startswith(('13_map', '14_whole', '00_in_card')):
            continue
        im = Image.open(f).convert('L')
        w, h = im.size
        im = im.crop((150, 60, w - 150, h - 60)).resize((322, 154))
        px = list(im.getdata())
        R[nm].append((sum(px) / len(px), sum(1 for p in px if p < 14) / len(px)))
print('place\tpictures\tmean luma\tshare black')
for nm in sorted(R, key=lambda k: sum(x[0] for x in R[k]) / len(R[k])):
    v = R[nm]
    print(f'{nm}\t{len(v)}\t{sum(x[0] for x in v)/len(v):.1f}\t{sum(x[1] for x in v)/len(v):.2f}')
