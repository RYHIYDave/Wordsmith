# The giant Amalgamation's sheets, put together:  python3 tools/amalgam_giant_sheet.py <game shots dir> <pics dir> <eight.png> <flat.png> <floor4 anew's floor4_look.png> <out dir>
import sys
from PIL import Image, ImageDraw, ImageFont
shots, pics, eight, flat, candle, out = sys.argv[1:7]
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 22)
G, HC, BG = 12, 34, (17, 16, 24)
W = 1266 * 2 + G
def cell(im, text, w=None):
    o = Image.new('RGB', (w or im.width, im.height + HC), BG)
    o.paste(im, (0, HC)); ImageDraw.Draw(o).text((8, 4), text, font=F, fill=(240, 232, 212))
    return o
g = lambda n: Image.open(f'{shots}/{n}.png').convert('RGB')
e = Image.open(eight).convert('RGB')
if e.width > W: e = e.resize((W, round(e.height * W / e.width)), Image.LANCZOS)
else:
    b = Image.new('RGB', (W, e.height), (42, 41, 52)); b.paste(e, ((W - e.width) // 2, 0)); e = b
# by candle light: laid on the new chapel's own picture, over today's figure in it
c = Image.open(candle).convert('RGB').crop((1278, 1886, 2544, 2470))
sh = Image.open(f'{pics}/g1.png').convert('RGBA'); fig = Image.open(f'{pics}/p1.png').convert('RGBA')
at = (468, 262)
for im, ax, ay in ((sh, 350, 200), (fig, 310, 440)):
    c.paste(im, (at[0] - ax, at[1] - ay), im)
rows = [[cell(e, '1. STANDING, all eight ways', W)],
        [cell(g('stands'), '1. STANDING, in its ossuary'), cell(g('today'), "4. TODAY'S FIGURE, the same spot")],
        [cell(g('crown'), '2. THE CROWN, before the rain and the floor arms'), cell(g('slam'), '3. THE SLAM: the whole tower comes down')],
        [cell(g('fan'), '3. THE GRASPING FAN, as it lands'), cell(g('devour'), '3. DEVOUR: the mouth on the floor, dragging')],
        [cell(c, '5. BY CANDLE LIGHT (laid on the picture of the new chapel)'), cell(g('crown').crop((420, 20, 1053, 312)).resize((1266, 584), Image.NEAREST), '2. the crown, twice as large')]]
H = sum(r[0].height + G for r in rows)
o = Image.new('RGB', (W, H), BG); y = 0
for r in rows:
    x = 0
    for i in r: o.paste(i, (x, y)); x += i.width + G
    y += r[0].height + G
o.save(f'{out}/look.png'); print(o.size)
# the outline, with a hero's height beside (his figure is about 70 dots)
f = Image.open(flat).convert('RGB'); hero = Image.open(f'{shots}/stands.png').convert('RGB')
b = Image.new('RGB', (f.width + 80, f.height + HC), (200, 200, 205)); b.paste(f, (80, HC))
d = ImageDraw.Draw(b); d.text((8, 4), 'OUTLINE, one dot to a dot: standing, the crown (the bar: the hero\'s height, 70)', font=F, fill=(30, 26, 50))
d.rectangle((30, 200, 48, 270), fill=(190, 40, 50)); b.save(f'{out}/outline.png'); print(b.size)
