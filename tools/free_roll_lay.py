# STRIPS UNDER EACH OTHER, A NAME BESIDE EACH: python3 tools/free_roll_lay.py <out.png> <strip.png>=<words> ...   (check_free_roll.gd's strips; `--cols` the pictures a row they were laid with)
import sys
from PIL import Image, ImageDraw, ImageFont
F = ImageFont.load_default(size=15); out, rows = sys.argv[1], [a.rsplit('=', 1) for a in sys.argv[2:]]
ims = [(Image.open(p).convert('RGB'), w) for p, w in rows]
im = Image.new('RGB', (max(i.width for i, _ in ims), sum(i.height + 24 for i, _ in ims)), (24, 24, 34)); g = ImageDraw.Draw(im); y = 0
for i, w in ims:
    g.text((6, y + 3), w, font=F, fill=(235, 235, 240)); im.paste(i, (0, y + 24)); y += i.height + 24
im.save(out, optimize=True); print(out, im.size)
