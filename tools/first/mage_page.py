# THE PAGE NOW | NEW: python3 tools/first/mage_page.py <folder of today's cut-outs> <folder of the new ones> <out.jpg>   (every picture the same number of times enlarged; no word but NOW and NEW)
import sys
from PIL import Image, ImageDraw, ImageFont
now, new, out = sys.argv[1:4]
W, H, K = 2556, 1179, 5
def cut(p):
    im = Image.open(p).convert('RGBA'); return im.crop(im.getbbox())
L = [[cut(f'{now}/mage_{n}_new.png') for n in ('mstand_frontL', 'mstand_back', 'mrun_frontL', 'mtown_frontL')], [cut(f'{new}/{n}.png') for n in ('stand', 'behind', 'run', 'town')]]
page = Image.new('RGB', (W, H), (74, 70, 88)); d = ImageDraw.Draw(page)
d.rectangle([W // 2, 0, W, H], fill=(66, 62, 80))
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 64)
for half, ims in enumerate(L):
    x0 = half * W // 2
    d.text((x0 + 44, 28), ('NOW', 'NEW')[half], font=font, fill=(238, 234, 226))
    # (two above, two below, each pair standing on one line)
    for r in (0, 1):
        pair = ims[r * 2:r * 2 + 2]; room = W // 2 / 2
        for c, im in enumerate(pair):
            big = im.resize((im.width * K, im.height * K), 0); cx = int(x0 + room * (c + 0.5)) + (30 if half and c == 0 else 0); base = 596 + r * 560
            sh = Image.new('L', (60, 16), 0); ImageDraw.Draw(sh).ellipse([0, 0, 59, 15], fill=95)
            sh = sh.resize((60 * K, 16 * K), 0); page.paste((22, 18, 36), (cx - sh.width // 2, base - sh.height // 2 - 14), sh)
            page.paste(big, (cx - big.width // 2, base - big.height), big)
page.save(out, quality=94)
