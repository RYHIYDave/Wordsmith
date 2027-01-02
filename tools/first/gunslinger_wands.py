# THE SHEET OF THE WANDS: python3 tools/first/gunslinger_wands.py <folder gunslinger_wands.ts wrote to> <today's wand, png> <out.jpg>
import sys
from PIL import Image, ImageDraw, ImageFont
O, was, out = sys.argv[1:4]; g = lambda n: Image.open(f'{O}/{n}.png').convert('RGB')
F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
w, h = g('stand_front').size; B = (96, 92, 104)
c = Image.new('RGB', (w * 4, 50 + 260 + 5 * (h + 30)), (58, 54, 66)); d = ImageDraw.Draw(c); y = 0
def say(x, y, t, n=18, f=(150, 240, 240)): d.text((x + 12, y + 5), t, font=F(n), fill=f)
say(0, 6, "THE SPELLSLINGER'S WANDS: one grown piece of bone, three rings of light, a point that glows", 24, (240, 236, 224)); y = 50
d.rectangle((0, y + 30, w * 4, y + 260), fill=B); a = Image.open(was).convert('RGB'); b = g('wand')
say(0, y, 'today, eight times'); c.paste(a, (40, y + 42)); say(w * 2, y, 'NEW, eight times (the fist closes round it a little ahead of the joint)'); c.paste(b, (w * 2 + 40, y + 46)); y += 260
S = ('front', 'frontL', 'back', 'side')
for t, names in (('in the stance, from four sides', [f'stand_{s}' for s in S]), ('let go', [f'shot_{s}' for s in S]), ('one picture later: the ring, thin behind and bright in front', [f'ring_{s}' for s in S]), ('one shot, picture by picture: let go; the ring; it breaks; the splinters go out', [f'fire_{k}' for k in range(4)]), ('the sixth: one larger ring for both wands', [f'six_{k}' for k in range(4)])):
    say(0, y, t); [c.paste(g(n), (i * w, y + 30)) for i, n in enumerate(names)]; y += h + 30
c.save(out, quality=90); print(c.size)
