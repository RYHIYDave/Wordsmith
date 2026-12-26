# HER WAY HOME ON PAPER (src/art/necro_new_moves.ts HOME; godot/scripts/portal.gd "necromancer_new"): every second picture and the last, twice as large as in the game,
# as painted and out of the hall, three stills, and the three scythes she finds.
#   node --import tsx tools/necro_new_b_sheet.ts <dir>/strip.png home frontL 0 57 1 1 10 --frames=<dir>/painted
#   the hall: check_necro_new.gd `--part=wayhome --every=2 --many=124` at 60 frames a second into <dir>/own, and with `--arms=field|bone|grave` into <dir>/field ...: frame 2n is picture n
#   python3 tools/necro_new_b_home_page.py <dir> <out dir>
import json, os, sys
from PIL import Image

D, OUT = sys.argv[1], sys.argv[2]
FONT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'godot', 'assets', 'font')
GROUND, GAP = (0x5A, 0x55, 0x5E), 6
SHOWN = list(range(0, 57, 2)) + [57]


def word(text, scale=1, col=(255, 240, 120)):
    """the game's own letters, a point of theirs `scale` dots"""
    f = json.load(open(f'{FONT}/font.json'))['normal']; sheet = Image.open(f'{FONT}/normal.png').convert('RGBA'); out = Image.new('RGBA', (len(text) * 14, 16)); x = 0
    for ch in text:
        g = f['glyphs'][str(ord(ch))]
        if g[2]:
            out.alpha_composite(sheet.crop((g[0] * 2, 0, (g[0] + g[1] + 1) * 2, 16)), (x, 0))
        x += (g[1] + 1) * 2
    out = out.crop((0, 0, x, 16)); tint = Image.new('RGBA', out.size, col + (255,)); tint.putalpha(out.getchannel('A'))
    return tint.resize((tint.width * scale, 16 * scale), 0)


def times(im, k):
    return im.resize((im.width * k, im.height * k), Image.NEAREST)


def hall(arm, f, box):
    return Image.open(f'{D}/{arm}/way_{f * 2:03d}.png').convert('RGBA').crop(box)


def page(cells, cols, names, scale=1):
    w, h = cells[0].size; rows = (len(cells) + cols - 1) // cols; p = Image.new('RGBA', (cols * (w + GAP) - GAP, rows * (h + GAP) - GAP), GROUND + (255,))
    for i, c in enumerate(cells):
        x, y = i % cols * (w + GAP), i // cols * (h + GAP)
        p.alpha_composite(c, (x, y)); t = word(names[i], scale)
        p.alpha_composite(Image.new('RGBA', (t.width + 8, t.height + 2), (0x14, 0x14, 0x24, 200)), (x, y)); p.alpha_composite(t, (x + 5, y + 1))
    return p


os.makedirs(OUT, exist_ok=True)
painted = [Image.open(f'{D}/painted/frontL_{f:03d}.png').convert('RGBA') for f in SHOWN]
page([times(p, 2) for p in painted], 10, [str(f) for f in SHOWN]).convert('RGB').save(f'{OUT}/1_every_second_picture.png')
way = (540, 128, 770, 330)
page([times(hall('own', f, way), 2) for f in SHOWN], 6, [str(f) for f in SHOWN]).convert('RGB').save(f'{OUT}/2_the_same_out_of_the_hall.jpg', quality=92, subsampling=0)
for n, f, box in [('3_out_of_the_light', 5, (400, 40, 960, 355)), ('4_the_furrow', 15, (370, 80, 930, 395)), ('5_the_skull_put_straight', 50, (370, 80, 930, 395))]:
    times(hall('own', f, box), 3).convert('RGB').save(f'{OUT}/{n}.png')
arms, at = [('own', 'HER OWN'), ('field', 'FIELD SCYTHE'), ('bone', 'BONE SCYTHE'), ('grave', 'GRAVE SCYTHE')], [5, 15, 33, 50]
page([times(hall(a, f, (548, 150, 748, 330)), 3) for a, _ in arms for f in at], 4, [t if i == 0 else str(f) for a, t in arms for i, f in enumerate(at)], 2).convert('RGB').save(f'{OUT}/6_with_each_scythe.jpg', quality=92, subsampling=0)
for f in sorted(os.listdir(OUT)):
    print(f, Image.open(f'{OUT}/{f}').size, os.path.getsize(f'{OUT}/{f}') // 1024, 'KB')
