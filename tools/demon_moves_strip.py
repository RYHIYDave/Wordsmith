# A sheet of raw pictures side by side, for the eye: python3 tools/demon_moves_strip.py <dir> <out.png> <columns> <scale> <name> ...
import sys
from PIL import Image, ImageDraw
d, out, cols, k, names = sys.argv[1], sys.argv[2], int(sys.argv[3]), float(sys.argv[4]), sys.argv[5:]
X0, Y0, X1, Y1 = 40, 50, 400, 360
W, H = int((X1 - X0) * k), int((Y1 - Y0) * k); c = Image.new('RGB', (cols * W, -(-len(names) // cols) * H), (92, 88, 96)); g = ImageDraw.Draw(c)
for i, n in enumerate(names):
    x, y = i % cols * W, i // cols * H; g.line([(x, y + (276 - Y0) * k), (x + W, y + (276 - Y0) * k)], fill=(110, 106, 116))
    im = Image.open(f'{d}/{n}.png').crop((X0, Y0, X1, Y1)).resize((W, H), Image.NEAREST); c.paste(im, (x, y), im); g.text((x + 4, y + 3), n, fill=(255, 255, 255))
c.save(out)
