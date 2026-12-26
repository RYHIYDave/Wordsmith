"""THE RANGER'S SIX ANIMALS PAINTED ANEW, laid out from raw pictures (tools/animals_pics.ts):
  python3 tools/animals_sheet.py six <raw dir> <out.jpg>      all six beside him, four sides, five times enlarged
  python3 tools/animals_sheet.py bites <raw dir> <out.jpg>    the great moment of every bite, four sides, five times enlarged
  python3 tools/animals_sheet.py snake <raw dir> <out.jpg>    the snake's whole bite, every second picture, sides 0 and 2, four times enlarged"""
import sys
from PIL import Image, ImageDraw, ImageFont
KINDS = 'hawk snake wolf bat fox tortoise'.split()
SIDES = [('front', 'front right'), ('frontL', 'front left'), ('back', 'back right'), ('backL', 'back left')]
BG, SC = (74, 72, 86, 255), 5
what, raw, out = sys.argv[1:4]
op = lambda n: Image.open(f'{raw}/{n}.png').convert('RGBA')
if what == 'snake':
    # (each side in two rows of six, its pictures' numbers over them)
    Z, F = 4, ImageFont.load_default(22)
    S = [[op(f'snake_strip_{v}_{i:02d}') for i in range(0, 24, 2)] for v in ('front', 'frontL')]
    parts = []
    for ims in S:
        b = [im.getbbox() for im in ims]; x0, y0, x1, y1 = min(q[0] for q in b) - 2, min(q[1] for q in b) - 2, max(q[2] for q in b) + 2, max(q[3] for q in b) + 2
        w, h = (x1 - x0) * Z, (y1 - y0) * Z; o = Image.new('RGB', (w * 6, (h + 30) * 2), BG[:3]); d = ImageDraw.Draw(o)
        for i, im in enumerate(ims):
            q = im.crop((x0, y0, x1, y1)).resize((w, h), Image.NEAREST); at = ((i % 6) * w, (i // 6) * (h + 30))
            o.paste(q, (at[0], at[1] + 30), q); d.text((at[0] + w / 2, at[1] + 16), str(i * 2), fill=(220, 226, 236), font=F, anchor='mm')
        parts.append(o)
    full = Image.new('RGB', (max(p.width for p in parts), sum(p.height for p in parts) + 16), BG[:3]); y = 0
    for p in parts: full.paste(p, (0, y)); y += p.height + 16
    full.save(out, quality=92); print(out, full.size); sys.exit()
rows = []
for v, _ in SIDES:
    row = [op(f'ranger_{v}').crop((44, 54, 134, 140))] if what == 'six' else []
    for k in KINDS:
        row.append(op(f'{k}_{what}_{v}'))
    rows.append(row)
n = len(rows[0])
def box(ims):
    b = [im.getbbox() for im in ims]
    return min(q[0] for q in b), min(q[1] for q in b), max(q[2] for q in b), max(q[3] for q in b)
lead = 1 if what == 'six' else 0
for r in rows:
    top = min(im.getbbox()[1] for im in r[lead:]); low = max(im.getbbox()[3] for im in r[lead:])
    for i in range(lead, n):
        r[i] = r[i].crop((0, top, r[i].width, low))
for i in range(lead, n):
    x0, x1 = min(r[i].getbbox()[0] for r in rows), max(r[i].getbbox()[2] for r in rows)
    for r in rows:
        r[i] = r[i].crop((x0, 0, x1, r[i].height))
P = 5
W = [max(r[i].width for r in rows) + P for i in range(n)]
H = [max(im.height for im in r) + P for r in rows]
o = Image.new('RGBA', (sum(W) + P, sum(H) + P), BG)
y = P
for r, h in zip(rows, H):
    x = P
    for im, w in zip(r, W):
        o.alpha_composite(im, (x + (w - P - im.width) // 2, y + h - P - im.height)); x += w
    y += h
o = o.resize((o.width * SC, o.height * SC), Image.NEAREST)
full = Image.new('RGB', (o.width, o.height + 44), BG[:3]); full.paste(o.convert('RGB'), (0, 44))
d = ImageDraw.Draw(full); f = ImageFont.load_default(24); x = P
for i, w in enumerate(W):
    name = (['Ranger'] if lead else []) + [k.capitalize() for k in KINDS]
    d.text(((x + (w - P) / 2) * SC, 24), name[i], fill=(220, 226, 236), font=f, anchor='mm'); x += w
full.save(out, quality=92); print(out, full.size)
