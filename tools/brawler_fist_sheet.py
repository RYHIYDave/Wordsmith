# HIS GREAT FIST FROM ALL EIGHT SIDES, OLD OVER NEW: the stance and the second punch.   python3 tools/brawler_fist_sheet.py <dir of old pictures> <dir of new ones> <a floor's colour is enough>  -> docs/audit/2026-12-24/heroes6/brawler/fist_eight_sides.png
#   (each dir holds <move>-<side>.png as tools/brawler_moves_pics.ts writes them: stand-front=stand:front:0 ... cross-side=cross:side:14)
import os, sys
from PIL import Image, ImageDraw, ImageFont
OLD, NEW = sys.argv[1:3]; ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SIDES = ['front', 'side', 'toward', 'frontL', 'sideL', 'backL', 'away', 'back']; NAMES = ['down right', 'right', 'toward us', 'down left', 'left', 'up left', 'away', 'up right']
F = lambda n, b=False: ImageFont.truetype(f"/usr/share/fonts/truetype/dejavu/DejaVuSans{'-Bold' if b else ''}.ttf", n)
K, CW, INK, RED = 4, 290, (24, 20, 40), (160, 20, 76)
o = Image.new('RGB', (CW * 8 + 48, 2200), (236, 235, 240)); d = ImageDraw.Draw(o); y = 14
d.text((24, y), 'THE GREAT FIST, FROM ALL EIGHT SIDES', INK, F(40, True)); y += 62
for i, n in enumerate(NAMES): d.text((24 + CW * i + 8, y), n, (92, 86, 112), F(22))
y += 34
for move, title in (('stand', 'HE STANDS'), ('cross', 'THE SECOND PUNCH')):
    ims = {(w, s): Image.open(f'{D}/{move}-{s}.png').convert('RGBA') for w, D in (('OLD', OLD), ('NEW', NEW)) for s in SIDES}
    bb = {k: v.getbbox() for k, v in ims.items()}; top, bot = min(b[1] for b in bb.values()) - 3, max(b[3] for b in bb.values()) + 3; H = (bot - top) * K
    for who in ('OLD', 'NEW'):
        d.text((24, y), f'{title}: {who}', RED if who == 'NEW' else INK, F(28, True)); y += 40; d.rectangle([24, y, 24 + CW * 8, y + H], fill=(84, 94, 122))
        for i, s in enumerate(SIDES):
            a, c, b = ims[who, s], (min(bb['OLD', s][0], bb['NEW', s][0]) + max(bb['OLD', s][2], bb['NEW', s][2])) // 2, bb[who, s]; w = b[2] - b[0]; k = K if w * K <= CW else K - 1
            p = a.crop((b[0], top, b[2], bot)); p = p.resize((p.width * k, p.height * k), 0); o.paste(p, (24 + CW * i + CW // 2 + (b[0] - c) * k, y + H - p.height), p)
        y += H + 14
    y += 10
d.text((24, y), 'At the phone\'s own size, old over new:', INK, F(26, True)); y += 40; d.rectangle([24, y, 24 + CW * 8, y + 236], fill=(84, 94, 122))
for r, D in enumerate((OLD, NEW)):
    x = 60
    for move in ('stand', 'cross'):
        for s in SIDES: p = Image.open(f'{D}/{move}-{s}.png').convert('RGBA'); p = p.crop((60, 70, 200, 182)); o.paste(p, (x - 20, y + 4 + r * 116), p); x += 142
y += 250; o.crop((0, 0, o.width, y)).save(f'{ROOT}/docs/audit/2026-12-24/heroes6/brawler/fist_eight_sides.png', optimize=True); print(o.width, y)
