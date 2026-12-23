# THE SLOT CANYON'S FOUR ON ONE SHEET: python3 tools/canyon_sheet.py <folder of bat.png, snake.png, golem.png, sides.png from tools/canyon_look.ts> <out.png>
#   bat:   stand:0,47 walk:2,9 attack:5,11 die:10,25 --sides=0 --crop=15,20,140,125 --z=2
#   snake: stand:0,41 attack:11,23,25,26,42,51,54 die:4,14,40 --sides=0,1 --crop=130,60,210,190
#   golem: bulge:0 peel:12,18,24,30,38,46 attack:10,22,43,45,46,78 die:8,20,30,45,60,87 --sides=0 --crop=80,50,400,330;  sides: stand:0 --sides=0,1,2,3 --crop=140,90,280,260
import json, sys
from PIL import Image, ImageDraw, ImageFont
S, O = sys.argv[1:3]
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 18)
BG = (0x5a, 0x44, 0x60)
def cells(name, w, h, at):
    im = Image.open(f'{S}/{name}.png').convert('RGB')
    return [im.crop((x * w, y * h, (x + 1) * w, (y + 1) * h)) for x, y in at]
def row(cs):
    o = Image.new('RGB', (sum(c.width for c in cs), max(c.height for c in cs)), BG)
    x = 0
    for c in cs: o.paste(c, (x, 0)); x += c.width
    return o
j = json.load(open('godot/assets/canyonfolk/canyon_vulture.json'))
sheet = Image.open('godot/assets/canyonfolk/canyon_vulture-0.png').convert('LA')
P = Image.open('godot/assets/canyonfolk/canyon_vulture-pal.png').convert('RGB')
pal = [P.getpixel((i, 0)) for i in range(256)]
at = {tuple(j['at'][i:i + 3]): j['at'][i + 3] for i in range(0, len(j['at']), 4)}
vult = []
for l, f in [(0, 0), (1, 2), (1, 9), (2, 10), (2, 18), (2, 22), (3, 12), (3, 30)]:
    q = j['frames'][at[(0, l, f)]]
    p = j['parts'][q[5]]
    c = sheet.crop((q[1], q[2], q[1] + q[3], q[2] + q[4])).tobytes()
    im = Image.frombytes('RGBA', (q[3], q[4]), b''.join(bytes(pal[c[k]]) + c[k + 1:k + 2] for k in range(0, len(c), 2)))
    t = Image.new('RGB', (280, 190), BG)
    t.paste(im, (140 - int(p['ax'] * 2), 140 - int(p['ay'] * 2)), im)
    vult.append(t)
snake = lambda s: cells('snake', 210, 190, [(0, s)] + [(x, 2 + s) for x in range(7)] + [(x, 4 + s) for x in range(3)])
golem = lambda y: cells('golem', 400, 330, [(x, y) for x in range(6)])
rows = [
    ("BROWN BAT: hanging (twice); on the wing (twice); THE SPIT, its head back, the gob gone; falling, down", row(cells('bat', 280, 250, [(x, y) for y in range(4) for x in range(2)]))),
    ("DUST VULTURE, floor 7's own pictures in dust: on its perch; on the wing (twice); THE DIVE (three); falling, down", row(vult)),
    ("SAND SNAKE, from the front: in its crack; coming up; THE COIL; out in two frames; spent; the whip (twice); dying (three)", row(snake(0))),
    ("and from behind", row(snake(1))),
    ("SANDSTONE GOLEM: his four sides; a bulge in the wall", row(cells('sides', 280, 260, [(0, y) for y in range(4)]) + cells('golem', 400, 330, [(0, 0)]))),
    ("OFF THE WALL, like a page, and filling out", row(golem(1))),
    ("BOTH WALLS: folding shut (three); two frames; dragging them out", row(golem(2))),
    ("BED FROM BED", row(golem(3))),
]
W = max(r.width for _, r in rows)
o = Image.new('RGB', (W, sum(r.height + 34 for _, r in rows)), (24, 16, 38))
q = ImageDraw.Draw(o)
y = 0
for t, r in rows:
    q.text((10, y + 7), t, font=F, fill=(244, 226, 190))
    o.paste(r, (0, y + 34))
    y += r.height + 34
o.quantize(255, dither=0).save(O, optimize=True)
