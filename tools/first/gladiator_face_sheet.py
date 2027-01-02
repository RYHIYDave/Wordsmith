# ONE SHEET, BEFORE AND AFTER SIDE BY SIDE, every pose from all eight sides (cells: tools/first/gladiator_face_cells.ts, once from each tree).
#   python3 tools/first/gladiator_face_sheet.py <out.png> <times> <folder before> <folder after> <pairs a row> <list:f:words> ...
import sys
from PIL import Image, ImageDraw, ImageFont
out, k, a, b, per, *what = sys.argv[1:]; k, per = int(k), int(per)
SIDES = [('front', 'front right'), ('side', 'right'), ('back', 'back right'), ('away', 'away'), ('backL', 'back left'), ('sideL', 'left'), ('frontL', 'front left'), ('toward', 'toward you')]
try: F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 10 * max(1, k // 2))
except OSError: F = ImageFont.load_default()
T = F.size + 8; rows = []
for w in what:
    l, f, name = w.split(':'); pics = [(s, t, Image.open(f'{a}/{l}_{f}_{s}.png').convert('RGBA'), Image.open(f'{b}/{l}_{f}_{s}.png').convert('RGBA')) for s, t in SIDES]
    for i in range(0, 8, per): rows.append((name, [(t, p, q) for _, t, p, q in pics[i:i + per]]))
def box(ims):
    bs = [i.getbbox() for i in ims]; return min(x[0] for x in bs) - 2, min(x[1] for x in bs) - 2, max(x[2] for x in bs) + 2, max(x[3] for x in bs) + 2
cells = [[box([p, q]) for _, p, q in r[1]] for r in rows]; wide = [max(r[j][2] - r[j][0] for r in cells) for j in range(per)]; high = [max(c[3] - c[1] for c in r) for r in cells]
W = sum(2 * w * k + 24 for w in wide); H = sum(h * k + 2 * T for h in high); im = Image.new('RGB', (W, H), (92, 88, 100)); d = ImageDraw.Draw(im); y = 0
for (name, r), cs, h in zip(rows, cells, high):
    x = 0; d.rectangle((0, y, W, y + T - 1), fill=(58, 55, 68)); d.text((8, y + 3), name, font=F, fill=(240, 232, 210))
    for (t, p, q), c, w in zip(r, cs, wide):
        for n, (im0, lab) in enumerate(((p, 'before'), (q, 'after'))):
            cut = im0.crop(c); cut = cut.resize((cut.width * k, cut.height * k), Image.NEAREST); x0 = x + n * w * k; im.paste(cut, (x0 + (w * k - cut.width) // 2, y + 2 * T + h * k - cut.height), cut); d.text((x0 + 8, y + T + 3), f'{t}, {lab}', font=F, fill=(200, 196, 210) if n == 0 else (150, 226, 190))
        x += 2 * w * k; d.rectangle((x + 10, y + T, x + 13, y + 2 * T + h * k), fill=(58, 55, 68)); x += 24
    y += h * k + 2 * T
im.save(out, optimize=True); print(out, im.size)
