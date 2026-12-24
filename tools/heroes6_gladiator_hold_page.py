# HOW HE HOLDS HIS SWORD, on one page: python3 tools/heroes6_gladiator_hold_page.py <now dir> <was dir> <out.png>   (the dirs: tools/heroes6_gladiator_hold_page.ts)
import sys
from PIL import Image, ImageDraw, ImageFont
now, was, out = sys.argv[1:4]; W, H, AX, AY = map(int, open(now + '/size').read().split())
F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
ROWS = [('stand', 0, 'rest'), ('run', 0, 'run'), ('run', 8, 'run, half a stride on'), ('tap1', 2, 'tap 1, as it begins'), ('tap1', 5, 'tap 1, the strike'), ('tap1', 13, 'tap 1, coming home'), ('struck_f', 2, 'struck')]
SIDES = ['0 front', '1 back', '2 toward', '3 frontL', '4 sideL', '5 backL', '6 away', '7 side']; CW, CH, Z = 124, 92, 4
BG = (196, 180, 146)
def pic(d, way, n, f, i):
    im = Image.frombytes('RGBA', (W, H), open(f'{d}/{way}_{n}_{f}_{i}.rgba', 'rb').read()); return im.crop((AX - CW // 2, AY - 76, AX + CW - CW // 2, AY - 76 + CH))
def on(p, z):
    b = Image.new('RGBA', p.size, BG + (255,)); b.alpha_composite(p); return b.resize((p.width * z, p.height * z), 0).convert('RGB')
CX, CY, TOP = CW * Z + CW + 6, CH * Z + 30, 70
im = Image.new('RGB', (CX * 8 + 10, TOP + CY * 14 + 80 + 3 * 300), (24, 22, 40)); g = ImageDraw.Draw(im)
for i, s in enumerate(SIDES): g.text((i * CX + 12, 18), s, font=F(28), fill='white')
for r, (way, (n, f, name)) in enumerate([(w, q) for w in ('shield', 'two') for q in ROWS]):
    y = TOP + r * CY; g.text((12, y), f"{'SWORD AND SHIELD' if way == 'shield' else 'TWO SWORDS'}: {name}", font=F(18), fill=(190, 200, 225))
    for i in range(8):
        im.paste(on(pic(now, way, n, f, i), Z), (i * CX + 6, y + 24)); im.paste(on(pic(was, way, n, f, i), 1), (i * CX + 6 + CW * Z + 2, y + 24)); 
        if r == 0: g.text((i * CX + 8 + CW * Z, y + 24 + CH + 2), 'was', font=F(16), fill=(190, 200, 225))
y = TOP + 14 * CY + 20; g.text((12, y), "At the phone's size (sides 1, 2, 4, 6), and as flat shapes half as large again: rest, run, tap 1 begun, the strike, home, struck", font=F(24), fill='white'); y += 44
for k, way in enumerate(('shield', 'two')):
    x = 12
    for i in (1, 2, 4, 6):
        for (n, f, _) in ROWS:
            p = pic(now, way, n, f, i); im.paste(on(p, 1), (x, y + k * 262)); 
            a = Image.new('RGBA', p.size, (30, 24, 48, 255)); a.putalpha(p.getchannel('A').point(lambda v: 255 if v > 40 else 0)); q = Image.new('RGBA', p.size, BG + (255,)); q.alpha_composite(a); im.paste(q.convert('RGB').resize((CW * 3 // 2, CH * 3 // 2), 0), (x, y + k * 262 + CH + 6)); x += CW * 3 // 2 + 4
im = im.crop((0, 0, im.width, y + 262 + CH + 6 + CH * 3 // 2 + 14)); im.quantize(200, dither=0).save(out, optimize=True); print(im.size)
