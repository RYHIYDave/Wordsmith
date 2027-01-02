# THE CLERIC DRAWN LARGE: ONE LANDSCAPE PAGE, NOW | NEW, both at one scale.   python3 tools/first/cleric_page.py <dir of cut-outs> <out.jpg>
# the cut-outs and where the floor point under her is: tools/first/cleric_cuts.ts (new.jsonl, old.jsonl)
import json, os, sys
from PIL import Image, ImageDraw, ImageFont
D, OUT = sys.argv[1:3]
at = {j['name']: j for f in ('new.jsonl', 'old.jsonl') for j in map(json.loads, open(os.path.join(D, f)))}
K, W, H = 5, 2556, 1179
w, h = W // K + 1, H // K + 1
page = Image.new('RGBA', (w, h))
px = page.load()
# the floor: calm slabs of one dark stone, two tones and their joints
for y in range(h):
    for x in range(w):
        a, b = (x + 2 * y) / 64, (x - 2 * y) / 64
        fa, fb = a % 1, b % 1
        c = (58, 54, 72) if (int(a // 1) * 7 + int(b // 1) * 13) % 5 else (63, 59, 78)
        if fa < 1 / 32 or fb < 1 / 32: c = (44, 41, 58)
        px[x, y] = c + (255,)
def put(name, x, y):
    j = at[name]
    im = Image.open(os.path.join(D, name + '.png')).convert('RGBA')
    big = not name.startswith('old')
    sh = Image.new('RGBA', page.size); d = ImageDraw.Draw(sh); r = 23 if big else 14
    d.ellipse([x - r - 2, y - r // 2 - 1, x + r + 2, y + r // 2 + 1], fill=(20, 16, 34, 90)); d.ellipse([x - r + 3, y - r // 2 + 2, x + r - 3, y + r // 2 - 2], fill=(16, 12, 30, 130))
    page.alpha_composite(sh); page.alpha_composite(im, (x - j['ax'], y - j['ay']))
half = w // 2
for x0, names in ((0, ('old_frontL', 'old_backL', 'old_run', 'old_runbackL')), (half, ('stand_front_left', 'stand_behind_left', 'run_front_left', 'run_behind_left'))):
    for i, n in enumerate(names): put(n, x0 + (70, 188)[i % 2] , (118, 218)[i // 2] - (0 if x0 else 0))
big = page.resize((w * K, h * K), Image.NEAREST).crop((0, 0, W, H)).convert('RGB')
d = ImageDraw.Draw(big)
f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 92)
for x, t in ((W // 4, 'NOW'), (3 * W // 4, 'NEW')): d.text((x, 62), t, font=f, anchor='mm', fill=(236, 232, 240), stroke_width=6, stroke_fill=(24, 20, 40))
d.rectangle([W // 2 - 3, 0, W // 2 + 2, H], fill=(24, 20, 40))
big.save(OUT, quality=93)
print(big.size)
