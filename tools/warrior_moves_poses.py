# THE WARRIOR MOVES ANEW: the sheet of poses, TODAY above, NEW below, bare; from tools/warrior_moves_look.ts.   python3 tools/warrior_moves_poses.py <scratch dir> <out dir>
import os, subprocess, sys, threading, warnings
from concurrent.futures import ThreadPoolExecutor
warnings.simplefilter('ignore')
from PIL import Image, ImageDraw, ImageFont
tmp, out = sys.argv[1:3]
CW, CH, BG = 176, 160, (58, 56, 84)
F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
# name, today's list and pictures, the new list and pictures, the side seen most, the picture of its greatest moment
M = [('STRIKE, CUT ONE', 'was.strike', '0,4,8,9,10,13,20', 'one', '0,4,8,9,10,14,22', 10), ('STRIKE, CUT TWO', 'was.kslash', '0,4,8,9,10,12,17', 'two', '0,4,8,9,10,12,20', 10),
     ('STRIKE, CUT THREE (today there are two: the first again)', 'was.strike', '0,4,8,9,10,13,20', 'three', '0,4,8,9,10,13,21', 8), ('WHIRL', 'was.whirl', '0,2,4,6,8,10,12', 'whirl', '2,4,5,6,8,10,14', 6),
     ('WHIRLWIND (new: its first turn, its third)', 'was.whirl', '0,2,4,6,8,10,12', 'wind', '0,3,6,9,25,29,33', 33), ('LUNGE', 'was.kthrust', '0,2,5,8,12,15,18', 'lunge', '0,1,3,7,12,15,18', 7),
     ('STRUCK, FROM IN FRONT', 'was.kreel', '0,1,2,3,4,5,6', 'reel', '0,1,3,4,6,8,10', 3), ('STRUCK, FROM BEHIND', 'was.klurch', '0,1,2,3,4,5,6', 'lurch', '0,1,3,5,7,9,10', 5),
     ('THE FALL', 'was.kfall', '2,6,11,18,28,37,46', 'fall', '3,8,13,24,34,42,70', 24), ('AT REST (today he only breathes)', 'was.rear', '0,10,20,30,40,50,59', 'shoulder', '4,12,16,22,36,49,60', 26)]
def shoot(rows, k, env={}):
    p = f'{tmp}/_poses_{threading.get_ident()}.png'
    subprocess.run(['npx', 'tsx', 'tools/warrior_moves_look.ts', p, str(k), *rows], check=True, stdout=subprocess.DEVNULL, env={**os.environ, **env})
    im = Image.open(p).convert('RGB'); n = im.width // (CW * k)
    return [[im.crop((c * CW * k + 1, r * CH * k + 1, (c + 1) * CW * k, (r + 1) * CH * k)) for c in range(n)] for r in range(len(rows))]
def tight(cells, k):
    # (one box for the pictures of a row, so that nothing jumps)
    x0, y0, x1, y1 = CW, CH, 0, 0
    for c in cells:
        s = c.resize((CW, CH), 0); px = s.load()
        for y in range(CH):
            for x in range(CW):
                if px[x, y] not in (BG, (92, 90, 120), (90, 90, 110)): x0, y0, x1, y1 = min(x0, x), min(y0, y), max(x1, x + 1), max(y1, y + 1)
    return max(0, x0 - 2), max(0, y0 - 2), min(CW, x1 + 2), min(CH, y1 + 2)
def page(moves, k, path):
    blocks = []
    for name, wa, wf, nw, nf, _ in moves:
        rows = shoot([f'{wa}:{s}:{wf}' for s in ('side', 'back')] + [f'{nw}:{s}:{nf}' for s in ('side', 'back')], k)
        for i, view in enumerate(('from the side', 'from behind')):
            for who, r in (('TODAY', rows[i]), ('NEW', rows[i + 2])):
                b = tight(r, k); blocks.append((f'{name}, {view}: {who}', [c.crop(tuple(v * k for v in b)) for c in r]))
    W = max(sum(c.width for c in b[1]) for b in blocks) + 20; H = sum(b[1][0].height + 34 for b in blocks)
    o = Image.new('RGB', (W, H), BG); d = ImageDraw.Draw(o); y = 0
    for t, r in blocks:
        d.text((10, y + 4), t, font=F(20), fill='#8af4f4' if t.endswith('NEW') else '#d0c8e8'); x = 10
        for c in r: o.paste(c, (x, y + 32)); x += c.width
        y += r[0].height + 34
    o.save(path, optimize=True); print(path, o.size)
with ThreadPoolExecutor(3) as ex:
    jobs = [ex.submit(page, M, 2, f'{out}/warrior_new_moves.png')] + [ex.submit(page, M[i:i + 2], 6, f'{out}/warrior_new_moves_x6_{i // 2 + 1}.png') for i in range(0, len(M), 2)]
    for j in jobs: j.result()
# THE OUTLINES: the greatest picture of each, one flat colour, at one times (and at three beside it), eight sides
S8 = ['side', 'front', 'toward', 'frontL', 'sideL', 'backL', 'away', 'back']
one = [r[0] for r in shoot([f'{m[3]}:{s}:{m[5]}' for m in M for s in S8], 1, {'FLAT': '1'})]
o = Image.new('RGB', (300 + 8 * 172, len(M) * 112), BG); d = ImageDraw.Draw(o)
for r, m in enumerate(M):
    d.text((6, r * 112 + 46), m[0].split(' (')[0], font=F(15), fill='#e8e0ff')
    for c in range(8): o.paste(one[r * 8 + c].crop((2, 40, 174, 152)), (300 + c * 172, r * 112))
o.save(f'{out}/outline.png'); print(f'{out}/outline.png', o.size)
