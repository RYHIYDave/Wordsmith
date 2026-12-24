# The pictures of film_every_hero.gd laid out: a row a word.   python3 tools/every_sheet.py <dir> <out.png> <today|new> <word,word> <k,k,k> [scale]
import sys
from PIL import Image
d, out, on, words, ks = sys.argv[1:6]; z = float(sys.argv[6]) if len(sys.argv) > 6 else 0.6
rows = [[f'{d}/{on}_{w}_{int(k):03d}.png' for k in ks.split(',')] for w in words.split(',')]
W, H = int(620 * z), int(400 * z); o = Image.new('RGB', (W * len(rows[0]), H * len(rows)))
for y, r in enumerate(rows):
    for x, p in enumerate(r): o.paste(Image.open(p).convert('RGB').resize((W, H)), (x * W, y * H))
o.save(out); print(out, o.size)
