# THE QUEEN OF GLASS, PAGE | BEFORE | NOW:  python3 tools/gqueen_page_sheet.py <before dir> <now dir> <out dir>
# The dirs: what `--only=gqueenfight --what=stills` made (m1..m8.png, s_*.png and its log, run.log). Each moment at the phone's own dots: the page's panels are drawn twice or once
# as large (`k`), so they are brought back to one; the game's are cut round the place between her and him at the same size. Then all of them on one sheet in the page's
# own size; whole screens four times smaller and grey (before, now); her signs; and the numbers.
import json, os, re, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
B, N, OUT = sys.argv[1:4]; os.makedirs(OUT, exist_ok=True)
P = [Image.open('docs/audit/2026-12-23/gqueen-fight/' + f).convert('RGB') for f in ('fight_drawn.png', 'fight_drawn_2.png')]
FN = lambda n, b=True: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans' + ('-Bold' if b else '') + '.ttf', n)
# (name, words, page, its panel, k, how far the game's cut is moved)
M = [('m1', 'She, in the window\'s light', 0, (1206, 78, 2390, 454), 2, (0, -50)), ('m2', 'The comb goes up', 0, (10, 518, 796, 904), 2, (0, -50)), ('m3', 'Down: five furrows of poison', 0, (806, 518, 1592, 904), 2, (0, -40)),
     ('m4', 'Her line on the board', 0, (10, 1012, 796, 1398), 1, (0, -40)), ('m5', 'Her pieces', 0, (10, 1506, 596, 1892), 1, (0, -40)), ('m6', 'The ring of mirrors', 0, (417, 2000, 922, 2386), 1, (0, -40)),
     ('m7', 'She throws the sun', 1, (806, 136, 1592, 522), 1, (0, -50)), ('m8', 'Her end, and her glass\'s', 1, (806, 1100, 1592, 1486), 2, (0, -50))]
def at(d):
    r = {}
    for m in re.finditer(r'GQSTILL (\S+) her \(([-\d.]+), ([-\d.]+)\) him \(([-\d.]+), ([-\d.]+)\)', open(f'{d}/run.log', errors='replace').read()): r[m[1]] = [float(v) for v in m.groups()[1:]]
    return r
AB, AN = at(B), at(N)
L = lambda im: np.asarray(im.convert('L')).astype(np.float32)
def cut(d, A, n, w, h, off):
    im = Image.open(f'{d}/{n}.png').convert('RGB').crop((0, 0, 1266, 584)); a = A[n]; cx, cy = (a[0] + a[2]) / 2 + off[0], (a[1] + a[3]) / 2 + off[1]
    x, y = int(max(0, min(im.width - w, cx - w / 2))), int(max(0, min(im.height - h, cy - h / 2))); return im.crop((x, y, x + w, y + h))
num = []; CW, CH = 786, 386; sheet = Image.new('RGB', (CW * 3 + 40, (CH + 40) * 8 + 10), (236, 235, 240)); D = ImageDraw.Draw(sheet)
def title(d, x, y, t, words, n): d.text((x, y), t, (160, 30, 80), FN(n)); d.text((x + d.textlength(t + '   ', FN(n)), y), words, (30, 28, 44), FN(n, False))
for r, (n, words, pg, box, k, off) in enumerate(M):
    # (at the phone's own dots, a file of its own)
    a = P[pg].crop(box); a1 = a.resize((a.width // k, a.height // k), 0); w, h = max(a1.width, 420), max(a1.height, 300)
    b, c = cut(B, AB, n, w, h, off), cut(N, AN, n, w, h, off); o = Image.new('RGB', (a1.width + w * 2 + 40, h + 42), (236, 235, 240)); d = ImageDraw.Draw(o); x = 10
    for im, t in ((a1, 'THE PAGE'), (b, 'THE GAME BEFORE'), (c, 'THE GAME NOW')): title(d, x, 8, t, '', 14); o.paste(im, (x, 32)); x += im.width + 10
    o.save(f'{OUT}/{n}_{re.sub("[^a-z]+", "_", words.lower()).strip("_")}.png')
    # (and on the sheet as large as the page draws it: all three in the same dots)
    y = 10 + r * (CH + 40); w, h = CW // k, CH // k; f2 = lambda im: im.resize((im.width * k, im.height * k), 0); x = 10
    for im, t in ((a.crop((0, 0, min(a.width, CW), CH)), 'THE PAGE'), (f2(cut(B, AB, n, w, h, off)), 'THE GAME BEFORE'), (f2(cut(N, AN, n, w, h, off)), 'THE GAME NOW')):
        title(D, x, y + 4, t, words if x == 10 else '', 17); sheet.paste(im, (x + (CW - im.width) // 2, y + 28)); x += CW + 10
    f = lambda q: (float(np.median(L(q))), float(np.percentile(L(q), 90)), float((L(q) < 40).mean() * 100)); num.append((words, f(a1), f(Image.open(f'{B}/{n}.png').crop((0, 0, 1266, 584))), f(Image.open(f'{N}/{n}.png').crop((0, 0, 1266, 584)))))
sheet.save(f'{OUT}/sheet.png')
# her signs at half their warning: whole screens of the phone, and all six on a sheet
G = [('s_comb', 'The comb: all of the fan before her'), ('s_lash', 'The train\'s lash: half round behind her'), ('s_line', 'Her line: the frozen squares and their rime'), ('s_pawn', 'A piece leans: where it will come down'), ('s_ring', 'Not found: the way she will come out of her glass'), ('s_sun', 'The sun: the four ways it will run')]
o = Image.new('RGB', (3 * 643 + 10, 2 * 445 + 10), (236, 235, 240)); d = ImageDraw.Draw(o)
for i, (n, words) in enumerate(G):
    im = Image.open(f'{N}/{n}.png').convert('RGB').crop((0, 0, 1266, 584)); im.save(f'{OUT}/sign_{n[2:]}.png'); x, y = 10 + (i % 3) * 643, 8 + (i // 3) * 445; d.text((x, y), words, (30, 28, 44), FN(15)); o.paste(cut(N, AN, n, 633, 412, (0, -60)), (x, y + 24))
o.save(f'{OUT}/signs.png')
for n in ('m1', 'm4', 'm6', 'm7'): Image.open(f'{N}/{n}.png').convert('RGB').crop((0, 0, 1266, 584)).save(f'{OUT}/whole_{n}.png')
# small and grey: whole screens, four times smaller
sw, sh = 1266 // 4, 584 // 4; g = Image.new('L', (sw * 4 + 50, (sh + 10) * 4 + 10), 235)
for i, (n, *_r) in enumerate(M):
    for j, d in enumerate((B, N)):
        im = Image.open(f'{d}/{n}.png').convert('L').crop((0, 0, 1266, 584)).resize((sw, sh), Image.BOX); g.paste(im, (10 + (i % 2) * 2 * (sw + 10) + j * (sw + 10), 10 + (i // 2) * (sh + 10)))
g.save(f'{OUT}/small_and_grey.png')
print('| moment | page: middle, brightest tenth over, darker than 40 | before | now |'); print('|---|---|---|---|')
for w, a, b, c in num: print(f'| {w} | ' + ' | '.join(f'{q[0]:.0f}, {q[1]:.0f}, {q[2]:.0f} %' for q in (a, b, c)) + ' |')
