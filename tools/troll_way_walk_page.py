# THE PAGE OF THE WAY ONE CAN WALK: pictures out of the running game (check_troll_way.gd), one under the other, as wide as a phone's screen is.
#   python3 tools/troll_way_walk_page.py <out.jpg> <picture> ...
import sys
from PIL import Image
I = [Image.open(f).convert('RGB').crop((0, 0, 1266, 584)) for f in sys.argv[2:]]
O = Image.new('RGB', (1266, 588 * len(I) - 4), (16, 20, 28))
for i, p in enumerate(I): O.paste(p, (0, 588 * i))
O.save(sys.argv[1], quality=88, optimize=True)
print(O.size)
