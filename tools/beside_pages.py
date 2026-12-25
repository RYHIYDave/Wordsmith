# THE TOWNS BESIDE THE WHEEL, THE PAGES (docs/audit/2026-12-25/town-beside-wheel/): the same place before and after, out of the running game.
#   python3 tools/beside_pages.py <before dir> <after dir> <out dir>      (the pictures of check_towns_look.gd, --at=.. as WHOLE and CLOSE below name them)
import sys
from PIL import Image, ImageDraw, ImageFont
OLD, NEW, OUT = sys.argv[1:4]
PAPER, INK, SOFT = (243, 239, 226), (30, 27, 44), (96, 90, 110)
def font(n, bold=True): return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if bold else ''), n)
def pic(d, name): return Image.open('%s/%s.png' % (d, name)).convert('RGB')
def whole(title, name, file):
    a, b = pic(OLD, name), pic(NEW, name); W, H = a.size
    o = Image.new('RGB', (W + 48, 74 + 2 * (H + 40) + 10), PAPER); g = ImageDraw.Draw(o)
    g.text((24, 18), title, INK, font(34))
    for i, (p, t) in enumerate([(a, 'before'), (b, 'after')]):
        y = 74 + i * (H + 40); o.paste(p, (24, y)); g.text((24, y + H + 6), t, SOFT, font(20))
    o.save('%s/%s' % (OUT, file), quality=93)
# (places: [what it is, which picture, the middle of the piece in it]; each piece 200 by 150 dots, three times enlarged)
def close(title, places, file, k=3, w=208, h=160, cols=2):
    rows = (len(places) + cols - 1) // cols; cw, ch = 2 * w * k + 12, h * k + 44
    o = Image.new('RGB', (24 + cols * (cw + 24), 74 + rows * (ch + 14)), PAPER); g = ImageDraw.Draw(o)
    g.text((24, 18), title, INK, font(34))
    for i, (what, name, x, y) in enumerate(places):
        X, Y = 24 + (i % cols) * (cw + 24), 74 + (i // cols) * (ch + 14); g.text((X, Y), what, INK, font(24))
        for j, d in enumerate((OLD, NEW)):
            p = pic(d, name); x0, y0 = max(0, min(p.width - w, x - w // 2)), max(0, min(p.height - h, y - h // 2))
            o.paste(p.crop((x0, y0, x0 + w, y0 + h)).resize((w * k, h * k), 0), (X + j * (w * k + 12), Y + 34))
            g.text((X + j * (w * k + 12) + w * k - 90, Y + 6), 'before' if j == 0 else 'after', SOFT, font(18))
    o.save('%s/%s' % (OUT, file), quality=93)
def under(files, out):
    P = [Image.open('%s/%s' % (OUT, f)).convert('RGB') for f in files]; W = max(p.width for p in P)
    o = Image.new('RGB', (W, sum(p.height for p in P)), PAPER); y = 0
    for p in P: o.paste(p, (0, y)); y += p.height
    o.save('%s/%s' % (OUT, out), quality=92)
import json, os
J = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'beside_pages.json')))
for q in J['whole']: whole(*q)
for q in J['close']: close(q[0], q[1], q[2])
for q in J.get('under', []): under(*q)
for q in J['whole'] + J['close']:
    f = '%s/%s' % (OUT, q[2])
    if 'under' in J and any(q[2] in u[0] for u in J['under']): os.remove(f)
# (the middle lightness of each whole picture)
def middle(p): h = p.convert('L').histogram(); n = sum(h); s = 0; return next(i for i, v in enumerate(h) if (s := s + v) * 2 >= n), sum(i * v for i, v in enumerate(h)) / n
for q in J['whole']: print(q[1], 'middle / mean before %d / %.1f, after %d / %.1f' % (*middle(pic(OLD, q[1])), *middle(pic(NEW, q[1]))))
