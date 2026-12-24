# THE HEADSMAN'S YARD FROM ABOVE, measured in tiles: as it was | as it is (godot/assets/yard_anew/yard.json).   python3 tools/headsman_yard_plan.py <out.png>
import json, sys
from PIL import Image, ImageDraw, ImageFont
Y = json.load(open('godot/assets/yard_anew/yard.json'))
L = json.load(open('godot/assets/floor2v3/layout.json'))
K = 44
F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', n)
im = Image.new('RGB', (1640, 1010), '#efe9dc'); d = ImageDraw.Draw(im)
INK, WOOD, WALL, FLOOR, THING = '#2b2836', '#a9713f', '#6a6580', '#c3d0d4', '#7a4a34'
def box(o, x, y, w, h, c, t=''):
    d.rectangle([o[0] + x * K, o[1] + y * K, o[0] + (x + w) * K, o[1] + (y + h) * K], fill=c, outline=INK)
    if t: d.text((o[0] + (x + w / 2) * K, o[1] + (y + h / 2) * K), t, fill='white', font=F(12), anchor='mm', align='center')
def yard(o, w, h, title):
    d.text((o[0], 20), title, fill=INK, font=F(22))
    d.rectangle([o[0] - K, o[1] - K, o[0] + (w + 1) * K, o[1] + (h + 1) * K], fill=WALL)
    d.rectangle([o[0], o[1], o[0] + w * K, o[1] + h * K], fill=FLOOR)
    for i in range(w + 1): d.line([o[0] + i * K, o[1], o[0] + i * K, o[1] + h * K], fill='#aebcc2')
    for j in range(h + 1): d.line([o[0], o[1] + j * K, o[0] + w * K, o[1] + j * K], fill='#aebcc2')
def free(w, h, shut):
    # (the largest circle clear of every blocked tile and of the walls)
    best = (0, 0, 0)
    for a in range(0, w * 10 + 1):
        for b in range(0, h * 10 + 1):
            x, y = a / 10, b / 10
            r = min([x, y, w - x, h - y] + [(max(i - x, 0, x - i - 1) ** 2 + max(j - y, 0, y - j - 1) ** 2) ** .5 for i, j in shut])
            if r > best[0]: best = (r, x, y)
    return best
def gate(o, x): box(o, x, -1, 3, 1, '#2b2836', 'the gate')
def ring(o, x, y, r, t):
    d.ellipse([o[0] + (x - r) * K, o[1] + (y - r) * K, o[0] + (x + r) * K, o[1] + (y + r) * K], outline='#b3202c', width=3)
    d.text((o[0] + x * K, o[1] + (y + r) * K - 20), t, fill='#b3202c', font=F(16), anchor='mm')
a = (70, 120)
b0 = next(r for r in L['rooms'] if r['kind'] == 'boss')
yard(a, 13, 13, 'BEFORE: 13 by 13 tiles, the scaffold in the middle')
for j in range(13):
    for i in range(13):
        if not L['walk'][(b0['y'] + j) * L['w'] + b0['x'] + i]: box(a, i, j, 1, 1, THING)
box(a, 4.8, 3.8, 3.4, 3.2, WOOD, 'scaffold')
gate(a, 4); r, x, y = free(13, 13, [(i, j) for j in range(13) for i in range(13) if not L['walk'][(b0['y'] + j) * L['w'] + b0['x'] + i]]); print('before', r * 2)
ring(a, x, y, r, 'the largest free circle: %.0f tiles across' % (r * 2))
b = (780, 120)
w, h = Y['rooms']['floor2v3'][2:]
yard(b, w, h, 'NOW: %d by %d tiles, everything of his along the two far walls' % (w, h))
gate(b, 6)
box(b, 0, 0, 2, 4, WOOD, 'scaffold\nand block'); box(b, .3, 4, 1.3, .95, WOOD, 'steps')
gx, gy, gh, _ = Y['gallows']
box(b, 0, gy - gh - .5, 1, gh * 2 + 1, '#d9c8a4')
box(b, gx - .1, gy - gh, .2, gh * 2, WOOD)
for s in (-gh, gh): box(b, gx - .3, gy + s - .3, .6, .6, THING)
for y in Y['baskets']: d.ellipse([b[0] + .3 * K, b[1] + (y - .3) * K, b[0] + .95 * K, b[1] + (y + .3) * K], fill='#caa552', outline=INK)
d.text((b[0] + 1.15 * K, b[1] + 15.2 * K), 'the great gallows, five ropes,\nfour baskets under them', fill=INK, font=F(13))
box(b, 11.05, .1, .9, .9, THING, 'wheel'); box(b, 12.6, .1, 1.8, .9, THING, 'bell'); box(b, 14.4, .1, 1.5, .9, THING, 'cask')
r, x, y = free(w, h, [(q[0] + i, q[1] + j) for q in Y['blocked'] for i in range(q[2]) for j in range(q[3])]); print('now', r * 2)
ring(b, x, y, r, 'the largest free circle: %.0f tiles across' % (r * 2))
d.ellipse([b[0] + 7.5 * K, b[1] + 8 * K, b[0] + 8.5 * K, b[1] + 9 * K], outline=INK, width=2); d.text((b[0] + 8 * K, b[1] + 9.25 * K), 'drain, flat', fill=INK, font=F(12), anchor='mm')
d.line([b[0] - .5 * K, b[1] + .9 * K, b[0] - .5 * K, b[1] + (h - .7) * K], fill='#fff6d0', width=5)
d.text((b[0] - K * .5, b[1] + (h + .5) * K), 'he runs along this whole wall', fill='white', font=F(14), anchor='lm')
d.text((70, 830), 'One square is one tile. Red: the largest free circle.\nThe gate and the way before it stay where they are;\nthe yard grows outward, over the ditch.', fill=INK, font=F(17), spacing=8)
im.save(sys.argv[1])
