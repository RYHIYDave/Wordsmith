"""THE PAGE NOW | NEW of the Ranger: python3 -I ranger_page.py <folder of now cut-outs> <folder of new cut-outs> <out.jpg>
2556 x 1179: standing seen from the front left, from behind, running; every dot of both sides at one scale (five of the phone's dots to one), then the
phone's own size below, on a pale floor, a dark one and a red one."""
import json, sys
from PIL import Image, ImageDraw, ImageFilter, ImageFont
now, new, out = sys.argv[1:4]
RUN = sys.argv[4] if len(sys.argv) > 4 else 'run012'
W, H, K = 2556, 1179, 5
def cut(d, n):
    # (cut out, and where on it the floor point under him is)
    i = Image.open(f'{d}/{n}').convert('RGBA'); b = i.getbbox(); x, y = json.load(open(f'{d}/feet.json'))[n]; c = i.crop(b); c.foot = (x - b[0], y - b[1]); return c
A = [cut(now, n) for n in ('now_rstand_frontL.png', 'now_rstand_back.png', 'now_rrun_frontL.png')]
B = [cut(new, n) for n in ('guard_frontL.png', 'guard_back.png', RUN + '_frontL.png')]
im = Image.new('RGB', (W, H), (66, 62, 80)); d = ImageDraw.Draw(im)
split = 940
d.rectangle([split, 0, W, H], fill=(74, 70, 90))
strip = 318
floors = [(158, 150, 142), (34, 30, 46), (112, 42, 46)]
def shade(x, y, w, a=95):
    s = Image.new('RGBA', im.size, (0, 0, 0, 0)); ImageDraw.Draw(s).ellipse([x - w, y - w * 0.42, x + w, y + w * 0.42], fill=(14, 10, 30, a)); im.paste(Image.alpha_composite(im.convert('RGBA'), s.filter(ImageFilter.GaussianBlur(w * 0.09))).convert('RGB'))
def put(p, cx, floor, k, w):
    # (`floor`: where the floor point under him is; `w`: his shade's half breadth in dots)
    x = int(cx - p.width * k / 2); shade(x + p.foot[0] * k, floor, w * k); q = p.resize((p.width * k, p.height * k), Image.NEAREST); im.paste(q, (x, int(floor - p.foot[1] * k)), q)
def row(ps, x0, x1, floor, k, w):
    gap = (x1 - x0 - sum(p.width for p in ps) * k) / (len(ps) + 1); x = x0 + gap
    for p in ps: put(p, x + p.width * k / 2, floor, k, w); x += p.width * k + gap
base = H - strip - 118
row(A, 0, split, base, K, 15); row(B, split, W, base, K, 19)
for i, c in enumerate(floors):
    for x0, x1, ps in ((0, split, A), (split, W, B)):
        a, b = x0 + (x1 - x0) * i / 3, x0 + (x1 - x0) * (i + 1) / 3
        d.rectangle([a, H - strip, b, H], fill=c); put(ps[i], (a + b) / 2, H - 84, 2, 15 if x0 == 0 else 19)
f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 74)
d.text((44, 34), 'NOW', font=f, fill=(236, 232, 244)); d.text((split + 44, 34), 'NEW', font=f, fill=(236, 232, 244))
im.save(out, quality=94); print(out, im.size, [p.size for p in A], [p.size for p in B])
