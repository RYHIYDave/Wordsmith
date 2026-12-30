#!/usr/bin/env python3
"""HER NOVA'S RING: fourteen pictures of a ring of torn crests running out over the floor, as the Gunslinger's does when he is loaded (spellslinger_anew_fx `sparks`), larger and
higher: crisp steps, three tones and a white foot, gone in under half a second. A dot is a dot of the screen at three tiles. One byte a dot with its colours, as the six's pieces are
(heroes/six_fx.gd, which turns the cyan to what a word gives). Writes godot/assets/heroes/mage_nova_anew_fx.png and .json: `python3 tools/mage_nova_fx.py`"""
import json, math, os, random
from PIL import Image
TILE, R, OF = 45.25, 3.0, 14
INKS = ['#00000000', '#0f5f7c', '#1c86a4', '#3cdce8', '#8af4f4', '#ffffff']
random.seed(7)
# the crests round the ring: where each begins and ends (radians), how high, which way it leans
CRESTS, a = [], 0.0
while a < math.tau - 0.12:
    w = random.uniform(0.26, 0.52)
    CRESTS.append((a, min(a + w, math.tau - 0.03), random.uniform(0.7, 1.0), random.uniform(0.25, 0.75), random.randrange(99)))
    a += w + random.uniform(0.02, 0.07)


def frame(f):
    u = f / (OF - 1)
    out = 1 - (1 - min(1, (f + 0.6) / 7.5)) ** 2.2        # (it is out at its widest by the seventh)
    far = R * TILE * (0.16 + 0.84 * out)
    alive = 1 - max(0.0, (u - 0.5) / 0.5)
    w, h = int(R * TILE * 1.12) + 6, int(R * TILE * 0.56) + 30
    im = Image.new('L', (2 * w, 2 * h), 0); px = im.load()
    marks = []
    for (a0, a1, high, lean, seed) in CRESTS:
        rnd = random.Random(seed)
        teeth = [rnd.uniform(0.55, 1.0) for _ in range(9)]
        n = int((a1 - a0) * far * 1.6) + 2
        for i in range(n):
            s = i / (n - 1)
            # (torn away from its ends inward, each at its own pace)
            if abs(s - 0.5) * 2 > alive * rnd.uniform(1.0, 1.04) * (0.75 + 0.35 * high) + (0.25 if u < 0.5 else 0):
                continue
            t = a0 + (a1 - a0) * s
            body = math.sin(math.pi * s ** (math.log(0.5) / math.log(lean))) ** 0.8
            k = s * 8; tooth = teeth[int(k)] * (1 - 0.55 * (k - int(k)))
            H = 25 * high * body * (0.45 + 0.55 * tooth) * (0.35 + 0.65 * min(1, f / 4)) * (0.35 + 0.65 * alive)
            marks.append((math.sin(t), t, H))
    marks.sort()
    for (_, t, H) in marks:
        c, s = math.cos(t), math.sin(t)
        x0, y0 = w + far * c, h + far * s * 0.5
        # (a foot of light on the floor, trailing a little inward, and the crest thrown up and out from it)
        for q in range(-3 if alive > 0.5 else -1, 0):
            put(px, x0 + c * q, y0 + s * q * 0.5, 2 if q == -3 else 3, w, h)
        n = max(1, int(round(H)))
        for q in range(n):
            v = q / n
            tone = 5 if q < 2 + 0.08 * n else 4 if v < 0.38 else 3 if v < 0.62 else 2 if v < 0.84 else 1
            if alive < 0.45:
                tone = max(1, tone - 1)
            put(px, x0 + c * q * 0.5, y0 + s * q * 0.16 - q * 0.8, tone, w, h)
    return im, w, h


def put(px, x, y, t, w, h):
    x, y = int(round(x)), int(round(y))
    if 0 <= x < 2 * w and 0 <= y < 2 * h:
        px[x, y] = max(t, px[x, y]) if t >= 4 else t


def sheet():
    at, pieces, x, y, row, W = {}, [], 0, 0, 0, 1024
    for f in range(OF):
        im, ax, ay = frame(f)
        b = im.getbbox() or (ax, ay, ax + 1, ay + 1)
        im = im.crop(b)
        if x + im.width > W:
            x, y, row = 0, y + row + 1, 0
        pieces.append((im, x, y)); at['ring_%d' % f] = [x, y, im.width, im.height, ax - b[0], ay - b[1]]
        x += im.width + 1; row = max(row, im.height)
    out = Image.new('L', (W, y + row), 0)
    for im, x, y in pieces:
        out.paste(im, (x, y))
    return out, at


if __name__ == '__main__':
    here = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'godot/assets/heroes/mage_nova_anew_fx')
    im, at = sheet()
    im.save(here + '.png', optimize=True)
    json.dump({'at': at, 'inks': INKS}, open(here + '.json', 'w'), separators=(',', ':'))
    print('mage_nova_anew_fx', im.size, os.path.getsize(here + '.png'), 'bytes')
