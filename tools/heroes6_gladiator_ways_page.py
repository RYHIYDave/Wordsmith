# THE GLADIATOR, THREE WAYS: his page, out of pictures of the running game (film_gladiator_ways.gd).   python3 ... <folder of the game's pictures> <out.jpg>
import sys, json
from PIL import Image, ImageDraw, ImageFont
S, O = sys.argv[1:3]
W = 2400; BG = (238, 236, 240); INK = (28, 24, 44); RED = (176, 30, 48); GREY = (92, 88, 108)
B = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'; R = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
page = Image.new('RGB', (W, 9000), BG); d = ImageDraw.Draw(page)
LEAN = {s['out'][:-4]: s['lean'] for s in json.load(open(f'{S}/scenes.json'))}
def text(x, y, t, size, c=INK, bold=False):
    f = ImageFont.truetype(B if bold else R, size); d.text((x, y), t, font=f, fill=c); return x + d.textlength(t, font=f)
def head(y, a, b): x = text(20, y, a, 44, RED, True); text(x + 26, y + 6, b, 36)
def pic(name, x0, y0, w, h, k, x, y, cap=None):
    """(x0, y0): the picture's corner from the floor point he stands on"""
    lx, ly = LEAN[name]; X, Y = 633 - lx + x0, 316 - ly + y0
    im = Image.open(f'{S}/out_{name}.png').convert('RGB'); assert X >= 0 and Y >= 0 and X + w <= im.width and Y + h <= im.height, (name, X, Y, w, h, im.size)
    im = im.crop((int(X), int(Y), int(X + w), int(Y + h))).resize((int(w * k), int(h * k)), Image.NEAREST); page.paste(im, (x, y))
    if cap: text(x + 2, y + im.height + 8, cap, 32)
    return y + im.height
def bar(y, a, b): d.rectangle((0, y, W, y + 92), fill=INK); x = text(20, y + 14, a, 54, (240, 232, 214), True); text(x + 34, y + 28, b, 38, (190, 182, 200)); return y + 116
def row(y, cells):
    x = 20
    for name, x0, y0, w, h, cap in cells: e = pic(name, x0, y0, w, h, 3, x, y, cap); x += w * 3 + 12
    return e + 66
x = text(20, 14, 'THE GLADIATOR, THREE WAYS', 72, INK, True); text(x + 40, 42, 'The sword you carry decides.', 42, GREY)
head(116, 'SWORD AND SHIELD', 'Everything he carries now points where he looks. His blows stay as they are.')
pic('before', -146, -88, 294, 118, 4, 20, 178); e = pic('now', -146, -88, 294, 118, 4, 1204, 178)
text(22, e + 8, 'Before', 36, INK, True); text(1206, e + 8, 'Now: shield before his shoulder, point forward beside it.', 36, INK, True)
y = e + 76; head(y, 'THE THREE', 'Side by side, from in front and from behind.')
pic('three_front', -136, -100, 294, 134, 4, 20, y + 62); e = pic('three_back', -148, -100, 294, 134, 4, 1204, y + 62)
for i, t in enumerate(('Sword and shield', 'One sword', 'Two swords')):
    for o in (20 + 4 * 46, 1204 + 4 * 58): text(int(o + i * 358 - d.textlength(t, font=ImageFont.truetype(B, 36)) / 2), e + 8, t, 36, INK, True)
y = bar(e + 76, 'ONE SWORD', 'The duellist. Slow, long, exact.')
head(y, 'TAP', 'Three blows, one after the other.')
y = row(y + 62, [('o_tap1', -96, -104, 261, 150, '1  A lunge, flat out.'), ('o_tap2', -96, -104, 261, 150, '2  Both hands, down through him.'), ('o_tap3', -130, -104, 261, 150, '3  Once round. The whole ring falls.')])
head(y, 'HOLD: THE FINISH', 'Spends the fire in his crest. The more, the further.')
y = row(y + 62, [('o_hold1', -46, -146, 160, 192, 'He lowers his head.'), ('o_hold2', -156, -146, 362, 192, 'And he is through them all. One cut.'), ('o_hold3', -134, -146, 261, 192, 'A breath. A flick. Up they go.')])
head(y, 'SWIPE AND HOLD: THE LONG CUT', 'Keep your thumb down: the fire runs into the blade, and it grows.')
y = row(y + 62, [(f'o_big{i}', -165, -134, 261, 160, c) for i, c in ((1, 'Long.'), (2, 'Longer.'), (3, 'As long as it gets.'))])
text(20, y, 'Let go: one flat cut, as far as the blade has grown. It takes everybody before him.', 42, INK, True)
y = pic('o_go', -112, -208, 590, 366, 4, 20, y + 62) + 30
y = bar(y, 'TWO SWORDS', 'The dancer. Never still.')
head(y, 'TAP', 'Three blows, one after the other.')
y = row(y + 62, [('t_tap1', -96, -104, 261, 150, '1  Right, left, in one breath.'), ('t_tap2', -130, -104, 261, 150, '2  Torn open, before him.'), ('t_tap3', -130, -114, 261, 150, '3  A leap, one turn, both blades out.')])
head(y, 'HOLD: THE FINISH', 'Spends the fire in his crest. The more, the bigger.')
y = row(y + 62, [('t_hold1', -130, -200, 261, 252, 'One sword goes up.'), ('t_hold2', -130, -200, 261, 252, 'Three turns under it with the other.'), ('t_hold3', -130, -200, 261, 252, 'Caught without looking. Everybody flies.')])
head(y, 'SWIPE AND HOLD: OVER THEIR HEADS', 'Keep your thumb down: he sinks lower and lower.')
y = row(y + 62, [(f't_big{i}', -130, -84, 261, 122, c) for i, c in ((1, 'Low.'), (2, 'Lower.'), (3, 'Like a spring.'))])
text(20, y, 'Let go: he runs across their shoulders, up to eight, cutting down before him, and lands.', 42, INK, True)
y = pic('t_go', -112, -208, 590, 300, 4, 20, y + 62) + 20
page = page.crop((0, 0, W, y)); page.save(O, quality=90, subsampling=0); print(page.size)
