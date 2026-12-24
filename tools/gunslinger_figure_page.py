# The Gunslinger's figure sheet: python3 tools/gunslinger_figure_page.py <painter's pictures dir> <dir of others: stoker4, n44, n51, cleric, necromancer .png> <turntable png of December> <in-game dir> <out.jpg>
import sys, json
from PIL import Image, ImageDraw, ImageFont
sys.argv, A = ['', 'godot/assets/heroes', '', '', '', ''], sys.argv
src = open('tools/gunslinger_page.py').read().split('B0, B1')[0].replace("old, face0, stills, frame, out = sys.argv[1:6]", "old = ''"); exec(src)
pics, others, dec, game, out = A[1:6]; T = json.load(open(pics + '/told.json')); G = (74, 67, 82, 255)
def new(n, w, h, foot, dx=0, bg=G):
    im = Image.open('%s/%03d.png' % (pics, n)).convert('RGBA'); t = T[n]; c = Image.new('RGBA', (w, h), bg); L, U = t['ax'] - w // 2 + dx, t['ay'] - foot; c.alpha_composite(im.crop((max(0, L), max(0, U), L + w, U + h)), (max(0, -L), max(0, -U))); return c
big = lambda im, z: im.resize((im.width * z, im.height * z), 0).convert('RGB')
W = 2400; page = Image.new('RGB', (W, 9000), (236, 234, 240)); d = ImageDraw.Draw(page); INK = (24, 20, 44); TEAL = (18, 126, 146); y = 14
font = lambda s, b=True: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if b else ''), s)
def title(t, more=''):
    global y; d.text((12, y), t, fill=TEAL, font=font(38)); d.text((34 + d.textlength(t, font=font(38)), y + 9), more, fill=INK, font=font(27, False)); y += 58
def cap(x, yy, t): d.text((x + 4, yy), t, fill=INK, font=font(26, False))
d.text((12, y), 'THE GUNSLINGER, THE FIGURE', fill=INK, font=font(60)); y += 88
title('THREE OF HIM', 'Five times enlarged.')
f = Image.open(dec).convert('RGB').crop((120, 150, 460, 490)); f = f.resize((85, 85), 0); c0 = Image.new('RGBA', (157, 92), f.getpixel((0, 0)) + (255,)); c0.paste(f, (40, 6))
B = Bake('godot/assets/heroes'); im, ax, ay = B.pic('stand', 0, 0); c1 = Image.new('RGBA', (157, 92), G); c1.alpha_composite(im, (72 - ax, 82 - ay))
for k, (c, t) in enumerate([(c0, 'December'), (c1, "The page's"), (new(0, 157, 92, 82, 6), 'New')]): page.paste(big(c, 5), (12 + k * 795, y)); cap(12 + k * 795, y + 462, t)
y += 508
title('ALL THE WAY ROUND', 'Four times.')
for k in range(8): page.paste(big(new(k, 147, 92, 77), 4), (12 + (k % 4) * 595, y + (k // 4) * 374))
y += 758
title('HIS HEAD', 'Eight times.')
for k, n in enumerate((0, 1, 2)): page.paste(big(new(n, 98, 46, 78, 0), 8), (12 + k * 795, y))
y += 378
title('WHAT HE DOES', 'He runs, shoots, whirls, sits down.')
for k, n in enumerate((8, 9, 10, 11)): page.paste(big(new(n, 118, 100, 84, [0, 10, 0, -6][k]), 5), (12 + k * 595, y))
y += 510
title('THE OUTLINE ALONE')
for k in range(8):
    c = new(k, 99, 90, 75, 0, (0, 0, 0, 0)); a = c.getchannel('A').point(lambda v: 255 if v else 0); o = Image.new('RGBA', c.size, (214, 210, 220, 255)); o.paste((20, 16, 34, 255), (0, 0), a); page.paste(big(o, 3), (12 + k * 298, y))
y += 282
title('IN THE GAME', 'Exactly as big as on the phone. Floors 2, 4 and 18.')
for k, n in enumerate((2, 4, 18)): im = Image.open('%s/cyl_floor%d_six.png' % (game, n)).convert('RGB'); X, Y = im.width // 2, im.height // 2; page.paste(im.crop((X - 392, Y - 200, X + 392, Y + 160)), (12 + k * 795, y))
y += 372
title('BESIDE THE OTHERS', 'The Cleric, the Necromancer, he, the Gardener, the Knight of Glass, the Stoker. Four times.')
BASE = y + 880; page.paste((63, 58, 70), (12, y, W - 12, y + 900)); x = 40
def stand(im, foot=0):
    global x; page.paste(im, (x, BASE - im.height + foot), im if im.mode == 'RGBA' else None); x += im.width + 24
for q in ('cleric', 'necromancer'): im = Image.open('%s/%s.png' % (others, q)).convert('RGBA'); stand(im.resize((im.width * 4, im.height * 4), 0))
c = new(0, 100, 86, 80, 6, (0, 0, 0, 0)); stand(c.resize((c.width * 4, c.height * 4), 0), 12)
for q in ('n44', 'n51', 'stoker4'): im = Image.open('%s/%s.png' % (others, q)).convert('RGB'); im = im.crop((40, 0, im.width, im.height - 34)) if q == 'stoker4' else im; stand(im)
y += 912
page.crop((0, 0, W, y)).save(out, quality=90, subsampling=0); print(W, y)
