# THE PAGE NOW | NEW, 2556 x 1179: today's Gladiator left, the one drawn anew right, one scale, one floor: standing from the front left, from behind, running from the front left and
# from the side.     python3 tools/first/gladiator_page.py <folder of gladiator_cut.ts --old> <out.jpg>
import json, sys
from PIL import Image, ImageDraw, ImageFont
D, out = sys.argv[1], sys.argv[2]
foot = json.load(open(D + '/foot.json')); K = 5; W, H = 2556, 1179; FLOOR = (88, 86, 96)
page = Image.new('RGB', (W, H), FLOOR); d = ImageDraw.Draw(page)
d.rectangle([W // 2 - 2, 0, W // 2 + 1, H], fill=(60, 58, 70))
def put(name, x, y):
    im = Image.open(f'{D}/{name}.png').convert('RGBA'); fx, fy = foot[name]
    shade = Image.new('L', (52, 22), 0); ImageDraw.Draw(shade).ellipse([0, 0, 51, 21], fill=70); ImageDraw.Draw(shade).ellipse([7, 3, 44, 18], fill=120)
    s = shade.resize((52 * K, 22 * K), 0); page.paste((34, 30, 48), (x - 26 * K, y - 11 * K), s)
    b = im.resize((im.width * K, im.height * K), 0); page.paste(b, (x - round(fx) * K, y - round(fy) * K), b)
for half, pre in ((0, 'now_'), (W // 2, '')):
    put(pre + 'stand', half + 520, 500); put(pre + 'behind', half + 960, 500)
    put(pre + 'run', half + 395, 1085); put(pre + 'run_side', half + 925, 1085)
import glob
fonts = [f for f in glob.glob('/usr/share/fonts/**/*.ttf', recursive=True) if 'Bold' in f and 'Oblique' not in f and 'Italic' not in f]
font = ImageFont.truetype(sorted(fonts)[0], 92) if fonts else ImageFont.load_default(92)
d.text((36, 22), 'NOW', fill=(236, 232, 222), font=font); d.text((W // 2 + 36, 22), 'NEW', fill=(236, 232, 222), font=font)
page.save(out, quality=93); print(page.size, out)
