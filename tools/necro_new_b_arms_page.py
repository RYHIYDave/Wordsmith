# HER THREE SCYTHES ON ONE PAGE: a row for each: she stands with it, from in front and from the side, her third blow with it, and her great one, the wheel of bone on it over her head, five times enlarged;
# at the foot all four, her own first, as large as on the phone, and as black shapes.
#   node --import tsx tools/necro_new_b_arms.ts <dir> own,field,bone,grave stand:0,tap3:9,big_3:10 front,side     (her pictures, each a file)
#   python3 tools/necro_new_b_arms_page.py <dir> <out.png>
# OR FROM ALL EIGHT SIDES, a row for each scythe, four times enlarged (stand:0 painted from all eight):
#   python3 tools/necro_new_b_arms_page.py <dir> <out.png> eight
# OR AS THE GAME HAS THEM, a row for each: she stands, glides one way and the other, and holds the harvest over her head (tools/necro_new_b_film.sh <dir>/g_<arm> floor16 --part=moves
# --lists=stand,run,tap,big --arm=<arm> --every=2 --near=1 --few=1):
#   python3 tools/necro_new_b_arms_page.py <dir> <out.png> game
import json, os, sys
from PIL import Image

D, OUT = sys.argv[1], sys.argv[2]
FONT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'godot', 'assets', 'font')
ROWS = [('field', 'FIELD SCYTHE'), ('bone', 'BONE SCYTHE'), ('grave', 'GRAVE SCYTHE')]
COLS = [('stand-0-front', 'FROM IN FRONT'), ('stand-0-side', 'FROM THE SIDE'), ('tap3-9-front', 'HER THIRD BLOW'), ('big_3-10-front', 'HER GREAT BLOW, THE HARVEST')]
GROUND, TIMES, GAP = (0x64, 0x5A, 0x60), 5, 9


def word(text, scale=1, col=(244, 238, 226)):
    """the game's own letters, a point of theirs `scale` dots"""
    f = json.load(open(f'{FONT}/font.json'))['normal']; sheet = Image.open(f'{FONT}/normal.png').convert('RGBA'); out = Image.new('RGBA', (len(text) * 14, 16)); x = 0
    for ch in text:
        g = f['glyphs'][str(ord(ch))]
        if g[2]:
            out.alpha_composite(sheet.crop((g[0] * 2, 0, (g[0] + g[1] + 1) * 2, 16)), (x, 0))
        x += (g[1] + 1) * 2
    out = out.crop((0, 0, x, 16)); tint = Image.new('RGBA', out.size, col + (255,)); tint.putalpha(out.getchannel('A'))
    return tint.resize((tint.width * scale, 16 * scale), 0)


def pic(a, c):
    return Image.open(f'{D}/{a}-{c}.png').convert('RGBA')


def times(im, k):
    return im.resize((im.width * k, im.height * k), Image.NEAREST)


if len(sys.argv) > 3 and sys.argv[3] == 'game':
    im = [[Image.open(f'{D}/g_{a}/moves_{k:03d}.png').convert('RGBA') for k in (20, 74, 96, 199)] for a, _ in ROWS]; w, h = im[0][0].size
    page = Image.new('RGBA', (w * 2 * 4 + 18, (h * 2 + 6) * 3 - 6), GROUND + (255,))
    for r, row in enumerate(im):
        for c, q in enumerate(row):
            page.alpha_composite(times(q, 2), (c * (w * 2 + 6), r * (h * 2 + 6)))
        page.alpha_composite(word(ROWS[r][1], 3), (14, r * (h * 2 + 6) + 10))
    page.convert('RGB').save(OUT, quality=93, subsampling=0); print(OUT, page.size); sys.exit()
if len(sys.argv) > 3 and sys.argv[3] == 'eight':
    k, gap = 4, 7
    im = {(a, s): pic(a, f'stand-0-{s}') for a, _ in ROWS for s in ('toward', 'front', 'side', 'back', 'away', 'backL', 'sideL', 'frontL')}
    sides = list(dict.fromkeys(s for _, s in im)); b = {q: v.getbbox() for q, v in im.items()}
    left = {s: min(b[a, s][0] for a, _ in ROWS) for s in sides}; right = {s: max(b[a, s][2] for a, _ in ROWS) for s in sides}
    top = {a: min(b[a, s][1] for s in sides) for a, _ in ROWS}; foot = max(q[3] for q in b.values())
    page = Image.new('RGBA', ((sum(right[s] - left[s] + gap for s in sides) + gap) * k, sum((foot - top[a] + gap) * k + 60 for a, _ in ROWS)), GROUND + (255,)); y = 0
    for a, t in ROWS:
        page.alpha_composite(word(t, 3), (gap * k, y + 14)); x = gap
        for s in sides:
            page.alpha_composite(times(im[a, s].crop((left[s], top[a], right[s], foot)), k), (x * k, y + 60)); x += right[s] - left[s] + gap
        y += (foot - top[a] + gap) * k + 60
    page.convert('RGB').save(OUT); print(OUT, page.size); sys.exit()

# (one box a column for all rows, so that she stands at the same place in each)
box = {}
for c, _ in COLS:
    b = [pic(a, c).getbbox() for a, _ in ROWS]
    box[c] = (min(q[0] for q in b), min(q[1] for q in b), max(q[2] for q in b), max(q[3] for q in b))
wide = sum(box[c][2] - box[c][0] for c, _ in COLS) + GAP * (len(COLS) + 1) * 2
high = max(box[c][3] - box[c][1] for c, _ in COLS)
page = Image.new('RGBA', (wide * TIMES, (high + 16) * TIMES * len(ROWS) + 60), GROUND + (255,))
x = GAP * 2
for c, t in COLS:
    w = box[c][2] - box[c][0]
    page.alpha_composite(word(t, 2, (196, 188, 190)), (x * TIMES, 16))
    for r, (a, _) in enumerate(ROWS):
        im = pic(a, c).crop(box[c])
        # (her feet on one line)
        page.alpha_composite(times(im, TIMES), (x * TIMES, 60 + (r * (high + 16) + high - im.height) * TIMES + 30))
    x += w + GAP * 2
for r, (_, t) in enumerate(ROWS):
    page.alpha_composite(word(t, 3), (GAP * 2 * TIMES, 60 + r * (high + 16) * TIMES))
# --- as large as on a phone 2532 points wide: a dot two points ---
b = [pic(a, 'stand-0-front').getbbox() for a in ('own', 'field', 'bone', 'grave')] + [pic(a, 'stand-0-side').getbbox() for a in ('own', 'field', 'bone', 'grave')]
B = (min(q[0] for q in b), min(q[1] for q in b), max(q[2] for q in b), max(q[3] for q in b))
small = Image.new('RGBA', (page.width // 2, B[3] - B[1] + 34), GROUND + (255,))
x = GAP * 2
for shape, views in ((False, ('stand-0-front', 'stand-0-side')), (True, ('stand-0-front',))):
    for c in views:
        for a in ('own', 'field', 'bone', 'grave'):
            im = pic(a, c); q = im.getbbox(); im = im.crop((q[0], B[1], q[2], B[3]))
            if shape:
                m = im.getchannel('A').point(lambda v: 255 if v > 200 else 0); im = Image.new('RGBA', im.size, (24, 18, 30, 255)); im.putalpha(m)
            small.alpha_composite(im, (x, 24)); x += im.width + 6
        x += 14
out = Image.new('RGB', (page.width, page.height + small.height * 2), GROUND)
out.paste(page.convert('RGB'), (0, 0)); out.paste(times(small, 2).convert('RGB'), (0, page.height))
w = word('AS LARGE AS ON THE PHONE, HER OWN FIRST; AND THE SHAPE ALONE', 2, (196, 188, 190)); out.paste(w.convert('RGB'), (GAP * 2 * TIMES, page.height + 4), w.getchannel('A'))
out.save(OUT, **({'quality': 94, 'subsampling': 0} if OUT.endswith('.jpg') else {'optimize': True}))
print(out.size, 'small strip needs', x, 'of', small.width)
