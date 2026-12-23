# THE DROWNED EYE PAINTED AGAIN: his sheets, from today's pack and from frames laid by tools/bake_colossus.ts (`frames`, WS_EYE_ANEW=1).
#   python3 tools/eye_anew_sheet.py outline|look <frames dir> <out.png> [<today in the game.png> <new in the game.png>]
import json, sys
from PIL import Image, ImageDraw, ImageFont
what, FR, OUT = sys.argv[1:4]
OLD = 'godot/assets/colossus/'
M = json.load(open(OLD + 'colossus.json'))
I = json.load(open(FR + '/info.json'))
BG = (15, 25, 24, 255)
F = ImageFont.load_default(18)
def old(mv, k):
    m = M['moves'][mv]; G = M['groups'][m['group']]; p = G['pics'][m['frames'][k]]
    return [(Image.open(OLD + G['sheets'][p['s']]).convert('RGBA').crop((p['x'], p['y'], p['x'] + p['w'], p['y'] + p['h'])), p['ox'], p['oy'])]
def new(mv, k): return [(Image.open(f'{FR}/{f}').convert('RGBA'), ox, oy) for f, ox, oy in I[f'{mv}:{k}']]
def lay(of, L, w=520, h=300, ax=260, ay=190, flat=None):
    c = Image.new('RGBA', (w, h), BG)
    for mv, k in L:
        for im, ox, oy in of(mv, k):
            t = Image.new('RGBA', (w, h)); t.paste(im, (ax + ox, ay + oy))
            if flat: t = Image.composite(Image.new('RGBA', (w, h), flat), Image.new('RGBA', (w, h)), t.split()[3].point(lambda a: 255 if a > 150 else 0))
            c.alpha_composite(t)
    return c
def hero(c, x, y):
    # (the hero's size, 58 dots: a plain figure of a man, only for the measure)
    d = ImageDraw.Draw(c); s = 0.5
    col = (150, 160, 190, 255)
    d.ellipse((x - 3, y - 29, x + 3, y - 22), fill=col); d.polygon([(x - 6, y - 21), (x + 6, y - 21), (x + 4, y - 10), (x + 6, y), (x + 2, y), (x, y - 9), (x - 2, y), (x - 6, y), (x - 4, y - 10)], fill=col)
STAND = [('stand', 20), ('a0.stand', 5), ('a1.stand', 5), ('a2.stand', 5)]
if what == 'outline':
    S = [('standing', STAND), ('lying in wait', [('lurk', 20), ('a3.stand', 5), ('a4.stand', 5)]), ('a tentacle wound up', [('stand', 20), ('a0.slam0', 24), ('a1.stand', 20), ('a2.stand', 20)]),
         ('and down', [('stand', 28), ('a0.slam0', 29), ('a1.stand', 28), ('a2.stand', 28)]), ('his mouthful thrown', [('bile', 27)]), ('his gaze', [('gaze2.2', 40), ('p2body', 64)]), ('hauled up on the edge, his eye wound up', [('slam3.8', 24), ('p3body', 24)]), ('and down', [('slam3.8', 29), ('p3body', 29)])]
    W, H = 520, 330
    o = Image.new('RGBA', (W * 4, H * 2), BG); d = ImageDraw.Draw(o)
    for i, (n, L) in enumerate(S):
        c = lay(new, L, W, H, 260, 190, (196, 206, 190, 255)); hero(c, 300, 300)
        x, y = (i % 4) * W, (i // 4) * H; o.paste(c, (x, y)); d.text((x + 12, y + 8), n, font=F, fill=(230, 220, 190))
    o.convert('RGB').save(OUT)
else:
    a = lay(old, STAND).resize((2080, 1200), 0); b = lay(new, STAND).resize((2080, 1200), 0)
    cut = [((222, 76, 302, 136), 'his eye'), ((140, 98, 220, 168), 'his jaw'), ((110, 160, 190, 230), 'a tentacle')]
    rows = [('TODAY', a, old), ('NEW', b, new)]
    o = Image.new('RGBA', (2080 + 3 * 640 + 0, 2 * 1200 + 1168), BG); d = ImageDraw.Draw(o); big = ImageFont.load_default(44)
    for r, (n, im, of) in enumerate(rows):
        o.paste(im, (0, r * 1200)); d.text((24, r * 1200 + 16), n + ', four times', font=big, fill=(240, 220, 170))
        s = lay(of, STAND)
        for j, (bx, w) in enumerate(cut):
            q = s.crop(bx).resize((640, 560), 0) if False else s.crop(bx).resize(((bx[2] - bx[0]) * 8, (bx[3] - bx[1]) * 8), 0)
            o.paste(q, (2080 + j * 640, r * 1200 + 320)); d.text((2090 + j * 640, r * 1200 + 260), w + ', eight times', font=big, fill=(240, 220, 170))
    for j, f in enumerate(sys.argv[4:6]):
        g = Image.open(f).convert('RGBA').resize((1900, 877), 0); o.paste(g, (60 + j * 1980, 2470)); d.text((70 + j * 1980, 2412), ('TODAY' if j == 0 else 'NEW') + ', in the game', font=big, fill=(240, 220, 170))
    o.convert('RGB').save(OUT)
