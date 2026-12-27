#!/usr/bin/env python3
"""THE WARDEN'S ENTRANCE, its five stills on one sheet, each as big as the phone has it.
    python3 tools/warden2_poses_sheet.py <the stills' folder> <out.png>"""
import sys
from PIL import Image, ImageDraw, ImageFont
SAY = ['1. The hero steps in. His back, bent over something in the floor; the cells stand open.', '2. One turn of the key.',
       '3. The light runs down both walls: pair after pair slams.', '4. Silence. Behind the bars, eyes.', '5. The key drawn out, the runes waking.']
W, H, T = 1266, 585, 34
im = Image.new('RGB', (W * 2 + 10, (H + T) * 3), (30, 28, 40))
d = ImageDraw.Draw(im)
f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 20)
for i, s in enumerate(SAY):
    x, y = (i % 2 * (W + 10), i // 2 * (H + T)) if i < 4 else (W // 2 + 5, 2 * (H + T))
    d.text((x + 10, y + 5), s, fill='white', font=f)
    im.paste(Image.open(f'{sys.argv[1]}/still{i + 1}.png').convert('RGB'), (x, y + T))
im.save(sys.argv[2], optimize=True)
print(im.size)
