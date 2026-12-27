"""THE PAGE NOW | NEW of the Ranger: python3 -I ranger_page.py <folder of now cut-outs> <folder of new cut-outs> <out.jpg> [the run's cut-out]
2556 x 1179, to be looked at on a phone: standing seen from the front left, from behind, running; both sides at one scale, seven of the phone's dots to
one; the middle one of each three stands further back, so that they can be so large. No two of them touch (it says so if they do)."""
import json, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
now, new, out = sys.argv[1:4]
RUN = sys.argv[4] if len(sys.argv) > 4 else 'run087'
W, H, K, SPLIT = 2556, 1179, 7, 890
def cut(d, n):
    # (cut out, and where on it the floor point under him is)
    i = Image.open(f'{d}/{n}').convert('RGBA'); b = i.getbbox(); x, y = json.load(open(f'{d}/feet.json'))[n]; c = i.crop(b); c.foot = (x - b[0], y - b[1]); return c
A = [cut(now, n) for n in ('now_rstand_frontL.png', 'now_rstand_back.png', 'now_rrun_frontL.png')]
B = [cut(new, n) for n in ('guard_frontL.png', 'guard_back.png', RUN + '_frontL.png')]
im = Image.new('RGB', (W, H), (68, 64, 83)); ImageDraw.Draw(im).rectangle([SPLIT, 0, W, H], fill=(76, 72, 92))
taken = np.zeros((H, W), bool)
def put(p, x, floor, w):
    # (`x`: his left edge; `floor`: where the floor point under him is; `w`: his shade's half breadth in dots)
    global im
    s = Image.new('RGBA', im.size, (0, 0, 0, 0)); cx, r = x + p.foot[0] * K, w * K
    ImageDraw.Draw(s).ellipse([cx - r, floor - r * 0.42, cx + r, floor + r * 0.42], fill=(14, 10, 30, 100)); im = Image.alpha_composite(im.convert('RGBA'), s.filter(ImageFilter.GaussianBlur(10))).convert('RGB')
    y = floor - p.foot[1] * K; q = p.resize((p.width * K, p.height * K), Image.NEAREST); m = np.asarray(q)[..., 3] > 0
    if x < 0 or y < 0 or x + q.width > W or y + q.height > H: print('OFF THE PAGE', x, y, q.size)
    t = taken[y:y + q.height, x:x + q.width]; hit = int((t & m).sum()); t |= m
    if hit: print('TOUCH', hit)
    return q, x, y
def three(ps, x0, x1, low, high, w, aside=0):
    a, b, c = ps; xa, xc = x0, x1 - c.width * K; xb = int((xa + a.width * K + xc) / 2 - b.width * K / 2) + aside
    laid = [put(b, xb, high, w), put(a, xa, low, w), put(c, xc, low, w)]
    for q, x, y in laid: im.paste(q, (x, y), q)
three(A, 26, SPLIT - 26, 1060, 740, 15, 70); three(B, SPLIT + 26, W - 26, 1060, 800, 19)
f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 84); d = ImageDraw.Draw(im)
d.text((40, 30), 'NOW', font=f, fill=(238, 234, 246)); d.text((SPLIT + 40, 30), 'NEW', font=f, fill=(238, 234, 246))
im.save(out, quality=95); print(out, im.size)
