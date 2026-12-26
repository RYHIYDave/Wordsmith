"""THE WARPED WORDSMITH AS PICKED: the sheets out of the pieces tools/wsboss_stills.ts made.   python3 tools/wsboss_stills.py <pieces dir> <out dir>"""
import sys
from PIL import Image, ImageDraw, ImageFont
P, O = sys.argv[1] + '/', sys.argv[2] + '/'
BG, PALE = (40, 36, 54), (206, 200, 190)
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 22)
def pic(n, k=1, bg=BG, cut=None):
    i = Image.open(P + n + '.png').convert('RGBA')
    if cut: i = i.crop(cut)
    i = i.resize((i.width * k, i.height * k), Image.NEAREST); r = Image.new('RGB', i.size, bg); r.paste(i, (0, 0), i); return r
def cells(n, k, count, per, bg=BG):
    """a strip broken into rows of `per`"""
    i = Image.open(P + n + '.png').convert('RGBA'); w = i.width // count; rows = [i.crop((r * w, 0, min(count, r + per) * w, i.height)) for r in range(0, count, per)]
    o = Image.new('RGB', (w * per * k, i.height * k * len(rows)), bg)
    for y, q in enumerate(rows): q = q.resize((q.width * k, q.height * k), Image.NEAREST); o.paste(q, (0, y * i.height * k), q)
    return o
def sheet(name, rows):
    """rows: (label, picture or a list of them side by side)"""
    rs = []
    for lab, p in rows:
        ps = p if isinstance(p, list) else [p]; r = Image.new('RGB', (sum(q.width for q in ps) + 16 * (len(ps) - 1), max(q.height for q in ps)), BG); x = 0
        for q in ps: r.paste(q, (x, r.height - q.height)); x += q.width + 16
        rs.append((lab, r))
    W = max(r.width for _, r in rs) + 24; H = sum(r.height + 44 for _, r in rs) + 8; o = Image.new('RGB', (W, H), (24, 20, 34)); d = ImageDraw.Draw(o); y = 8
    for lab, r in rs: d.text((14, y + 6), lab, font=F, fill=(240, 226, 190)); o.paste(r, (12, y + 38)); y += r.height + 44
    o.save(O + name, optimize=True); print(name, o.size)
sheet('1_on_the_boar.png', [('NOVEMBER, his pick: one time', pic('boar_old')), ('NEW, all eight sides: one time', pic('boar_new')), ('NEW, the outline alone: one time', pic('boar_flat', 1, PALE)), ('NOVEMBER: three times', cells('boar_old', 3, 4, 4)), ('NEW: three times', cells('boar_new', 3, 8, 4))])
sheet('2_heads.png', [('NOVEMBER, his head: seven times', pic('heads_old', 7)), ('NEW: seven times', pic('heads_new', 7)), ('THE BOAR. November: seven times', pic('snouts_old', 7)), ('NEW: seven times', pic('snouts_new', 7))])
sheet('3_on_foot.png', [('NOVEMBER: one time and three', [pic('foot_old'), pic('foot_old', 3)]), ('NEW, all eight sides: one time', [pic('foot_new'), pic('foot_flat', 1, PALE)]), ('NEW: three times', cells('foot_new', 3, 8, 4)), ('NEW: he calls, holds it out, draws up, strikes, holds it high, is spent (twice): two times', pic('foot_moves', 2)), ('HIS STAFF: five times', pic('staff', 5))])
sheet('4_his_five_words.png', [(n.upper() + ': written stroke by stroke, then burning (two times); the symbol (six times)', [pic('word_' + n, 2), pic('rune_' + n, 6)]) for n in ('power', 'flame', 'frost', 'lightning', 'poison')])
sheet('5_stone_and_ball.png', [('POISON\'S STONE, sunk in the floor: asleep, throbbing, burning, trodden near (four times)', pic('stones', 4, (108, 110, 118))), ('IT BURSTS (two times)', pic('burst', 2, (108, 110, 118))), ('LIGHTNING\'S BALL: four pictures drifting, two as it swells (two times)', pic('ball', 2))])
sheet('6_his_shade.png', [('NOVEMBER: one time', pic('shade_old')), ('NEW: one time', pic('shade_new')), ('NEW, in a meld: it writes its word after his; it holds it; its blow falls half a heartbeat after his', pic('shade_meld')), ('NEW: two times', pic('shade_new', 2))])
sheet('7_the_boars_and_his_blows.png', [('the charge, the tusks, reared up, crashed down; winded, the staff drawn up for Power, brought down, the rune shot into the sky for Flame: two times', cells('moves', 2, 8, 4)), ('the outlines alone: one time', pic('moves_flat', 1, PALE))])
