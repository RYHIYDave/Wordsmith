#!/usr/bin/env python3
"""Art-monsters audit: a boss film's contact sheet: N frames evenly through the fight, then the last frames (his death), half size,
each labelled with its time (frames saved every 5th game frame at 30 a second: 6 a second)."""
import glob, sys, os
from PIL import Image, ImageDraw
src, out = sys.argv[1], sys.argv[2]; n = int(sys.argv[3]) if len(sys.argv) > 3 else 16; tail = int(sys.argv[4]) if len(sys.argv) > 4 else 8
fs = sorted(glob.glob(f'{src}/*.png'))
if not fs: sys.exit('no frames')
body = fs[:-tail] if tail and len(fs) > tail + n else fs
pick = [body[int(i * (len(body) - 1) / max(1, n - 1))] for i in range(min(n, len(body)))] + (fs[-tail:] if tail and len(fs) > tail + n else [])
CROP = os.environ.get('CROP') == '1'  # the middle of the screen at full size, where the fight is
W, H = (640, 400) if CROP else (633, 292); cols = 4; rows = (len(pick) + cols - 1) // cols
can = Image.new('RGB', (W * cols, H * rows)); dr = ImageDraw.Draw(can)
for k, f in enumerate(pick):
    im = Image.open(f).convert('RGB'); im = im.crop((313, 110, 953, 510)) if CROP else im.resize((W, H)); x, y = (k % cols) * W, (k // cols) * H
    can.paste(im, (x, y)); i = int(os.path.basename(f)[1:5]); dr.rectangle((x, y + H - 14, x + 70, y + H), fill=(0, 0, 0)); dr.text((x + 3, y + H - 13), f'{i / 6:.1f} s', fill=(255, 255, 0))
can.save(out, quality=80)
