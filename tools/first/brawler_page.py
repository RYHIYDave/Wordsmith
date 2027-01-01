# THE BRAWLER, NOW | NEW: one landscape page, both at one scale. python3 -W ignore tools/first/brawler_page.py <folder of today's pictures, as tools/brawler_anew_pics.ts gives them: new_00 stand, new_01 behind, new_02 run> <his folder>
import sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
now, his = sys.argv[1:3]
W, H, K = 2556, 1179, 5
cut = lambda p: (lambda im: im.crop(im.getbbox()))(Image.open(p).convert('RGBA'))
old = [cut(f'{now}/new_0{i}.png') for i in (0, 1, 2)]
new = [cut(f'{his}/cut/{n}.png') for n in ('stand_front_left', 'stand_behind', 'run_front_left')]
page = Image.new('RGB', (W, H), (68, 64, 82))
d = ImageDraw.Draw(page)
mid = 790
d.rectangle((mid - 2, 0, mid + 1, H), fill=(92, 88, 106))
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 92)
base = 930
def put(im, cx, foot):
    big = im.resize((im.width * K, im.height * K), Image.NEAREST)
    x, y = int(cx), base - big.height
    sh = Image.new('L', (W, H), 0)
    fx, fy = x + foot[0] * K, y + foot[1] * K
    ImageDraw.Draw(sh).ellipse((fx - 22 * K, fy - 9 * K, fx + 22 * K, fy + 9 * K), fill=150)
    page.paste((26, 22, 40), (0, 0), sh.filter(ImageFilter.GaussianBlur(9)))
    page.paste(big, (x, y), big)
# (each set by its feet)
def row(ims, left, gap, feet):
    x = left
    for im, f in zip(ims, feet):
        put(im, x, f); x += im.width * K + gap
    return x
a = sum(i.width * K for i in old); row(old, (mid - a - 2 * 20) // 2, 20, ((20, 60), (33, 58), (20, 64)))
b = sum(i.width * K for i in new); g = (W - mid - b) // 4; row(new, mid + g, g, ((46, 96), (67, 88), (46, 99)))
d.text((44, 30), 'NOW', font=font, fill=(236, 232, 222)); d.text((mid + 44, 30), 'NEW', font=font, fill=(236, 232, 222))
page.save(f'{his}/now_new.jpg', quality=93, subsampling=0)
print(page.size, [i.size for i in old], [i.size for i in new], 'gap', g)
