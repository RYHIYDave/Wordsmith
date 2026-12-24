# The swipe's stills laid out: today above, new below, six pictures round each blow, from two sides (check_swipe_true.gd --film=stills).
#   python3 tools/swipe_stills.py <dir of the stills> <out.png> [ways: 0,3] [new only: 1]
import sys
from PIL import Image, ImageDraw, ImageFont
src, out, ways = sys.argv[1], sys.argv[2], (sys.argv[3] if len(sys.argv) > 3 else '0,3').split(',')
only = len(sys.argv) > 4
F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
# (which picture of the run: the blow of each cut 10 pictures after its beginning)
ROWS = [('THE FIRST CUT', 'cuts', 0), ('THE SECOND CUT: IT RISES', 'cuts', 1), ('THE THIRD CUT: OVER HIS HEAD', 'cuts', 2), ('THE WHIRL', 'whirl', 0), ('THE LEAP', 'lunge', 0)]
import json, os
at = json.load(open(os.path.join(src, 'at.json')))
W, H, PAD = 400, 330, 6
def cell(who, w, mv, k):
    p = Image.open(f'{src}/{who}_{w}_{mv}_{k:02d}.png').convert('RGB')
    x, y = (p.width - W) // 2, 290 - 235
    return p.crop((x, y, x + W, y + H))
rows = []
for name, mv, n in ROWS:
    for w in ways:
        for who in (['new'] if only else ['today', 'new']):
            ks = at[f'{who}|{w}|{mv}'][n]
            rows.append((name if who == 'today' or only else '', who, [cell(who, w, mv, k) for k in ks]))
o = Image.new('RGB', (6 * (W + PAD) + PAD, sum(H + PAD + (30 if r[0] else 0) for r in rows) + PAD), (14, 12, 36))
d, y = ImageDraw.Draw(o), PAD
for name, who, cs in rows:
    if name:
        d.text((PAD + 4, y + 2), name, font=F(20), fill=(255, 255, 255)); y += 30
    for i, c in enumerate(cs):
        o.paste(c, (PAD + i * (W + PAD), y))
    d.text((PAD + 8, y + 6), who.upper(), font=F(18), fill=(255, 255, 255), stroke_width=3, stroke_fill=(14, 12, 36)); y += H + PAD
o.save(out, optimize=True); print(out, o.size)
