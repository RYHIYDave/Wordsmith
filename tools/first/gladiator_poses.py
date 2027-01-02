# Lays what tools/first/gladiator_poses.ts painted:  python3 tools/first/gladiator_poses.py <dir> <out folder>     a page each: 12_poses_<page>.jpg
import json, sys
from PIL import Image, ImageDraw, ImageFont
d, out = sys.argv[1:3]
K, W, BG = 3, 2000, (62, 60, 72)
F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
for name, page in json.load(open(f'{d}/pages.json')).items():
    rows = []
    for r in page:
        ims = [Image.open(f'{d}/{c}').convert('RGBA') for c in r['cells']]
        boxes = [i.getbbox() for i in ims]
        rows.append((r, ims, boxes, min(b[1] for b in boxes), max(b[3] for b in boxes), sum(b[2] - b[0] for b in boxes)))
    im = Image.new('RGB', (W, sum((low - top) * K + 56 for *_, top, low, _ in rows) + 16), BG)
    g, y = ImageDraw.Draw(im), 8
    for r, ims, boxes, top, low, wide in rows:
        k = K if wide * K <= W - 40 else (W - 40) / wide
        g.text((24, y + 4), r['title'], font=F(26), fill=(240, 238, 232))
        g.text((24 + g.textlength(r['title'], font=F(26)) + 28, y + 12), r['said'], font=F(17), fill=(150, 220, 226) if 'FAIL' not in r['said'] else (240, 190, 120))
        gap, x = (W - 40 - wide * k) / (len(ims) - 1), 20.0
        for i, b in zip(ims, boxes):
            c = i.crop((b[0], top, b[2], low)).resize((round((b[2] - b[0]) * k), round((low - top) * k)), Image.NEAREST)
            im.paste(c, (round(x), y + 42), c)
            x += c.width + gap
        y += (low - top) * K + 56
    im.save(f'{out}/12_poses_{name}.jpg', quality=88)
    print(name, im.size, [round((W - 40 - w * K) / (len(i) - 1)) for _, i, _, _, _, w in rows])
