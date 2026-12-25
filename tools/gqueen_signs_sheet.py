# HER SIGNS, each at half its warning, at the phone's own dots, and beside each the same moment with nobody in it (HELPERS 44: a shape somebody drew, or something going on in the room?);
# and the drawn page beside the game:  python3 tools/gqueen_signs_sheet.py <stills dir> <out dir>       (the stills: tools/gqueen_stills.sh)
import re, sys
from PIL import Image, ImageDraw, ImageFont
N, OUT = sys.argv[1:3]
FN = lambda n, b=True: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans' + ('-Bold' if b else '') + '.ttf', n)
A = {m[1]: [float(v) for v in m.groups()[1:]] for m in re.finditer(r'GQSTILL (\S+) her \(([-\d.]+), ([-\d.]+)\) him \(([-\d.]+), ([-\d.]+)\)', open(f'{N}/run.log', errors='replace').read())}
def cut(name, a, w, h, off=(0, -50)):
    im = Image.open(f'{N}/{name}.png').convert('RGB').crop((0, 0, 1266, 584)); cx, cy = (a[0] + a[2]) / 2 + off[0], (a[1] + a[3]) / 2 + off[1]
    x, y = int(max(0, min(im.width - w, cx - w / 2))), int(max(0, min(im.height - h, cy - h / 2))); return im.crop((x, y, x + w, y + h))
G = [('comb', 'THE COMB: shards rise out of the floor before her', 760), ('lash', 'THE LASH: behind her, half round, the way her train will sweep', 760), ('line', 'HER LINE: rime creeps from square to square toward him', 760),
     ('pawn', 'A PIECE: its shade tips over the square, the square breaks', 760), ('ring', 'HER GLASS NOT FOUND: shards spring up from it toward him', 760), ('sun', 'THE SUN: gold dust gathers along its ways', 1266)]
W, H = 760, 400; o = Image.new('RGB', (W * 2 + 30, (H + 34) * 5 + (584 + 34) * 1 + 10 + 0), (236, 235, 240)); d = ImageDraw.Draw(o); y = 6
for n, words, w in G:
    d.text((10, y + 4), words, (30, 28, 44), FN(17))
    if w == W:
        for x, f in ((10, f's_{n}'), (20 + W, f'bare_{n}')): o.paste(cut(f, A[f's_{n}'], W, H), (x, y + 30))
        y += H + 34
    else:
        # (the whole hall: whole screens, the bare one smaller beside it)
        a = Image.open(f'{N}/s_{n}.png').convert('RGB').crop((0, 0, 1266, 584)); b = Image.open(f'{N}/bare_{n}.png').convert('RGB').crop((0, 0, 1266, 584))
        k = (W * 2 + 10) / 2 / 1266
        for x, im in ((10, a), (20 + W, b)): o.paste(im.resize((W, int(584 * k)), Image.LANCZOS), (x, y + 30))
        y += int(584 * k) + 34
o.crop((0, 0, o.width, y + 4)).save(f'{OUT}/signs.jpg', quality=88)
# the page | the game
P = [Image.open('docs/audit/2026-12-23/gqueen-fight/' + f).convert('RGB') for f in ('fight_drawn.png', 'fight_drawn_2.png')]
M = [('m1', 'She, in the window\'s light', 0, (1206, 78, 2390, 454), 2, (0, -50)), ('m2', 'The comb goes up', 0, (10, 518, 796, 904), 2, (0, -50)), ('m3', 'Down: the bow before her, five furrows', 0, (806, 518, 1592, 904), 2, (0, -40)),
     ('m4', 'Her line on the board', 0, (10, 1012, 796, 1398), 1, (0, -40)), ('m5', 'Her pieces', 0, (10, 1506, 596, 1892), 1, (0, -40)), ('m6', 'The ring of mirrors', 0, (417, 2000, 922, 2386), 1, (0, -40)),
     ('m7', 'She throws the sun', 1, (806, 136, 1592, 522), 1, None), ('m8', 'Her end, and her glass\'s', 1, (806, 1100, 1592, 1486), 2, (0, -50))]
CW, CH = 786, 386; o = Image.new('RGB', (CW * 2 + 30, (CH + 34) * 8 + 10), (236, 235, 240)); d = ImageDraw.Draw(o)
for r, (n, words, pg, box, k, off) in enumerate(M):
    y = 6 + r * (CH + 34); d.text((10, y + 4), f'THE PAGE: {words}', (30, 28, 44), FN(16)); d.text((20 + CW, y + 4), 'THE GAME', (160, 30, 80), FN(16))
    a = P[pg].crop(box); a = a.crop((0, 0, min(CW, a.width), min(CH, a.height))); o.paste(a, (10 + (CW - a.width) // 2, y + 28))
    if off is None: g = Image.open(f'{N}/{n}.png').convert('RGB').crop((185, 110, 185 + CW, 110 + CH))
    else: g = cut(n, A[n], CW // k, CH // k, off); g = g.resize((g.width * k, g.height * k), 0)
    o.paste(g, (20 + CW, y + 28 + (CH - g.height) // 2))
o.save(f'{OUT}/page_and_game.jpg', quality=88)
