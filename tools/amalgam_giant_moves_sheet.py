# The giant Amalgamation's moves in one flat colour, put together:  python3 tools/amalgam_giant_moves_sheet.py <dir of tools/amalgam_giant_strip.ts's strips> <out.png>
import sys
from PIL import Image, ImageDraw, ImageFont
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 26)
R = [('attack', 'THE GRASPING FAN: 0, 7, 14 gathered, 29, 32 THE BLOW, 54, 78 (frames, 30 a second)'), ('rain', 'THE BONE RAIN: 0, 11 coiled, 18, 30 the crown, 42, 44 THE SLAM, 56'),
     ('floorArms', 'THE FLOOR ARMS: 0, 10, 16, 28, 38, 40 THE SLAM, 52'), ('devour', 'DEVOUR: 0, 24 gapes, 36, 38 THE RAKE, 52 drags, 66 THE BITE, 82 swallows'),
     ('burst', 'A BEAST BURSTS OUT: 0, 6, 12 swollen, 16, 18 IT IS OUT, 30, 45'), ('die', 'ITS DEATH: 14 the crown once more, 28, 33, 38, 44, 52, 72')]
a = [Image.open(f'{sys.argv[1]}/strip_{m}.png').convert('RGB') for m, _ in R]
h = a[0].height + 36
o = Image.new('RGB', (a[0].width, len(R) * h), (200, 200, 205)); d = ImageDraw.Draw(o)
for i, (_, t) in enumerate(R):
    o.paste(a[i], (0, h * i + 36)); d.text((10, h * i + 4), t, font=F, fill=(150, 30, 50))
o.quantize(16).save(sys.argv[2]); print(o.size)
