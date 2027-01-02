# Lays what tools/first/warrior_poses.ts painted on one page:  python3 tools/first/warrior_poses.py <dir> <sword|axe|hammer> <out.jpg>
import json, sys
from PIL import Image, ImageDraw, ImageFont
d, kind, out = sys.argv[1:4]
page, K, W, BG = json.load(open(f'{d}/{kind}.json')), 3, 2000, (62, 60, 72)
F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
rows = []
for r in page['rows']:
    ims = [Image.open(f'{d}/{c}').convert('RGBA') for c in r['cells']]
    boxes = [i.getbbox() for i in ims]
    top, low = min(b[1] for b in boxes), max(b[3] for b in boxes)
    rows.append((r, ims, boxes, top, low, sum(b[2] - b[0] for b in boxes)))
part = int(sys.argv[4]) if len(sys.argv) > 4 else 0
rows = rows[:3] if part == 1 else rows[3:] if part == 2 else rows
H = sum((low - top) * K + 62 for *_, top, low, _ in rows) + 20
im = Image.new('RGB', (W, H), BG)
g, y = ImageDraw.Draw(im), 10
for r, ims, boxes, top, low, wide in rows:
    g.text((24, y + 4), r['title'], font=F(26), fill=(240, 238, 232))
    g.text((24 + g.textlength(r['title'], font=F(26)) + 28, y + 12), r['said'], font=F(17), fill=(150, 220, 226) if 'FAIL' not in r['said'] else (240, 190, 120))
    gap = (W - 40 - wide * K) / (len(ims) - 1)
    x = 20.0
    for i, b in zip(ims, boxes):
        c = i.crop((b[0], top, b[2], low)).resize(((b[2] - b[0]) * K, (low - top) * K), Image.NEAREST)
        im.paste(c, (round(x), y + 44), c)
        x += c.width + gap
    y += (low - top) * K + 62
im.save(out, quality=88)
print(im.size, 'gaps', [round((W - 40 - w * K) / (len(i) - 1)) for _, i, _, _, _, w in rows])
