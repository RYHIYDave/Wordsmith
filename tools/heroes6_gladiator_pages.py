# The Gladiator's two pages for the owner, out of pictures of the running game (tools/heroes6_gladiator_scene.ts).   python3 ... <folder of the game's pictures> <out folder>
import sys
from PIL import Image, ImageDraw, ImageFont
S, O = sys.argv[1:3]
W = 2400; BG = (238, 236, 240); INK = (28, 24, 44); RED = (176, 30, 48); TEAL = (20, 110, 124); GREY = (92, 88, 108)
B = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'; R = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
f = lambda p, s: ImageFont.truetype(p, s)
page = None; d = None
def new(h):
    global page, d
    page = Image.new('RGB', (W, h), BG); d = ImageDraw.Draw(page)
def text(x, y, t, size, c=INK, bold=False): d.text((x, y), t, font=f(B if bold else R, size), fill=c); return x + d.textlength(t, font=f(B if bold else R, size))
def head(y, a, b):
    x = text(20, y, a, 44, RED, True); text(x + 26, y + 6, b, 36)
def pic(name, box, k, x, y, cap=None, size=34):
    x0, y0, w, h = box
    im = Image.open(f'{S}/{name}.png').convert('RGB').crop((x0, y0, x0 + w, y0 + h)).resize((int(w * k), int(h * k)), Image.NEAREST)
    page.paste(im, (x, y))
    if cap: text(x + 2, y + im.height + 8, cap, size)
    return im.height
CX, CY = 633, 316   # (the floor point under him on the phone's picture)
# ---- page 1
new(2590)
x = text(20, 14, 'THE GLADIATOR', 72, INK, True); text(x + 40, 42, 'A showman. He fights for the crowd.', 42, GREY)
pic('who1', (CX - 57, CY - 74, 117, 84), 10, 20, 120, 'Red crest, bronze helm, round shield, short broad sword.')
pic('who2', (CX - 57, CY - 74, 117, 84), 10, 1210, 120, 'From behind: one arm in bronze, sand up his shins.')
y = 1040
head(y, 'ON YOUR PHONE', 'true size')
pic('fight', (0, 0, 1266, 584), 1, 20, y + 62, 'In a fight on floor 11.')
text(1330, y, 'WHAT HE WEARS', 44, RED, True); text(1330, y + 62, 'The crowd warms to him, and cyan fire climbs', 34); text(1330, y + 106, 'his crest. When all of it burns, spend it.', 34)
pic('crest', (CX - 128, CY - 74, 262, 94), 4, 1330, y + 166, 'Cold.                    Warming.             Loud.                   On fire.')
y = 1770
head(y, 'BESIDE THE OTHERS', 'the heroes as painted anew')
pic('row', (CX - 306, CY - 148, 590, 178), 4, 20, y + 62)
page.save(f'{O}/page_1.png')
# ---- page 2
new(4680)
x = text(20, 14, 'WHAT HE DOES', 72, INK, True); text(x + 40, 42, 'The Gladiator, as it will look in the game.', 42, GREY)
k3, box3 = 3, (CX - 100, CY - 98, 261, 150)
def row3(y, names, caps, bx=box3):
    for i, (n, c) in enumerate(zip(names, caps)): pic(n, bx, k3, 20 + i * 792, y + 62, c, 32)
y = 124; head(y, 'TAP', 'Three blows, one after the other.')
row3(y, ['tap1', 'tap2', 'tap3'], ['1  A stab from behind the shield.', '2  The shield\'s edge across the face.', '3  Right round, sword out. A look at the crowd.'])
y += 590; head(y, 'HOLD: THE FINISH', 'Spends the fire in his crest. The more, the bigger.')
hb = (CX - 130, CY - 116, 261, 172)
row3(y, ['hold1', 'hold2', 'hold3'], ['The shield throws everybody near him up.', 'One turn under them, blade out.', 'He stands, arm raised, while they come down.'], hb)
y += 656; head(y, 'SWIPE: THE ROLL', 'Over the back of his shield, and up with both arms wide.')
pic('roll', (CX - 316, CY - 80, 590, 106), 4, 20, y + 62)
y += 510; head(y, 'SWIPE AND HOLD: THE DISCUS', 'Keep your thumb down: he winds up like a discus thrower.')
bb = (CX - 130, CY - 88, 261, 118)
row3(y, ['big1', 'big2', 'big3'], ['One turn.', 'Two: lower, wider.', 'Three: sand flies from his heels.'], bb)
y += 500
text(20, y, 'Let go: the shield leaps from one to the next, up to eight, and comes back to his arm.', 42, INK, True)
pic('go', (545, 192, 524, 226), 4.5, 20, y + 62)
y += 1120; head(y, 'LATER: THREE WAYS TO FIGHT', 'You choose which Gladiator he becomes.')
row3(y, ['a1', 'a2', 'a3'], ['Sword and shield.', 'One long sword: slower, harder.', 'Two swords: twice as quick.'], (CX - 122, CY - 98, 261, 150))
page = page.crop((0, 0, W, y + 590)); page.save(f'{O}/page_2.png')
print(page.size)
