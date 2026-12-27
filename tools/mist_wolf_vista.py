"""THE VIEW THE WIND LAYS BARE as the Mist Wolf dies (godot/scripts/act1/wolf_fight.gd): the moon, a clear sky, hills behind hills with a river
between them, seen over the tops of the glade's own pines. Painted in the flat pieces and the colours of floor 9 painted anew by night
(src/art/pinewood_things.ts). One picture, assets/fx/wolf_vista.png, at half the screen's dots. `python3 tools/mist_wolf_vista.py`"""
import math, random
from PIL import Image, ImageDraw
W, H, SS = 700, 210, 1
C = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
R = random.Random(9)
im = Image.new('RGBA', (W, H)); d = ImageDraw.Draw(im)
# (the sky: flat bands, their edges long shallow steps)
SKY = ['#10142e', '#141a3a', '#1a2348', '#212e57', '#2a3a66', '#354a75', '#445c84', '#577092']
for y in range(H):
    for x in range(0, W, 2):
        u = (y - 34) / 88 * len(SKY) + 0.45 * math.sin(x / 71 + y * 0.02) + 0.25 * math.sin(x / 23 + 1.7)
        d.rectangle([x, y, x + 1, y], fill=C(SKY[max(0, min(len(SKY) - 1, int(u)))]))
MX, MY = 418, 92
for r, c in ((40, '#3f5684'), (31, '#5b769f'), (24, '#8299bd')):
    d.polygon([(MX + r * math.cos(i * math.tau / 14 + .1), MY + r * math.sin(i * math.tau / 14 + .1)) for i in range(14)], fill=C(c))
for _ in range(130):
    x, y = R.randrange(W), int(R.random() ** 0.9 * 118)
    if math.hypot(x - MX, y - MY) > 50: d.point((x, y), fill=C(R.choice(['#6f86b4', '#a8bcdc', '#e8f0ff'])))
for x, y in ((92, 74), (214, 102), (300, 66), (560, 80), (640, 106), (250, 30), (470, 22)):
    d.line([x - 2, y, x + 2, y], fill=C('#a8bcdc')); d.line([x, y - 2, x, y + 2], fill=C('#a8bcdc')); d.point((x, y), fill=C('#ffffff'))
moon = lambda r, dx=0, dy=0, n=18: [(MX + dx + r * math.cos(i * math.tau / n), MY + dy + r * math.sin(i * math.tau / n)) for i in range(n)]
d.polygon(moon(18), fill=C('#d4dae0')); d.polygon(moon(16.5, 1, -1), fill=C('#f4f4ea'))
for a, b, r in ((-6, -5, 4), (5, 2, 3), (-2, 7, 2.5), (7, -7, 1.8)): d.polygon(moon(r, a, b, 7), fill=C('#c6ced8'))
# (hills behind hills: each a run of straight slopes, its side toward the moon lit in one flat piece)
HILLS = [(136, 20, 58, '#46608c', '#5f7ba4'), (148, 15, 46, '#344b76', '#48628e'), (160, 11, 40, '#263860', '#364c76'), (174, 7, 34, '#1c2a4c', '#293b60')]
for k, (y0, amp, step, dark, lit) in enumerate(HILLS):
    pts = []; x = -step
    while x < W + step:
        pts.append((x, y0 - amp * R.uniform(0.2, 1.0))); x += step * R.uniform(0.35, 0.8); pts.append((x, y0 - amp * R.uniform(-0.3, 0.35))); x += step * R.uniform(0.35, 0.8)
    d.polygon([(-step, H)] + pts + [(W + step * 2, H)], fill=C(dark))
    for (x0, a), (x1, b) in zip(pts, pts[1:]):
        # (the slope that looks to the moon)
        if (b > a) == ((x0 + x1) / 2 < MX):
            t = (x0, a) if a < b else (x1, b); f = (x1, b) if a < b else (x0, a)
            d.polygon([t, f, (t[0] * .55 + f[0] * .45, f[1] + 7), (t[0], t[1] + 13)], fill=C(lit))
    if k == 2:
        # (the river down there, in a few bright bends)
        for q, c in (([(372, 148), (398, 149), (384, 152), (430, 156), (404, 162), (470, 170), (440, 180), (380, 180), (402, 170), (366, 162), (396, 156), (364, 152)], '#7f9fc4'), ([(378, 149), (390, 149), (374, 152), (416, 156), (384, 162), (448, 170), (430, 175), (420, 170), (374, 162), (404, 156), (368, 152)], '#d8e8f8')):
            d.polygon(q, fill=C(c))
# (the glade's own pines, their tops against it: high at both ends, low in the middle where the valley opens; under them it is cut to their feet)
PINE = ('#1b2745', '#263658', '#3b5174')
trees = []
for i in range(120):
    x = i * W / 119 + R.uniform(-3, 3); edge = min(1, abs(x - 400) / 300)
    trees.append((x, 182 - 46 * edge ** 1.7 - R.choice([0, 2, 5, 9, 14]), R.uniform(0.85, 1.15)))
R.shuffle(trees)
foot = lambda x: 204 - 22 * min(1, abs(x - 350) / 350) ** 2
for x, top, k in trees:
    ht = foot(x) - top; n = max(3, int(ht / 8))
    for t in range(n, 0, -1):
        y1 = top + ht * t / n; y0 = top + ht * (t - 1) / n - 4; w = (2 + 8 * (t / n) ** 0.8) * k
        toward = 1 if x < MX else -1
        d.polygon([(x, y0), (x + w, y1 + 1.5), (x + w * .4, y1 - 1), (x, y1 + 2), (x - w * .5, y1 - 1), (x - w, y1 + 1.5)], fill=C(PINE[0]))
        d.polygon([(x, y0), (x + w * toward, y1 + 1), (x + w * .35 * toward, y1 - 2), (x, y1 - 1)], fill=C(PINE[1]))
        if t <= 2: d.line([(x, y0), (x + w * toward * .8, y1 - 1)], fill=C(PINE[2]))
px = im.load()
for x in range(W):
    # (its lower edge, ragged; its two ends fade in steps of whole dots)
    b = foot(x) + 3 * math.sin(x / 7) + 2 * math.sin(x / 2.7)
    for y in range(H):
        if y > b: px[x, y] = (0, 0, 0, 0)
im.save('godot/assets/fx/wolf_vista.png', optimize=True); print(im.size)
