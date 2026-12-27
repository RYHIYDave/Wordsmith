# outline.png and look.png of the Turnkey of the great key: python3 tools/turnkey_key_sheet.py <dir of tools/turnkey_key_sheet.ts> <today in game.png> <new in game.png> <out dir>
import sys
from PIL import Image, ImageDraw, ImageFont
d, g0, g1, out = sys.argv[1:5]
BG, INK = (30, 28, 42), (240, 232, 214)
F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
def flat(im):
    b = Image.new('RGBA', im.size, BG + (255,)); b.alpha_composite(im.convert('RGBA')); return b.convert('RGB')
k = Image.open('godot/assets/heroes/warrior-deadweight-0.png').convert('RGBA').crop((0, 0, 60, 76))
kn = Image.new('RGBA', k.size, (0, 0, 0, 0)); kn.paste((120, 200, 214, 255), (0, 0), k.split()[3].point(lambda a: 255 if a > 100 else 0))
im = Image.open(f'{d}/flat.png').convert('RGBA'); W, H = 220, 215
o = Image.new('RGBA', (W * 8 + 110, (H + 28) * 5 + 8), BG + (255,)); t = ImageDraw.Draw(o)
for r, w in enumerate(('STANDING, leaning on it', 'WALKING, it over his shoulder', '1  THE KEY, landed', '2  THE IRONS, he hauls', '3  THE LOCK, the leap')):
    y = r * (H + 28); t.text((12, y + 7), w, font=F(17), fill=INK); o.alpha_composite(kn, (36, y + 28 + 165 - 66)); o.alpha_composite(im.crop((0, r * H, W * 8, r * H + H)), (110, y + 28))
o.convert('RGB').save(f'{out}/outline.png')
W, H, K = 150, 150, 3
games = [Image.open(p).convert('RGB') for p in (g0, g1)]
bw, bh = 120 * 9, 124 * 9
o = Image.new('RGB', (8 * W * K, 3 * (H * K + 50) + bh + 60 + games[0].height + 60), BG); t = ImageDraw.Draw(o)
td, nw = flat(Image.open(f'{d}/today.png')), flat(Image.open(f'{d}/new.png'))
for r, (w, s, row) in enumerate((('TODAY', td, 0), ('NEW, standing', nw, 0), ('NEW, walking', nw, 1))):
    y = r * (H * K + 50); t.text((16, y + 8), w, font=F(30), fill=INK); o.paste(s.crop((0, row * H, W * 8, row * H + H)).resize((W * 8 * K, H * K), 0), (0, y + 50))
y = 3 * (H * K + 50)
for i, (w, s, c, row) in enumerate((('TODAY', td, 1, 0), ('NEW', nw, 2, 0), ('NEW', nw, 0, 1))):
    x = 90 + i * 1160; t.text((x, y + 8), w, font=F(30), fill=INK); o.paste(s.crop((c * W + 8, row * H + 18, c * W + 128, row * H + 142)).resize((bw, bh), 0), (x, y + 52))
y += bh + 60
for i, (g, w) in enumerate(zip(games, ('TODAY, on the phone', 'NEW, on the phone'))):
    x = 300 + i * 1500; t.text((x, y + 8), w, font=F(30), fill=INK); o.paste(g, (x, y + 52))
o.save(f'{out}/look.png', optimize=True); print(o.size)
