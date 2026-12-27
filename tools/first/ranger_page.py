"""THE PAGE NOW | NEW of the Ranger: python3 -I ranger_page.py <folder of now cut-outs> <folder of new cut-outs> <out.jpg>
2556 x 1179: standing seen from the front left, from behind, running; every dot of both sides at one scale (six of the phone's dots to one), then the
phone's own size below, on a pale floor, a dark one and a red one."""
import sys
from PIL import Image, ImageDraw, ImageFont
now, new, out = sys.argv[1:4]
W, H, K = 2556, 1179, 5
def cut(f):
    i = Image.open(f).convert('RGBA'); return i.crop(i.getbbox())
A = [cut(f'{now}/now_rstand_frontL.png'), cut(f'{now}/now_rstand_back.png'), cut(f'{now}/now_rrun_frontL.png')]
B = [cut(f'{new}/guard_frontL.png'), cut(f'{new}/guard_back.png'), cut(f'{new}/run042_frontL.png')]
im = Image.new('RGB', (W, H), (66, 62, 80)); d = ImageDraw.Draw(im)
split = 940
d.rectangle([split, 0, W, H], fill=(74, 70, 90))
strip = 318
floors = [(158, 150, 142), (34, 30, 46), (112, 42, 46)]
def shade(x, y, w):
    s = Image.new('RGBA', im.size, (0, 0, 0, 0)); ImageDraw.Draw(s).ellipse([x - w, y - w * 0.36, x + w, y + w * 0.36], fill=(14, 10, 30, 95)); im.paste(Image.alpha_composite(im.convert('RGBA'), s).convert('RGB'))
def put(p, cx, base, k):
    q = p.resize((p.width * k, p.height * k), Image.NEAREST); im.paste(q, (int(cx - q.width / 2), int(base - q.height)), q)
def row(ps, x0, x1, base, k, dark):
    tot = sum(p.width for p in ps) * k; gap = (x1 - x0 - tot) / (len(ps) + 1); x = x0 + gap
    for p in ps:
        if dark: shade(x + p.width * k / 2, base - 9 * k, p.width * k * 0.34)
        put(p, x + p.width * k / 2, base, k); x += p.width * k + gap
base = H - strip - 60
row(A, 0, split, base, K, True); row(B, split, W, base, K, True)
for i, c in enumerate(floors):
    for x0, x1, ps in ((0, split, A), (split, W, B)):
        a, b = x0 + (x1 - x0) * i / 3, x0 + (x1 - x0) * (i + 1) / 3
        d.rectangle([a, H - strip, b, H], fill=c); put(ps[i], (a + b) / 2, H - 52, 2)
f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 74)
d.text((44, 34), 'NOW', font=f, fill=(236, 232, 244)); d.text((split + 44, 34), 'NEW', font=f, fill=(236, 232, 244))
im.save(out, quality=94); print(out, im.size, [p.size for p in A], [p.size for p in B])
