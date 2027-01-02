# HER HANDS, BEFORE OVER AFTER, eight times enlarged: python3 tools/first/raven_hands_page.py <before folder> <after folder> <out.jpg>   (pictures of raven_hands.ts / queen_look.ts)
import sys
from PIL import Image, ImageDraw, ImageFont
k = 8; BG = (92, 90, 100, 255); F = ImageFont.load_default(34)
boxes = {'front': (68, 108, 110, 164), 'side': (72, 108, 116, 164), 'rear': (126, 108, 168, 164), 'swing': (76, 100, 156, 156)}
o = Image.new('RGB', (sum((b[2] - b[0]) * k + 12 for b in boxes.values()) + 12, 2 * (56 * k + 56) + 10), BG[:3]); d = ImageDraw.Draw(o)
for r, (f, word) in enumerate(((sys.argv[1], 'BEFORE'), (sys.argv[2], 'AFTER'))):
    x = 12; y = r * (56 * k + 56) + 50; d.text((16, y - 44), word, font=F, fill=(240, 240, 246))
    for v, b in boxes.items():
        i = Image.open(f'{f}/raven_{v}.png').convert('RGBA').crop(b); i = i.resize((i.width * k, i.height * k), 0); g = Image.new('RGBA', i.size, BG); g.alpha_composite(i); o.paste(g.convert('RGB'), (x, y)); x += i.width + 12
o.save(sys.argv[3], quality=92); print(o.size)
