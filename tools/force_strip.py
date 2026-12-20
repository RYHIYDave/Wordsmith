"""THE STRIP OF A FORCE CARD's POINTS (docs/art/ATTACK_STANDARD.md 4.4; the calibration of 19 Dec 2026).

    python3 tools/force_strip.py docs/art/calibration/<blow>

Reads `<blow>/force.json` and `<blow>/frames/` (fNNN.png and origin.json, written by tools/force_points.ts) and writes
`<blow>/strip_points.png`: every frame of the view at 4 times the game's size, its number over it, the weapon point (a yellow cross)
and the chest point (a magenta cross) where the card has them, the target (a red ring), and the beats named under the frames they
fall on. The crosses are drawn from force.json, not from the picture: where a cross is off the weapon or the chest, the points are
wrong, and that shows here.
"""
import json
import os
import sys

from PIL import Image, ImageDraw, ImageFont

d = sys.argv[1]
card = json.load(open(os.path.join(d, 'force.json')))
fr = os.path.join(d, 'frames')
origin = json.load(open(os.path.join(fr, 'origin.json')))
n = len(card['weapon'])
pics = [Image.open(os.path.join(fr, 'f%03d.png' % i)).convert('RGBA') for i in range(n)]
GRAIN = 2  # picture px to one game px
K = 2  # picture px drawn this many times over: 4 times the game's size

# the box every frame needs: the figure, its points and the target, all frames alike (the floor point under him at frame 0 fixed)
xs, ys = [], []
for i, p in enumerate(pics):
    ox, oy = origin[i]
    bb = p.getbbox()
    if bb:
        xs += [bb[0] - ox, bb[2] - ox]
        ys += [bb[1] - oy, bb[3] - oy]
    for q in (card['weapon'][i], card['chest'][i], card['target']):
        xs.append(q[0] * GRAIN)
        ys.append(q[1] * GRAIN)
x0, x1 = int(min(xs)) - 6, int(max(xs)) + 6
y0, y1 = int(min(ys)) - 6, int(max(ys)) + 6
cw, ch = (x1 - x0) * K, (y1 - y0) * K
LAB = 34
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 15)
FS = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 13)
cols = min(n, max(4, 2400 // (cw + 6)))
rows = (n + cols - 1) // cols
TITLE = 46
W = cols * (cw + 6) + 6
H = TITLE + rows * (ch + 2 * LAB + 6) + 6
out = Image.new('RGB', (W, H), (18, 18, 24))
dr = ImageDraw.Draw(out)
b = card['beats']
dr.text((8, 6), '%s  (class %s, H %s game px; drawn 4x the game size)' % (card['move'][:150], card['cls'] if 'cls' in card else card['class'], card['H']), font=FS, fill=(235, 235, 235))
dr.text((8, 24), 'yellow cross: the weapon point   magenta cross: the chest point   red ring: the target   beats: %s' % json.dumps(b), font=FS, fill=(200, 200, 210))
names = {}
for k, lab in (('start', 'READY'), ('top', 'TOP'), ('contact', 'CONTACT'), ('followEnd', 'FOLLOW END' if card['endsOn'] == 'through' else 'BURIED END'), ('end', 'END')):
    names.setdefault(b[k], []).append(lab)


def cross(g, x, y, col, r=5):
    g.line((x - r, y, x + r, y), fill=col, width=2)
    g.line((x, y - r, x, y + r), fill=col, width=2)


for i, p in enumerate(pics):
    r, c = divmod(i, cols)
    X = 6 + c * (cw + 6)
    Y = TITLE + r * (ch + 2 * LAB + 6)
    ox, oy = origin[i]
    cell = Image.new('RGBA', (x1 - x0, y1 - y0), (52, 54, 64, 255))
    cell.alpha_composite(p.crop((ox + x0, oy + y0, ox + x1, oy + y1)))
    cell = cell.resize((cw, ch), Image.NEAREST).convert('RGB')
    g = ImageDraw.Draw(cell)
    # (the floor point under him at frame 0)
    fx, fy = (0 - x0) * K, (0 - y0) * K
    g.line((fx - 4, fy, fx + 4, fy), fill=(120, 120, 130), width=1)
    tx, ty = (card['target'][0] * GRAIN - x0) * K, (card['target'][1] * GRAIN - y0) * K
    g.ellipse((tx - 6, ty - 6, tx + 6, ty + 6), outline=(255, 60, 60), width=2)
    cross(g, (card['chest'][i][0] * GRAIN - x0) * K, (card['chest'][i][1] * GRAIN - y0) * K, (255, 80, 255))
    cross(g, (card['weapon'][i][0] * GRAIN - x0) * K, (card['weapon'][i][1] * GRAIN - y0) * K, (255, 230, 40))
    out.paste(cell, (X, Y + LAB))
    on = b['start'] <= i <= b['end']
    dr.text((X + 4, Y + 8), 'f%d' % i, font=F, fill=(255, 255, 255) if on else (120, 120, 130))
    if i in names:
        dr.text((X + 4, Y + LAB + ch + 6), ' / '.join(names[i]), font=F, fill=(120, 230, 255))
out.save(os.path.join(d, 'strip_points.png'), optimize=True)
print(os.path.join(d, 'strip_points.png'), out.size, 'frames', n)
