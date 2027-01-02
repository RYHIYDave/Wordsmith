"""The sheets of tools/demon_beast_sheets.ts as pictures.   python3 tools/demon_beast_sheets.py <dir> <out dir> <times larger> <move:picture,picture ...> ..."""
import sys
from PIL import Image, ImageDraw
d, o, k = sys.argv[1], sys.argv[2], int(sys.argv[3]); W, H = 380, 330
for w in sys.argv[4:]:
    m, l = w.split(':'); fs = l.split(','); a = Image.frombytes('RGBA', (W * 8, H * len(fs)), open(f'{d}/{m}.raw', 'rb').read())
    im = Image.new('RGB', a.size, (88, 84, 92)); im.paste(a, (0, 0), a); im = im.resize((im.width * k, im.height * k), Image.NEAREST); t = ImageDraw.Draw(im)
    for r, f in enumerate(fs):
        for c in range(8): t.rectangle((c * W * k, r * H * k, (c + 1) * W * k - 1, (r + 1) * H * k - 1), outline=(70, 66, 74)); t.text((c * W * k + 6, r * H * k + 4), f'{m} {f}', fill=(255, 230, 120))
    im.save(f'{o}/{m}.webp', lossless=True, method=4) if k > 1 else im.save(f'{o}/{m}.png')
