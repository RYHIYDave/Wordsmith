"""python3 tools/censor_light_sheet.py <before dir> <after dir> <page 1> <page 2> <out dir>: the great moments of the Censor's fight, each before | after | his drawn page, at one time, and below
before | after once more, twice enlarged (the pictures: godot/scripts/check_censor_light.gd; the pages: docs/audit/2026-12-23/censor-anew/fight_drawn.png and _2.png)."""
import sys
from PIL import Image, ImageDraw, ImageFont
B, A, P1, P2, O = sys.argv[1:6]
p1, p2 = Image.open(P1).convert('RGB'), Image.open(P2).convert('RGB')
def one(k, x0, y0, x1, y1): return p1.crop(tuple(round(v * 2400 / 1792) for v in (x0, y0, x1, y1))) if k == 1 else p2.crop(tuple(round(v * 2400 / 2078) for v in (x0, y0, x1, y1)))
M = [('1_light_struck_out', 'HE STRIKES OUT THE LIGHT', [('shafts2', one(1, 603, 1416, 1191, 1678), (480, 150))]),
     ('2_stroke_in_the_dark', 'THE STROKE OUT OF THE DARK', [('blow2', one(1, 1199, 1742, 1786, 2004), (640, 250)), ('back', one(2, 1390, 98, 2071, 403), (560, 230))]),
     ('3_a_face_looks', 'A FACE LOOKS AT HIM', [('eyes2', one(2, 699, 98, 1381, 403), (580, 220))]),
     ('4_all_ink_to_him', 'ALL THE INK TO HIM', [('drawn', one(2, 8, 477, 690, 782), (590, 200))]),
     ('5_the_flood', 'THE FLOOD', [('flood2', one(2, 699, 477, 1381, 782), (620, 170)), ('lies', one(2, 1390, 477, 2071, 782), (600, 200))]),
     ('6_his_end', 'HIS END', [('end12', one(2, 8, 855, 690, 1160), (520, 190)), ('end28', one(2, 699, 855, 1381, 1160), (520, 190)), ('end54', one(2, 1390, 855, 2071, 1160), (560, 200))])]
f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 26)
W, H = 1266, 584
for name, title, rows in M:
    s = Image.new('RGB', (W * 3 + 40, 50 + len(rows) * (2 * H + 30)), (236, 234, 240)); d = ImageDraw.Draw(s)
    for i, t in enumerate((f'{title}: BEFORE', 'AFTER', 'HIS DRAWN PAGE')): d.text((12 + i * (W + 20), 10), t, (24, 22, 36), f)
    for r, (n, page, c) in enumerate(rows):
        y = 50 + r * (2 * H + 30)
        for i, q in enumerate((B, A)):
            m = Image.open(f'{q}/{n}.png').convert('RGB').crop((0, 0, W, H)); s.paste(m, (i * (W + 20), y))
            x0, y0 = max(0, min(W - W // 2, c[0] - W // 4)), max(0, min(H - H // 2, c[1] - H // 4))
            s.paste(m.crop((x0, y0, x0 + W // 2, y0 + H // 2)).resize((W, H), 0), (i * (W + 20), y + H + 10))
        s.paste(page.resize((W, round(page.height * W / page.width)), 1), (2 * (W + 20), y))
    s.save(f'{O}/{name}.jpg', quality=86)
