# lays raw pictures (tools/heroes6_spellslinger_pics.ts) side by side:  sheet.py <dir> <out.png> <across> <zoom> [ground] [x0 y0 x1 y1 cut]
import sys, glob
from PIL import Image
d, out, across, zoom = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
ground = sys.argv[5] if len(sys.argv) > 5 else '#3a3a48'
cut = tuple(map(int, sys.argv[6:10])) if len(sys.argv) > 9 else (30, 50, 146, 146)
fs = sorted(glob.glob(d + '/[0-9]*.png'))
w, h = (cut[2] - cut[0]) * zoom, (cut[3] - cut[1]) * zoom
im = Image.new('RGB', (w * across, h * ((len(fs) + across - 1) // across)), ground)
for i, f in enumerate(fs):
    p = Image.open(f).convert('RGBA').crop(cut).resize((w, h), 0)
    im.paste(p, (i % across * w, i // across * h), p)
im.save(out)
