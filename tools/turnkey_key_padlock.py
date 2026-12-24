# padlock.png, A STILL (none of it is in the game): python3 tools/turnkey_key_padlock.py <dir of turnkey_key_padlock.ts> <plates of --what=plates> <its log> <out.png>
import re, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
d, pl, log, out = sys.argv[1:5]
AT = {m[1]: [tuple(float(v) for v in m[i].split(', ')) for i in (2, 3)] for m in re.finditer(r'PLATE (\S+) \((.*?)\) \((.*?)\)', open(log).read())}
F = lambda n: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', n)
INK = (240, 232, 214)
def plate(name, him=None, over=False):
    a, b = (Image.open(f'{pl}/{name}_{k}.png').convert('RGB') for k in ('hero', 'bare'))
    if him is None: return a
    his, foot = AT[name]; o = a.convert('RGBA'); s = Image.new('RGBA', o.size); ImageDraw.Draw(s).ellipse((his[0] - 24, his[1] - 11, his[0] + 24, his[1] + 11), fill=(4, 4, 14, 120)); o.alpha_composite(s)
    c = Image.new('RGBA', o.size); c.paste(Image.open(f'{d}/{him}.png').convert('RGBA'), (round(his[0]) - 250, round(his[1]) - 270)); o.alpha_composite(c); return o.convert('RGB')
# the padlock, dot by dot: a square body with a worn edge, a shackle, a keyhole that burns
P = {'.': None, 'o': (10, 8, 22), 'd': (40, 46, 68), 'm': (90, 106, 128), 'l': (168, 188, 203), 'w': (240, 251, 255), 'p': (255, 79, 138), 'g': (255, 224, 138)}
SHUT = ['...ooooooo...', '..olllllmdo..', '.olmooooomdo.', '.olo.....odo.', '.olo.....odo.', 'ooloooooooodo', 'olwllllllllmo', 'olmmmmmmmmmdo', 'olmmmoppommdo', 'olmmopggpomdo', 'olmmopggpomdo', 'olmmmoppommdo', 'olmmmopommmdo', 'olmmmopommmdo', 'olmmmmommmmdo', 'omddddddddddo', '.ooooooooooo.']
OPEN = ['.......ooooooo', '......olllllmd', '.....olmooooom', '.....olo.....o', '.....olo......'] + [r for r in SHUT[5:]]
def lock(rows, k):
    w = max(len(r) for r in rows); im = Image.new('RGBA', (w, len(rows)))
    for y, r in enumerate(rows):
        for x, c in enumerate(r):
            q = P[c]
            if q and rows is OPEN and c in 'pg': q = (24, 20, 40)
            if q: im.putpixel((x, y), q + (255,))
    return im.resize((w * k, len(rows) * k), 0)
def chained(im, box, k):
    # (its chain, corner to corner over the button)
    t = ImageDraw.Draw(im); x0, y0, x1, y1 = box
    for (ax, ay), (bx, by) in [((x0, y0), (x1, y1)), ((x1, y0), (x0, y1))]:
        n = 24
        for i in range(n):
            cx, cy = ax + (bx - ax) * (i + 0.5) / n, ay + (by - ay) * (i + 0.5) / n; r = 2 * k
            t.ellipse((cx - r, cy - r * 0.8, cx + r, cy + r * 0.8), outline=P['o'], width=k + 1); t.ellipse((cx - r + 1, cy - r * 0.8 + 1, cx + r - 1, cy + r * 0.8 - 1), outline=P['l'] if i % 2 else P['m'], width=max(1, k // 2))
if len(sys.argv) > 5:
    # (its two pictures for the game, dot for dot: python3 ... <the four as above> godot/assets/hud/padlock_anew.png)
    o = Image.new('RGBA', (28, 17)); o.paste(lock(SHUT, 1), (0, 0)); o.paste(lock(OPEN, 1), (14, 0)); o.save(sys.argv[5]); sys.exit()
HOLD = (657, 532, 835, 576)
W, H = 950, 520
A = plate('haul_1', 'a').crop((330, 150, 710, 358)).resize((W, H), 0)
B = plate('cut_0', 'b').crop((410, 190, 790, 398)).resize((W, H), 0)
hud = plate('cut_0').crop((480, 510, 860, 584)).resize((1520, 296), 0)
def bar(shut):
    im = hud.copy(); K = 4; x0, y0, x1, y1 = [(HOLD[0] - 480) * K, (HOLD[1] - 510) * K, (HOLD[2] - 480) * K, (HOLD[3] - 510) * K]
    if shut:
        im.paste(Image.blend(im.crop((x0, y0, x1, y1)), Image.new('RGB', (x1 - x0, y1 - y0), (12, 10, 26)), 0.55), (x0, y0)); chained(im, (x0 + 4, y0 + 4, x1 - 4, y1 - 4), 5)
    L = lock(SHUT if shut else OPEN, 8); im.paste(L, ((x0 + x1) // 2 - 52, (y0 + y1) // 2 - 80 + (0 if shut else 30)), L)
    if shut: ImageDraw.Draw(im).text((x1 - 62, y0 + 6), '5', font=F(44), fill=P['g'], stroke_width=4, stroke_fill=P['o'])
    return im
o = Image.new('RGB', (1960, 980), (24, 24, 36)); t = ImageDraw.Draw(o)
t.text((20, 14), 'A MOVE TO DECIDE ON, not in the game:  HE LOCKS YOU OUT OF YOUR OWN', font=F(30), fill=INK)
for i, (im, w) in enumerate(((A, '1  He holds up one key and turns it in the air'), (B, '3  That key hangs in his mantle and glows: strike him once'))): o.paste(im, (20 + i * 970, 110)); t.text((20 + i * 970, 70), w, font=F(25), fill=INK)
for i, (s, w) in enumerate(((True, '2  A padlock snaps shut on one of your buttons, for 5 seconds'), (False, '4  Struck while it glows, the padlock falls open at once'))): o.paste(bar(s).resize((950, 185), 0), (20 + i * 970, 695)); t.text((20 + i * 970, 655), w, font=F(25), fill=INK)
t.text((20, 912), 'What the player works out: do not wait it out. Go at him with what is left to you, and the lock is off.', font=F(25), fill=INK)
o.save(out, optimize=True); print(o.size)
