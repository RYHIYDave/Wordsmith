# The Gunslinger's figure sheet: python3 tools/gunslinger_figure_page.py <painter's pictures dir> <turntable png of December> <in-game stills dir> <drum png: six, three, none, 36 x 44 each> <out.jpg>
# The painter's pictures, in this order: stand in eight sides (front toward side frontL away sideL backL back), run, shot, whirl, sits down.
import sys, json
from PIL import Image, ImageDraw, ImageFont
pics, dec, game, drum, out = sys.argv[1:6]; T = json.load(open(pics + '/told.json')); G = (74, 67, 82, 255)
def new(n, w, h, foot, dx=0, bg=G):
    im = Image.open('%s/%03d.png' % (pics, n)).convert('RGBA'); t = T[n]; c = Image.new('RGBA', (w, h), bg); L, U = t['ax'] - w // 2 + dx, t['ay'] - foot; c.alpha_composite(im.crop((max(0, L), max(0, U), L + w, U + h)), (max(0, -L), max(0, -U))); return c
def patch(n, x, y):
    # (40 by 40 dots about the place x, y from his foot, y up)
    im = Image.open('%s/%03d.png' % (pics, n)).convert('RGBA'); t = T[n]; X, Y = t['ax'] + x, t['ay'] - y; c = Image.new('RGBA', (40, 40), G); c.alpha_composite(im.crop((X - 20, Y - 20, X + 20, Y + 20))); return c
big = lambda im, z: im.resize((im.width * z, im.height * z), 0).convert('RGB')
W = 2400; page = Image.new('RGB', (W, 9000), (236, 234, 240)); d = ImageDraw.Draw(page); INK = (24, 20, 44); TEAL = (18, 126, 146); y = 14
font = lambda s, b=True: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if b else ''), s)
def title(t, more=''):
    global y; d.text((12, y), t, fill=TEAL, font=font(38)); d.text((34 + d.textlength(t, font=font(38)), y + 9), more, fill=INK, font=font(27, False)); y += 58
def cap(x, yy, t): d.text((x + 4, yy), t, fill=INK, font=font(26, False))
d.text((12, y), 'THE GUNSLINGER, THE FIGURE', fill=INK, font=font(60)); y += 88
title('DECEMBER AND NOW', 'Five times enlarged.')
f = Image.open(dec).convert('RGB').crop((120, 150, 460, 490)).resize((85, 85), 0); c0 = Image.new('RGBA', (237, 92), f.getpixel((0, 0)) + (255,)); c0.paste(f, (76, 4))
for k, (c, t) in enumerate([(c0, 'December'), (new(0, 237, 92, 80, 6), 'Now')]): page.paste(big(c, 5), (12 + k * 1191, y)); cap(12 + k * 1191, y + 462, t)
y += 508
title('ALL THE WAY ROUND', 'Four times.')
for k in range(8): page.paste(big(new(k, 147, 94, 79), 4), (12 + (k % 4) * 595, y + (k // 4) * 382))
y += 774
title('HIS HEAD', 'Eight times.')
for k, n in enumerate((3, 1, 0, 2, 5)):
    hx, hy = T[n]['hat']; page.paste(big(patch(n, int(hx), int(-hy) - 9), 8), (92 + k * 474, y))
y += 336
title('WHAT HE DOES', 'He runs, shoots, whirls, sits down.')
for k, n in enumerate((8, 9, 10, 11)): page.paste(big(new(n, 118, 100, 84, [0, 10, 0, -6][k]), 5), (12 + k * 595, y))
y += 516
title('THE DRUM OVER HIS HEAD', 'Six shots left, three, none. Four times.')
D3 = Image.open(drum).convert('RGBA')
for k in range(3): c = Image.new('RGBA', (120, 48), G); c.alpha_composite(D3.crop((k * 36, 0, k * 36 + 36, 44)), (42, 4)); page.paste(big(c, 4), (12 + k * 490, y))
y += 208
title('IN THE GAME', 'Floors 2, 4 and 18, as big as in the game, and twice as big.')
for k, n in enumerate((2, 4, 18)):
    im = Image.open('%s/cyl_floor%d_six.png' % (game, n)).convert('RGB'); X, Y = im.width // 2, im.height // 2
    page.paste(im.crop((X - 392, Y - 200, X + 392, Y + 160)), (12 + k * 795, y)); page.paste(big(im.crop((X - 196, Y - 110, X + 196, Y + 60)), 2), (12 + k * 795, y + 372))
y += 726
title('SIX PLACES', '40 by 40 dots, eight times.')
for k, (n, x, yy) in enumerate([(0, 0, 47), (0, -4, 32), (0, 6, 10), (2, 14, 36), (6, 0, 34), (6, 0, 14)]): page.paste(big(patch(n, x, yy), 8), (12 + k * 396, y))
y += 336
page.crop((0, 0, W, y)).save(out, quality=93); print(W, y)
