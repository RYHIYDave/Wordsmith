# The Carrion Queen painted anew: her sheets, put together.  python3 tools/carrion_anew_sheets.py look|poses <scratch dir> <out dir>
# look: lo/ln.png (today's and the new, eight sides at four times), lo12/ln12.png (at twelve), old/ and new/look0.png (the running game)
# poses: p/<name>.png from --only=queenanew --what=poses, and c/<n>.png from her entrance
import sys
from PIL import Image, ImageDraw, ImageFont
what, S, O = sys.argv[1:4]
def font(n):
    try: return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
    except OSError: return ImageFont.load_default()
def bar(im, text, n=30):
    d = ImageDraw.Draw(im); d.rectangle((0, 0, im.width, n + 14), fill=(16, 14, 26)); d.text((10, 5), text, fill=(236, 230, 214), font=font(n)); return im
def op(p): return Image.open(p).convert('RGB')
if what == 'look':
    lo, ln = op(f'{S}/lo.png'), op(f'{S}/ln.png')
    w = lo.width
    out = Image.new('RGB', (w, lo.height * 2 + 120), (16, 14, 26))
    out.paste(lo, (0, 60)); out.paste(ln, (0, lo.height + 120))
    d = ImageDraw.Draw(out)
    d.text((14, 6), 'TODAY, eight sides, four times', fill=(236, 230, 214), font=font(40)); d.text((14, lo.height + 66), 'NEW', fill=(236, 230, 214), font=font(40))
    out.quantize(255).save(f'{O}/look.png', optimize=True)
    a, b = op(f'{S}/lo12.png'), op(f'{S}/ln12.png')
    g = [op(f'{S}/{k}/look0.png') for k in ('old', 'new')]
    W = a.width + b.width
    o2 = Image.new('RGB', (W, a.height + 50 + g[0].height * W // (2 * g[0].width) + 50), (16, 14, 26))
    o2.paste(a, (0, 50)); o2.paste(b, (a.width, 50))
    for i, q in enumerate(g): o2.paste(q, (i * (W // 2), a.height + 100))
    d = ImageDraw.Draw(o2)
    d.text((10, 5), 'TODAY, twelve times', fill=(236, 230, 214), font=font(34)); d.text((a.width + 10, 5), 'NEW', fill=(236, 230, 214), font=font(34)); d.text((10, a.height + 55), 'in the running game, one times', fill=(236, 230, 214), font=font(34))
    o2.crop((0, 0, W, a.height + 100 + g[0].height)).save(f'{O}/look_near.png', optimize=True)
else:
    rows = [r.split(',') for r in sys.argv[4:]]
    w, h = 844, 390
    out = Image.new('RGB', (w * max(map(len, rows)), h * len(rows)), (16, 14, 26))
    for j, r in enumerate(rows):
        for i, c in enumerate(r):
            f, t = c.split('=')
            out.paste(bar(op(f'{S}/{f}.png').resize((w, h), Image.LANCZOS), t.replace('_', ' '), 20), (i * w, j * h))
    out.save(f'{O}/poses.png', optimize=True)
