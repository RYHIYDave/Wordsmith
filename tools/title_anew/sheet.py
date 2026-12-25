"""THE PAGES to look at: sheet.py <shots of the running game: p1..p4, now, w1..w4 (1200x540), t1..t4 (1024x768), h1..h4 (852x532), each a folder with t_menu.png> <make.sh's own folder> <approved pictures> <out folder>
Each picture at the phone's size and twice enlarged, its figures by themselves beside their approved pictures; all four beside today's; the narrower phone and the tablet."""
import sys, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from raw import take
from draw import PX, PY
SHOTS, MK, REF, OUT = sys.argv[1:5]; BG = (28, 26, 44); PANEL = (54, 50, 78); INK = (236, 232, 244); DIM = (150, 146, 178); os.makedirs(OUT, exist_ok=True)
HERE = os.path.dirname(os.path.abspath(__file__)); GAME = os.path.join(HERE, '../../godot/assets/title_anew/')
def font(n):
    for f in ('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'):
        if os.path.exists(f): return ImageFont.truetype(f, n)
    return ImageFont.load_default(n)
NAMES = {1: ('1_wheel', 'THE WHEEL'), 2: ('2_behind_you', 'RIGHT BEHIND YOU'), 3: ('3_the_name', 'THE NAME ITSELF'), 4: ('4_the_mountain', 'THE WHOLE MOUNTAIN')}
def shot(d): return Image.open(f'{SHOTS}/{d}/t_menu.png').convert('RGB')
def cut(n, who, k, box=None):
    """A figure by itself out of a picture, k times enlarged."""
    im = np.asarray(Image.open(GAME + NAMES[n][0] + '.png').convert('RGB')); w = np.load(f'{MK}/who{n}.npy'); m = np.isin(w, who)
    if n == 1 and who == [2]: r = take(f'{MK}/1a.raw'); m = (r['who'] == 2) & (w == 9)
    if box: q = np.zeros_like(m); q[PY + box[1]:PY + box[3], PX + box[0]:PX + box[2]] = True; m &= q
    ys, xs = np.nonzero(m); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1; o = np.zeros((y1 - y0, x1 - x0, 4), np.uint8); o[..., :3] = im[y0:y1, x0:x1]; o[..., 3] = m[y0:y1, x0:x1] * 255; o = Image.fromarray(o); return o.resize((o.width * k, o.height * k), 0)
def ref(f, box, k=1.0):
    im = Image.open(f'{REF}/{f}').convert('RGBA'); im = im.crop(box) if box else im; return im.resize((round(im.width * k), round(im.height * k)), 0 if k >= 1 else Image.LANCZOS)
def pairs(P, x, y, w, h, items):
    """Beside each other: the approved picture, the new one."""
    d = ImageDraw.Draw(P); cw = w // len(items)
    for i, (label, a, b) in enumerate(items):
        cx = x + i * cw; d.rectangle((cx + 6, y, cx + cw - 6, y + h), fill=PANEL); d.text((cx + 18, y + 10), label, fill=INK, font=font(20)); half = (cw - 36) // 2
        for j, (im, t) in enumerate(((a, 'approved'), (b, 'here'))):
            mw, mh = half, h - 84; s = min(mw / im.width, mh / im.height, 1.0); q = im if s >= 1 else im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))), Image.LANCZOS); px, py = cx + 14 + j * (half + 8) + (mw - q.width) // 2, y + 44 + (mh - q.height); P.paste(q.convert('RGB'), (px, py), q if q.mode == 'RGBA' else None); d.text((cx + 14 + j * (half + 8) + mw // 2, y + h - 30), t, fill=DIM, font=font(16), anchor='ma')
def piece(n, box, k): im = Image.open(GAME + NAMES[n][0] + '.png').convert('RGB').crop((PX + box[0], PY + box[1], PX + box[2], PY + box[3])); return im.resize((im.width * k, im.height * k), 0)
FIG = {
    1: [('THE WARRIOR', ref('row_warrior.png', (900, 40, 1080, 200), 3), cut(1, [1], 3)), ('THE CHIEFTAIN', ref('chief_s.png', (205, 487, 395, 705), 2), cut(1, [2], 2))],
    2: [('THE RANGER', ref('row_ranger.png', (705, 40, 850, 190), 3), cut(2, [1], 3)), ('THE STOKER', ref('stk_front.png', None), cut(2, [2], 1))],
    3: [('THE WORDSMITH', ref('ws_hall.png', (270, 240, 540, 680)), cut(3, [1], 4)), ('THE SWAMP EYE', ref('eye_s.jpg', (150, 940, 740, 1340)), cut(3, [2], 3, (120, 38, 222, 150)))],
    4: [('CANNONEER', ref('big_cannoneer.png', (1690, 640, 2112, 1104)), cut(4, [1], 3)), ('GLADIATOR', ref('big_gladiator.png', (1690, 640, 2060, 1104)), cut(4, [2], 3)), ('BRAWLER', ref('big_brawler.png', (1190, 120, 1460, 560)), cut(4, [4], 3)), ('NECROMANCER', ref('big_necromancer.png', (600, 380, 900, 1104)), cut(4, [5, 6], 3)), ('THE MOTH', ref('moth_s.png', (190, 468, 295, 572), 2), piece(4, (438, 26, 482, 66), 5))]}
for n, (f, title) in NAMES.items():
    one = shot(f'p{n}'); W, H = one.size; P = Image.new('RGB', (W * 2, 46 + H + 46 + H * 2), BG); d = ImageDraw.Draw(P); d.text((16, 10), f'{n}  {title}: at the phone\'s size', fill=INK, font=font(22)); d.text((W + 16, 10), 'its figures, beside their approved pictures', fill=INK, font=font(22)); P.paste(one, (0, 46)); pairs(P, W, 46, W, H, FIG[n]); d.text((16, 46 + H + 10), 'twice enlarged', fill=INK, font=font(22)); P.paste(one.resize((W * 2, H * 2), 0), (0, 46 + H + 46)); P.save(f'{OUT}/{f}.jpg', quality=93, subsampling=0)
one = shot('now'); W, H = one.size; P = Image.new('RGB', (W * 2 + 20, (H + 46) * 3), BG); d = ImageDraw.Draw(P)
for i, (t, s) in enumerate([('TODAY', 'now')] + [(f'{n}  {NAMES[n][1]}', f'p{n}') for n in NAMES]): x, y = (0 if i in (0, 1, 3) else W + 20), (0 if i == 0 else (H + 46) * (1 + (i - 1) // 2)); d.text((x + 16, y + 10), t, fill=INK, font=font(22)); P.paste(shot(s), (x, y + 46))
d.text((W + 60, 120), 'Four stills for the start screen, each finished.', fill=INK, font=font(30)); d.text((W + 60, 176), 'All five as the running game shows them on a phone,\nat its own size, with the new menus\' buttons over them.', fill=DIM, font=font(24)); P.save(f'{OUT}/all_four.jpg', quality=93, subsampling=0)
a = [shot(f't{n}') for n in NAMES]; b = [shot(f'w{n}') for n in NAMES]; h_ = [shot(f'h{n}') for n in NAMES]; tw, th = a[0].size; ww, wh = b[0].size; hw, hh = h_[0].size; P = Image.new('RGB', (max(tw * 2, ww * 2) + 20, 46 + th * 2 + 20 + 46 + wh * 2 + 20 + 66 + hh * 2 + 20), BG); d = ImageDraw.Draw(P); d.text((16, 10), f'on a tablet, {tw} x {th}: the name in two rows', fill=INK, font=font(22))
for i in range(4): P.paste(a[i], ((i % 2) * (tw + 20), 46 + (i // 2) * (th + 20)))
y = 46 + th * 2 + 40; d.text((16, y), f'on a longer phone, {ww} x {wh}', fill=INK, font=font(22))
for i in range(4): P.paste(b[i], ((i % 2) * (ww + 20), y + 36 + (i // 2) * (wh + 20)))
y += 36 + wh * 2 + 40; d.text((16, y), f'on a tablet whose dots come out one and a half, {hw} x {hh}', fill=INK, font=font(22))
for i in range(4): P.paste(h_[i], ((i % 2) * (hw + 20), y + 36 + (i // 2) * (hh + 20)))
P.save(f'{OUT}/tablet_and_long_phone.jpg', quality=92, subsampling=0); print('pages made')
