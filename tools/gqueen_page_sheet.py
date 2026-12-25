# THE QUEEN OF GLASS, PAGE | BEFORE | NOW:  python3 tools/gqueen_page_sheet.py <before dir> <now dir> <out dir>
# The dirs: what `--only=gqueenfight --what=stills` made (m1..m8.png, s_*.png and its log, run.log). Each moment at the phone's own dots: the page's panels are drawn twice or once
# as large (`k`), so they are brought back to one; the game's are cut round the place between her and him at the same size. Then all of them on one sheet, that sheet
# four times smaller and grey, her signs, and the numbers.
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
    im = Image.open(f'{d}/{n}.png').convert('RGB'); a = A[n]; cx, cy = (a[0] + a[2]) / 2 + off[0], (a[1] + a[3]) / 2 + off[1]
    x, y = int(max(0, min(im.width - w, cx - w / 2))), int(max(0, min(im.height - h, cy - h / 2))); return im.crop((x, y, x + w, y + h))
rows = []; num = []
for n, words, pg, box, k, off in M:
    a = P[pg].crop(box); a = a.resize((a.width // k, a.height // k), 0); w, h = a.size; w2, h2 = max(w, 420), max(h, 300)
    b, c = cut(B, AB, n, w2, h2, off), cut(N, AN, n, w2, h2, off)
    H = max(h, h2); o = Image.new('RGB', (w + w2 * 2 + 40, H + 44), (236, 235, 240)); d = ImageDraw.Draw(o); x = 10
    for im, t in ((a, 'THE PAGE'), (b, 'THE GAME BEFORE'), (c, 'THE GAME NOW')): d.text((x, 8), t, (160, 30, 80), FN(14)); o.paste(im, (x, 32)); x += im.width + 10
    d.text((10 + w + 160, 8), words, (30, 28, 44), FN(14)); o.save(f'{OUT}/{n}_{re.sub("[^a-z]+", "_", words.lower()).strip("_")}.png'); rows.append((o, words))
    f = lambda q: (float(np.median(L(q))), float(np.percentile(L(q), 90)), float((L(q) < 40).mean() * 100)); num.append((words, f(a), f(Image.open(f'{B}/{n}.png')), f(Image.open(f'{N}/{n}.png'))))
W = max(r[0].width for r in rows); o = Image.new('RGB', (W * 2 + 10, sum(max(rows[i][0].height, rows[i + 1][0].height) for i in range(0, 8, 2))), (236, 235, 240)); y = 0
for i in range(0, 8, 2):
    o.paste(rows[i][0], (0, y)); o.paste(rows[i + 1][0], (W + 10, y)); y += max(rows[i][0].height, rows[i + 1][0].height)
o.save(f'{OUT}/sheet.png')
# small and grey: whole screens, four times smaller
sw, sh = 1266 // 4, 584 // 4; g = Image.new('L', (sw * 4 + 50, (sh + 10) * 4 + 10), 235)
for i, (n, *_r) in enumerate(M):
    for j, d in enumerate((B, N)):
        im = Image.open(f'{d}/{n}.png').convert('L').crop((0, 0, 1266, 584)).resize((sw, sh), Image.BOX); g.paste(im, (10 + (i % 2) * 2 * (sw + 10) + j * (sw + 10), 10 + (i // 2) * (sh + 10)))
g.save(f'{OUT}/small_and_grey.png')
print('| moment | page: middle, brightest tenth over, darker than 40 | before | now |'); print('|---|---|---|---|')
for w, a, b, c in num: print(f'| {w} | ' + ' | '.join(f'{q[0]:.0f}, {q[1]:.0f}, {q[2]:.0f} %' for q in (a, b, c)) + ' |')
