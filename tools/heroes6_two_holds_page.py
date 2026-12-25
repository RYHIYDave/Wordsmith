# TWO HOLDS, the pages: eight sides in a row, four times enlarged, TODAY above and NEW below, row by row.
#   python3 tools/heroes6_two_holds_page.py <was: a folder with the old src/ and tools/> <out dir> [<December's picture for the Cannoneer>]
import subprocess, sys, tempfile, os
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageDraw, ImageFont
was, out = sys.argv[1], sys.argv[2]; dec = sys.argv[3] if len(sys.argv) > 3 else None
here = os.getcwd(); T = tempfile.mkdtemp(); os.makedirs(out, exist_ok=True)
SIDES = ['front', 'back', 'toward', 'away', 'side', 'sideL', 'frontL', 'backL']
F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
BG, K = (52, 50, 74), 4
WHO = {
    'cannoneer': dict(w=152, h=136, rows=[('Standing', 'stand', 0), ('Running', 'run', 0), ('Running, the other foot', 'run', 8), ('The first shot, its first picture', 'tap1', 0), ('The first shot, the blow', 'tap1', 7), ('The roll, its middle', 'roll', 5), ('Struck', 'struck_f', 3)]),
    'assassin': dict(w=150, h=128, rows=[('Standing', 'stand', 0), ('Running', 'run', 0), ('Running, the other foot', 'run', 8), ('The first stab, its first picture', 'tap1', 0), ('The first stab, the blow', 'tap1', 4), ('The roll, its middle', 'roll', 5), ('Struck', 'struck_f', 3)]),
}
def strips(who, root, tag):
    d = WHO[who]; f = f'{T}/{who}_{tag}.png'; env = dict(os.environ, BG='', CROP='42,40,152,136' if who == 'cannoneer' else '150,128')
    rows = [f"{m}:{','.join(SIDES)}:{i}" for _, m, i in d['rows']] if who == 'cannoneer' else [f'{m}:{s}:{i}' for _, m, i in d['rows'] for s in SIDES]
    subprocess.run(['npx', 'tsx', f'tools/heroes6_{who}_look.ts', f, '1', *rows], cwd=root, env=env, check=True, stdout=subprocess.DEVNULL)
    im = Image.open(f).convert('RGB'); w, h = d['w'], d['h']
    if who == 'cannoneer': return [[im.crop((c * w, r * h, c * w + w, r * h + h)) for c in range(8)] for r in range(len(d['rows']))]
    return [[im.crop((0, (r * 8 + c) * h, w, (r * 8 + c) * h + h)) for c in range(8)] for r in range(len(d['rows']))]
with ThreadPoolExecutor(4) as ex:
    jobs = {(w, t): ex.submit(strips, w, r, t) for w in WHO for r, t in ((was, 'was'), (here, 'new'))}
    got = {k: v.result() for k, v in jobs.items()}
def box(cells):
    # (what is drawn in any of them, so that all are cut alike)
    x0 = y0 = 999; x1 = y1 = 0
    for c in cells:
        bg = c.getpixel((0, 0)); p = c.load()
        for y in range(c.height):
            for x in range(c.width):
                r, g, b = p[x, y]
                if (r, g, b) != bg and (r, g, b) != tuple(v + 26 for v in bg) and (r, g, b) != tuple(v + 24 for v in bg): x0, y0, x1, y1 = min(x0, x), min(y0, y), max(x1, x), max(y1, y)
    return max(0, x0 - 2), max(0, y0 - 2), min(cells[0].width, x1 + 3), min(cells[0].height, y1 + 3)
WHOLE = []
for who, d in WHO.items():
    A, B = got[who, 'was'], got[who, 'new']; boxes = [box(a + b) for a, b in zip(A, B)]
    X0, X1 = min(b[0] for b in boxes), max(b[2] for b in boxes); cw = (X1 - X0) * K; left = 130; W = left + cw * 8 + 20
    top = 150; old = None
    if who == 'cannoneer' and dec:
        old = Image.open(dec).convert('RGB'); top += old.height + 60
    H = top + sum((b[3] - b[1]) * K * 2 + 78 for b in boxes) + 20
    P = Image.new('RGB', (W, H), BG); g = ImageDraw.Draw(P)
    g.text((24, 20), {'cannoneer': "THE CANNONEER: his gun at his hip again", 'assassin': "THE ASSASSIN: both blades down, elbows in"}[who], font=F(44), fill=(255, 255, 255))
    if old: g.text((24, 90), "December's picture, the one that was picked:", font=F(26), fill=(200, 200, 215)); P.paste(old, (24, 130))
    for c, s in enumerate(SIDES): g.text((left + c * cw + cw // 2 - 40, top - 44), s, font=F(26), fill=(160, 220, 235))
    y = top
    for (name, _, _), a, b, bx in zip(d['rows'], A, B, boxes):
        h = (bx[3] - bx[1]) * K; g.rectangle((0, y, W, y + 44), fill=(34, 32, 52)); g.text((24, y + 6), name, font=F(28), fill=(255, 236, 170)); y += 50
        for tag, row in (('TODAY', a), ('NEW', b)):
            g.text((16, y + h // 2 - 14), tag, font=F(26), fill=(170, 170, 190) if tag == 'TODAY' else (120, 240, 200))
            for c, im in enumerate(row): P.paste(im.crop((X0, bx[1], X1, bx[3])).resize((cw, h), 0), (left + c * cw, y))
            y += h + (6 if tag == 'TODAY' else 22)
    P.quantize(200).save(f'{out}/hold_{who}.png', optimize=True); print(who, P.size); WHOLE.append((d, A, B))

# --- BOTH ON ONE PAGE: standing and running
rows = [(n, a, b) for (d, A, B), nm in zip(WHOLE, ('THE CANNONEER', 'THE ASSASSIN')) for n, a, b in ((f'{nm}, standing', A[0], B[0]), (f'{nm}, running', A[1], B[1]))]
cut = [box(a + b) for _, a, b in rows]; cw = max(b[2] - b[0] for b in cut) * K; left = 130; W = left + cw * 8; H = 60 + sum((b[3] - b[1]) * K * 2 + 70 for b in cut); P = Image.new('RGB', (W, H), BG); g = ImageDraw.Draw(P); y = 60
for c, s in enumerate(SIDES): g.text((left + c * cw + cw // 2 - 40, 16), s, font=F(26), fill=(160, 220, 235))
for (name, a, b), bx in zip(rows, cut):
    h, w = (bx[3] - bx[1]) * K, (bx[2] - bx[0]) * K; g.rectangle((0, y, W, y + 42), fill=(34, 32, 52)); g.text((24, y + 5), name, font=F(28), fill=(255, 236, 170)); y += 46
    for tag, row in (('BEFORE', a), ('NEW', b)):
        g.text((10, y + h // 2 - 14), tag, font=F(26), fill=(170, 170, 190) if tag == 'BEFORE' else (120, 240, 200))
        for c, im in enumerate(row): P.paste(im.crop(bx).resize((w, h), 0), (left + c * cw + (cw - w) // 2, y))
        y += h + 6
    y += 12
P.quantize(200).save(f'{out}/both.png', optimize=True); print('both', P.size)
