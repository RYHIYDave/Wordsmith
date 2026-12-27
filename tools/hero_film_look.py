"""Stills out of a hero's film, to look at and to lay beside his page.
  python3 tools/hero_film_look.py sheet <film.mp4> <out.jpg> <from s> <to s> <pictures a second> [columns] [width of one]
  python3 tools/hero_film_look.py near  <film.mp4> <out.png> <x,y,w,h> <times larger> <second> [<second> ...]
  python3 tools/hero_film_look.py beside <film.mp4> <page.png> <out.jpg> <rows.json>      rows: [{"title", "page": [[x,y,w,h] of 0..1], "film": [[second, x, y, w, h] of the 1266 x 584 picture]}]"""
import json, subprocess, sys, tempfile, os
from PIL import Image, ImageDraw, ImageFont
def at(film, s, d):
    f = f'{d}/{s:.3f}.png'
    if not os.path.exists(f): subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-ss', f'{s:.3f}', '-i', film, '-frames:v', '1', f], check=True)
    return Image.open(f).convert('RGB')
def font(n): return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
what, film, d = sys.argv[1], sys.argv[2], tempfile.mkdtemp()
if what == 'sheet':
    out, a, b, fps = sys.argv[3], *map(float, sys.argv[4:7]); cols = int(sys.argv[7]) if len(sys.argv) > 7 else 5; w = int(sys.argv[8]) if len(sys.argv) > 8 else 420
    n = max(1, round((b - a) * fps)); subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-ss', str(a), '-t', str(b - a), '-i', film, '-vf', f'fps={fps},scale={w}:-1', f'{d}/%04d.png'], check=True)
    fs = sorted(os.listdir(d)); h = Image.open(f'{d}/{fs[0]}').height; im = Image.new('RGB', (cols * w, -(-len(fs) // cols) * h)); g = ImageDraw.Draw(im)
    for i, f in enumerate(fs): im.paste(Image.open(f'{d}/{f}'), (i % cols * w, i // cols * h)); g.text((i % cols * w + 4, i // cols * h + 2), f'{a + i / fps:.2f}', (255, 255, 120), font(13))
    im.save(out, quality=88)
elif what == 'near':
    out, box, k = sys.argv[3], list(map(int, sys.argv[4].split(','))), int(sys.argv[5]); ss = list(map(float, sys.argv[6:])); cols = max(1, min(len(ss), 2000 // (box[2] * k)))
    im = Image.new('RGB', (cols * box[2] * k, -(-len(ss) // cols) * box[3] * k)); g = ImageDraw.Draw(im)
    for i, s in enumerate(ss):
        p = at(film, s, d).crop((box[0], box[1], box[0] + box[2], box[1] + box[3])).resize((box[2] * k, box[3] * k), 0); o = (i % cols * box[2] * k, i // cols * box[3] * k); im.paste(p, o); g.text((o[0] + 4, o[1] + 2), f'{s:.2f}', (255, 255, 120), font(15))
    im.save(out)
else:
    page, out, rows = Image.open(sys.argv[3]).convert('RGB'), sys.argv[4], json.load(open(sys.argv[5])); W, H = 1600, 0; parts = []
    for r in rows:
        band = []
        for kind in ('page', 'film'):
            ps = [page.crop([int(v) for v in (x * page.width, y * page.height, (x + w) * page.width, (y + h) * page.height)]) for x, y, w, h in r['page']] if kind == 'page' else [at(film, q[0], d).crop((q[1], q[2], q[1] + q[3], q[2] + q[4])) for q in r['film']]
            if not ps: continue
            h = min(330 if len(ps) > 2 else 480, int((W - 12 * (len(ps) - 1)) / sum(p.width / p.height for p in ps))); band.append((h, [p.resize((round(p.width * h / p.height), h), 1 if kind == 'page' else 0) for p in ps]))
        parts.append((r['title'], band)); H += 34 + sum(h + 8 for h, _ in band)
    im = Image.new('RGB', (W, H + 10), (236, 234, 240)); g = ImageDraw.Draw(im); y = 6
    for t, band in parts:
        g.text((6, y), t, (30, 24, 50), font(20)); y += 28
        for h, ps in band:
            x = 0
            for p in ps: im.paste(p, (x, y)); x += p.width + 12
            y += h + 8
        y += 6
    im.save(out, quality=90)
