# THE KING OF THE OPEN DUNES: his look laid out (docs/audit/2026-12-23/desert-boss/look.png) from tools/sandking_look.ts's raw panels.
# Every big panel is the phone's own screen, 1266 x 585, dot for dot (the game's view is 1266 picture dots across there), the Brawler
# beside him from his own baked sheet at the size the game draws him.   python3 tools/sandking_sheet.py <raw dir> <out.png>
import json, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
raw, out = sys.argv[1:3]
M = json.load(open(raw + '/meta.json'))
W, H = 960, 760
AX, AY = 480, 470
B = json.load(open('godot/assets/heroes/brawler.json'))
BS = Image.open('godot/assets/heroes/brawler-0.png').convert('RGBA')
F = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'

def rgb(h): return np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float)
LIT, MID, SHADE, DEEP = map(rgb, ('#E0B26C', '#C48F5A', '#8C5F68', '#5A4460'))

def noise(x, y, s):
    n = np.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453
    return n - np.floor(n)
def smooth(x, y, s):
    xi, yi = np.floor(x), np.floor(y); a, b = x - xi, y - yi
    a, b = a * a * (3 - 2 * a), b * b * (3 - 2 * b)
    return (noise(xi, yi, s) * (1 - a) + noise(xi + 1, yi, s) * a) * (1 - b) + (noise(xi, yi + 1, s) * (1 - a) + noise(xi + 1, yi + 1, s) * a) * b
def sand(w, h, ox, oy):
    # plain sand, wind-ribbed: a stand-in for the dunes (another helper's), in their four colours, two dots to a grain
    y, x = np.mgrid[0:h, 0:w]
    x, y = (x + ox) // 2, (y + oy) // 2
    gx, gy = x + y * 2.0, y * 2.0 - x
    v = gx * 0.42 + gy * 0.12 + 9 * smooth(gx / 60, gy / 46, 3)
    s = np.sin(v * 0.55) + 0.5 * (smooth(gx / 40, gy / 90, 5) - 0.5)
    a = np.tile(MID, (h, w, 1))
    broken = smooth(gx / 9, gy / 26, 8)
    a[(s > 0.93) & (broken > 0.42)] = MID * 0.45 + LIT * 0.55
    a[(s < -0.95) & (broken > 0.5)] = MID * 0.78 + SHADE * 0.22
    n = noise(x, y, 1)
    a[n > 0.992] = LIT; a[n < 0.006] = MID * 0.6 + SHADE * 0.4
    return a

def hero(i, flip=False):
    s, x, y, w, h, _ = B['frames'][i]
    return BS.crop((x, y, x + w, y + h))
def panel(name, w, h, at, hero_at=None, pose=None, glow=True):
    """`at`: where his floor point lies on the panel; `hero_at`: the hero's feet, in dots from it."""
    m = M[name]
    a = sand(w, h, 4000 - at[0], 4000 - at[1])
    sh = Image.new('L', (w, h), 0); d = ImageDraw.Draw(sh)
    ox, oy = at[0] - AX, at[1] - AY
    if m['him']:
        for x0, y0, x1, y1, r, top in m['bones']:
            r = r * 1.15 + 2
            for k in range(13):
                x, y = x0 + (x1 - x0) * k / 12 + ox, y0 + (y1 - y0) * k / 12 + oy
                d.ellipse((x - r, y - r / 2, x + r, y + r / 2), fill=int(150 - min(70, max(0, top - 60) * 0.5)))
    if hero_at:
        x, y = at[0] + hero_at[0], at[1] + hero_at[1]
        d.ellipse((x - 20, y - 9, x + 20, y + 9), fill=170)
    k = np.asarray(sh.filter(ImageFilter.GaussianBlur(5)), float)[..., None] / 255
    a = a * (1 - k) + (DEEP * 0.62) * k
    im = Image.fromarray(a.clip(0, 255).astype('uint8')).convert('RGBA')
    fig = Image.frombytes('RGBA', (W, H), open(f'{raw}/{name}.raw', 'rb').read())
    man = None
    if hero_at:
        q = hero(pose)
        man = (q, (int(at[0] + hero_at[0] - q.width / 2), int(at[1] + hero_at[1] - q.height + 4)))
    if man and hero_at[1] < 0: im.alpha_composite(man[0], man[1])
    lay = Image.new('RGBA', (w, h)); lay.paste(fig, (ox, oy)); im.alpha_composite(lay)
    if man and hero_at[1] >= 0: im.alpha_composite(man[0], man[1])
    a = np.asarray(im.convert('RGB'), float).copy()
    if glow and m['him']:
        yy, xx = np.mgrid[0:h, 0:w]
        for l in m['lights']:
            r2 = ((xx - l['x'] - ox) ** 2 + (yy - l['y'] - oy) ** 2) / l['r'] ** 2
            k = np.clip(1 - r2, 0, 1) ** 2 * l['a'] * 0.36
            a = a + k[..., None] * rgb(l['color'])
    return Image.fromarray(a.clip(0, 255).astype('uint8'))

PW, PH, GAP, CAP = 1266, 585, 14, 40
TW = PW * 2 + GAP * 3
SW, SHH = (TW - GAP * 5) // 4, 470
sheet = Image.new('RGB', (TW, 74 + 3 * (PH + CAP + GAP) + CAP + 2 * (SHH // 1 + 26 + GAP)), '#14101c')
d = ImageDraw.Draw(sheet)
f1, f2, f3 = (ImageFont.truetype(F, n) for n in (30, 24, 18))
d.text((GAP, 20), 'THE BOSS OF THE OPEN DUNES: HIS LOOK   (each big picture is the phone\'s screen, dot for dot)', font=f1, fill='#f0e4d4')
BIG = [
    ('A1. STANDING, FROM THE FRONT CORNER', 'stand-front', (600, 380), (285, 172), 324),
    ('A2. STANDING, FROM THE SIDE', 'stand-side', (540, 385), (450, 10), 252),
    ('B. THE RIPPLE: ALL YOU SEE OF HIM AT FIRST', 'ripple', (560, 330), (330, 6), 252),
    ('C. THE COMING UP: HALF OUT, THE SAND THROWN IN A RING', 'rising', (600, 400), (285, 130), 324),
    ('D1. THE TAIL STRIKE: THE TOP OF ITS HOOK', 'cocked', (500, 425), (340, 6), 252),
    ('D2. THE TAIL STRIKE: LANDED', 'struck', (480, 400), (452, 14), 252),
]
y = 74
for i, (cap, name, at, ha, pose) in enumerate(BIG):
    x = GAP + (i % 2) * (PW + GAP)
    d.text((x, y + 6), cap, font=f2, fill='#ff9ac0')
    p = panel(name, PW, PH, at, ha, pose)
    p.save(f'{raw}/panel-{name}.png')
    sheet.paste(p, (x, y + CAP))
    if i % 2: y += PH + CAP + GAP
d.text((GAP, y + 6), 'A3. STANDING, FROM ALL EIGHT SIDES (each painted, none mirrored; three quarters of the phone\'s size)', font=f2, fill='#ff9ac0')
y += CAP
SIDES = [('front', 'front, to the right'), ('side', 'right'), ('back', 'back, to the right'), ('away', 'away'), ('toward', 'toward you'), ('frontL', 'front, to the left'), ('sideL', 'left'), ('backL', 'back, to the left')]
for i, (s, word) in enumerate(SIDES):
    m = M['stand-' + s]['box']
    w, h = SW * 4 // 3, SHH * 4 // 3
    cx, cy = (m[0] + m[2]) // 2, (m[1] + m[3]) // 2
    p = panel('stand-' + s, w, h, (w // 2 - cx + AX, h // 2 - cy + AY)).resize((SW, SHH), Image.LANCZOS)
    x = GAP + (i % 4) * (SW + GAP); yy = y + (i // 4) * (SHH + 26 + GAP)
    d.text((x, yy), word, font=f3, fill='#d8c8b8'); sheet.paste(p, (x, yy + 26))
sheet.save(out, optimize=True)
print('sheet', sheet.size)
