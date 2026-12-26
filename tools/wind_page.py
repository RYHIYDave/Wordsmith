#!/usr/bin/env python3
"""THE PAGE OF WIND, FOG AND DARK: tools/wind_page.py <dir as it was> <dir now> <out.jpg>
Left as it was, right now, the same moment of the same staged fight: each once at the phone's size, and once a part of it twice as large.
The pictures: --only=windanew --what=eclipse and --only=wsbossanew --what=new --pose=frostbite,scald,fumes,avalanche, with --windanew=0 and =1."""
import sys
from PIL import Image, ImageDraw, ImageFont
was, now, out = sys.argv[1:4]
# [what, picture, the part shown twice as large (its upper left corner)]
ROWS = [["The Eclipse: a black disc slides before the sun", "ecl_01.40", (330, 0)], ["The Eclipse: the dark, one of her flock comes down", "ecl_05.42", (330, 20)], ["The Eclipse: the light comes back", "ecl_09.88", (330, 0)],
        ["The gale", "frostbite_3", (300, 150)], ["The steam", "scald_4", (330, 90)], ["The fumes", "fumes_2", (310, 240)], ["The avalanche", "avalanche_2", (320, 240)]]
W, H, G = 1266, 585, 12
font = ImageFont.load_default(size=30)
page = Image.new('RGB', (2 * W + 3 * G, len(ROWS) * (2 * H + 2 * G + 46) + G), (16, 15, 26))
d = ImageDraw.Draw(page)
y = G
for what, pic, at in ROWS:
    d.text((G, y + 4), what + ": as it was", fill=(200, 196, 214), font=font)
    d.text((W + 2 * G, y + 4), "now", fill=(200, 196, 214), font=font)
    y += 46
    for k, folder in enumerate([was, now]):
        im = Image.open(f"{folder}/{pic}.png").convert('RGB')
        x = G + k * (W + G)
        page.paste(im.crop((0, 0, W, H)), (x, y))
        page.paste(im.crop((at[0], at[1], at[0] + W // 2, at[1] + H // 2)).resize((W // 2 * 2, H // 2 * 2), Image.NEAREST), (x, y + H + G))
    y += 2 * H + 2 * G
page.save(out, quality=82)
print(page.size)
