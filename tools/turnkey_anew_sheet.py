# outline.png and look.png of the Turnkey painted anew: python3 tools/turnkey_anew_sheet.py <dir of tools/turnkey_anew_sheet.ts> <today in game.png> <new in game.png> <out dir>
import sys
from PIL import Image, ImageDraw, ImageFont
d, g0, g1, out = sys.argv[1:5]
BG = (30, 28, 42)
F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
INK = (240, 232, 214)
def flat(im):
    b = Image.new('RGBA', im.size, BG + (255,)); b.alpha_composite(im.convert('RGBA')); return b.convert('RGB')
# --- outline: at one time, the knight in one colour beside him
k = Image.open('godot/assets/heroes/warrior-deadweight-0.png').convert('RGBA').crop((0, 0, 60, 76))
kn = Image.new('RGBA', k.size, (0, 0, 0, 0)); kn.paste((120, 200, 214, 255), (0, 0), k.split()[3].point(lambda a: 255 if a > 100 else 0))
im = Image.open(f'{d}/flat.png').convert('RGBA'); W, H = 200, 150
rows = im.height // H
o = Image.new('RGBA', (W * 8 + 120, (H + 30) * rows + 10), BG + (255,)); t = ImageDraw.Draw(o)
for r, w in enumerate(('STANDING', 'WALKING', 'THE COSH, wound back', 'THE COSH, landed', 'THE IRONS, whirled')):
    y = r * (H + 30)
    t.text((12, y + 8), w, font=F(18), fill=INK)
    o.alpha_composite(kn, (40, y + 30 + 110 - 66))
    o.alpha_composite(im.crop((0, r * H, W * 8, r * H + H)), (120, y + 30))
o.convert('RGB').save(f'{out}/outline.png')
# --- look
W, H, K, KB = 130, 110, 4, 12
cell, bw, bh = W * K, 90 * KB, 96 * KB
wide = 4 * cell + bw + 40
each = max(2 * H * K, bh) + 60
games = [Image.open(p).convert('RGB') for p in (g0, g1)]
o = Image.new('RGB', (wide, 2 * each + games[0].height + 90), BG); t = ImageDraw.Draw(o)
for r, w in enumerate(('TODAY', 'NEW')):
    s, y0 = flat(Image.open(f'{d}/{w.lower()}.png')), r * each
    t.text((20, y0 + 14), w, font=F(34), fill=INK)
    for i in range(8):
        o.paste(s.crop((i * W, 0, i * W + W, H)).resize((cell, H * K), 0), ((i % 4) * cell, y0 + 60 + (i // 4) * H * K))
    o.paste(s.crop((W + 20, 6, W + 110, 102)).resize((bw, bh), 0), (4 * cell + 40, y0 + 60))
for i, (g, w) in enumerate(zip(games, ('TODAY, on the phone', 'NEW, on the phone'))):
    x = i * (wide // 2) + (wide // 2 - g.width) // 2
    t.text((x, 2 * each + 14), w, font=F(34), fill=INK); o.paste(g, (x, 2 * each + 66))
o.save(f'{out}/look.png', optimize=True); print(o.size)
