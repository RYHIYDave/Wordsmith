"""THE WARPED WORDSMITH AS PICKED, the second round's four pages:   python3 tools/wsboss_stills2.py <pieces dir> <hall.rgb> <w> <h> <game pictures dir> <out dir>"""
import os, sys
from PIL import Image, ImageDraw, ImageFont
P, HALL, W, H, G, O = sys.argv[1] + '/', sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), sys.argv[5] + '/', sys.argv[6] + '/'
hall = Image.frombytes('RGB', (W, H), open(HALL, 'rb').read()); F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 20)
FLOOR = hall.crop((8, 130, 442, 430))
def on(n, count, k=1, per=None, lift=0):
    """each picture of a strip on the hall's own floor"""
    i = Image.open(P + n + '.png').convert('RGBA'); w = i.width // count; per = per or count; rows = -(-count // per); o = Image.new('RGB', ((w * k + 6) * per - 6, (i.height * k + 6) * rows - 6), (24, 20, 34))
    for q in range(count):
        c = i.crop((q * w, 0, (q + 1) * w, i.height)); b = Image.new('RGB', c.size); src = hall if c.height > FLOOR.height else FLOOR; x = max(0, (src.width - w) // 2); y = max(0, src.height - c.height); b.paste(src.crop((x, y, x + w, y + c.height)), (0, 0)); b.paste(c, (0, 0), c)
        o.paste(b.resize((w * k, c.height * k), Image.NEAREST), ((q % per) * (w * k + 6), (q // per) * (c.height * k + 6)))
    return o
def sheet(name, rows):
    rs = []
    for lab, p in rows:
        ps = p if isinstance(p, list) else [p]; r = Image.new('RGB', (sum(q.width for q in ps) + 16 * (len(ps) - 1), max(q.height for q in ps)), (24, 20, 34)); x = 0
        for q in ps: r.paste(q, (x, 0)); x += q.width + 16
        rs.append((lab, r))
    w = max(r.width for _, r in rs) + 24; h = sum(r.height + 40 for _, r in rs) + 8; o = Image.new('RGB', (w, h), (24, 20, 34)); d = ImageDraw.Draw(o); y = 6
    for lab, r in rs: d.text((14, y + 5), lab, font=F, fill=(240, 226, 190)); o.paste(r, (12, y + 34)); y += r.height + 40
    o.save(O + name, optimize=True); print(name, o.size, os.path.getsize(O + name) // 1024, 'KB')
if os.path.exists(P + 's3_new.png'):
    both = lambda k: [on('s3_old', 4, k, 2), on('s3_new', 4, k, 2)]
    sheet('fights_1_shade_and_face.png', [('THE SHADE, four sides. NOVEMBER, then NEW: one time', [on('s3_old', 4), on('s3_new', 4)]), ('NOVEMBER, then NEW: three times', both(3)), ('HIS FACE: on foot, then in the saddle: seven times', [on('f7_foot', 2, 7), on('f7_saddle', 2, 7)])])
    sys.exit()
sheet('two_1_the_boar.png', [('NOVEMBER, his pick: one time', on('b2_old', 4)), ('NEW: one time', on('b2_new', 4)), ('NOVEMBER: three times', on('b2_old', 4, 3, 2)), ('NEW: three times', on('b2_new', 4, 3, 2))])
sheet('two_2_heads.png', [('HE. November, then new: seven times', [on('h2_old', 2, 7), on('h2_new', 2, 7)]), ('THE BOAR. November: seven times', on('n2_old', 2, 7)), ('NEW: seven times', on('n2_new', 2, 7))])
sheet('two_3_the_shade.png', [('NOVEMBER, then NEW: one time', [on('shade_old', 3), on('shade_new', 3)]), ('NOVEMBER: two times', on('shade_old', 3, 2)), ('NEW: two times', on('shade_new', 3, 2))])
g = [Image.open(G + n + '.png').convert('RGB') for n in ('a', 'b', 'c', 'd') if os.path.exists(G + n + '.png')]
if len(g) == 4: sheet('two_4_in_the_game.png', [('THE RUNNING GAME, one time: the boar in the light; the blow of Power', g[:2]), ('he on foot with his shade; the burst', g[2:])])
