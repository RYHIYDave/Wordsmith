# THE MASK, one page: before | now.
#   python3 tools/heroes6_assassin_mask_page.py <before.png> <now.png> <game before> <game now> <out.jpg>
#   the first two: tools/heroes6_assassin_look.ts <png> 1 stand:sides:0 (before: a second row, stand:sides:0:8, all his marks counted); the game: folders <..>_floor2, _floor4, _floor18 (film_pages.gd, --way=1,0)
import sys
from PIL import Image, ImageDraw, ImageFont
B, N, GB, GN, OUT = sys.argv[1:6]; F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n); b, n = (Image.open(p).convert('RGB') for p in (B, N))
SIDES = ['front', 'toward', 'frontL', 'sideL', 'backL', 'away', 'back', 'side']
def cell(im, s, row, box, k): x, y, w, h = box; i = SIDES.index(s); return im.crop((i * 110 + x, row * 96 + y, i * 110 + x + w, row * 96 + y + h)).resize((w * k, h * k), Image.NEAREST)
head = lambda im, s, row: cell(im, s, row, (42, 13, 27, 24), 8)
g = lambda d, f, name: Image.open(f'{d}_floor{f}/assassin_{name}.jpg').convert('RGB').crop((90, 75, 310, 285))
rows = [('THE HEAD, EIGHT TIMES AS LARGE: BEFORE (no marks) | BEFORE (eight marks) | NOW (always)', [(head(im, s, r), f'{t}, {q}') for s, q in (('front', 'front'), ('sideL', 'side'), ('away', 'behind')) for im, r, t in ((b, 0, 'before'), (b, 1, 'eight marks'), (n, 0, 'NOW'))]),
        ('ALL EIGHT SIDES, THREE TIMES AS LARGE: BEFORE (eight marks)', [(cell(b, s, 1, (18, 6, 80, 86), 3), s) for s in SIDES]), ('NOW', [(cell(n, s, 0, (18, 6, 80, 86), 3), s) for s in SIDES])]
for name, t in (('tap_000', 'STANDING'), ('tap_006', 'STABBING'), ('big0_040', 'JUGGLING')): rows.append((f'IN THE GAME, ITS OWN SIZE: {t}', [(g(d, f, name), f'{q}, floor {f}') for f in (2, 4, 18) for d, q in ((GB, 'before'), (GN, 'NOW'))]))
W = max(sum(p.width + 6 for p, _ in r) for _, r in rows) + 14; H = sum(62 + max(p.height for p, _ in r) for _, r in rows) + 10; o = Image.new('RGB', (W, H), (24, 20, 36)); d = ImageDraw.Draw(o); y = 6
for t, r in rows:
    d.text((10, y), t, '#7af8f0', F(20)); y += 30; x = 10
    for p, c in r: o.paste(p, (x, y)); d.text((x + 3, y + p.height + 3), c, '#ffffff', F(14)); x += p.width + 6
    y += max(p.height for p, _ in r) + 32
o.save(OUT, quality=92); print(OUT, o.size)
