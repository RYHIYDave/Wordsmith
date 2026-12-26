# His face, fist and hilt out of the running game, four times enlarged (check_gladiator_two.gd --part=close).   python3 tools/gladiator_close.py <its folder> <out.png>
import sys
from PIL import Image, ImageDraw, ImageFont
D, out = sys.argv[1:3]; F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 18)
im = Image.new('RGB', (4 * 394 + 10, 2 * 372), (24, 22, 40)); g = ImageDraw.Draw(im)
for r, way in enumerate(('shield', 'two')):
    for c, side in enumerate(('front', 'frontL', 'side', 'back')):
        im.paste(Image.open(f'{D}/close_{way}_{side}.png').convert('RGB').resize((384, 336), 0), (c * 394 + 10, r * 372 + 30)); g.text((c * 394 + 12, r * 372 + 5), f"{'sword and shield' if way == 'shield' else 'two swords'}: {side}", font=F, fill='white')
im.save(out, optimize=True); print(im.size)
