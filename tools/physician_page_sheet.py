# HIS PAGE BESIDE THE GAME (docs/audit/2026-12-25/physician-page): python3 tools/physician_page_sheet.py <page dir> <before dir> <now dir> <out dir>
#   the pictures of check_physician_fight.gd --what=page (before: the same staging run on the commit he was before; page: the panels cut out of his drawn page)
#   <out>/NN_<moment>.jpg: page | before | now, each at the phone's own size, one under the other; sheet.jpg: all of them; grey.jpg: the same four times smaller, grey; signs.jpg
import sys, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont
PAGE, OLD, NEW, OUT = sys.argv[1:5]; os.makedirs(OUT, exist_ok=True)
F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
M = [('look', 'p_look', 'look'), ('rap', 'p_rap_down', 'rap_hit'), ('lens', 'p_lens', 'lens'), ('needle_red', 'p_red', 'red'), ('red_arm', 'p_club', 'club_up'), ('green', 'p_green', 'green'),
     ('blue', 'p_blue', 'blue'), ('leeches', 'p_leeches', 'leeches'), ('bed', 'p_bed', 'bed_run'), ('operation', 'p_op', 'op'), ('end_held', 'p_end_held', 'end_held2'), ('end_bed', 'p_end_bed', 'end_bed'), ('end_day', 'p_end_day', 'end_day')]
W, H = 1266, 585
def page(n):
    im = Image.open(f'{PAGE}/{n}.png').convert('RGB'); k = min(W / im.width, H / im.height); im = im.resize((round(im.width * k), round(im.height * k)), 0)
    o = Image.new('RGB', (W, H), (236, 234, 238)); o.paste(im, ((W - im.width) // 2, (H - im.height) // 2)); return o
def shot(d, n):
    f = f'{d}/{n}.png'
    return Image.open(f).convert('RGB').resize((W, H), 0) if os.path.exists(f) else Image.new('RGB', (W, H), (60, 0, 60))
rows = []
for i, (n, p, g) in enumerate(M):
    three = [page(p), shot(OLD, g), shot(NEW, g)]; rows.append((n, three))
    o = Image.new('RGB', (W, 3 * (H + 26)), (20, 18, 28)); d = ImageDraw.Draw(o)
    for k, (im, t) in enumerate(zip(three, ('THE PAGE', 'THE GAME BEFORE', 'THE GAME NOW'))): d.text((8, k * (H + 26) + 3), t, font=F(16), fill=(240, 230, 200)); o.paste(im, (0, k * (H + 26) + 26))
    o.save(f'{OUT}/{i + 1:02d}_{n}.jpg', quality=88)
def sheet(k, grey, name):
    w, h = round(W * k), round(H * k); o = Image.new('RGB', (3 * (w + 6) + 6, 24 + len(rows) * (h + 6)), (20, 18, 28)); d = ImageDraw.Draw(o)
    for i, t in enumerate(('THE PAGE', 'THE GAME BEFORE', 'THE GAME NOW')): d.text((6 + i * (w + 6), 4), t, font=F(13), fill=(240, 230, 200))
    for j, (n, three) in enumerate(rows):
        for i, im in enumerate(three):
            q = im.resize((w, h), Image.LANCZOS); q = q.convert('L').convert('RGB') if grey else q; o.paste(q, (6 + i * (w + 6), 24 + j * (h + 6)))
    o.save(f'{OUT}/{name}', quality=90)
sheet(0.5, False, 'sheet.jpg'); sheet(0.25, True, 'grey.jpg')
S = [n for n in ('sign_rap', 'sign_lens', 'red_fills', 'sign_club', 'sign_dart', 'leeches_fly', 'sign_bed', 'op_up') if os.path.exists(f'{NEW}/{n}.png')]
o = Image.new('RGB', (2 * (W + 6) + 6, ((len(S) + 1) // 2) * (H + 28) + 6), (20, 18, 28)); d = ImageDraw.Draw(o)
T = {'sign_rap': 'THE RAP', 'sign_lens': 'THE LENS: ITS LIGHT IS THE SIGN', 'red_fills': 'THE NEEDLE: THE WHOLE FLOOR SAYS WHICH', 'sign_club': 'THE RED ARM', 'sign_dart': 'ON ALL FOURS: THE LANE', 'leeches_fly': 'LEECHES: WHERE THEY COME DOWN', 'sign_bed': 'THE BED: ITS LANE', 'op_up': 'THE OPERATION'}
for i, n in enumerate(S): x, y = 6 + i % 2 * (W + 6), 6 + i // 2 * (H + 28); d.text((x + 2, y), T[n], font=F(16), fill=(240, 230, 200)); o.paste(shot(NEW, n), (x, y + 22))
o.save(f'{OUT}/signs.jpg', quality=88)
def num(im): g = np.asarray(im.convert('L')).astype(float); return f'{np.median(g):.0f} / {np.percentile(g, 90):.0f} / {100 * (g < 40).mean():.0f} %'
print('| moment | page | before | now |\n|---|---|---|---|')
for (n, p, _), (_, (a, b, c)) in zip(M, rows):
    a = Image.open(f'{PAGE}/{p}.png'); print(f'| {n} | {num(a)} | {num(b)} | {num(c)} |')
