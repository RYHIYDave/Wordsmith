#!/usr/bin/env python3
# ALL THE GIANT CENTIPEDE'S MOVES ON ONE PAGE, out of its baked pictures:  jungle_centipede_page.py <godot/assets/junglefolk> <out.jpg>      five pictures a move, three times enlarged; where it is played from two sides, the front above
import json, sys
from PIL import Image, ImageDraw, ImageFont
D, out = sys.argv[1:3]; K = 3; G = (121, 142, 82); INK = (30, 40, 34); W, H = 136, 132; AX, AY = 66, 104
J = json.load(open(f'{D}/jungle_centipede.json')); L = [l['name'] for l in json.load(open(f'{D}/lists.json'))['jungle_centipede']['lists']]
pal = Image.open(f'{D}/jungle-pal.png').convert('RGBA').load(); S = [Image.open(f'{D}/{n}').convert('L') for n in J['sheets']]; at = {}
for i in range(0, len(J['at']), 4): at[tuple(J['at'][i:i + 3])] = J['at'][i + 3]
def pic(v, l, f):
    n, x, y, w, h, p = J['frames'][at[(v, L.index(l), f)]]; P = J['parts'][p]; g = S[n].crop((x, y, x + w, y + h)); o = Image.new('RGBA', (w, h)); a, b = o.load(), g.load()
    for j in range(h):
        for i in range(w):
            if b[i, j]: a[i, j] = pal[b[i, j], 0]
    return o, int(P['ax'] * 2), int(P['ay'] * 2)
ROWS = [('Stands and sways', 'idle', 0, (0, 12, 24, 36, 48)), ('Runs', 'walk', 0, (0, 3, 6, 9, 12)), ('Runs, from behind', 'walk', 3, (0, 3, 6, 9, 12)), ('Bites', 'attack', 0, (4, 12, 15, 17, 31)), ('Springs and holds', 'leap', 0, (6, 15, 18, 24, 32)),
        ('Struck from before', 'reel', 0, (0, 1, 3, 6, 10)), ('Struck from behind', 'reel2', 0, (0, 1, 3, 6, 10)), ('Comes out of the ground', 'spawn', 0, (4, 8, 14, 20, 28)), ('Climbs over an edge', 'climb', 1, (6, 14, 18, 24, 34)), ('Dies', 'die', 0, (2, 7, 9, 13, 27)), ('Dies, the other way', 'die2', 0, (2, 7, 9, 13, 27)), ('Bites, from behind', 'attack', 1, (4, 12, 15, 17, 31))]
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 34); cw = 5 * W * K; bar = 56; n = (len(ROWS) + 1) // 2; page = Image.new('RGB', (2 * cw + 24, n * (H * K + bar)), (232, 226, 204)); d = ImageDraw.Draw(page)
for q, (name, l, v, fr) in enumerate(ROWS):
    x0, y0 = (q % 2) * (cw + 24), (q // 2) * (H * K + bar); d.text((x0 + 20, y0 + 8), name, font=F, fill=INK); o = Image.new('RGBA', (5 * W, H), G + (255,))
    for i, f in enumerate(fr):
        a, ax, ay = pic(v, l, f); t = Image.new('RGBA', o.size); t.paste(a, (i * W + AX - ax, AY - ay)); o.alpha_composite(t)
    page.paste(o.resize((cw, H * K), 0).convert('RGB'), (x0, y0 + bar))
page.save(out, quality=90); print(page.size)
