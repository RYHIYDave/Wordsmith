"""The strip of the Templar's censer swing for its force card: every frame of the card's view at 4 times the size, frame
numbers on them, the weapon point and the chest point marked as small crosses, READY, TOP, CONTACT and the end of the
follow-through labelled. Reads <dir>/force.json and <dir>/frames/ (tools/heroes6_templar_force.ts writes both).
    python3 tools/heroes6_templar_force_strip.py docs/art/calibration/templar_censer_swing"""
import json, sys
from PIL import Image, ImageDraw, ImageFont

D = sys.argv[1]
c = json.load(open(D + '/force.json'))
b = c['beats']
lab = {b['start']: 'READY', b['top']: 'TOP', b['contact']: 'CONTACT', b['followEnd']: 'FOLLOW-THROUGH ENDS'}
X0, Y0, X1, Y1 = 86, 90, 172, 172
S = 4
CW, CH = (X1 - X0) * S, (Y1 - Y0) * S
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 20)
Fs = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 17)
cols = 8
n = len(c['weapon'])
rows = (n + cols - 1) // cols
top = 96
out = Image.new('RGB', (cols * (CW + 10) + 10, top + rows * (CH + 44)), (30, 28, 40))
d = ImageDraw.Draw(out)
d.text((10, 10), "The Templar's censer swing as filmed for him (eb99ae8d), facing due east (turn 45), 4 times the size", font=F, fill=(240, 236, 226))
d.text((10, 42), "yellow cross: the weapon point (the censer's ball);  white cross: the chest point;  red cross: the target (on CONTACT).  H %.1f px." % c['H'], font=Fs, fill=(200, 200, 210))


def cross(g, x, y, col, r=7):
    g.line((x - r, y, x + r, y), fill=col, width=3)
    g.line((x, y - r, x, y + r), fill=col, width=3)


for f in range(n):
    im = Image.open('%s/frames/f%03d.png' % (D, f)).convert('RGBA').crop((X0, Y0, X1, Y1))
    bg = Image.new('RGBA', im.size, (52, 50, 64, 255))
    bg.alpha_composite(im)
    big = bg.resize((CW, CH), Image.NEAREST).convert('RGB')
    g = ImageDraw.Draw(big)
    P = lambda p: ((p[0] - X0) * S, (p[1] - Y0) * S)
    cross(g, *P(c['chest'][f]), (230, 255, 250))
    cross(g, *P(c['weapon'][f]), (255, 216, 40))
    if f == b['contact']:
        cross(g, *P(c['target']), (255, 60, 60), 5)
    x = 10 + (f % cols) * (CW + 10)
    y = top + (f // cols) * (CH + 44)
    if f in lab:
        d.text((x, y + 8), '%d  %s' % (f, lab[f]), font=F, fill=(255, 216, 102))
    else:
        d.text((x, y + 8), 'frame %d' % f, font=Fs, fill=(200, 200, 210))
    out.paste(big, (x, y + 36))
out.save(D + '/strip_points.png')
print(out.size)
