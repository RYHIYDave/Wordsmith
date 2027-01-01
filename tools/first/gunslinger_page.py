# THE GUNSLINGER'S PAGES out of the cut-outs.   python3 tools/first/gunslinger_page.py <new folder> <today's folder> <stoker.png> <out folder>
#   now_new.jpg: landscape, 2556 x 1179, five dots of the page to a dot of the game: left today's, right the new one: standing front left and from behind, running front left and side-on
#   line_up.png: beside the Demon, the Stoker and a King's knight at one scale, four times; floors.png: on a pale floor, a dark one, a red one; phone.png: at the phone's own size
import json, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
new, now, stoker, out = sys.argv[1:5]; F = json.load(open(new + '/foot.json')); A = 'godot/assets/heroes/'
N = {n: (Image.open(f'{new}/{n}.png').convert('RGBA'), F[n]) for n in F}
O = {'stand_frontL': (17, 35), 'stand_back': (8, 35), 'run_frontL': (18, 32), 'run_side': (11, 33)}
O = {n: (Image.open(f'{now}/now_{n}.png').convert('RGBA'), (2 * a, 2 * b)) for n, (a, b) in O.items()}
fx = json.load(open(A + 'spellslinger_anew_fx.json')); ink = np.zeros((256, 4), np.uint8)
for i, c in enumerate(fx['inks'][:256]): c = c.lstrip('#'); v = [int(c[k:k + 2], 16) for k in range(0, len(c), 2)]; ink[i] = v + [255] if len(v) == 3 else v
FX = Image.fromarray(ink[np.asarray(Image.open(A + fx['sheet']))], 'RGBA')
def piece(n): x, y, w, h, ax, ay = fx['at'][n]; return FX.crop((x, y, x + w, y + h)), (ax, ay)
def lay(im, p, at): im.alpha_composite(p[0], (int(at[0] - p[1][0]), int(at[1] - p[1][1])))
def old_wheel():
    im = Image.new('RGBA', (40, 40)); lay(im, piece('cyl_6_0_0'), (20, 20)); l = piece('lit_0')
    for i in range(6): a = 2 * np.pi * -i / 6; lay(im, l, (20 + round(np.sin(a) * 8.6), 20 + round(-np.cos(a) * 8.6 * np.cos(np.radians(12)))))
    return im, (20, 20)
def shade(im, at, w): d = Image.new('RGBA', im.size); ImageDraw.Draw(d).ellipse((at[0] - w, at[1] - w * 0.42, at[0] + w, at[1] + w * 0.42), fill=(8, 6, 18, 96)); im.alpha_composite(d)
def scene(items, w, h, floor):
    im = Image.new('RGBA', (w, h), floor + (255,))
    for p, at, wheel, sw in items:
        shade(im, (at[0], at[1] + 1), sw); lay(im, p, at)
        if wheel: lay(im, wheel[0], (at[0] + wheel[1][0], at[1] + wheel[1][1]))
    return im
WHEEL = N['cylinder_6']; K = 5; W2, H = 2556 // 2 // K, 1179 // K; FL = (74, 70, 84)
place = [('stand_frontL', (72, 122)), ('stand_back', (186, 122)), ('run_frontL', (66, 218)), ('run_side', (176, 218))]
half = lambda S, wheel, dy, sw: scene([(S[n], at, (wheel, (0, dy)) if n.startswith('stand') else None, sw) for n, at in place], W2, H, FL)
page = Image.new('RGB', (2556, 1179), tuple(c - 14 for c in FL)); a = half(O, old_wheel(), -92, 17).resize((W2 * K, H * K), 0); b = half(N, WHEEL, -103, 21).resize((W2 * K, H * K), 0)
page.paste(a.convert('RGB'), (0, 0)); page.paste(b.convert('RGB'), (2556 - W2 * K, 0)); d = ImageDraw.Draw(page); d.rectangle((1274, 0, 1281, 1179), fill=(24, 20, 34))
try: ft = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 74)
except OSError: ft = ImageFont.load_default(74)
for t, x in (('NOW', 30), ('NEW', 1310)): d.text((x, 18), t, font=ft, fill=(240, 236, 226))
page.save(out + '/now_new.jpg', quality=93, subsampling=0)
dem = (Image.open(now + '/demon.png').convert('RGBA'), (106, 156)); kn = (Image.open(now + '/kknight.png').convert('RGBA'), (35, 235)); st = Image.open(stoker).convert('RGBA'); px = np.asarray(st).copy(); px[(px[..., :3] == [34, 32, 46]).all(-1)] = 0; st = Image.fromarray(px); bb = st.getbbox(); st = st.crop(bb); st = (st, (st.width // 2, st.height - 14))
scene([(st, (110, 262), None, 40), (dem, (300, 262), None, 48), (N['stand_frontL'], (430, 262), (WHEEL, (0, -103)), 21), (kn, (520, 262), None, 24)], 580, 290, (95, 92, 104)).resize((580 * 3, 290 * 3), 0).convert('RGB').save(out + '/line_up.png')
im = Image.new('RGB', (420 * 4, 3 * 122 * 4))
for i, fl in enumerate([(150, 144, 140), (38, 34, 52), (104, 40, 44)]): im.paste(scene([(N['stand_frontL'], (70, 108), None, 21), (N['stand_back'], (180, 108), None, 21), (N['run_frontL'], (280, 108), None, 21), (O['stand_frontL'], (370, 108), None, 17)], 420, 122, fl).resize((1680, 488), 0).convert('RGB'), (0, i * 488))
im.save(out + '/floors.png')
scene([(O['stand_frontL'], (160, 200), None, 17), (N['stand_frontL'], (300, 200), (WHEEL, (0, -103)), 21), (dem, (470, 210), None, 48)], 633, 292, (74, 70, 84)).convert('RGB').save(out + '/phone.png')
