# THE DROWNED EYE: HIS PAINT, as one page for the owner, and the line-up beside the four with a yes. See tools/eye_his_paint.ts.
import json, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
what, D = sys.argv[1:3]
def prep():
    # (the hall's plates and the hero as the fight's pages have them; and the marked stones cut out of the same photograph)
    subprocess.check_call([sys.executable, 'tools/eye_fight_drawn.py', 'prep', D]); J = json.load(open(f'{D}/prep/prep.json')); im = Image.open(f'{D}/plate/plate_c_0_bare.png').convert('RGBA'); J['stand'] = {}
    CUT = {'left': ((255, 310), [(14, 6), (20, 4), (31, 14), (33, 33), (38, 70), (41, 118), (48, 122), (49, 143), (31, 152), (11, 142), (11, 123), (17, 119), (16, 60), (15, 50), (14, 20)]), 'right': ((955, 310), [(21, 8), (29, 6), (38, 15), (38, 52), (38, 118), (45, 123), (44, 142), (26, 151), (7, 142), (7, 124), (14, 119), (17, 60), (18, 50), (20, 25)])}
    for n, ((x, y), P) in CUT.items():
        c = im.crop((x, y, x + 55, y + 160)); m = Image.new('L', c.size, 0); ImageDraw.Draw(m).polygon(P, fill=255); c.putalpha(m); open(f'{D}/prep/stand_{n}.rgba', 'wb').write(c.tobytes()); J['stand'][n] = {'w': 55, 'h': 160, 'ax': 28, 'ay': 146}
    json.dump(J, open(f'{D}/prep/prep.json', 'w'))
FN = lambda n, b=True: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans' + ('-Bold' if b else '') + '.ttf', n)
def cut(im, bg, tol=10):
    """A figure off a flat ground: only the ground that hangs together with the picture's edge goes."""
    im = im.convert('RGB'); g = np.asarray(im).astype(int); m = (np.abs(g - np.array(bg)).max(2) <= tol); f = Image.fromarray(np.where(m, 255, 0).astype(np.uint8)); w, h = im.size
    f2 = Image.new('L', (w + 2, h + 2), 255); f2.paste(f, (1, 1)); ImageDraw.floodfill(f2, (0, 0), 128); a = np.asarray(f2)[1:-1, 1:-1] != 128; o = im.convert('RGBA'); o.putalpha(Image.fromarray((a * 255).astype(np.uint8))); return o.crop(o.getbbox())
def strength(im):
    a = np.asarray(im.convert('RGBA')).astype(float); q = a[a[..., 3] > 128][:, :3]; s = (q.max(1) - q.min(1)) / 255; return s.mean(), (s > 0.45).mean() * 100
def lineup(out):
    """Him beside the four that have a yes (their own look pictures, in <dir>/lu), at one height, on one ground; under each the measure."""
    L = lambda n: Image.open(f'{D}/lu/{n}.png'); A = lambda n: Image.open(f'{D}/his/{n}.alone.png').convert('RGBA')
    def alone(n, box=None): a = A(n); a = a.crop(box) if box else a; return a.crop(a.getbbox())
    st = L('stoker').convert('RGB').crop((1010, 2060, 1680, 2900)); sg = L('stag').convert('RGB').crop((690, 40, 1118, 600)); wd = L('warden').convert('RGB').crop((30, 40, 1300, 1200)); g = np.asarray(sg).copy(); B = tuple(int(v) for v in g[5, 5]); g[285:, 341:] = B; q = g.astype(int); low = np.zeros(g.shape[:2], bool); low[310:] = True; g[low & (q[..., 0] - q[..., 2] > 26) & (q[..., 0] < 130)] = B; sg = Image.fromarray(g)  # (the hero beside him and the light on his ground are not he)
    mo = L('moth').convert('RGB').crop((2230, 660, 2800, 1190))
    F = [('THE STOKER', cut(st, st.getpixel((5, 5)))), ('THE STAG', cut(sg, sg.getpixel((5, 5)))), ('HE, SHUT', alone('shut', (380, 0, 800, 440))), ('HE, SPLIT', alone('split', (290, 0, 970, 440))), ('THE WARDEN', cut(wd, wd.getpixel((5, 5)))), ('THE MOTH', cut(mo, mo.getpixel((300, 12)))), ('HIS ARM', alone('arm'))]
    W, H = 2400, 1180; im = Image.new('RGB', (W, H), (58, 56, 74)); d = ImageDraw.Draw(im); x, y, tall = 24, 20, 470
    for i, (n, f) in enumerate(F):
        k = tall / f.height if n != 'HIS ARM' else 800 / f.width; k = min(k, 820 / f.width); g = f.resize((round(f.width * k), round(f.height * k)), Image.NEAREST if k >= 1 else Image.BOX)
        if x + g.width > W - 10: x, y = 24, y + 570
        im.paste(g, (x, y + tall - g.height), g); a, b = strength(f); d.text((x, y + tall + 10), n, (240, 238, 246), FN(20)); d.text((x, y + tall + 36), f'mean {a:.2f}   strong {b:.1f} in 100', (206, 202, 218), FN(17, False)); print(f'{n}: mean {a:.3f}, strong {b:.1f}'); x += g.width + 46
    im.save(f'{out}/line_up.png', optimize=True)
def page(out):
    P = lambda n: Image.open(f'{D}/his/{n}.png').convert('RGB'); W, H = 1266, 585; im = Image.new('RGB', (W * 2 + 12, 58 + 3 * (H + 40)), (236, 235, 240)); d = ImageDraw.Draw(im); d.text((10, 10), 'THE DROWNED EYE: HIS PAINT', (26, 24, 38), FN(30)); d.text((560, 18), 'The same creature, now made of the swamp itself. Nothing of this is built.', (80, 78, 92), FN(21, False))
    close = P('split').crop((300, 0, 933, 293)).resize((1266, 586), 0).crop((0, 0, W, H))
    for i, (p, c) in enumerate(((today(), 'Today.'), (P('shut'), 'New, shut. A hill of peat, bark and roots. It looks at you.'), (P('split'), 'New, split, the eye out. Half your screen wide, and that size all through the fight.'), (close, 'The same, close.'), (P('arm'), 'His arm across the stone, in sections.'), (P('bite'), 'The bite, with your floor in his teeth.'))):
        x, y = i % 2 * (W + 12), 58 + i // 2 * (H + 40); im.paste(p, (x, y)); d.text((x + 6, y + H + 6), c, (26, 24, 38), FN(21, False))
    im.save(f'{out}/his_paint.png', optimize=True); print(im.size)
def today():
    a = Image.open('docs/audit/2026-12-23/eye-anew/look.png').convert('RGB').crop((250, 270, 1790, 1210)); g = np.asarray(a).astype(int); m = (np.abs(g - g[2, 2]).sum(2) > 9) * 255
    im = a.convert('RGBA'); im.putalpha(Image.fromarray(m.astype(np.uint8))); im = im.resize((round(im.width * 0.41), round(im.height * 0.41)), Image.LANCZOS); al = np.asarray(im).copy(); al[..., 3] = np.where(al[..., 3] > 110, 255, 0); im = Image.fromarray(al).crop((0, 0, im.width, 300))
    h = Image.open(f'{D}/his/hall.png').convert('RGB'); f = h.copy(); f.paste(im, (633 - im.width // 2, 25), im); f.paste(h.crop((0, 325, h.width, h.height)), (0, 325)); return f
if what == 'prep': prep()
if what == 'page': os.makedirs(sys.argv[3], exist_ok=True); page(sys.argv[3]); lineup(sys.argv[3])
