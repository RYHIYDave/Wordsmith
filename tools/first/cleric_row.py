# THE CLERIC DRAWN LARGE: ALL EIGHT SIDES OF HER STAND IN ONE ROW, an arrow on the floor under each: the way she looks.   python3 tools/first/cleric_row.py <dir of cut-outs> <out.jpg>
# the cut-outs and where the floor point under her is: tools/first/cleric_cuts.ts (new.jsonl)
import json, math, os, sys
from PIL import Image, ImageDraw, ImageFont
D, OUT = sys.argv[1:3]
at = {j['name']: j for j in map(json.loads, open(os.path.join(D, 'new.jsonl')))}
K, CW, CH, FY = 3, 142, 200, 122
# (name, the words under her, the way she looks on the floor: degrees from the right of the picture, downward counted on)
ROW = [('stand_toward', 'toward us', 90), ('stand_front_left', 'front left', 135), ('stand_left', 'left', 180), ('stand_behind_left', 'behind left', 225),
       ('stand_away', 'away', 270), ('stand_behind_right', 'behind right', 315), ('stand_right', 'right', 0), ('stand_front_right', 'front right', 45)]
page = Image.new('RGBA', (CW * len(ROW), CH), (62, 58, 78, 255)); d = ImageDraw.Draw(page)
for i, (n, _, a) in enumerate(ROW):
    j = at[n]; x, y = i * CW + CW // 2, FY
    if i % 2: d.rectangle([i * CW, 0, i * CW + CW - 1, CH], fill=(57, 53, 72, 255))
    d.ellipse([x - 24, y - 12, x + 24, y + 12], fill=(38, 34, 54, 255))
for i, (n, _, a) in enumerate(ROW):
    j = at[n]; page.alpha_composite(Image.open(os.path.join(D, n + '.png')).convert('RGBA'), (i * CW + CW // 2 - j['ax'], FY - j['ay']))
big = page.resize((page.width * K, page.height * K), Image.NEAREST).convert('RGB'); d = ImageDraw.Draw(big)
f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 34)
for i, (_, t, a) in enumerate(ROW):
    x, y = (i * CW + CW // 2) * K, (FY + 40) * K; c, s = math.cos(math.radians(a)), math.sin(math.radians(a)) * 0.5; q = math.hypot(c, s); u, v = c / q, s / q; L = 44
    a0, a1 = (x - u * L, y - v * L), (x + u * L, y + v * L); d.line([a0, a1], fill=(255, 214, 120), width=9)
    d.polygon([(x + u * (L + 22), y + v * (L + 22)), (a1[0] - v * 17, a1[1] + u * 17), (a1[0] + v * 17, a1[1] - u * 17)], fill=(255, 214, 120))
    d.text((x, (CH - 8) * K), t, font=f, anchor='mm', fill=(236, 232, 240))
big.save(OUT, quality=92); print(big.size)
