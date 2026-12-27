# The stills of the Fleshmancer's last act: the drawn page's own pictures, the game's beside them. python3 tools/flesh_heart_page.py <shots dir> <page png> <out dir>
import sys
from PIL import Image, ImageDraw, ImageFont
SH, PAGE, OUT = sys.argv[1:4]; page = Image.open(PAGE).convert('RGB')
try: F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n); F(10)
except OSError: F = lambda n: ImageFont.load_default(n)
BG, INK = (236, 235, 240), (30, 24, 44)
shot = lambda n: Image.open(f'{SH}/{n}.png').convert('RGB').crop((0, 0, 1266, 584))
def rows(name, L, k=0.75):
    W, H = int(1266 * k), int(584 * k); im = Image.new('RGB', (40 + W * 2, 60 + len(L) * (H + 46)), BG); d = ImageDraw.Draw(im); d.text((14, 12), 'THE PAGE', INK, F(24)); d.text((26 + W, 12), 'THE GAME, as the phone shows it', INK, F(24)); y = 50
    for text, box, s in L:
        d.text((14, y + 6), text, INK, F(19)); q = page.crop(box); f = min(W / q.width, H / q.height); q = q.resize((int(q.width * f), int(q.height * f)), 0); im.paste(q, (14, y + 34)); im.paste(shot(s).resize((W, H), 1), (26 + W, y + 34)); y += H + 46
    im.save(f'{OUT}/{name}.png'); print(name, im.size)
def big(name, L, w=420, h=300, k=3, cols=2):
    n = (len(L) + cols - 1) // cols; im = Image.new('RGB', (cols * (w * k + 14) + 14, n * (h * k + 46) + 14), BG); d = ImageDraw.Draw(im)
    for i, (text, s, x, y) in enumerate(L): X, Y = 14 + (i % cols) * (w * k + 14), 8 + i // cols * (h * k + 46); d.text((X, Y + 4), text, INK, F(24)); im.paste(shot(s).crop((x, y, x + w, y + h)).resize((w * k, h * k), 0), (X, Y + 36))
    im.save(f'{OUT}/{name}.png'); print(name, im.size)
# (places on the page, its own dots: 2400 wide)
B = lambda c, r: ([8, 805, 1602][c], r, [798, 1594, 2391][c], r + 333)
ACT = [('Ribs and cords break out of the floor. Only the heart gives light.', (1142, 912, 2391, 1245), 'gives'), ('Out of the floor: up, and the fire goes round.', B(1, 1353), 'swims'), ('The beat: it clenches', B(0, 1761), 'clench'),
       ('Out it runs', B(1, 1761), 'runs'), ('The hall bites, and drags the heart down', B(1, 2169), 'bite')]
END = [('One beat that does not come', (8, 2577, 598, 2910), 'end_a'), ('Hands, out of his own floor', (605, 2577, 1194, 2910), 'end_b'), ('He holds on to his staff', (1202, 2577, 1791, 2910), 'end_c'), ('It is still standing when its fire goes out', (1799, 2577, 2389, 2910), 'end_d')]
if __name__ == '__main__':
    rows('act', ACT); rows('end', END)
    big('act_x3', [('ribs and vessels', 'gives', 440, 0), ('it clenches', 'clench', 330, 10), ('the beat runs', 'runs', 330, 40), ('the rib bites', 'bite', 340, 40)])
    big('end_x3', [('the second of nothing', 'end_a', 420, 40), ('the ribs fall', 'end_r', 330, 0), ('his dead', 'end_b', 480, 110), ('drawn down', 'end_c', 480, 110), ('the last hand', 'end_h', 480, 110), ('out', 'end_d', 480, 110)])
