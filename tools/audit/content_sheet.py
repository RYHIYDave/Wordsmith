"""Contact sheet: python3 -I tools/audit/content_sheet.py out.jpg "caption1" img1 "caption2" img2 ...  (2 across)"""
import sys
from PIL import Image, ImageDraw
out = sys.argv[1]; pairs = list(zip(sys.argv[2::2], sys.argv[3::2]))
W = 760; tiles = []
for cap, p in pairs:
    im = Image.open(p).convert('RGB'); h = int(im.height * W / im.width); im = im.resize((W, h))
    t = Image.new('RGB', (W, h + 28), (20, 20, 28)); t.paste(im, (0, 28)); ImageDraw.Draw(t).text((6, 7), cap, fill=(240, 240, 240)); tiles.append(t)
cols = 2; rows = (len(tiles) + 1) // 2; th = max(t.height for t in tiles)
sheet = Image.new('RGB', (cols * W + 6, rows * th + 6), (10, 10, 14))
for i, t in enumerate(tiles): sheet.paste(t, (3 + (i % 2) * W, 3 + (i // 2) * th))
sheet.save(out, quality=82)
