# THE GUNSLINGER AS THE GAME HOLDS HIM, beside December's own films: python3 tools/gunslinger_december.py <dir of December's raw films> <out.jpg>
# The raw films: docs/mockups/heroes6_idles/spellslinger_idle.ts at 49fc64c6c, run as its head says (idle,walk,run and tap; reload alone into <dir>_reload). Read here: the baked files themselves
# (godot/assets/heroes/spellslinger_anew*). Told: how many of his dots differ, every picture from in front and from behind; what flies from him (bullets, bursts, the nova) is the game's own.
import json, sys, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont
raws, out = sys.argv[1:3]
D = 'godot/assets/heroes/'; J = json.load(open(D + 'spellslinger_anew.json')); INK = np.array([[int((c + 'ff')[i:i + 2], 16) for i in (1, 3, 5, 7)] for c in J['inks']], np.uint8)
AT, SH = {}, {}
for p, pk in enumerate(J['packs']):
    a = pk['at']
    for n in range(0, len(a), 5):
        if a[n] == 0: AT[a[n + 1], a[n + 2], a[n + 3]] = (p, a[n + 4])
def pic(l, side, i):
    p, n = AT[side, J['names'][l], i]; pk = J['packs'][p]
    if p not in SH: SH[p] = np.asarray(Image.open(D + pk['sheet']).convert('L'))
    x, y, w, h, q = pk['frames'][n]; q = J['parts'][q]; return Image.fromarray(INK[SH[p][y:y + h, x:x + w]], 'RGBA'), round(q['ax'] * 2), round(q['ay'] * 2)
def dec(film, view, i):
    d, m = (raws + '_reload', (240, 208, 120, 144)) if film == 'reload' else (raws, (176, 176, 84, 132)); return Image.frombytes('RGBA', m[:2], open('%s/%s_%s_%d.raw' % (d, film, view, i), 'rb').read()), m[2], m[3]
def lay(q, w, h, foot, bg=(58, 52, 66, 255)):
    im, ax, ay = q; c = Image.new('RGBA', (w + 80, h + 80), bg); f = Image.new('RGBA', c.size); f.paste(im, (40 + w // 2 - ax, 40 + foot - ay)); c.alpha_composite(f); return c.crop((40, 40, 40 + w, 40 + h))
FILMS = [('stand', 'idle', range(78)), ('glide', 'walk', range(30)), ('run', 'run', range(14)), ('tap1', 'tap', range(15)), ('reload', 'reload', range(58))]
for l, film, fr in FILMS:
    bad = dots = flies = 0
    for i in fr:
        for side, view in ((0, 'front'), (1, 'back')):
            a, b = (np.asarray(lay(q, 240, 208, 150, (0, 0, 0, 0))).astype(int) for q in (pic(l, side, i), dec(film, view, i)))
            own = b[..., 3] == 255; d = own & (np.abs(a - b).max(2) > 0)
            # (his bullet and its burst, the nova: not in his pictures; and their edges on him)
            fly = (film == 'tap' and i >= 10) or (film == 'reload' and i >= 45)
            if fly: flies += int(d.sum())
            else: bad += int(d.sum())
            dots += int(own.sum())
    print('%-7s %2d pictures, in front and behind: %d of %d dots differ%s' % (l, len(fr), bad, dots, '' if not flies else '; where something flies from him %d more (what flies, and its edge)' % flies))
font = lambda s, b=True: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if b else ''), s)
W = 2400; page = Image.new('RGB', (W, 6000), (236, 234, 240)); d = ImageDraw.Draw(page); y = 14; Z = 2; CW, CH, FT = 114, 108, 92
d.text((12, y), "THE GUNSLINGER: DECEMBER'S, IN THE GAME", fill=(24, 20, 44), font=font(54)); y += 84
for l, film, name, picks in [('stand', 'idle', 'STANDING', [0, 36, 54]), ('glide', 'walk', 'GLIDING', [0, 8, 15]), ('run', 'run', 'RUNNING', [0, 3, 7]), ('tap1', 'tap', 'SHOOTING', [8, 10, 13])]:
    d.text((12, y), name, fill=(18, 126, 146), font=font(36)); d.text((330, y + 8), "left: December's, facing you and from behind", fill=(24, 20, 44), font=font(24, False)); y += 52
    for i in picks:
        for k, q in enumerate([dec(film, 'front', i), dec(film, 'back', i)] + [pic(l, s, i) for s in (0, 1, 7, 2, 3, 4, 5, 6)]):
            w = CW; c = lay(q, w, CH, FT, (30, 27, 38, 255) if k < 2 else (58, 52, 66, 255)); page.paste(c.resize((w * Z, CH * Z), 0).convert('RGB'), (12 + k * (w * Z + 6) + (20 if k > 1 else 0), y))
        y += CH * Z + 6
    y += 12
page.crop((0, 0, W, y)).save(out, quality=92); print(W, y)
