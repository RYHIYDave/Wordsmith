# THE WARDEN'S SWING, FRAME BY FRAME, one sheet: his pictures as painted (tools/warden2_strip.ts, <dir>/f) from two sides, and the strike in
# his hall as the phone shows it (tools/warden2_film.sh's frames, <run>). python3 tools/warden2_swing_sheet.py <dir> <run> <first film frame of the strike> <out.png>
import sys
from PIL import Image, ImageDraw, ImageFont
D, RUN, F0, OUT = sys.argv[1], sys.argv[2], int(sys.argv[3]), sys.argv[4]
try:
    F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n); F(10)
except OSError:
    F = lambda n: ImageFont.load_default(n)
W = 2640
cv = Image.new('RGB', (W, 4090), (34, 30, 52)); d = ImageDraw.Draw(cv)
def t(x, y, s, n=22, c=(240, 232, 255)): d.text((x, y), s, font=F(n), fill=c)
t(20, 12, "THE WARDEN'S SWING, FRAME BY FRAME (43 pictures at 30 a second; the blow on 21, as the old one's)", 34)
NAMES = {0: 'stands', 4: 'takes the weight', 9: 'tears it up', 13: 'left hand meets it', 18: 'THE TOP: the warning', 19: 'strike', 20: 'strike', 21: 'THE BLOW', 24: 'buried', 29: 'wrenched', 33: 'hauled out', 37: 'home'}
PICK = [0, 2, 4, 7, 9, 11, 13, 15, 16, 18, 19, 20, 21, 22, 24, 27, 29, 33, 35, 37]
y = 70
for side, name in (('side', 'from his side'), ('front', 'from his front')):
    t(20, y, name, 24, (170, 160, 205)); y += 34
    for i, f in enumerate(PICK):
        x, yy = (i % 10) * 264, y + (i // 10) * 330
        im = Image.open(f'{D}/f/swing_{side}_{f:02d}.png').convert('RGBA').crop((100, 95, 496, 419) if side == 'side' else (90, 110, 486, 434))
        im = im.resize((264, 216), Image.NEAREST) if False else im
        k = im.resize((im.width * 2 // 3, im.height * 2 // 3), Image.LANCZOS)
        cv.paste(k, (x, yy + 40), k)
        t(x + 8, yy + 4, str(f), 24, (255, 180, 90) if f in (18, 21) else (240, 232, 255)); t(x + 44, yy + 9, NAMES.get(f, ''), 14, (200, 190, 230))
    y += 2 * 268 + 20
t(20, y, "the strike in his hall, every picture of the phone's screen in turn", 24, (170, 160, 205)); y += 40
N = 0
while y + 420 < 4090 and N < 24:
    for c in range(4):
        p = f'{RUN}/f{F0 + N:05d}.png'
        im = Image.open(p).convert('RGB'); w, h = im.size
        im = im.crop((w // 2 - 330, h // 2 - 250, w // 2 + 326, h // 2 + 150))
        cv.paste(im, (c * 660, y)); t(c * 660 + 10, y + 8, str(N + 1), 22); N += 1
    y += 410
cv.crop((0, 0, W, y)).save(OUT, optimize=True); print(cv.size, y)
