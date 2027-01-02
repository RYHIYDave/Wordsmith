"""THE PAGE NOW | NEW of the Assassin: 2556 x 1179, both at one scale (four dots of the page to one of the game), out of the cut-outs tools/first/assassin_cuts.ts makes.
python3 tools/first/assassin_page.py <folder with the cut-outs> <out.png>"""
import sys
from PIL import Image, ImageDraw, ImageFont
F, OUT = sys.argv[1:3]
W, H, K = 2556, 1179, 4
w, h = W // K + 1, H // K + 1
NOW = [('stand_frontL', 58, 128), ('stand_toward', 150, 128), ('stand_back', 246, 128), ('run_frontL', 58, 262), ('run_side', 150, 262), ('town_stand_frontL', 246, 262)]
NEW = [('stand_0_frontL', 58, 128), ('stand_0_toward', 158, 128), ('stand_0_back', 254, 128), ('run_0_frontL', 62, 262), ('run_6_side', 160, 262), ('town_stand_0_frontL', 262, 262)]
page = Image.new('RGBA', (w, h), (74, 70, 88, 255))
d = ImageDraw.Draw(page)
# the floor: large calm flags, no more than a breath apart, so that both stand on one ground
for j in range(-2, 12):
    for i in range(-2, 24):
        x, y = (i - j) * 32 + 320, (i + j) * 16 - 60
        t = (i * 7 + j * 13) % 4
        c = [(74, 70, 88), (78, 74, 92), (71, 67, 85), (76, 72, 89)][t]
        d.polygon([(x, y - 16), (x + 32, y), (x, y + 16), (x - 32, y)], fill=c + (255,))
def put(name, cx, foot):
    im = Image.open(f'{F}/{name}.png').convert('RGBA')
    sh = Image.new('RGBA', page.size, (0, 0, 0, 0)); r = min(34, im.width // 3)
    ImageDraw.Draw(sh).ellipse((cx - r, foot - 9 - r // 3, cx + r, foot - 9 + r // 3), fill=(16, 12, 30, 110))
    page.alpha_composite(sh)
    page.alpha_composite(im, (cx - im.width // 2, foot - im.height))
for n, x, y in NOW: put('now_' + n, x, y)
for n, x, y in NEW: put('new_' + n, x + w // 2, y)
d = ImageDraw.Draw(page); d.rectangle((w // 2 - 1, 0, w // 2, h), fill=(38, 34, 52, 255))
big = page.convert('RGB').resize((w * K, h * K), Image.NEAREST).crop((0, 0, W, H))
f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 76) if __import__('os').path.exists('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf') else ImageFont.load_default(76)
g = ImageDraw.Draw(big)
for t, x in (('NOW', 36), ('NEW', W // 2 + 36)): g.text((x, 18), t, font=f, fill=(240, 236, 224))
big.save(OUT); print(big.size)
