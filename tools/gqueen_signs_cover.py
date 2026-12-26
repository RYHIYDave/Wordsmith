# HOW MUCH OF WHAT IS STRUCK DOES EACH SIGN COVER, dot by dot:  python3 tools/gqueen_signs_cover.py <stills dir>
# At half its warning, and (`2`) in the last picture or two before the blow. bare_<x>.png less floor_<x>.png is the sign (what is changed on the floor by it, its gaps up to three dots shut); struck_<x>.json is where the blow lands.
import json, sys
import numpy as np
from PIL import Image, ImageFilter
D = sys.argv[1]
for n in [q + e for q in ('comb', 'lash', 'line', 'pawn', 'ring', 'sun') for e in ('', '2')]:
    a, b = (np.asarray(Image.open(f'{D}/{k}_{n}.png').convert('RGB')).astype(int) for k in ('bare', 'floor'))
    s = Image.fromarray(((np.abs(a - b).max(2) > 14) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.MinFilter(7)); s = np.asarray(s) > 0
    m = Image.new('L', (a.shape[1], a.shape[0]))
    for x, y in json.load(open(f'{D}/struck_{n}.json')):
        if 0 <= x < m.width and 0 <= y < m.height: m.putpixel((x, y), 255)
    m = np.asarray(m.filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.MinFilter(3))) > 0
    print(f"{n}: {m.sum()} dots struck, the sign covers {100 * (m & s).sum() / max(1, m.sum()):.0f} % of them; {100 * (s & ~m).sum() / max(1, s.sum()):.0f} % of the sign lies outside")
