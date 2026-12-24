# THE OPEN DUNES' SIX: the sheets of tools/desert_film.ts (sheet:<kind>, ends:<kind>) with their numbers and names on, doubled.
#   python3 tools/desert_sheets.py <folder of sheet_<kind>.png and ends_<kind>.png> <out folder>
import json, sys
from PIL import Image, ImageDraw, ImageFont
D, O = sys.argv[1:3]
F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
KINDS = [('jackal', 'JACKAL: the leap'), ('devil', 'DUST DEVIL: the sweep'), ('grub', 'BEETLE GRUB: the bite'), ('raider', 'RAIDER: the cut'), ('archer', 'RAIDER ARCHER: the shot'), ('giant', 'SAND GIANT: the pillar')]
for k, name in KINDS:
    im = Image.open(f'{D}/sheet_{k}.png').convert('RGBA')
    j = json.load(open(f'{D}/sheet_{k}.png.json'))
    z = 1 if k == 'giant' else 2
    im = Image.alpha_composite(Image.new('RGBA', im.size, (24, 16, 38, 255)), im).resize((im.width * z, im.height * z), 0)
    out = Image.new('RGB', (im.width, im.height + 40), (24, 16, 38))
    out.paste(im.convert('RGB'), (0, 40))
    q = ImageDraw.Draw(out)
    q.text((12, 8), f'{name}, frame by frame (30 a second); the blow lands on frame {j["hit"]}' , font=F(20), fill=(244, 226, 190))
    for i, f in enumerate(j['list']):
        x, y = (i % j['cols']) * j['cw'] * z + 8, (i // j['cols']) * j['ch'] * z + 46
        q.text((x, y), str(f) + ('  LANDS' if f == j['hit'] else ''), font=F(16), fill=(200, 20, 70) if f == j['hit'] else (34, 18, 44))
    out.quantize(255, dither=0).save(f'{O}/attack_{k}.png', optimize=True)
rows = [Image.open(f'{D}/ends_{k}.png').convert('RGB') for k, _ in KINDS]
W = max(r.width for r in rows)
out = Image.new('RGB', (W, sum(r.height + 30 for r in rows)), (24, 16, 38))
q = ImageDraw.Draw(out)
y = 0
for (k, name), r in zip(KINDS, rows):
    if r.width < W / 1.9: r = r.resize((r.width * 2, r.height * 2), 0)
    if y + 30 + r.height > out.height:
        n = Image.new('RGB', (W, y + 30 + r.height), (24, 16, 38)); n.paste(out, (0, 0)); out = n; q = ImageDraw.Draw(out)
    q.text((10, y + 5), name.split(':')[0] + ': standing, going (four), hurt (two), dying (seven); from the front, from behind', font=F(16), fill=(244, 226, 190))
    out.paste(r, (0, y + 30))
    y += r.height + 30
out = out.crop((0, 0, W, y))
out.quantize(255, dither=0).save(f'{O}/moves.png', optimize=True)
