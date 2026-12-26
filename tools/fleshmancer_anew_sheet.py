# look.png of the Fleshmancer painted anew: python3 tools/fleshmancer_anew_sheet.py <dir with today.png, new.png> <today in game.png> <new in game.png> <out.png>
import sys
from PIL import Image, ImageDraw, ImageFont
d, g0, g1, out = sys.argv[1:5]
BG = (30, 28, 42)
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 30)
W, H, K = 130, 140, 4
K12 = 12
cell = W * K
big = (100 * K12, 125 * K12)
def flat(im):
    b = Image.new('RGBA', im.size, BG + (255,)); b.alpha_composite(im.convert('RGBA')); return b.convert('RGB')
rows = [flat(Image.open(f'{d}/{n}.png')) for n in ('today', 'new')]
wide = 4 * cell + big[0] + 40
each = max(2 * H * K, big[1]) + 60
games = [Image.open(p).convert('RGB') for p in (g0, g1)]
gw = (wide - 30) // 2
gh = games[0].height
o = Image.new('RGB', (wide, 2 * each + gh + 90), BG)
t = ImageDraw.Draw(o)
for r, (im, word) in enumerate(zip(rows, ('TODAY', 'NEW'))):
    y0 = r * each
    t.text((20, y0 + 14), word, font=font, fill=(240, 232, 214))
    for i in range(8):
        c = im.crop((i * W, 0, i * W + W, H)).resize((W * K, H * K), 0)
        o.paste(c, ((i % 4) * cell, y0 + 60 + (i // 4) * H * K + (big[1] - 2 * H * K) // 2))
    c = im.crop((W + 15, 12, W + 115, 137)).resize(big, 0)
    o.paste(c, (4 * cell + 40, y0 + 60))
y0 = 2 * each
for i, (g, word) in enumerate(zip(games, ('TODAY, on the phone', 'NEW, on the phone'))):
    x = i * (wide // 2) + (wide // 2 - g.width) // 2
    t.text((x, y0 + 14), word, font=font, fill=(240, 232, 214))
    o.paste(g, (x, y0 + 66))
o.save(out)
print(o.size)
