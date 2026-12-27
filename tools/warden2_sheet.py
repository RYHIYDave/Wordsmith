# THE WARDEN DRAWN ANEW: THE LOOK, one sheet (docs/audit/2026-12-23/warden/look.png): his eight sides, his three moments (tools/warden2_peek.ts's
# pictures, <dir>/wd) and him in his hall (godot --only=warden2's, <dir>/g), the old one beside him. python3 tools/warden2_sheet.py <dir> <out.png>
import sys
from PIL import Image, ImageDraw, ImageFont
D, OUT = sys.argv[1], sys.argv[2]
try:
    F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
    F(20)
except OSError:
    F = lambda n: ImageFont.load_default(n)
BG, INK, DIM = (34, 30, 52, 255), (240, 232, 255, 255), (170, 160, 205, 255)
W = 2532
cv = Image.new('RGBA', (W, 4090), BG)
d = ImageDraw.Draw(cv)
def text(x, y, s, n=26, c=INK): d.text((x, y), s, font=F(n), fill=c)
def fig(name, box, x, y, k):
    im = Image.open(f'{D}/wd/{name}.png').convert('RGBA').crop(box)
    cv.alpha_composite(im.resize((im.width * k, im.height * k), 0), (x, y))
text(30, 18, 'THE WARDEN, DRAWN ANEW: THE LOOK', 40)
text(30, 72, 'Standing, from all eight sides, each truly turned', 26, DIM)
SIDES = [('toward', 'toward'), ('front', 'front'), ('side', 'side'), ('back', 'back'), ('away', 'away'), ('backL', 'back, left'), ('sideL', 'side, left'), ('frontL', 'front, left')]
B = (180, 172, 391, 382)
for i, (s, n) in enumerate(SIDES):
    x, y = (i % 4) * 633, 110 + (i // 4) * 610
    fig(f'stand_{s}', B, x, y, 3)
    text(x + 40, y + 4, n)
y = 1345
text(30, y, 'Three moments: bare, no effect drawn yet', 26, DIM)
for x, n, box, t in [(0, 'top_front', (150, 100, 420, 370), 'the top of his heavy blow (front)'), (844, 'landed_side', (150, 110, 430, 380), 'the blow landed (side)'), (1700, 'lockdown_front', (160, 130, 430, 400), 'the height of lockdown (front)')]:
    fig(n, box, x, y + 60, 3)
    text(x + 30, y + 44, t)
y = 2235
text(30, y, "In the game, floor 1, his own hall, at the phone's size (1266 x 585): the new one, the hero, the old one in the same light", 26, DIM)
g = Image.open(f'{D}/g/both_changed.png').convert('RGBA')
a = g.resize((1256, 580), 1)
cv.alpha_composite(a, (5, y + 44))
cv.alpha_composite(g.crop((800, 100, 2056, 680)), (1271, y + 44))
text(20, y + 590, 'the whole screen'); text(1290, y + 590, 'the same, twice as big: left the new one, right the old')
for i, (n, t) in enumerate([('stand', 'standing'), ('top', 'the top of his heavy blow'), ('landed', 'the blow landed'), ('lockdown', 'the height of lockdown')]):
    x, yy = (i % 2) * 1266 + 5, y + 640 + (i // 2) * 610
    im = Image.open(f'{D}/g/{n}.png').convert('RGBA').crop((700, 130, 1956, 730))
    cv.alpha_composite(im, (x, yy))
    text(x + 16, yy + 560, t)
cv = cv.crop((0, 0, W, y + 640 + 610 * 2))
cv.convert('RGB').save(OUT, optimize=True)
print(cv.size)
