# WHAT A WORD LEAVES BEHIND, today beside new (godot/scripts/film_what_is_left.gd).   python3 tools/left_sheet.py <dir of the pale run> <dir of the dark run> <out.png>
import sys
from PIL import Image, ImageDraw, ImageFont
day, dark, out = sys.argv[1:4]; f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 20); W, H = 460, 271
cols = [(day, 24), (day, 32), (dark, 32), (dark, 48)]
rows = [(t, k, n) for k, t in (('burn', 'FIRE'), ('ice', 'ICE'), ('storm', 'LIGHTNING'), ('venom', 'POISON')) for n in ('today', 'new')]
o = Image.new('RGB', (150 + 4 * W, len(rows) * H), (14, 12, 36)); d = ImageDraw.Draw(o)
for y, (t, k, n) in enumerate(rows):
    d.text((8, y * H + 100), t, font=f, fill='white'); d.text((8, y * H + 128), n.upper(), font=f, fill=(150, 220, 240))
    for x, (q, i) in enumerate(cols):
        try: o.paste(Image.open(f'{q}/{n}_{k}_{i:02d}.png').convert('RGB').resize((W - 4, H - 4)), (150 + x * W, y * H))
        except FileNotFoundError: pass
o.save(out); print(out, o.size)
