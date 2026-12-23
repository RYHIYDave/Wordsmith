# THE OPEN DUNES' MONSTERS, THE LOOK: one sheet, laid out at the phone's own size (1266 across, a picture pixel a screen pixel), then
# every pixel doubled so that it is seen as the phone shows it, only nearer.
#   python3 tools/desert_look_sheet.py <the folder tools/desert_look.ts filled> <sheet.png>
import json, math, random, sys
from PIL import Image, ImageDraw, ImageFont
L, OUT = sys.argv[1:3]
R = 'godot/assets/heroes/'
ix = json.load(open(L + '/index.json'))
W = 1266
LIT, MID, SHADE, DEEP = (224, 178, 108), (196, 143, 90), (140, 95, 104), (90, 68, 96)
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
font = lambda n: ImageFont.truetype(FONT, n)

def hero(i):
    d = json.load(open(R + 'warrior.json'))
    s, x, y, w, h, p = d['frames'][i]
    P = d['parts'][p]
    return Image.open(R + d['sheets'][s]).convert('RGBA').crop((x, y, x + w, y + h)), round(P['ax'] * 2), round(P['ay'] * 2)

def hero_side(side):
    d = json.load(open(R + 'warrior.json'))
    a = d['keys'][0]['at']
    return hero(next(a[i + 3] for i in range(0, len(a), 4) if a[i:i + 3] == [side, 0, 0]))

def fig(n):
    return Image.open(f'{L}/{n}.png').convert('RGBA'), ix[n]['ax'], ix[n]['ay']

def sand(h, dune=None, seed=1):
    """Plain sand: lit, its wind ripples in the middle tone; past `dune` (a line across it) a dune's shade lies on it."""
    im = Image.new('RGB', (W, h))
    px = im.load()
    rnd = random.Random(seed)
    for y in range(h):
        for x in range(W):
            r = (y + 5 * math.sin(x / 47 + y / 90) + 3 * math.sin(x / 19 + 1.7)) % 15
            big = math.sin(x / 210 + seed) + math.sin(y / 85 + x / 300)
            c = MID if big < -0.25 else LIT
            if r < 1.2: c = tuple((a + b) // 2 for a, b in zip(LIT, MID))
            if dune:
                e = y - dune(x)
                if e < 0: c = SHADE if r >= 1.2 else tuple((a * 2 + b) // 3 for a, b in zip(SHADE, DEEP))
            if rnd.random() < 0.004: c = tuple(v - 14 for v in c)
            px[x, y] = c
    return im.convert('RGBA')

def shadow(im, x, y, r):
    s = Image.new('RGBA', (r * 2 + 2, r + 2))
    q = s.load()
    for j in range(s.height):
        for i in range(s.width):
            d = math.hypot((i - r) / r, (j - r / 2) / (r / 2))
            if d < 1: q[i, j] = (30, 16, 44, int(150 * min(1, (1 - d) * 2)))
    im.alpha_composite(s, (max(0, x - r), max(0, y - r // 2)))

def lay(im, f, x, y):
    g, ax, ay = f
    X, Y = x - ax, y - ay
    g = g.crop((max(0, -X), max(0, -Y), g.width, g.height))
    if X < im.width and Y < im.height: im.alpha_composite(g, (max(0, X), max(0, Y)))

def say(im, t, x, y, n=14, mid=True):
    q = ImageDraw.Draw(im)
    w = q.textlength(t, font=font(n))
    x = x - w / 2 if mid else x
    q.text((x, y), t, font=font(n), fill=(34, 18, 44))

def head(t):
    b = Image.new('RGBA', (W, 30), (24, 16, 38, 255))
    ImageDraw.Draw(b).text((14, 5), t, font=font(16), fill=(244, 226, 190))
    return b

R0 = {'jackal': 22, 'devil': 20, 'grub': 20, 'raider': 20, 'archer': 17, 'giant': 62, 'hero': 20}
NAMES = [('jackal', 'JACKAL'), ('devil', 'DUST DEVIL'), ('grub', 'BEETLE GRUB'), ('raider', 'RAIDER'), ('archer', 'RAIDER ARCHER'), ('giant', 'SAND GIANT')]

# (a) THE LINE-UP
a = sand(590, None, 2)
for row, (side, y) in enumerate([('front', 218), ('back', 494)]):
    xs = [70, 205, 335, 465, 620, 765, 1010]
    for (n, name), x in zip([('hero', 'THE HERO')] + NAMES, xs):
        shadow(a, x, y, R0[n])
        lay(a, hero_side(row) if n == 'hero' else fig(f'{n}_{side}'), x, y)
        say(a, name, x if n != 'giant' else x + (10 if row == 0 else 110), y + 26 if n != 'giant' else y + 34)
    say(a, 'FROM THE FRONT' if row == 0 else 'FROM BEHIND', 14, y - 160, 12, False)

# (b) EACH ONE'S BIG MOMENT
b = sand(660, None, 5)
def moment(n, x, y, text, back=None, before=None):
    shadow(b, x, y, R0[n] + 6)
    if back: back()
    lay(b, fig(n + '_big'), x, y)
    if before: before()
    say(b, text, x, y + 44)
moment('jackal', 180, 230, 'JACKAL: the leap', lambda: (shadow(b, 262, 236, 20), lay(b, hero(1026), 262, 236)))
def through():
    shadow(b, 520, 236, 42)
    lay(b, fig('devil_big_far'), 520, 236)
    layer = Image.new('RGBA', b.size)
    lay(layer, hero(1053), 482, 214)
    b.alpha_composite(layer)
    # (its near sand torn open in streaks before him, so that he is seen in it)
    near, ax, ay = fig('devil_big_near')
    q, m = near.load(), layer.load()
    for y in range(near.height):
        for x in range(near.width):
            X, Y = x + 520 - ax, y + 236 - ay
            if q[x, y][3] and 0 <= X < W and 0 <= Y < b.height and m[X, Y][3] and random.Random(Y * 977 + (X + Y // 2) // 7).random() < 0.72: q[x, y] = (0, 0, 0, 0)
    lay(b, (near, ax, ay), 520, 236)
    say(b, 'DUST DEVIL: runs straight through him', 520, 280)
through()
moment('grub', 850, 236, 'BEETLE GRUB: up out of the sand', lambda: (shadow(b, 912, 246, 20), lay(b, hero(675), 912, 246)))
moment('raider', 200, 530, 'RAIDER: the cut at full reach')
moment('archer', 590, 530, 'RAIDER ARCHER: full draw')
moment('giant', 1050, 590, 'SAND GIANT: the top of the swing')

# (c) THE HORDE, thirty of them, a whole phone screen
c = sand(585, lambda x: 150 + 0.16 * x + 26 * math.sin(x / 170), 9)
HX, HY = 610, 350
def toward(x, y):
    dx, dy = HX - x, HY - y
    return ('front' if dy >= 0 else 'back') + ('' if dx >= 0 else 'L')
crowd = [('giant', 330, 262)]
crowd += [('jleap', 500, 372), ('jleap', 712, 330), ('jrun', 395, 420), ('jrun', 300, 372), ('jrun', 335, 480), ('jrun', 215, 440), ('jrun', 445, 500), ('jrun', 150, 510), ('jrun', 800, 425), ('jrun', 890, 470), ('jrun', 760, 505), ('jrun', 985, 430)]
crowd += [('devil', 455, 318), ('devil', 700, 455), ('devil', 1085, 500), ('devil', 905, 290)]
crowd += [('gbite', 640, 420), ('grub', 545, 455), ('grub', 590, 520), ('grub', 1010, 545), ('grub', 330, 555), ('grub', 80, 395)]
crowd += [('rcut', 545, 292), ('raider', 655, 235), ('raider', 480, 205), ('raider', 1130, 390)]
crowd += [('adraw', 870, 190), ('adraw', 1010, 215), ('adraw', 745, 165)]
assert len(crowd) == 30, len(crowd)
RAD = {'j': 22, 'd': 20, 'g': 20, 'r': 20, 'a': 18}
for n, x, y in crowd: shadow(c, x, y, 62 if n == 'giant' else RAD[n[0]])
shadow(c, HX, HY, 20)
for n, x, y in sorted(crowd + [('HERO', HX, HY)], key=lambda q: q[2]):
    lay(c, hero(216) if n == 'HERO' else fig(f'{n}_{toward(x, y)}'), x, y)

parts = [head('A.  THE LINE-UP: all six, at the phone\'s size, the hero for scale'), a, head('B.  EACH ONE\'S BIG MOMENT'), b, head('C.  THE HORDE: thirty at once round the hero, a whole phone screen, part of it in a dune\'s shade'), c]
out = Image.new('RGBA', (W, sum(p.height for p in parts)))
y = 0
for p in parts:
    out.paste(p, (0, y))
    y += p.height
out = out.convert('RGB')
out.resize((out.width * 2, out.height * 2), 0).save(OUT, optimize=True)
print('sheet', out.width * 2, out.height * 2)
